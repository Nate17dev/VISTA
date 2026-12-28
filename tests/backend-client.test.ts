/* ────────────────────────────────────────────────────────────────────
 * The desktop shell's HTTP client for the local backend.
 *
 * While nmap sweeps 127.0.0.1, Windows now and then drops a loopback
 * handshake. The client must retry a connection that never completed,
 * and must never resend a request the server may already have received.
 * ──────────────────────────────────────────────────────────────────── */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import type { AddressInfo } from 'node:net';

import { connectTimeout, LocalRequestError, multipartPdf, REFUSED_ATTEMPTS, requestLocal, retryable } from '../electron/backend';

const listen = (server: net.Server, port = 0): Promise<number> =>
  new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve((server.address() as AddressInfo).port)));
const close = (server: net.Server): Promise<void> => new Promise((resolve) => server.close(() => resolve()));

/** A port that nothing listens on right now. */
async function freePort(): Promise<number> {
  const s = net.createServer();
  const port = await listen(s);
  await close(s);
  return port;
}

describe('local backend client', () => {
  test('returns status, content type and body', async () => {
    const server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ method: req.method, auth: req.headers.authorization, got: JSON.parse(body) }));
      });
    });
    const port = await listen(server);
    try {
      const res = await requestLocal(port, 'POST', '/api/x', {
        headers: { Authorization: 'Bearer t', 'Content-Type': 'application/json' },
        body: JSON.stringify({ a: 1 }),
        timeoutMs: 5000,
      });
      assert.equal(res.status, 201);
      assert.match(res.contentType, /application\/json/);
      assert.deepEqual(JSON.parse(res.body.toString()), { method: 'POST', auth: 'Bearer t', got: { a: 1 } });
    } finally {
      await close(server);
    }
  });

  test('a refused connection is retried until the server is up', async () => {
    const port = await freePort();
    const server = http.createServer((_req, res) => res.end('ok'));
    // comes up after the first attempt has been refused
    const up = new Promise<void>((resolve) => setTimeout(() => void listen(server, port).then(() => resolve()), 150));
    try {
      const res = await requestLocal(port, 'GET', '/', { timeoutMs: 5000 });
      assert.equal(res.body.toString(), 'ok');
    } finally {
      await up;
      await close(server);
    }
  });

  test('a request the server received is never sent twice', async () => {
    let received = 0;
    // accepts, reads the request, then drops the connection without answering
    const server = net.createServer((socket) => {
      socket.once('data', () => {
        received += 1;
        socket.destroy();
      });
    });
    const port = await listen(server);
    try {
      await assert.rejects(
        requestLocal(port, 'POST', '/api/scans', { body: '{}', headers: { 'Content-Type': 'application/json' }, timeoutMs: 3000 }),
        (err: unknown) => err instanceof LocalRequestError && !err.beforeConnect,
      );
      assert.equal(received, 1);
    } finally {
      await close(server);
    }
  });

  test('a long run of dropped handshakes is ridden out, and the request is still sent once', async () => {
    let tries = 0;
    let sent = 0;
    const res = await requestLocal(1, 'POST', '/api/scans', { body: '{}', timeoutMs: 15_000 }, async () => {
      tries += 1;
      if (tries <= 20) throw new LocalRequestError(tries % 2 ? 'CONNECT_TIMEOUT' : 'ETIMEDOUT', true);
      sent += 1;
      return { status: 201, contentType: '', body: Buffer.alloc(0) };
    });
    assert.deepEqual([res.status, tries, sent], [201, 21, 1]);
  });

  test('a failure after the request was sent is final, even in a run of drops', async () => {
    let tries = 0;
    const once = async (): Promise<never> => {
      tries += 1;
      throw new LocalRequestError(tries < 4 ? 'CONNECT_TIMEOUT' : 'ECONNRESET', tries < 4);
    };
    await assert.rejects(requestLocal(1, 'POST', '/api/scans', { timeoutMs: 15_000 }, once), (err: unknown) => err instanceof LocalRequestError && err.code === 'ECONNRESET');
    assert.equal(tries, 4);
  });

  test('dropped handshakes are not retried past the time allowed for the call', async () => {
    const started = Date.now();
    const drop = async (): Promise<never> => {
      throw new LocalRequestError('CONNECT_TIMEOUT', true);
    };
    await assert.rejects(requestLocal(1, 'GET', '/', { timeoutMs: 300 }, drop));
    assert.ok(Date.now() - started < 2000);
  });

  test('tries start short and never exceed 1.5 seconds', () => {
    assert.equal(connectTimeout(1), 200);
    for (let i = 1; i < 60; i += 1) assert.ok(connectTimeout(i) <= 1500 && connectTimeout(i + 1) >= connectTimeout(i));
  });

  test('gives up after a bounded number of attempts', async () => {
    const port = await freePort();
    const started = Date.now();
    await assert.rejects(requestLocal(port, 'GET', '/', { timeoutMs: 10_000 }), (err: unknown) => err instanceof LocalRequestError && err.code === 'ECONNREFUSED');
    // REFUSED_ATTEMPTS refusals with a short pause between them, not the full timeout
    assert.ok(Date.now() - started < REFUSED_ATTEMPTS * 1000);
  });

  test('only failures before the handshake completed are retryable', () => {
    assert.equal(retryable(new LocalRequestError('CONNECT_TIMEOUT', true)), true);
    assert.equal(retryable(new LocalRequestError('ECONNREFUSED', true)), true);
    assert.equal(retryable(new LocalRequestError('ECONNRESET', false)), false);
    assert.equal(retryable(new LocalRequestError('TIMEOUT', false)), false);
    assert.equal(retryable(new Error('other')), false);
  });
});

describe('PDF upload body', () => {
  test('is well-formed multipart with the bytes intact and header values made safe', () => {
    const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0d, 0x0a, 0x00, 0xff]);
    const { body, contentType } = multipartPdf(bytes, 'evil"\r\nX-Injected: 1.pdf', 'Neo\r\nX: y');
    const boundary = /boundary=(.+)$/.exec(contentType)?.[1];
    assert.ok(boundary && contentType.startsWith('multipart/form-data; '));
    const text = body.toString('latin1');
    assert.ok(text.startsWith(`--${boundary}\r\n`) && text.endsWith(`--${boundary}--\r\n`));
    assert.ok(text.includes('filename="evil___X-Injected: 1.pdf"'), 'quote and line breaks replaced');
    assert.ok(!/\r\nX-Injected/.test(text) && !/\r\nX: y/.test(text), 'no header injection');
    assert.ok(body.includes(Buffer.from(bytes)), 'file bytes unchanged');
    assert.ok(text.includes('name="actor"\r\n\r\nNeo  X: y\r\n'));
  });

  test('travels through the retrying client byte for byte', async () => {
    const bytes = new Uint8Array(200_000).map((_, i) => i % 251);
    const { body, contentType } = multipartPdf(bytes, 'big.pdf', null);
    const server = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', () => {
        const got = Buffer.concat(chunks);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ same: got.equals(body), type: req.headers['content-type'] }));
      });
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    try {
      const { port } = server.address() as AddressInfo;
      const res = await requestLocal(port, 'POST', '/api/pdf/analyses', { headers: { 'Content-Type': contentType }, body, timeoutMs: 5000 });
      assert.deepEqual(JSON.parse(res.body.toString()), { same: true, type: contentType });
    } finally {
      server.close();
    }
  });
});
