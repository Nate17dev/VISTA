# VISTA — Project Review Runbook (TESTED)

The corrected, tested steps from a full end-to-end rehearsal. Follow in order.
Two PowerShell windows stay open the whole time; everything else is clicking.

================================================================================
THE 4 LESSONS THAT MAKE IT WORK (read first)
================================================================================
1. LAUNCH VISTA FROM POWERSHELL (not by double-click), with the driver line,
   or the AJAX spider stays greyed out and you lose the SQL-injection finding.
2. RESTART JUICE SHOP FRESH BEFORE EACH SCAN. The Active scan crashes Juice
   Shop's database, so the next scan hits a dead target ("connection refused").
3. THE PORT :3000 GOES IN THE "URL (optional)" FIELD of the scan dialog,
   NOT in the asset (the asset is just 127.0.0.1).
4. PRE-RUN THE SCAN before the panel arrives so your SQL injection is already
   on screen. Start a live scan only to show the progress bars moving.

================================================================================
ONE-TIME SETUP (already done, listed for reference)
================================================================================
- ChromeDriver 159 is at:
  C:\Tools\chromedriver-159\chromedriver-win64\chromedriver.exe
- NVIDIA API key is in:
  C:\Users\mugil\AppData\Local\VISTA\config\.env   (line: NVIDIA_API_KEY=...)
- 127.0.0.1 is already an authorized asset and an Authorized target.

================================================================================
ON THE REVIEW DAY
================================================================================

--- WINDOW 1: start Juice Shop (the target) ---

Step 1. Windows key -> type powershell -> Enter.
Step 2. Paste and Enter:
        powershell -ExecutionPolicy Bypass -File "C:\Tools\juice-shop-launch\start.ps1"
Step 3. Wait ~15 s. Open http://127.0.0.1:3000 in a browser -> Juice Shop shows.
        *** LEAVE THIS WINDOW OPEN. If it closes, Juice Shop stops. ***

--- WINDOW 2: start VISTA (so the AJAX spider works) ---

Step 4. Open a SECOND PowerShell window (Windows key -> powershell -> Enter).
Step 5. Paste and Enter (sets the driver for this session):
        $env:VISTA_CHROMEDRIVER_PATH = 'C:\Tools\chromedriver-159\chromedriver-win64\chromedriver.exe'
Step 6. Paste and Enter (launches VISTA):
        & "$env:USERPROFILE\Desktop\VISTA.exe"
        *** LEAVE THIS WINDOW OPEN TOO. ***
Step 7. Sign in with YOUR OWN NAME (not "neo" - that opens the demo workspace).

--- CHECK SETTINGS (once) ---

Step 8. Settings -> Security: 127.0.0.1/32 is in Authorized targets. (Already set.)
Step 9. Settings -> AI: Model must be  nvidia/nemotron-3.5-lightning-30b-a3b
        (older defaults like meta/llama-3.3 are retired -> HTTP 410).
        Click Test connection -> should be green. (Key already in .env.)

--- RUN THE SCAN ---

Step 10. Scanning -> Launch a scan.
Step 11. Select the 127.0.0.1 asset.
Step 12. URL (optional) field:  http://127.0.0.1:3000/     <-- THE :3000 GOES HERE
Step 13. Tick scanners: ZAP, Nuclei, nmap.  (Nikto optional - it adds noise.)
Step 14. OWASP ZAP mode: Active.
Step 15. TICK the AJAX spider (now available because of Step 5-6).
Step 16. Tick "I confirm I have permission" (shows http://127.0.0.1:3000/).
Step 17. Start scan. Let it finish (a few minutes).

Step 18. Go to Vulnerabilities. Look for HIGH "SQL Injection" near the top.
         That is your showpiece (on /rest/products/search).
         If status is "Partial" but SQL Injection is listed, you are fine - the
         Active scan just crashed Juice Shop AFTER finding it.

--- PRE-GENERATE THE AI ANALYSIS (do before the panel) ---

Step 19. Vulnerabilities -> click SQL Injection -> Open AI analysis.
         It writes a labelled (observed / inferred / speculative) explanation.
         Generate it NOW so it is ready; do not call it live.

================================================================================
IF A SCAN FAILS WITH "connection refused" / "Partial" and NO findings
================================================================================
Juice Shop crashed (the Active scan breaks its database). FIX:
  - In WINDOW 1, press Enter / re-run:
    powershell -ExecutionPolicy Bypass -File "C:\Tools\juice-shop-launch\start.ps1"
  - Confirm http://127.0.0.1:3000 loads again, then re-run the scan.

================================================================================
SAFETY NET (if anything breaks live)
================================================================================
Sign out, sign back in as:  neo
-> opens the DEMO WORKSPACE: a full console with sample findings, no backend,
   no network. Clearly labelled "illustrative demo workspace", honest to use.

================================================================================
WHAT TO SHOW THE PANEL
================================================================================
- The authorization + permission screen (refuses unlisted/internal targets).
- A scan running (progress bars) + the finished scan with 17+ findings.
- The HIGH SQL Injection, and the "Why it ranks first" panel (CVSS + EPSS).
- The AI Analysis with observed/inferred/speculative labels (advisory only).
- The audit log (every scan recorded).
- A failed/partial scan is GOOD to mention: VISTA reports errors honestly and
  marks scans "Partial" instead of faking success.

================================================================================
TALKING POINTS - "the scanners are free, why is VISTA unique?"
================================================================================
"The scanners are the ingredients; VISTA is the finished dish."
1. Runs FOUR scanners as one job and makes them cooperate (ZAP's crawl becomes
   Nuclei's target list; OpenAPI files imported and tested).
2. Merges four outputs into ONE ranked list - severity AND EPSS (real-world
   exploit probability) - so you know what to fix first.
3. Safe by design - authorization, permission every scan, internal addresses
   blocked, attack mode off by default, full audit log.
4. Explains findings honestly - observed/inferred/speculative labels, never
   auto-applies a change.
5. Measured accuracy - five documented runs on OWASP Juice Shop: a real SQL
   injection found, false positives found AND fixed, limits written down.
6. A real Windows app with an installer; the AJAX spider drives a headless
   browser for single-page apps, with safe driver detection (never downloads).

If asked "does it scan any website?": No - only assets you own or have written
permission to test. Scanning sites you don't own is illegal. That restriction
is the feature, not a limit.

Full stack: Front end React + TypeScript + Tailwind in Electron; back end
Python + Flask + SQLite; scanners Nuclei, Nikto, nmap, OWASP ZAP.
