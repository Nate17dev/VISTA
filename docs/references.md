# VISTA: References

25 research papers, standards and reports behind VISTA's design, in IEEE style and grouped by topic. Each entry says where it applies in VISTA.

Every entry was checked against a publisher, proceedings, DOI or official record on 15 December 2026. Where a detail could not be confirmed (an exact DOI or page range), it is left out rather than guessed. Every one of the 25 has a free PDF, saved in [`papers/`](papers/).

---

## A. How accurate automated web scanners are

**[1]** M. Albahar, D. Alansari, and A. Jurcut, "An empirical comparison of pen-testing tools for detecting web app vulnerabilities," *Electronics*, vol. 11, no. 19, art. 2991, 2022, doi: 10.3390/electronics11192991.
> *In VISTA:* benchmarks web scanners, OWASP ZAP among them, and shows tools differ widely in what they detect. This is why VISTA runs several scanners and keeps each one's raw evidence with every finding instead of trusting a single tool.

**[2]** M. Vieira, N. Antunes, and H. Madeira, "Using web security scanners to detect vulnerabilities in web services," in *Proc. 39th IEEE/IFIP Int. Conf. Dependable Systems and Networks (DSN)*, Lisbon, Portugal, 2009.
> *In VISTA:* four scanners run against 300 web services disagreed widely. This supports VISTA running several scanners and merging their results.

**[3]** A. Doupé, M. Cova, and G. Vigna, "Why Johnny can't pentest: An analysis of black-box web vulnerability scanners," in *Proc. 7th Int. Conf. Detection of Intrusions and Malware, and Vulnerability Assessment (DIMVA)*, LNCS vol. 6201, Bonn, Germany, 2010, pp. 111–131, doi: 10.1007/978-3-642-14215-4_7.
> *In VISTA:* concluded that crawling matters as much as detection. VISTA's Juice Shop test reproduced this. The first run missed almost everything because the crawler could not see the single-page app, and that led to the discovery feature.

**[4]** J. Bau, E. Bursztein, D. Gupta, and J. C. Mitchell, "State of the art: Automated black-box web application vulnerability testing," in *Proc. IEEE Symp. Security and Privacy (S&P)*, Oakland, CA, USA, 2010, pp. 332–345, doi: 10.1109/SP.2010.27.
> *In VISTA:* stored XSS and SQL injection were the classes most tools missed. Juice Shop's SQL injection was also missed in VISTA's runs.

**[5]** N. Shimizu and M. Hashimoto, "Vulnerability management chaining: An integrated framework for efficient cybersecurity risk prioritization," *IEEE Access*, vol. 14, pp. 31407–31424, 2026, arXiv:2506.01220.
> *In VISTA:* filters by threat first (CISA KEV or EPSS), then by CVSS. This is the same principle as VISTA's priority score, which adds KEV and EPSS evidence on top of the scanner's CVSS.

**[6]** Y. Bi, J. Huang, P. Liu, and L. Wang, "Benchmarking software vulnerability detection techniques: A survey," arXiv:2303.16362, 2023.
> *In VISTA:* surveys how vulnerability detection tools are benchmarked: known-vulnerable targets, ground truth, precision and recall. This is the method behind VISTA's accuracy runs against OWASP Juice Shop.

## B. Crawling modern web applications

**[7]** A. Mesbah, A. van Deursen, and S. Lenselink, "Crawling Ajax-based web applications through dynamic analysis of user interface state changes," *ACM Trans. Web*, vol. 6, no. 1, art. 3, 2012, doi: 10.1145/2109205.2109208.
> *In VISTA:* explains why a link-following crawler fails on JavaScript-built pages. It is the case for adding a browser-driven (AJAX) crawl, the remaining step in VISTA's coverage work.

**[8]** A. Doupé, L. Cavedon, C. Kruegel, and G. Vigna, "Enemy of the state: A state-aware black-box web vulnerability scanner," in *Proc. 21st USENIX Security Symp.*, Bellevue, WA, USA, 2012, pp. 523–538.
> *In VISTA:* parts of an application only appear in certain states, for example after logging in. This explains the logic-heavy Juice Shop challenges no scanner reached.

**[9]** G. Pellegrino, C. Tschürtz, E. Bodden, and C. Rossow, "jÄk: Using dynamic analysis to crawl and test modern web applications," in *Proc. 18th Int. Symp. Research in Attacks, Intrusions, and Defenses (RAID)*, LNCS vol. 9404, Kyoto, Japan, 2015, pp. 295–316, doi: 10.1007/978-3-319-26362-5_14.
> *In VISTA:* finding URLs that JavaScript builds enlarged the tested surface by 86%. This is the same idea as VISTA passing every URL ZAP finds on to Nuclei.

**[10]** B. Eriksson, G. Pellegrino, and A. Sabelfeld, "Black Widow: Blackbox data-driven web scanning," in *Proc. IEEE Symp. Security and Privacy (S&P)*, San Francisco, CA, USA, 2021, pp. 1125–1142, doi: 10.1109/SP40001.2021.00022.
> *In VISTA:* deep crawling needs navigation modelling, traversal and state tracking. A reference point for VISTA's planned crawl improvements.

## C. Severity scoring and its limits

**[11]** P. Mell, K. Scarfone, and S. Romanosky, "Common Vulnerability Scoring System," *IEEE Security & Privacy*, vol. 4, no. 6, pp. 85–89, 2006, doi: 10.1109/MSP.2006.145.
> *In VISTA:* the origin of CVSS. VISTA shows each finding's scanner-supplied CVSS vector and score, and checks the vector before using it.

**[12]** L. Allodi and F. Massacci, "My software has a vulnerability, should I worry?," arXiv:1301.1275, 2013.
> *In VISTA:* fixing a vulnerability only because of a high CVSS score gives a negligible reduction in risk. This is why VISTA's priority score adds exploitation evidence (KEV and EPSS) on top of CVSS.

**[13]** J. M. Spring, E. Hatleback, A. Householder, A. Manion, and D. Shick, "Towards improving CVSS," Software Engineering Institute, Carnegie Mellon University, Pittsburgh, PA, USA, White Paper, 2018.
> *In VISTA:* CVSS measures technical severity, not risk. VISTA never changes a finding's severity. Context (environment, exploitation) only adjusts the separate priority score.

## D. Predicting exploitation

**[14]** M. Bozorgi, L. K. Saul, S. Savage, and G. M. Voelker, "Beyond heuristics: Learning to classify vulnerabilities and predict exploits," in *Proc. 16th ACM SIGKDD Int. Conf. Knowledge Discovery and Data Mining (KDD)*, Washington, DC, USA, 2010, pp. 105–114, doi: 10.1145/1835804.1835821.
> *In VISTA:* the early machine-learning work showing exploitation can be predicted better than with heuristic severity scores.

**[15]** C. Sabottke, O. Suciu, and T. Dumitraș, "Vulnerability disclosure in the age of social media: Exploiting Twitter for predicting real-world exploits," in *Proc. 24th USENIX Security Symp.*, Washington, DC, USA, 2015, pp. 1041–1056.
> *In VISTA:* public signals can forecast exploitation. EPSS uses this kind of signal.

**[16]** J. Jacobs, S. Romanosky, I. Adjerid, and W. Baker, "Improving vulnerability remediation through better exploit prediction," *Journal of Cybersecurity*, vol. 6, no. 1, pp. 1–12, 2020, doi: 10.1093/cybsec/tyaa015.
> *In VISTA:* showed that exploit-likelihood models fix more of what matters for the same effort. The case for weighting VISTA's priority by EPSS.

**[17]** J. Jacobs, S. Romanosky, B. Edwards, I. Adjerid, and M. Roytman, "Exploit Prediction Scoring System (EPSS)," *Digital Threats: Research and Practice*, ACM, 2021, doi: 10.1145/3436242.
> *In VISTA:* the model behind VISTA's "Exploit likelihood (FIRST EPSS)" panel. VISTA downloads the daily EPSS file into its own folder, so no CVE IDs leave the machine.

**[18]** O. Suciu, C. Nelson, Z. Lyu, T. Bao, and T. Dumitraș, "Expected exploitability: Predicting the development of functional vulnerability exploits," in *Proc. 31st USENIX Security Symp.*, Boston, MA, USA, 2022, pp. 377–394.
> *In VISTA:* exploit likelihood changes over time. This is why VISTA refreshes EPSS and flags scores older than 7 days as stale.

**[19]** J. Jacobs, S. Romanosky, O. Suciu, B. Edwards, and A. Sarabi, "Enhancing vulnerability prioritization: Data-driven exploit predictions with community-driven insights," arXiv:2302.14172, 2023.
> *In VISTA:* EPSS v3, 82% better than earlier versions. It is the current model behind the scores VISTA downloads, including the 30-day exploitation probability it shows.

## E. AI in security testing

**[20]** H. Pearce, B. Tan, B. Ahmad, R. Karri, and B. Dolan-Gavitt, "Examining zero-shot vulnerability repair with large language models," in *Proc. IEEE Symp. Security and Privacy (S&P)*, San Francisco, CA, USA, 2023, doi: 10.1109/SP46215.2023.10179420.
> *In VISTA:* LLM-generated fixes are sometimes right and sometimes subtly wrong. This is why VISTA's remediation stays advisory and is never applied automatically.

**[21]** A. Happe and J. Cito, "Getting pwn'd by AI: Penetration testing with large language models," in *Proc. 31st ACM Joint European Software Engineering Conf. and Symp. Foundations of Software Engineering (ESEC/FSE)*, San Francisco, CA, USA, 2023, pp. 2082–2086, doi: 10.1145/3611643.3613083.
> *In VISTA:* LLMs as a "sparring partner" for security testing, with a human in the loop. VISTA's AI analysis is built on this model.

**[22]** G. Deng *et al.*, "PentestGPT: Evaluating and harnessing large language models for automated penetration testing," in *Proc. 33rd USENIX Security Symp.*, Philadelphia, PA, USA, 2024, pp. 847–864.
> *In VISTA:* LLMs read tool output well but lose context across a long test. VISTA therefore ties each AI analysis to one finding's recorded evidence and labels claims as observed, inferred or speculative.

**[23]** R. Fang, R. Bindu, A. Gupta, and D. Kang, "LLM agents can autonomously exploit one-day vulnerabilities," arXiv:2404.08144, 2024.
> *In VISTA:* given CVE descriptions, AI agents exploited 87% of the known vulnerabilities in the benchmark. This raises the urgency of patching CVEs that are known and likely to be exploited, which is the ranking VISTA's KEV and EPSS weighting supports.

## F. Testing method and tools

**[24]** K. Scarfone, M. Souppaya, A. Cody, and A. Orebaugh, "Technical guide to information security testing and assessment," NIST, Gaithersburg, MD, USA, Special Publication 800-115, Sep. 2008, doi: 10.6028/NIST.SP.800-115.
> *In VISTA:* the testing method VISTA follows:
> - written authorization before any scan (VISTA's asset authorization record and confirmation)
> - defined scope (lab-target rules for internal addresses)
> - findings analysed and turned into mitigation plans

**[25]** Z. Durumeric, E. Wustrow, and J. A. Halderman, "ZMap: Fast Internet-wide scanning and its security applications," in *Proc. 22nd USENIX Security Symp.*, Washington, DC, USA, 2013, pp. 605–620.
> *In VISTA:* how a network scanner is designed and measured for accuracy, and the ethics of scanning. This is the background to VISTA's nmap stage and its rule of scanning only authorized assets and listed lab targets.


## Further reading (paywalled, replaced above by free equivalents)

- J. Fonseca, M. Vieira, and H. Madeira, "Testing and comparing web vulnerability scanning tools for SQL injection and XSS attacks," in *Proc. 13th IEEE Pacific Rim Int. Symp. Dependable Computing (PRDC)*, Melbourne, Australia, 2007, pp. 365–372, doi: 10.1109/PRDC.2007.55.
- H. Holm, T. Sommestad, J. Almroth, and M. Persson, "A quantitative evaluation of vulnerability scanning," *Information Management & Computer Security*, vol. 19, no. 4, pp. 231–247, 2011, doi: 10.1108/09685221111173058.
- N. Antunes and M. Vieira, "Assessing and comparing vulnerability detection tools for web services: Benchmarking approach and examples," *IEEE Trans. Services Computing*, vol. 8, no. 2, pp. 269–283, 2015, doi: 10.1109/TSC.2014.2310221.
- L. Allodi and F. Massacci, "Comparing vulnerability severity and exploits using case-control studies," *ACM Trans. Information and System Security*, vol. 17, no. 1, art. 1, 2014, doi: 10.1145/2630069.
- J. M. Spring, E. Hatleback, A. Householder, A. Manion, and D. Shick, "Time to change the CVSS?," *IEEE Security & Privacy*, vol. 19, no. 2, pp. 74–78, 2021, doi: 10.1109/MSEC.2020.3044475.
- G. Lyon, *Nmap Network Scanning: The Official Nmap Project Guide to Network Discovery and Security Scanning*. Sunnyvale, CA, USA: Nmap Project, 2009, ISBN: 978-0-9799587-1-7.

---

## Supporting standards and project resources (not counted above)

- FIRST, *Common Vulnerability Scoring System v3.1: Specification Document*. https://www.first.org/cvss/v3.1/specification-document
- FIRST, *Exploit Prediction Scoring System*. https://www.first.org/epss/
- CISA, *Binding Operational Directive 22-01: Reducing the Significant Risk of Known Exploited Vulnerabilities*, Nov. 2021, and the *Known Exploited Vulnerabilities Catalog*. https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- OWASP Foundation, *OWASP Top 10: 2021*. https://owasp.org/Top10/
- OWASP Foundation, *OWASP Juice Shop*, v20.5.0, used for VISTA's accuracy runs. https://github.com/juice-shop/juice-shop
- OWASP Foundation, *ZAP Automation Framework* documentation. https://www.zaproxy.org/docs/automate/automation-framework/
- ProjectDiscovery, *Nuclei* documentation. https://docs.projectdiscovery.io/tools/nuclei/
