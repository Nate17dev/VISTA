import type { AIAnalysis } from '../types';
import { minutesAgo, hoursAgo, daysAgo } from './time';

export const AI_MODEL = 'vista-analyst-v2 (demo)';

/**
 * Draft analyses produced by the correlation engine.
 * These are decision-support drafts, not verdicts — the UI marks every one
 * as requiring analyst validation before it can drive a decision.
 */
export const MOCK_AI_ANALYSES: AIAnalysis[] = [
  {
    findingId: 'fnd-1001',
    model: AI_MODEL,
    generatedAt: hoursAgo(5),
    confidence: 0.86,
    summary:
      'An authenticated user can reach an unsafe deserialization path on the report export endpoint. The service runs with database credentials in its environment, so the blast radius extends past the web tier.',
    threatInterpretation:
      'The `template` parameter is reconstructed into an object graph with no allow-list on permitted types. The 500 response exposes a ClassCastException from the resolver, which confirms the input reaches the deserializer before any validation runs. Detection stopped at that signal; nothing further was executed against the target.',
    rootCause:
      'The export feature was built to accept a caller-supplied template descriptor so that partner integrations could pass presentation settings. The descriptor was implemented as a serialized object instead of a declarative schema, and the deserializer was never constrained to a type allow-list.',
    potentialImpact:
      'Code execution in the application context of the payments tier. From there: read access to cardholder metadata held in the connected schema, credential material in the process environment, and lateral movement toward the ledger service the portal calls.',
    exploitability:
      'A public proof of concept exists for this class of defect in the affected framework version, and the endpoint needs only a low-privilege authenticated session. Treat the practical barrier as low.',
    businessContext:
      'This asset is in PCI DSS scope and carries the tier-1 label. Requirement 6.2 expects critical patches within one month; the compensating WAF rule described below does not satisfy it on its own.',
    relatedFindingIds: ['fnd-1006', 'fnd-1013'],
    references: [
      { label: 'CWE-502: Deserialization of Untrusted Data', url: 'https://cwe.mitre.org/data/definitions/502.html' },
      { label: 'NVD — CVE-2023-34040', url: 'https://nvd.nist.gov/vuln/detail/CVE-2023-34040' },
      {
        label: 'OWASP Deserialization Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html',
      },
    ],
    requiresAnalystValidation: true,
  },
  {
    findingId: 'fnd-1002',
    model: AI_MODEL,
    generatedAt: minutesAgo(36),
    confidence: 0.93,
    summary:
      'The identity provider admin console answers on 8080/tcp without the authentication layer applied on 443. This removes a boundary the rest of the identity design assumes is present.',
    threatInterpretation:
      'Envoy terminates and authenticates traffic on 443, but the container also binds 8080 directly and the network policy does not restrict it. The discovery document confirms the master realm is reachable and advertises the password grant.',
    rootCause:
      'A Helm values change added a second container port for a health-check integration. The accompanying NetworkPolicy was scoped to the namespace default rather than the identity namespace, so the port stayed reachable from outside the mesh.',
    potentialImpact:
      'Administrative access to the identity provider would allow client registration, realm policy changes and token issuance — effectively authentication for every customer-facing property in the estate.',
    exploitability:
      'No exploit is required to reach the interface. Impact then depends on credential strength and MFA on the admin realm, which VF-1009 indicates is weaker than the baseline.',
    businessContext:
      'Tier-0 asset. Any change here is in scope for the change advisory board, so remediation should be raised as an expedited change rather than applied ad hoc.',
    relatedFindingIds: ['fnd-1009', 'fnd-1022'],
    references: [
      { label: 'CWE-284: Improper Access Control', url: 'https://cwe.mitre.org/data/definitions/284.html' },
      { label: 'NIST SP 800-53 AC-3', url: 'https://csrc.nist.gov/projects/risk-management/sp800-53-controls' },
    ],
    requiresAnalystValidation: true,
  },
  {
    findingId: 'fnd-1003',
    model: AI_MODEL,
    generatedAt: daysAgo(4),
    confidence: 0.9,
    summary:
      'The reporting bucket allows anonymous listing. Object reads are denied, but the key names themselves carry customer identifiers.',
    threatInterpretation:
      'The bucket policy grants ListBucket to all principals while object-level reads remain restricted. The exposure is therefore metadata rather than content — but the metadata is itself personal data.',
    rootCause:
      'A Terraform module default enabled list access for a CDN integration that was later removed. The policy statement was never reverted because it lives in a module default rather than the environment overlay.',
    potentialImpact:
      'Enumeration of customer identifiers and reporting cadence. A later object-level policy mistake would convert this into bulk disclosure with no additional attacker effort.',
    exploitability: 'Trivial — a single unauthenticated request. No tooling or credentials needed.',
    businessContext:
      'Filenames containing customer identifiers meet the Article 4 definition of personal data, which brings this into GDPR scope and makes it reportable if content exposure follows.',
    relatedFindingIds: [],
    references: [
      { label: 'CWE-1188: Insecure Default Initialization', url: 'https://cwe.mitre.org/data/definitions/1188.html' },
      { label: 'CIS Cloud Storage Benchmark', url: 'https://www.cisecurity.org/benchmark/amazon_web_services' },
    ],
    requiresAnalystValidation: true,
  },
  {
    findingId: 'fnd-1004',
    model: AI_MODEL,
    generatedAt: hoursAgo(18),
    confidence: 0.81,
    summary:
      'The `sort` parameter reaches an ORDER BY clause by concatenation. Paired boolean requests produce a stable behavioural difference across twenty trials.',
    threatInterpretation:
      'Parameterisation was applied to the filter predicates but ORDER BY cannot be bound as a parameter in this driver, so the developer fell back to string building for that clause alone. The differential response confirms the expression is evaluated.',
    rootCause:
      'A sorting feature added after the original query layer was written. The repository method was extended with raw SQL concatenation rather than a column allow-list.',
    potentialImpact:
      'The backing service account has read access across partner and transaction schemas, so this is a path to bulk read of records the API does not otherwise expose.',
    exploitability:
      'Requires a valid partner API key, which is widely distributed. Blind extraction is slow but entirely practical with standard tooling.',
    businessContext: 'PCI DSS scope. Injection defects on in-scope systems are expected to be remediated on the critical timeline.',
    relatedFindingIds: ['fnd-1012'],
    references: [
      { label: 'CWE-89: SQL Injection', url: 'https://cwe.mitre.org/data/definitions/89.html' },
      {
        label: 'OWASP SQL Injection Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
      },
    ],
    requiresAnalystValidation: true,
  },
  {
    findingId: 'fnd-1009',
    model: AI_MODEL,
    generatedAt: minutesAgo(29),
    confidence: 0.88,
    summary:
      'The customers realm accepts unlimited credential attempts with no lockout, delay or challenge, and distinguishes unknown user from wrong password in its response.',
    threatInterpretation:
      'Brute-force protection is disabled at the realm level while the direct grant flow remains enabled. The response differential also makes account enumeration cheap, which is the precursor step for stuffing.',
    rootCause:
      'The realm was cloned from a development template where brute-force protection is intentionally off to keep test suites fast. The production overlay never re-enabled it.',
    potentialImpact:
      'Large-scale credential stuffing against customer accounts, validated offline and at speed. This degrades the value of the MFA rollout because the first factor can be confirmed independently.',
    exploitability: 'Low barrier. No exploit code, no authentication, and the endpoint is internet reachable.',
    businessContext:
      'Combined with VF-1002 and VF-1022 this forms a coherent chain on the same asset: exposed console, no lockout, long-lived refresh tokens. Prioritise the set together rather than individually.',
    relatedFindingIds: ['fnd-1002', 'fnd-1022'],
    references: [
      {
        label: 'CWE-307: Improper Restriction of Excessive Authentication Attempts',
        url: 'https://cwe.mitre.org/data/definitions/307.html',
      },
      { label: 'NIST SP 800-63B §5.2.2', url: 'https://pages.nist.gov/800-63-3/sp800-63b.html' },
    ],
    requiresAnalystValidation: true,
  },
  {
    findingId: 'fnd-1005',
    model: AI_MODEL,
    generatedAt: hoursAgo(18),
    confidence: 0.79,
    summary:
      'The metrics exporter is reachable outside the mesh and publishes internal route names, upstream hostnames and per-route error rates.',
    threatInterpretation:
      'The series labels form a live map of internal service topology. Error-rate series additionally give an outside observer feedback on whether their own traffic is causing failures.',
    rootCause:
      'The exporter listener binds 0.0.0.0 by default and the service definition exposes it at the load balancer alongside the API port.',
    potentialImpact:
      'Reconnaissance acceleration rather than direct compromise: internal hostnames, route inventory and a feedback channel.',
    exploitability: 'Trivial to read. No direct impact on confidentiality of customer data.',
    businessContext: 'Low urgency relative to the injection and identity findings, but a same-day fix at the ingress layer.',
    relatedFindingIds: ['fnd-1012'],
    references: [{ label: 'CWE-200: Exposure of Sensitive Information', url: 'https://cwe.mitre.org/data/definitions/200.html' }],
    requiresAnalystValidation: true,
  },
];

export const AI_SUGGESTED_PROMPTS = [
  'Explain this vulnerability.',
  'Why is this finding critical?',
  'Show related findings.',
  'Explain the recommended remediation.',
  'What should we fix first this week?',
  'Summarise the identity service risk for a non-technical reader.',
];

/**
 * Canned assistant replies keyed by intent. The demo assistant matches on
 * keywords; a real deployment would call /api/ai/chat instead.
 */
export const AI_CANNED_REPLIES: { match: RegExp; reply: string; citations?: { label: string; href: string }[] }[] = [
  {
    match: /what can you do|capabilities|^help\b|how do you work|who are you/i,
    reply:
      'I read the findings, scans and remediation records already in this workspace and help you reason about them.\n\n**What I am useful for.** Explaining what a finding actually means and what its evidence does and does not establish. Arguing about severity — including when I think a rating is wrong. Showing how findings relate, which is usually where the real story is. Sequencing remediation against effort and blast radius. Drafting the words for a report.\n\n**What I will not do.** Close a finding, approve a remediation, change a severity, or start a scan. Those stay with you, and everything I produce is marked as a draft for exactly that reason.\n\nAsk me about a finding reference (VF-1001 through VF-1022), an asset, or just what to do first this week.',
  },
  {
    match: /analy[sz]e|where.*(risk|concentrat)|breakdown of|look at the data/i,
    reply:
      'Reading the current dataset, the risk is concentrated rather than spread — which is the good kind of bad news.\n\n**Two assets carry it.** Customer Identity Service and Payments Web Portal hold four of the five highest-scoring findings. That means two owning teams, not seven, and one conversation each.\n\n**The identity service is one chain, not three findings.** Exposed admin console, no lockout on the token endpoint, thirty-day refresh tokens. Fixed individually they each drop a severity band; fixed together they close the path.\n\n**The weak spot is verification, not detection.** Three remediations are applied but unverified, so the posture score is not yet allowed to reflect work that has probably already landed.\n\nWorth checking against your own asset criticality weights before you act on the ordering — I am reading tags, not your business.',
    citations: [
      { label: 'Customer Identity Service', href: '#/assets/ast-003' },
      { label: 'Payments Web Portal', href: '#/assets/ast-001' },
    ],
  },
  {
    match: /\breports?\b|generate a report|export.*(pdf|html|json)/i,
    reply:
      'Four report types exist, and the useful question is who is going to read it.\n\n**Executive** — posture, direction, and the two or three things that need a decision. No finding detail. Quarterly.\n\n**Technical** — every finding with evidence, reproduction detail and the remediation plan. This is the one engineering actually works from.\n\n**Compliance** — findings mapped to control requirements with the exceptions register attached. What the auditor asks for.\n\n**Scan** — normalised scanner output as JSON, for your own tooling rather than for a person.\n\nGiven the current queue I would generate the technical report for Customer Identity Service first: it has the newest critical and nothing has been written up yet.',
    citations: [{ label: 'Reports', href: '#/reports' }],
  },
  {
    match: /^search|^find\b|show me (all|every)|which (findings|assets)|where (is|are)/i,
    reply:
      'You can search the whole workspace with the command palette — Ctrl-K, or Cmd-K on a Mac. It covers findings, assets, scans and reports in one list, so a reference like VF-1002, a hostname, or a word from a title all resolve.\n\nFor structured filtering, the Vulnerabilities screen filters by severity, CVSS band, asset, status and scanner at the same time, and the filter state is visible rather than hidden in a menu.\n\nIf you tell me what you are actually looking for — an asset, a CVE, a class of defect — I can point you at the specific records instead.',
    citations: [{ label: 'Vulnerabilities', href: '#/vulnerabilities' }],
  },
  {
    match: /first|priorit|this week|order/i,
    reply:
      'Taking the current queue as it stands, I would sequence it like this.\n\n**1 — VF-1002, exposed identity admin console.** It is the cheapest thing for an attacker to reach and it sits on the tier-0 asset. The fix is a network policy change rather than a code change, so it can move today.\n\n**2 — VF-1009, no brute-force lockout on the same realm.** Together with VF-1002 and the 30-day refresh tokens in VF-1022 this is one chain on one asset, not three unrelated items. Fixing the set closes the path properly.\n\n**3 — VF-1001, deserialization on the payments export endpoint.** Higher technical severity, but it needs an authenticated session and the change is a code change with a release cycle attached. Start the work now, expect it to land after the identity items.\n\n**4 — VF-1004, SQL injection on the partner sort parameter.** Same reasoning: real, but gated behind a partner key.\n\nThis ordering is a draft based on the finding data. Confirm the asset criticality weights match how your team actually rates these before you commit the sprint.',
    citations: [
      { label: 'VF-1002 — Identity admin console exposed', href: '#/vulnerabilities/fnd-1002' },
      { label: 'VF-1009 — No brute-force lockout', href: '#/vulnerabilities/fnd-1009' },
      { label: 'VF-1001 — Deserialization of untrusted data', href: '#/vulnerabilities/fnd-1001' },
    ],
  },
  {
    match: /related|chain|connect/i,
    reply:
      'Three findings on the Customer Identity Service describe one path rather than three separate problems.\n\n**VF-1002** puts the administration console on an unauthenticated port. **VF-1009** removes any rate limit or lockout from the token endpoint on the same realm. **VF-1022** then keeps refresh tokens valid for thirty days with no idle timeout.\n\nRead together: the interface is reachable, credentials against it can be tried without limit, and anything that works stays usable for a month. Each one alone reads as high or medium. As a chain, the identity service is the asset I would put at the top of the queue.\n\nOn the payments side, VF-1001 and VF-1013 are weakly related — the permissive CSP raises the ceiling on what an injection defect could do, but it is not part of the deserialization path.',
    citations: [
      { label: 'VF-1002', href: '#/vulnerabilities/fnd-1002' },
      { label: 'VF-1009', href: '#/vulnerabilities/fnd-1009' },
      { label: 'VF-1022', href: '#/vulnerabilities/fnd-1022' },
    ],
  },
  {
    match: /critical|why.*severe|severity/i,
    reply:
      'For VF-1001 the critical rating comes from three things holding at once.\n\n**Reachability** — the endpoint needs only a low-privilege authenticated session, and partner accounts qualify. **Impact** — the deserializer runs in the application context of a service that holds database credentials in its environment, so the ceiling is code execution rather than data disclosure. **Availability of technique** — a public proof of concept exists for this defect class in the affected framework version.\n\nThe CVSS vector (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H) scores 9.1 on that basis. What CVSS does not capture is that the asset is in PCI scope, which is why the queue places it above findings with similar numeric scores.\n\nWorth confirming yourself: whether partner accounts really can reach this route, or whether an ingress rule already restricts it. That single fact moves the rating.',
    citations: [{ label: 'VF-1001 — full finding', href: '#/vulnerabilities/fnd-1001' }],
  },
  {
    match: /remediat|fix|patch|how do (we|i)/i,
    reply:
      'The proposed fix for VF-1001 has two parts, and the order matters.\n\n**Immediate, reversible.** Add a WAF rule that rejects requests to `/api/v2/reports/export` carrying a serialized object signature in the `template` field. This buys time; it does not close the defect, and rule-based blocking of serialized payloads is routinely bypassed.\n\n**Actual fix.** Replace the object descriptor with a declarative schema — a named template identifier plus a typed options object — so nothing caller-supplied reaches a deserializer. Where the deserializer must stay, constrain it with an explicit type allow-list rather than a deny-list.\n\n**Validation.** Re-run the detection template, confirm the 500 signature is gone, and confirm the export feature still produces correct output for each existing template. Rollback is the previous container image; the WAF rule can stay in place through the rollback.\n\nThe generated patch on the remediation page is a starting point for review, not something to apply unread.',
    citations: [{ label: 'REM-2001 — remediation detail', href: '#/remediation/rem-2001' }],
  },
  {
    match: /explain|what is|describe|tell me about/i,
    reply:
      'Unsafe deserialization means the application takes data from the caller and rebuilds it directly into live objects, without first deciding which types it is willing to create.\n\nThe usual analogy: it is the difference between reading a letter and following the instructions in it. A safe parser reads the values. A deserializer that accepts arbitrary types acts on them — it constructs whatever classes the input names, and those constructors can have side effects the feature never intended.\n\nOn this endpoint the `template` parameter was designed to carry presentation settings for partner exports. Because it was implemented as a serialized object rather than a declarative schema, the input reaches the deserializer before any validation runs. The error trace in the evidence tab confirms that path.\n\nThe fix is structural rather than a filter: describe the template with a schema the application controls, and never reconstruct caller-supplied types.',
    citations: [
      { label: 'CWE-502', href: 'https://cwe.mitre.org/data/definitions/502.html' },
      { label: 'VF-1001', href: '#/vulnerabilities/fnd-1001' },
    ],
  },
  {
    match: /posture|overall|summar[iy]|how are we/i,
    reply:
      'Across the nine demo assets the posture score sits at 82. The shape of the queue matters more than the number.\n\n**Concentration.** Four of the five highest-scoring findings sit on two assets — Customer Identity Service and Payments Web Portal. That is good news operationally: two teams, not seven.\n\n**Direction.** Critical count is flat week over week, but the identity service risk trend has climbed eleven points in a fortnight, which is the line worth watching.\n\n**Throughput.** Mean time to remediate is 38 hours against a 72-hour target for critical items, so the process is keeping up with the intake.\n\nThe weak spot is verification rather than detection: three remediations are applied but unverified, which means the drop in the score is not yet evidenced.',
  },
];

export const AI_FALLBACK_REPLY =
  'I can work through the findings in the current dataset with you — severity reasoning, how findings relate to each other, what the evidence does and does not establish, and how to sequence remediation.\n\nTry asking about a specific finding reference (VF-1001 through VF-1022), about what to prioritise this week, or about the posture summary. Whatever I produce is a draft for you to check against the evidence tab rather than a conclusion to act on directly.';
