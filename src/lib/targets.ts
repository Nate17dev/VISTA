/** Is `url` an http(s) URL on exactly this host, without credentials? Mirrors the backend's check. */
export function urlOnHost(url: string, host: string): boolean {
  try {
    const u = new URL(url);
    return (
      (u.protocol === 'http:' || u.protocol === 'https:') &&
      u.hostname.replace(/^\[|\]$/g, '').toLowerCase() === host.toLowerCase() &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
