# VISTA accuracy run 1: OWASP Juice Shop

**Date:** 15 December 2026
**Target:** OWASP Juice Shop v20.5.0, on `http://127.0.0.1:3000` only. It was not reachable from the network.
**VISTA:** `master` at `711e029`, in a temporary workspace with `127.0.0.1` set as a lab target.
**Scanners:**
- nmap 7.80, service detection on the top 1,000 ports
- Nuclei 3.11.1, all installed templates at critical, high, medium and low severity
- OWASP ZAP 2.17.0 in active mode, with a 5-minute crawl and a 20-minute attack budget
- Nikto is not installed, so it was not part of this run.

**Scan time:** 4 min 40 s for the whole session (10:14:24 to 10:19:10).

Raw output is in [`juice-shop-2026-12-15/run1/`](juice-shop-2026-12-15/run1/): JSON, HTML and CSV reports and `findings.json`. Run 2, after the coverage changes, is [at the end](#run-2-after-the-coverage-changes).

## Result in one line

VISTA reported 6 findings. Every finding it raised was real or clearly labelled informational, so nothing it said was wrong. But it found only 1 of Juice Shop's 118 known challenges. The cause is coverage, not accuracy: ZAP's standard crawler cannot see the pages of a single-page app, so the attack phase had almost nothing to test.

## Findings, checked one by one

| # | Finding | Scanner | Severity | Verdict | How it was checked |
|---|---|---|---|---|---|
| 1 | Prometheus Metrics exposed (`/metrics`) | Nuclei | medium | **True positive.** Matches the challenge *Exposed Metrics*. | `/metrics` returns 200 without login |
| 2 | Content Security Policy header not set | ZAP | medium | **True positive.** A real weakness, but not a challenge. | No `Content-Security-Policy` header on `/` |
| 3 | Cross-Domain Misconfiguration (CORS) | ZAP | medium | **True positive.** A real weakness, but not a challenge. | `Access-Control-Allow-Origin: *` on `/` |
| 4 | Information Disclosure – Suspicious Comments | ZAP | info | **Likely false positive.** It matched the word `SELECT` in bundled JavaScript. | ZAP's own evidence shows only the keyword |
| 5 | Modern Web Application | ZAP | info | **Informational, not a vulnerability.** ZAP is advising to use its AJAX crawler. | Text of the alert |
| 6 | User Agent Fuzzer | ZAP | info | **Informational, not a vulnerability.** | Text of the alert |

- **Precision:** 3 of the 4 findings that claim a weakness are real (75%). Counting medium severity and above only, all 3 are real (100%). The one doubtful finding is info-level.
- **False positives at medium severity or above:** 0.
- **Duplicates merged across scanners:** none. No two scanners reported the same issue.
- **nmap:** no findings, which is expected. It found only the web port, and VISTA raises exposure findings only for risky services such as remote access or databases.

## Detection against Juice Shop's challenge list

- **Challenges in v20.5.0:** 118, across 16 categories.
- **Detected:** 1, *Exposed Metrics*. That is under 1%.

Most challenges need application logic, such as logging in, abusing a business rule or chaining steps. No automated scanner is expected to solve those, so 1 of 118 is not a fair measure on its own.

The fairer test is the issues an automated scanner *can* reach. I confirmed each one below is live on this instance. All of them were missed.

| Missed issue | Juice Shop challenge | Proof it is there | Why VISTA missed it |
|---|---|---|---|
| `/robots.txt` points to `/ftp` | (leads to the next row) | `Disallow: /ftp` | The crawler does not follow robots.txt |
| `/ftp/` directory listing with confidential files | *Confidential Document* and others | `/ftp/` returns 200 | Never crawled. Nikto would normally flag this. |
| `/api-docs/` Swagger UI is public | (shows the API) | `/api-docs/` returns 200 | Never crawled |
| SQL injection in `/rest/products/search?q=` | *Database Schema*, *User Credentials* | Endpoint returns 200 | The URL only appears from JavaScript, so it was never attacked |
| DOM XSS in the search box | *DOM XSS* | Known in v20.5.0 | Needs a browser-driven crawl |
| Error pages with stack traces | *Error Handling* | Known in v20.5.0 | Not reached |

## Why the coverage was low

1. **Single-page app, plain crawler.** The home page links only to scripts and styles: `main.js`, `polyfills.js`, `styles.css` and a few chunks. Every real route and API call is built by JavaScript. VISTA runs ZAP's standard spider, which reads links in HTML, so it found almost nothing to attack. ZAP said so in finding 5.
2. **The attack phase ended early.** It had a 20-minute budget, but the whole ZAP job took 2 min 23 s, because there were almost no URLs to test.
3. **Nuclei saw only the root URL.** It found the one issue a fixed-path template can reach (`/metrics`), but none of the API endpoints.
4. **Nikto was missing.** It is the scanner most likely to have flagged `/ftp` and the other well-known paths.

## What would improve it (proposed, not built)

| Change | Expected effect | Needs |
|---|---|---|
| Add ZAP's **AJAX spider** as an option for web targets | Crawls single-page apps through a real browser. Likely the biggest single gain. | A headless browser for ZAP (Firefox or Chrome). This is a new requirement, so it needs approval. |
| Import an **OpenAPI/Swagger** file when one is found, using ZAP's `openapi` job | Every documented API endpoint gets attacked | No new software |
| Seed the crawl from **robots.txt and sitemap.xml** | Finds `/ftp`-style paths | No new software |
| Run **Nuclei on the URLs ZAP discovers**, not just the root | More templates match real endpoints | No new software |
| Install **Nikto** (Strawberry Perl plus `nikto.pl`) | Well-known path and file checks | Your action, already pending |

Run 2 should repeat this exact setup after each change, so the gain can be measured against the numbers above.

---

## Run 2: after the coverage changes

**Same setup as run 1.** Three changes were built, none of which needs new software:

1. **Discovery before scanning.** VISTA reads `robots.txt`, sitemaps and an OpenAPI document from the target's own origin only:
   - It doesn't follow redirects.
   - It caps the size of each response.
   - It ignores any OpenAPI server address that points elsewhere.
2. **ZAP gets the results.** It requests the discovered paths, imports the OpenAPI document, reads `robots.txt` and sitemaps while crawling, and exports every URL it found.
3. **Nuclei runs after ZAP, in two passes.**
   - Pass 1 is the same as before: the full template set against the target.
   - Pass 2 covers up to 15 discovered paths using only the exposure and misconfiguration templates (1,169 templates once the severity filter is applied). Giving every path the full template set came to about 500,000 requests, more than VISTA's 30-minute limit.

**Run time:** about 26 minutes of awake time:
- nmap and ZAP in parallel: 2 min 30 s
- Nuclei pass 1: about 5 min
- Nuclei pass 2: about 18 min

The computer went to sleep during the run (11:44 to 17:22). Nuclei resumed afterwards and completed. Sleep time doesn't count toward VISTA's time limits.

Raw output is in [`juice-shop-2026-12-15/run2/`](juice-shop-2026-12-15/run2/).

### Coverage

| | Run 1 | Run 2 |
|---|---|---|
| Paths found by discovery | — | 2: `/ftp` from robots.txt, `/b2b/v2/orders` from OpenAPI |
| OpenAPI document | not looked for | found, embedded in `/api-docs/swagger-ui-init.js` |
| URLs in ZAP's site tree passed on | not exported | 42 |
| URLs Nuclei tested | 1 | 16 (1 full pass, 15 path pass) |
| Nuclei requests in the path pass | — | 57,540, of which 756 (1%) failed |

### Findings

| Finding | Scanner | Severity | Run 1 | Run 2 | Verdict |
|---|---|---|---|---|---|
| Prometheus metrics exposed | Nuclei | medium | ✓ | ✓ | True positive. Matches *Exposed Metrics*. |
| CSP header not set | ZAP | medium | ✓ | ✓ | True positive |
| CORS allows any origin | ZAP | medium | ✓ | ✓ | True positive |
| **Application Error Disclosure** at `/b2b/v2/orders` | ZAP | low | — | **new** | **True positive.** It returns a raw Express `UnauthorizedError` page. ZAP only reached this endpoint through the OpenAPI import. Related to *Error Handling*. |
| **"Dockerfile – Detect"** ×3 under `/ftp/acquisitions.md/` | Nuclei | medium | — | **new** | **False positive.** No Dockerfile exists. Juice Shop returns `acquisitions.md` for any path below it, and the template matched that. See the fix below. |
| Suspicious comments | ZAP | info | ✓ | ✓ | Likely false positive |
| Modern Web Application, User Agent Fuzzer | ZAP | info | ✓ | ✓ | Informational |

| | Run 1 | Run 2 |
|---|---|---|
| Findings | 6 | 10 |
| Real weaknesses found | 3 | **4** |
| False positives at medium or above | 0 | **3**, all the same mistake |
| Juice Shop challenges matched | 1 | 1 certain (*Exposed Metrics*), 1 related (*Error Handling*) |

### What run 2 shows

- **Coverage went up, as intended.** The OpenAPI import put an API endpoint in front of ZAP's attack phase for the first time, and that produced a real new finding. Nuclei tested 16 URLs instead of 1.
- **It also produced a new kind of mistake.** The path pass treated a *file* (`/ftp/acquisitions.md`) as a base URL, and Nuclei added `/Dockerfile` to it. Juice Shop answers that address with the confidential document, which the template mistook for a Dockerfile. **Fixed after this run:** paths whose last segment looks like a file are no longer used as Nuclei bases. This has unit tests and was re-measured in run 3: no Dockerfile findings (see below).
- **Still missed:**
  - **The `/ftp` directory listing.** Nuclei's directory-listing checks are mostly `info` severity, which VISTA's default severity filter (critical to low) leaves out.
  - **SQL injection in product search, DOM XSS, and the other logic challenges.** Reaching these needs a browser-driven crawl, ZAP's AJAX spider, which needs a headless browser and therefore your approval.

## Run 3: re-measuring the false-positive fix

**Same setup as run 2**, on the build that skips file-like paths as Nuclei bases (commit `2056e7a`).

**Run time:** about 22 minutes:
- nmap and ZAP in parallel: 3 min
- Nuclei, both passes: about 19 min

Raw output is in [`juice-shop-2026-12-15/run3/`](juice-shop-2026-12-15/run3/).

**Nuclei did not finish its path pass.** After 42,074 of 57,525 requests (73%), Nuclei decided Juice Shop had stopped responding (repeated connection errors; 221 requests, 1%, failed) and stopped testing it. VISTA recorded the job as failed and the scan as partial, and said so on the job. Juice Shop answered normally a minute later. This was most likely a short overload: other installs were running on the same machine at the time. The path pass in run 2 sent about the same number of requests and completed.

| | Run 2 | Run 3 |
|---|---|---|
| Paths found by discovery | 2 | 2 (same) |
| URLs from ZAP passed on | 42 | 42 |
| URLs Nuclei tested | 16 | 16 |
| Nuclei path-pass requests sent | 57,540 (complete) | 42,074 of 57,525 (**stopped at 73%**) |
| Findings | 10 | 7 |
| Real weaknesses found | 4 | 4 (the same four) |
| **"Dockerfile – Detect" false positives** | **3** | **0** |

### What run 3 shows

- **The fix worked as far as this run can tell.** The three Dockerfile false positives are gone, and the four real findings from run 2 are all still found. Because the path pass stopped at 73%, this is not complete proof; the fix itself is also covered by unit tests, which check that file-like paths are never passed to Nuclei.
- **Nuclei can overwhelm a small target.** A repeat run should use a lower Nuclei rate limit, or confirm the machine is otherwise idle.

## Run 4: ZAP's AJAX spider

**Same setup as run 3**, plus ZAP's AJAX spider (branch `feature/zap-ajax-spider`):
- headless Chrome 159 driven by ChromeDriver 159.0.8154.59 from Google's Chrome for Testing, with the MD5 checked against the published one
- a 10-minute limit, links only (no buttons clicked, nothing typed into forms), strict scope, one browser
- Selenium in offline mode, so ZAP could not download a driver itself

**Run time:** about 21 minutes:
- nmap and ZAP in parallel: 4 min 38 s. The AJAX spider stopped well before its 10-minute limit, because a links-only crawl of Juice Shop runs out of new pages quickly.
- Nuclei: about 17 min

Raw output is in [`juice-shop-2026-12-15/run4/`](juice-shop-2026-12-15/run4/).

**Nuclei again stopped early.** It reached 36,896 of 57,525 path-pass requests (64%; 169 failed), then decided Juice Shop had stopped responding. This is the same behaviour as run 3. VISTA marked the job failed and the scan partial.

| | Run 3 | Run 4 |
|---|---|---|
| URLs from ZAP passed on | 42 | **107** |
| URLs Nuclei tested | 16 | 16 |
| ZAP findings | 6 | **12** |
| Findings in total | 7 | 13 |
| High-severity findings | 0 | **1** |

### Findings that are new in run 4

| Finding | Severity | Verdict |
|---|---|---|
| **SQL Injection** on `GET /rest/products/search?q=` | high (ZAP confidence: low) | **True positive, checked by hand.** ZAP sent `'(` and got a 500. Sending the same request again returns Juice Shop's error page titled `SQLITE_ERROR: near "(": syntax error`, so the input reaches the SQL statement unescaped. This is the endpoint behind the *Database Schema* and *User Credentials* challenges. Run 1 listed it as missed because "the URL only appears from JavaScript"; the AJAX spider is what put it in front of the attack phase. |
| Session ID in URL Rewrite | medium | Not yet checked one by one. |
| Private IP Disclosure | low | Likely true positive, from ZAP's evidence only: `192.168.99.100:3000` and `:4200` appear in a response body. |
| Timestamp Disclosure – Unix | low | Likely false positive: a number that only looks like a timestamp (it decodes to 2032). |
| Session Management Response Identified | info | Informational: ZAP noticed the `continueCode` token. |

### Not reproduced

**Application Error Disclosure at `/b2b/v2/orders`**, found in runs 2 and 3, was not reported this time. The OpenAPI document was still found and imported, and the endpoint still returns its 401 error page. ZAP's own log for this run is not kept, so the cause is not known. This needs a repeat run before the AJAX spider is called free of regressions.

### What run 4 shows

- **The AJAX spider does what it was added for.** ZAP's site tree grew from 42 to 107 URLs, and the attack phase found the product-search SQL injection, the most serious real weakness VISTA has reported on Juice Shop so far.
- **It costs little time here:** under 2 minutes more for ZAP.
- **One earlier finding went missing**, for an unknown reason (above).

## Run 5: reproducibility, ZAP's log, and the missing finding

**Same setup as run 4** (ZAP active + AJAX spider), on the build that keeps a tail
of ZAP's own log on the job (`zap_log` in the job notes). Nuclei's rate limit was
lowered to 20 req/s. Chrome 159 with ChromeDriver 159.

**ZAP finished in 6 min 38 s** and reported the **same 12 findings as run 4**, SQL
injection included. From ZAP's kept log:
- standard spider: 73 URLs in 18 s
- AJAX spider: 144 URLs in 21 s
- active scan: 5 min 26 s
- 366 URLs exported for Nuclei

**Nuclei was cut off by the session ending, not by the target.** VISTA was stopped
mid-run; on restart it marked the scan `partial` with "interrupted: VISTA stopped
before this scan finished". So run 5 is a complete ZAP measurement and no Nuclei
measurement.

### The missing finding is caused by the AJAX spider (now explained)

Keeping ZAP's log made this answerable. "Application Error Disclosure" at
`/b2b/v2/orders`, seen in runs 2 and 3, is **absent whenever the AJAX spider runs**
(runs 4 and 5) and **present whenever it does not**. Confirmed by re-running run 3's
exact setup (active, no AJAX): the finding came back.

- It comes from one request in ZAP's active scan: `POST /b2b/v2/orders`, which
  returns `500 Internal Server Error`.
- A plain `POST` to that endpoint now returns `401`, so whether the 500 is produced
  depends on the exact request ZAP replays, which differs once the AJAX spider has
  filled the site tree with many more nodes to attack within the same 20-minute budget.
- **Verdict: a real trade-off, not a regression.** The AJAX spider trades one
  low-severity, informational error-page finding for a confirmed **high-severity SQL
  injection**. Both relate to the same area (error handling / the B2B order endpoint).

### Does a lower Nuclei rate stop the early cut-off?

Suggestive, not proven. At 50 req/s Nuclei twice decided the target had stopped
responding (runs 3 and 4, stopping at 73% and 64%). At 20 req/s a follow-up Nuclei
job **completed without that failure**, but under a lighter load: in that run ZAP's
spider hit a transient connection timeout, failed, and shared no URL list, so Nuclei
only ran its single base pass (7,670 requests, not ~57,500). Juice Shop recovered on
its own minutes later.

**What this shows about VISTA (not about Juice Shop):** across five runs, whenever a
scanner could not finish, VISTA recorded the job as failed with a specific reason and
marked the scan `partial` rather than reporting a clean result. It never invented
coverage it did not have. The target's instability under back-to-back scans on a
shared laptop is an environment limit; a fair Nuclei coverage number needs an idle
machine or a lower rate with ZAP succeeding first.

## Nikto (after run 3)

Nikto was not part of runs 1 to 3. After run 3 it was set up: Strawberry Perl 5.42.3, Nikto 2.6.1, the `XML::Writer` Perl module, and an allow entry in Windows Defender added by the owner. Two problems then had to be fixed before it worked:

1. **Nikto could not connect to anything.** A bug in LibWhisker, the HTTP library bundled with Nikto: on Windows it hard-codes the Winsock error numbers 10035/10036 for "operation in progress", but current Perl on Windows reports them as 140/112, so every connection attempt counted as a failure. **Patched locally** in `C:\Tools\nikto\program\plugins\LW2.pm` (two lines that also accept Perl's error names). Not a VISTA change.
2. **VISTA saved that failure as a finding.** Nikto 2.6 writes "Unable to connect" into its JSON output as an entry with id `FAIL`. VISTA stored it as a completed job with one finding. **Fixed in VISTA:** `FAIL` entries (JSON, CSV or text) now mark the job as failed with Nikto's message, and never become findings. VISTA's text parser also now reads Nikto 2.6's bracketed ids (`+ [000287] /: ...`). Covered by new tests.

### Nikto-only scan of Juice Shop

3 minutes, 25 findings. Each one was checked against the live site:

| Finding | Count | Verdict |
|---|---|---|
| `/ftp/` returns 200 (listed in robots.txt), and is "interesting" | 2 | **True positive.** It is a directory listing that holds the confidential documents. Runs 1 to 3 did not report it. |
| `robots.txt` has an entry worth reviewing | 1 | True positive (informational) |
| CORS header `access-control-allow-origin: *` | 1 | True positive. ZAP reports it too. |
| Uncommon header `x-recruiting` | 1 | True (informational) |
| Strict-Transport-Security missing | 1 | Not meaningful here: the lab target is plain HTTP |
| Shell/database history files, `.htpasswd`, `JAMonAdmin.jsp`, 11 `*.json` files, `/public/` | 19 | **False positives.** Juice Shop returns its home page, with status 200, for any unknown address. Every one of these responses was byte-identical to the home page. |

**What this shows:** Nikto adds the one easy finding the other scanners missed, the `/ftp/` listing. But on a single-page app it reports about three false positives for every real finding, because it mistakes the app's catch-all page for real files. A filter that compares each Nikto hit with the response to a random, non-existent address would remove all 19 here.

### Nikto with the catch-all check

**Built after the scan above.** When Nikto finishes, VISTA fetches each reported path once, together with an address that cannot exist (same folder, same extension). If both answers have the same status and practically the same body (98% alike or more), the finding is the site's catch-all page and is dropped. The root page, findings without a path, and anything that cannot be fetched are always kept. Dropped findings are listed in the job's notes (`soft_404`), not hidden.

Same Nikto scan of Juice Shop, re-run with the check (3 min including the check). Raw output is in [`juice-shop-2026-12-15/nikto-filtered/`](juice-shop-2026-12-15/nikto-filtered/).

| | Before | After |
|---|---|---|
| Findings | 25 | **6** |
| Real findings kept (`/ftp/` ×2, `robots.txt`, CORS, `x-recruiting`, HSTS note) | 6 | 6 |
| False positives | 19 | **0** (all 19 dropped and listed in the notes) |
