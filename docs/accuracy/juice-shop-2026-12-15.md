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
- **It also produced a new kind of mistake.** The path pass treated a *file* (`/ftp/acquisitions.md`) as a base URL, and Nuclei added `/Dockerfile` to it. Juice Shop answers that address with the confidential document, which the template mistook for a Dockerfile. **Fixed after this run:** paths whose last segment looks like a file are no longer used as Nuclei bases. This has unit tests, **but has not yet been re-measured against Juice Shop.**
- **Still missed:**
  - **The `/ftp` directory listing.** Nuclei's directory-listing checks are mostly `info` severity, which VISTA's default severity filter (critical to low) leaves out.
  - **SQL injection in product search, DOM XSS, and the other logic challenges.** Reaching these needs a browser-driven crawl, ZAP's AJAX spider, which needs a headless browser and therefore your approval.
