import type { Remediation, Verification } from '../types';
import { hoursAgo, daysAgo, minutesAgo } from './time';

export const MOCK_REMEDIATIONS: Remediation[] = [
  {
    id: 'rem-2001',
    findingId: 'fnd-1001',
    findingTitle: 'Deserialization of untrusted data in report export endpoint',
    assetId: 'ast-001',
    assetName: 'Payments Web Portal',
    severity: 'critical',
    status: 'pending-approval',
    summary:
      'Replace the caller-supplied serialized template with a declarative schema and constrain the deserializer to an explicit type allow-list.',
    problem:
      'The report export endpoint reconstructs a caller-supplied object graph with no restriction on permitted types, so input reaches the deserializer before any validation runs.',
    rootCause:
      'The template descriptor was implemented as a serialized object to support partner presentation settings. No type allow-list was applied, and the pattern was copied into two further internal endpoints.',
    recommendedFix:
      'Introduce a named-template identifier plus a typed options object validated against a schema the application owns. Where deserialization must remain, register an explicit allow-list of permitted classes and reject everything else. Apply the temporary WAF rule first so the window is covered while the code change goes through release.',
    patch: {
      language: 'java',
      filename: 'TemplateResolver.java',
      content: `// BEFORE — caller controls which types are constructed
public ReportTemplate resolve(String templatePayload) {
    ObjectInputStream in = new ObjectInputStream(
        new ByteArrayInputStream(Base64.getDecoder().decode(templatePayload)));
    return (ReportTemplate) in.readObject();          // unrestricted
}

// AFTER — application owns the schema; nothing caller-supplied is instantiated
public ReportTemplate resolve(TemplateRequest request) {
    TemplateId id = TemplateId.parse(request.templateId())   // enum, not a class name
        .orElseThrow(() -> new UnknownTemplateException(request.templateId()));

    TemplateOptions options = optionsValidator.validate(request.options());

    return templateRegistry.get(id).withOptions(options);
}

// Where a binary format is unavoidable, constrain the object filter explicitly:
ObjectInputFilter filter = ObjectInputFilter.Config.createFilter(
    "com.demo.report.TemplateOptions;java.base/java.lang.*;!*");
in.setObjectInputFilter(filter);`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Re-run detection template',
        detail:
          'Execute the CVE-2023-34040 Nuclei template against the export endpoint and confirm no match and no ClassCastException signature.',
      },
      {
        order: 2,
        title: 'Functional regression',
        detail: 'Generate one export per registered template and diff against the pre-change golden files.',
      },
      {
        order: 3,
        title: 'Negative test',
        detail: 'Submit an unknown template identifier and confirm a 400 response with no stack trace in the body.',
      },
      {
        order: 4,
        title: 'Confirm WAF rule still in place',
        detail: 'The temporary rule stays until verification passes, then is retired through the same change record.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Redeploy previous image',
        detail: 'payments-portal:2026.09.02-b41 is the last build before this change and is retained in the registry.',
      },
      {
        order: 2,
        title: 'Keep the WAF rule active',
        detail: 'Rolling back the code does not roll back the temporary rule; it must remain until a corrected build ships.',
      },
      {
        order: 3,
        title: 'Re-open the finding',
        detail: 'Move VF-1001 back to in-remediation and notify the on-call security engineer.',
      },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: '1–2 engineering days plus release window',
    createdAt: hoursAgo(4),
    generatedByAI: true,
  },
  {
    id: 'rem-2002',
    findingId: 'fnd-1002',
    findingTitle: 'Identity provider admin console exposed on unauthenticated port',
    assetId: 'ast-003',
    assetName: 'Customer Identity Service',
    severity: 'critical',
    status: 'recommended',
    summary: 'Scope the NetworkPolicy to the identity namespace and stop binding the admin port outside the mesh.',
    problem: 'Port 8080 serves the administration console without the authentication layer that Envoy applies on 443.',
    rootCause:
      'A Helm values change added a container port for a health-check integration; the NetworkPolicy was written against the default namespace rather than the identity namespace.',
    recommendedFix:
      'Correct the NetworkPolicy selector so ingress to 8080 is restricted to the health-check service account, and set the admin console hostname so the console refuses requests arriving on the wrong host.',
    patch: {
      language: 'yaml',
      filename: 'identity-networkpolicy.yaml',
      content: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: identity-admin-restrict
  namespace: identity            # was: default — the reason the rule never applied
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: keycloak
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app.kubernetes.io/name: health-probe
      ports:
        - protocol: TCP
          port: 8080
---
# Console additionally refuses requests that did not arrive via the admin hostname
env:
  - name: KC_HOSTNAME_ADMIN
    value: id-admin.internal.vista-demo.internal
  - name: KC_HTTP_ENABLED
    value: "false"`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Confirm port state',
        detail: 'Re-run the port discovery phase and confirm 8080/tcp is filtered from outside the mesh.',
      },
      {
        order: 2,
        title: 'Health probe still green',
        detail: 'Confirm the health-check integration continues to succeed from its own service account.',
      },
      {
        order: 3,
        title: 'Admin access via approved path',
        detail: 'Confirm administrators can still reach the console through the authenticated 443 path.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Revert the policy manifest',
        detail: 'Re-apply the previous NetworkPolicy from the GitOps repository at the prior commit.',
      },
      {
        order: 2,
        title: 'Restore environment variables',
        detail: 'KC_HTTP_ENABLED returns to true only if the health probe cannot be repointed in time.',
      },
    ],
    impact: 'high',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: '2–4 hours, expedited change',
    createdAt: minutesAgo(30),
    generatedByAI: true,
  },
  {
    id: 'rem-2003',
    findingId: 'fnd-1003',
    findingTitle: 'Object storage bucket permits public list operations',
    assetId: 'ast-007',
    assetName: 'Reporting Object Store',
    severity: 'critical',
    status: 'verification-required',
    summary:
      'Remove the all-principals ListBucket grant in the Terraform module default and enable public-access blocking at the account level.',
    problem:
      'The bucket policy grants ListBucket to all principals, making object keys — which contain customer identifiers — enumerable without credentials.',
    rootCause:
      'A Terraform module default retained list access for a CDN integration that was decommissioned. The value lives in the module rather than the environment overlay, so no environment change reverted it.',
    recommendedFix:
      'Delete the public statement from the module default, pin public-access blocking on the bucket, and add a policy test so the pattern cannot return.',
    patch: {
      language: 'hcl',
      filename: 'modules/report-bucket/main.tf',
      content: `# REMOVED — module default left over from the decommissioned CDN integration
# statement {
#   effect     = "Allow"
#   principals { type = "*" identifiers = ["*"] }
#   actions    = ["s3:ListBucket"]
#   resources  = [aws_s3_bucket.reports.arn]
# }

resource "aws_s3_bucket_public_access_block" "reports" {
  bucket                  = aws_s3_bucket.reports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Guard: the plan fails if a public principal is reintroduced
check "no_public_principals" {
  assert {
    condition     = !can(regex("\\"Principal\\"\\\\s*:\\\\s*\\"\\\\*\\"", data.aws_iam_policy_document.reports.json))
    error_message = "Report bucket policy must not grant access to all principals."
  }
}`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Anonymous list returns denied',
        detail: 'Confirm an unauthenticated list request returns AccessDenied rather than a key listing.',
      },
      {
        order: 2,
        title: 'Authorised readers unaffected',
        detail: 'Confirm the reporting service role can still list and read as expected.',
      },
      {
        order: 3,
        title: 'Policy guard active',
        detail: 'Confirm the plan-time check fails when a public principal is reintroduced.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Revert the module version',
        detail: 'Pin the previous module release and re-apply. Public access blocking should remain enabled regardless.',
      },
      {
        order: 2,
        title: 'Escalate before restoring public list',
        detail: 'Restoring the grant requires a documented business justification and data-protection sign-off.',
      },
    ],
    impact: 'low',
    requiresApproval: true,
    requiresRestart: false,
    estimatedEffort: '1 hour',
    createdAt: daysAgo(4),
    approvedBy: 'M. Rahman',
    approvedAt: daysAgo(3),
    appliedAt: hoursAgo(9),
    generatedByAI: true,
  },
  {
    id: 'rem-2004',
    findingId: 'fnd-1004',
    findingTitle: 'SQL injection in partner search filter',
    assetId: 'ast-002',
    assetName: 'Core Banking API',
    severity: 'critical',
    status: 'approved',
    summary: 'Replace ORDER BY string concatenation with a column allow-list mapped to bound identifiers.',
    problem:
      'The `sort` query parameter is concatenated into an ORDER BY clause because the driver cannot bind an ordering expression as a parameter.',
    rootCause:
      'A sorting feature added after the query layer was written. The repository method was extended with raw concatenation rather than a validated column map.',
    recommendedFix:
      'Map the caller-supplied sort key through a fixed dictionary of permitted columns and directions. Reject anything not in the dictionary with a 400 rather than falling back to a default silently.',
    patch: {
      language: 'java',
      filename: 'PartnerRepository.java',
      content: `// BEFORE — caller text reaches the SQL string
String sql = "SELECT * FROM partners WHERE tenant_id = ? ORDER BY " + sort;

// AFTER — caller chooses a key; the application owns the SQL
private static final Map<String, String> SORTABLE = Map.of(
    "name",       "p.display_name",
    "created",    "p.created_at",
    "status",     "p.status",
    "risk",       "p.risk_score");

public List<Partner> search(UUID tenantId, String sortKey, SortDirection dir) {
    String column = SORTABLE.get(sortKey);
    if (column == null) {
        throw new BadRequestException("Unsupported sort key: " + sortKey);
    }
    String sql = "SELECT * FROM partners WHERE tenant_id = ? ORDER BY "
               + column + " " + dir.sqlKeyword();   // both from closed sets
    return jdbc.query(sql, partnerMapper, tenantId);
}`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Paired boolean test',
        detail: 'Re-run the twenty paired true/false requests and confirm identical responses for both.',
      },
      { order: 2, title: 'Rejection path', detail: 'Confirm an unsupported sort key returns 400 with no stack trace.' },
      { order: 3, title: 'Sort correctness', detail: 'Confirm each supported key still orders results as the partner UI expects.' },
      {
        order: 4,
        title: 'Audit sibling queries',
        detail: 'Grep the repository layer for the same concatenation pattern; three call sites were identified during triage.',
      },
    ],
    rollbackPlan: [
      { order: 1, title: 'Revert the service build', detail: 'core-banking-api:2026.09.10-c17 is the previous release.' },
      {
        order: 2,
        title: 'Apply the interim WAF rule',
        detail:
          'If rollback is required, block non-alphabetic values in the sort parameter at the gateway until a corrected build ships.',
      },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: '4–6 hours',
    createdAt: hoursAgo(17),
    approvedBy: 'Nate A.',
    approvedAt: hoursAgo(12),
    generatedByAI: true,
  },
  {
    id: 'rem-2005',
    findingId: 'fnd-1005',
    findingTitle: 'Prometheus metrics endpoint exposed without authentication',
    assetId: 'ast-002',
    assetName: 'Core Banking API',
    severity: 'high',
    status: 'recommended',
    summary: 'Bind the exporter to the pod network only and remove port 9090 from the public service definition.',
    problem: 'The metrics exporter listens on all interfaces and is published at the load balancer alongside the API port.',
    rootCause:
      'Default listener binding plus a service definition that enumerates every container port rather than only the API port.',
    recommendedFix:
      'Bind the exporter to the pod IP, drop 9090 from the Service, and let the scrape happen inside the mesh with mTLS.',
    patch: {
      language: 'yaml',
      filename: 'core-api-service.yaml',
      content: `apiVersion: v1
kind: Service
metadata:
  name: core-banking-api
spec:
  type: LoadBalancer
  ports:
    - name: https
      port: 443
      targetPort: 8443
    # - name: metrics      # removed from the public service
    #   port: 9090
---
# Exporter binds the pod IP rather than 0.0.0.0
args:
  - --web.listen-address=$(POD_IP):9090`,
    },
    validationSteps: [
      { order: 1, title: 'External request fails', detail: 'Confirm 9090/tcp is no longer reachable from outside the cluster.' },
      {
        order: 2,
        title: 'Scrape still succeeds',
        detail: 'Confirm the in-mesh Prometheus target remains up and series continuity is unbroken.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Restore the service port',
        detail: 'Re-add the metrics port from the previous manifest if the scrape cannot be repointed in time.',
      },
    ],
    impact: 'low',
    requiresApproval: false,
    requiresRestart: true,
    estimatedEffort: '1 hour',
    createdAt: hoursAgo(18),
    generatedByAI: true,
  },
  {
    id: 'rem-2006',
    findingId: 'fnd-1006',
    findingTitle: 'Outdated nginx build with known request smuggling issue',
    assetId: 'ast-001',
    assetName: 'Payments Web Portal',
    severity: 'high',
    status: 'recommended',
    summary: 'Move the edge to the current nginx stable branch and suppress version disclosure while the upgrade is scheduled.',
    problem:
      'The edge advertises nginx 1.22.1, a branch affected by an error_page redirect handling defect that permits request splitting.',
    rootCause:
      'The base image is pinned to a branch that stopped receiving backports; the pin was never revisited after the platform upgrade.',
    recommendedFix:
      'Rebuild the edge image against the current stable branch, keep the pin explicit, and add the image to the monthly base-image refresh job.',
    patch: {
      language: 'dockerfile',
      filename: 'edge/Dockerfile',
      content: `# BEFORE
# FROM nginx:1.22.1-alpine

# AFTER — current stable branch, explicit pin, refreshed monthly
FROM nginx:1.27.2-alpine

# Suppress version disclosure regardless of branch (addresses VF-1018 as well)
RUN printf 'server_tokens off;\\n' > /etc/nginx/conf.d/00-hardening.conf`,
    },
    validationSteps: [
      { order: 1, title: 'Banner check', detail: 'Confirm the Server header no longer discloses a version string.' },
      {
        order: 2,
        title: 'Error page behaviour',
        detail: 'Confirm the 401 error_page redirect still renders correctly after the branch change.',
      },
      {
        order: 3,
        title: 'Cache integrity',
        detail: 'Confirm no cache entries are shared across differing request framings after the upgrade.',
      },
    ],
    rollbackPlan: [
      { order: 1, title: 'Revert the image tag', detail: 'The previous edge image remains in the registry for 90 days.' },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: 'Half a day including regression',
    createdAt: hoursAgo(4),
    generatedByAI: false,
  },
  {
    id: 'rem-2007',
    findingId: 'fnd-1007',
    findingTitle: 'SSH service offers deprecated key exchange algorithms',
    assetId: 'ast-006',
    assetName: 'Edge Gateway 01',
    severity: 'high',
    status: 'applied',
    summary: 'Restrict the offered key exchange and MAC algorithms to the current cryptographic baseline.',
    problem: 'OpenSSH 7.4 negotiates diffie-hellman-group1-sha1 and offers hmac-sha1, both below baseline.',
    rootCause:
      'Appliance default configuration; the hardening baseline was applied to server estates but never to network appliances.',
    recommendedFix:
      'Apply the explicit algorithm list, then schedule the appliance firmware upgrade so a current OpenSSH build carries the defaults.',
    patch: {
      language: 'ini',
      filename: '/etc/ssh/sshd_config.d/10-hardening.conf',
      content: `KexAlgorithms curve25519-sha256,curve25519-sha256@libssh.org,diffie-hellman-group16-sha512
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
HostKeyAlgorithms ssh-ed25519,rsa-sha2-512
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com

# Confirm at least one current admin client negotiates successfully
# BEFORE restarting sshd — an existing session should be kept open.`,
    },
    validationSteps: [
      { order: 1, title: 'Re-run algorithm enumeration', detail: 'Confirm no SHA-1 based key exchange or MAC is offered.' },
      {
        order: 2,
        title: 'Admin client compatibility',
        detail: 'Confirm each approved jump host negotiates successfully before the existing session is closed.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Keep a session open',
        detail:
          'The change is applied with an existing session held open; removing the drop-in file and reloading restores the previous set.',
      },
      {
        order: 2,
        title: 'Console fallback',
        detail: 'Out-of-band console access is the recovery path if all SSH sessions are lost.',
      },
    ],
    impact: 'high',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: '2 hours in a maintenance window',
    createdAt: daysAgo(2),
    approvedBy: 'K. Osei',
    approvedAt: daysAgo(1.5),
    appliedAt: daysAgo(1),
    generatedByAI: false,
  },
  {
    id: 'rem-2008',
    findingId: 'fnd-1008',
    findingTitle: 'Session cookie issued without Secure and SameSite attributes',
    assetId: 'ast-001',
    assetName: 'Payments Web Portal',
    severity: 'high',
    status: 'pending-approval',
    summary: 'Set Secure and SameSite=Lax on the session cookie, with a staged rollout to catch embedded partner flows.',
    problem: 'The session cookie is issued with HttpOnly but without Secure and without an explicit SameSite policy.',
    rootCause: 'The cookie is built by a helper written before the TLS-everywhere migration; the defaults were never revisited.',
    recommendedFix:
      'Set both attributes in the session configuration. Stage the SameSite change behind a flag for one release so any partner iframe flow that depends on cross-site cookie delivery is identified before enforcement.',
    patch: {
      language: 'typescript',
      filename: 'src/server/session.ts',
      content: `// BEFORE
// res.cookie('VISTA_SESSION', token, { httpOnly: true, path: '/' });

// AFTER
res.cookie('VISTA_SESSION', token, {
  httpOnly: true,
  secure: true,                      // never sent over plaintext
  sameSite: flags.strictSameSite ? 'strict' : 'lax',
  path: '/',
  maxAge: 12 * 60 * 60 * 1000,       // matches the 12h session baseline
});`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Header inspection',
        detail: 'Confirm Set-Cookie carries Secure, HttpOnly and SameSite on every auth response.',
      },
      {
        order: 2,
        title: 'Partner iframe regression',
        detail: 'Exercise the two embedded partner flows and confirm sessions are still established.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Disable the flag',
        detail: 'strictSameSite is runtime-configurable; Secure stays on regardless of the flag state.',
      },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: false,
    estimatedEffort: '3 hours plus one release cycle of staged rollout',
    createdAt: hoursAgo(3),
    generatedByAI: true,
  },
  {
    id: 'rem-2009',
    findingId: 'fnd-1009',
    findingTitle: 'Identity provider allows direct grant with no brute-force lockout',
    assetId: 'ast-003',
    assetName: 'Customer Identity Service',
    severity: 'high',
    status: 'recommended',
    summary: 'Enable brute-force detection on the customers realm and make the failure response uniform.',
    problem:
      'The realm accepts unlimited credential attempts with no delay or lockout, and its response distinguishes unknown user from wrong password.',
    rootCause:
      'The realm was cloned from a development template where brute-force protection is off to keep test suites fast. The production overlay never re-enabled it.',
    recommendedFix:
      'Turn on brute-force detection with progressive delay, and normalise the error response so enumeration is not possible from the response alone.',
    patch: {
      language: 'json',
      filename: 'realm-customers.json',
      content: `{
  "bruteForceProtected": true,
  "permanentLockout": false,
  "failureFactor": 8,
  "waitIncrementSeconds": 60,
  "maxFailureWaitSeconds": 900,
  "quickLoginCheckMilliSeconds": 1000,
  "minimumQuickLoginWaitSeconds": 60,

  "attributes": {
    "uniformInvalidCredentialsResponse": "true"
  }
}`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Lockout engages',
        detail: 'Confirm repeated failures against a disposable test account trigger progressive delay.',
      },
      {
        order: 2,
        title: 'Response uniformity',
        detail: 'Confirm unknown-user and wrong-password paths return identical bodies and timing within tolerance.',
      },
      {
        order: 3,
        title: 'Legitimate retry unaffected',
        detail: 'Confirm a user who mistypes twice then succeeds is not locked out.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Revert realm settings',
        detail: 'Realm configuration is exported before the change and can be re-imported without a restart.',
      },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: false,
    estimatedEffort: '2 hours',
    createdAt: minutesAgo(25),
    generatedByAI: true,
  },
  {
    id: 'rem-2010',
    findingId: 'fnd-1011',
    findingTitle: 'Strict-Transport-Security header missing on apex domain',
    assetId: 'ast-005',
    assetName: 'vista-demo.internal',
    severity: 'medium',
    status: 'approved',
    summary: 'Add HSTS at the apex with a staged max-age before submitting for preload.',
    problem: 'The apex domain responds without a Strict-Transport-Security header, so there is no estate-wide guarantee.',
    rootCause:
      'The header was added per-subdomain during the TLS migration; the apex was served from a different edge configuration and was missed.',
    recommendedFix: 'Add the header with a short max-age, confirm no subdomain breaks, raise to one year, then submit for preload.',
    patch: {
      language: 'nginx',
      filename: 'edge/apex.conf',
      content: `# Stage 1 (this change): short max-age, no preload yet
add_header Strict-Transport-Security "max-age=86400; includeSubDomains" always;

# Stage 2 (after 7 quiet days): full term, then submit to the preload list
# add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;`,
    },
    validationSteps: [
      { order: 1, title: 'Header present', detail: 'Confirm the header is returned on the apex and on a redirect response.' },
      {
        order: 2,
        title: 'Subdomain sweep',
        detail: 'Confirm every subdomain in the inventory serves valid TLS before includeSubDomains reaches full term.',
      },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Remove the header',
        detail:
          'Removal is effective for new visitors only; existing clients honour the max-age already issued, which is why stage 1 uses 24 hours.',
      },
    ],
    impact: 'low',
    requiresApproval: true,
    requiresRestart: false,
    estimatedEffort: '1 hour plus a 7-day observation window',
    createdAt: hoursAgo(22),
    approvedBy: 'Nate A.',
    approvedAt: hoursAgo(20),
    generatedByAI: false,
  },
  {
    id: 'rem-2011',
    findingId: 'fnd-1013',
    findingTitle: 'Content-Security-Policy allows inline script execution',
    assetId: 'ast-001',
    assetName: 'Payments Web Portal',
    severity: 'medium',
    status: 'recommended',
    summary: "Replace 'unsafe-inline' with per-response nonces, rolling out in report-only mode first.",
    problem: "script-src includes 'unsafe-inline', which removes the protection CSP is there to provide.",
    rootCause: 'Three inline bootstrap scripts in the server-rendered shell were never moved to external files or given nonces.',
    recommendedFix:
      'Emit a per-response nonce, attach it to the three bootstrap scripts, and run the policy in report-only mode for one release before enforcing.',
    patch: {
      language: 'nginx',
      filename: 'edge/csp.conf',
      content: `# Stage 1 — observe without breaking anything
add_header Content-Security-Policy-Report-Only
  "default-src 'self'; script-src 'self' 'nonce-$request_id'; style-src 'self'; report-uri /csp-report" always;

# Stage 2 — enforce once the report endpoint is quiet for a full release
# add_header Content-Security-Policy
#   "default-src 'self'; script-src 'self' 'nonce-$request_id'; style-src 'self'" always;`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Report endpoint quiet',
        detail: 'Confirm no violation reports for the three bootstrap scripts across a full release cycle.',
      },
      { order: 2, title: 'Nonce uniqueness', detail: 'Confirm the nonce differs per response and is never cached.' },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Return to report-only',
        detail: 'Enforcement and report-only are separate headers; reverting is a one-line configuration change.',
      },
    ],
    impact: 'low',
    requiresApproval: false,
    requiresRestart: false,
    estimatedEffort: '1 day plus one observation release',
    createdAt: hoursAgo(4),
    generatedByAI: true,
  },
  {
    id: 'rem-2012',
    findingId: 'fnd-1014',
    findingTitle: 'SNMP service responds to default community string',
    assetId: 'ast-006',
    assetName: 'Edge Gateway 01',
    severity: 'medium',
    status: 'pending-approval',
    summary: 'Move the appliance to SNMPv3 with authentication and privacy, and restrict the listener to the management network.',
    problem: 'The gateway answers SNMPv2c queries using a default read community string.',
    rootCause: 'Appliance shipped defaults; the monitoring integration was configured against v2c and never migrated.',
    recommendedFix:
      'Create an SNMPv3 user with authPriv, repoint the monitoring integration, then disable v2c entirely and bind the listener to the management interface.',
    patch: {
      language: 'ini',
      filename: 'snmpd.conf',
      content: `# v2c disabled entirely — no community string remains valid
# rocommunity <default>  <- removed

createUser vista-monitor SHA-256 <auth-passphrase> AES <priv-passphrase>
rouser     vista-monitor authPriv

agentAddress udp:10.20.0.14:161     # management interface only

# Passphrases are supplied by the secret store at provisioning time and are
# never written into this file in source control.`,
    },
    validationSteps: [
      { order: 1, title: 'v2c refused', detail: 'Confirm a v2c query with the former community string returns no response.' },
      {
        order: 2,
        title: 'v3 polling healthy',
        detail: 'Confirm the monitoring platform continues to collect the interface and system tables.',
      },
      { order: 3, title: 'Listener scope', detail: 'Confirm 161/udp is unreachable from outside the management network.' },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Restore prior config',
        detail: 'The appliance configuration is exported before the change; restore and reload.',
      },
      {
        order: 2,
        title: 'Do not restore the default community',
        detail:
          'If v2c must be temporarily restored, use a generated community string scoped to the management network, never the default.',
      },
    ],
    impact: 'moderate',
    requiresApproval: true,
    requiresRestart: true,
    estimatedEffort: '3 hours in a maintenance window',
    createdAt: daysAgo(2),
    generatedByAI: false,
  },
  {
    id: 'rem-2013',
    findingId: 'fnd-1017',
    findingTitle: 'CORS policy reflects arbitrary Origin with credentials allowed',
    assetId: 'ast-004',
    assetName: 'Partner Portal (Staging)',
    severity: 'high',
    status: 'rejected',
    summary: 'Replace origin reflection with an explicit allow-list of partner origins.',
    problem: 'The application echoes the request Origin and allows credentials, so any origin can read authenticated responses.',
    rootCause:
      'Origin reflection was added to unblock local partner development and shipped to staging with the rest of the branch.',
    recommendedFix:
      'Resolve the Origin against a configured allow-list and omit the header entirely when there is no match. Keep credentials allowed only for matched origins.',
    patch: {
      language: 'typescript',
      filename: 'src/server/cors.ts',
      content: `// BEFORE — reflects whatever the caller sends
// res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*');

// AFTER — closed set, credentials only for a match
const ALLOWED = new Set(config.partnerOrigins);   // from configuration, not from the request

const origin = req.headers.origin;
if (origin && ALLOWED.has(origin)) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');                // keep caches honest
}
// No match: no CORS headers at all.`,
    },
    validationSteps: [
      {
        order: 1,
        title: 'Unlisted origin blocked',
        detail: 'Confirm an unlisted origin receives no Access-Control-Allow-Origin header.',
      },
      {
        order: 2,
        title: 'Listed origin works',
        detail: 'Confirm each configured partner origin still completes an authenticated request.',
      },
    ],
    rollbackPlan: [
      { order: 1, title: 'Revert the middleware', detail: 'Single-file change; revert restores prior behaviour immediately.' },
    ],
    impact: 'low',
    requiresApproval: true,
    requiresRestart: false,
    estimatedEffort: '2 hours',
    createdAt: daysAgo(2),
    approvedBy: 'A. Silva',
    approvedAt: daysAgo(1),
    generatedByAI: true,
  },
  {
    id: 'rem-2014',
    findingId: 'fnd-1020',
    findingTitle: 'Deprecated TLS 1.1 still negotiable on staging edge',
    assetId: 'ast-004',
    assetName: 'Partner Portal (Staging)',
    severity: 'low',
    status: 'verified',
    summary: 'Align the staging edge protocol list with production — TLS 1.2 and 1.3 only.',
    problem: 'TLS 1.1 remained enabled on the staging edge after the production cutover.',
    rootCause: 'The staging edge configuration was not included in the cutover change record.',
    recommendedFix: 'Set the protocol list explicitly and add the staging edge to the configuration drift check.',
    patch: {
      language: 'nginx',
      filename: 'edge/staging-tls.conf',
      content: `ssl_protocols TLSv1.2 TLSv1.3;
ssl_prefer_server_ciphers off;
ssl_ciphers ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305;`,
    },
    validationSteps: [
      { order: 1, title: 'Protocol enumeration', detail: 'Confirm TLS 1.1 handshakes are refused and 1.2/1.3 succeed.' },
      { order: 2, title: 'Partner client check', detail: 'Confirm the two oldest partner integrations still connect.' },
    ],
    rollbackPlan: [
      {
        order: 1,
        title: 'Restore prior protocol list',
        detail: 'Only if a partner integration is found to require 1.1, with an expiry date attached to the exception.',
      },
    ],
    impact: 'low',
    requiresApproval: false,
    requiresRestart: false,
    estimatedEffort: '30 minutes',
    createdAt: daysAgo(9),
    approvedBy: 'A. Silva',
    approvedAt: daysAgo(8),
    appliedAt: daysAgo(3),
    generatedByAI: false,
  },
];

export const MOCK_VERIFICATIONS: Verification[] = [
  {
    id: 'ver-3001',
    findingId: 'fnd-1003',
    findingTitle: 'Object storage bucket permits public list operations',
    remediationId: 'rem-2003',
    assetId: 'ast-007',
    assetName: 'Reporting Object Store',
    severity: 'critical',
    result: 'pending',
    rescanId: null,
    requestedAt: hoursAgo(9),
    completedAt: null,
    before: {
      severity: 'critical',
      cvss: 8.6,
      status: 'Anonymous ListBucket succeeded',
      evidence:
        '<ListBucketResult>\n  <Name>reports-bucket</Name>\n  <KeyCount>2</KeyCount>\n  <Contents><Key>exec/2026-Q1-summary-<redacted>.pdf</Key></Contents>\n</ListBucketResult>',
    },
    after: {
      severity: null,
      cvss: null,
      status: 'Awaiting re-scan',
      evidence: 'Re-scan queued behind the running deep scan on ast-003. No post-change evidence collected yet.',
    },
    steps: [
      { id: 's1', label: 'Finding confirmed', state: 'complete', at: daysAgo(4) },
      { id: 's2', label: 'Remediation approved', state: 'complete', at: daysAgo(3) },
      { id: 's3', label: 'Change applied', state: 'complete', at: hoursAgo(9) },
      { id: 's4', label: 'Re-scan', state: 'active' },
      { id: 's5', label: 'Result recorded', state: 'pending' },
    ],
    notes:
      'Applied via the GitOps pipeline at 08:14. Verification re-scan is queued and will run against the same detection template used for the original finding.',
  },
  {
    id: 'ver-3002',
    findingId: 'fnd-1020',
    findingTitle: 'Deprecated TLS 1.1 still negotiable on staging edge',
    remediationId: 'rem-2014',
    assetId: 'ast-004',
    assetName: 'Partner Portal (Staging)',
    severity: 'low',
    result: 'fixed',
    rescanId: 'scn-000117',
    requestedAt: daysAgo(3),
    completedAt: daysAgo(2),
    before: {
      severity: 'low',
      cvss: 3.7,
      status: 'TLSv1.1 accepted',
      evidence: 'TLSv1.1: enabled\nTLSv1.2: enabled\nTLSv1.3: enabled',
    },
    after: {
      severity: null,
      cvss: null,
      status: 'TLSv1.1 refused',
      evidence: 'TLSv1.1: connection refused by server\nTLSv1.2: enabled\nTLSv1.3: enabled',
    },
    steps: [
      { id: 's1', label: 'Finding confirmed', state: 'complete', at: daysAgo(9) },
      { id: 's2', label: 'Remediation approved', state: 'complete', at: daysAgo(8) },
      { id: 's3', label: 'Change applied', state: 'complete', at: daysAgo(3) },
      { id: 's4', label: 'Re-scan', state: 'complete', at: daysAgo(2) },
      { id: 's5', label: 'Result recorded', state: 'complete', at: daysAgo(2) },
    ],
    notes: 'Both legacy partner integrations reconnected successfully on TLS 1.2. Finding closed as resolved.',
  },
  {
    id: 'ver-3003',
    findingId: 'fnd-1007',
    findingTitle: 'SSH service offers deprecated key exchange algorithms',
    remediationId: 'rem-2007',
    assetId: 'ast-006',
    assetName: 'Edge Gateway 01',
    severity: 'high',
    result: 'partially-resolved',
    rescanId: 'scn-000115',
    requestedAt: daysAgo(1),
    completedAt: hoursAgo(16),
    before: {
      severity: 'high',
      cvss: 7.2,
      status: 'SHA-1 key exchange and MAC offered',
      evidence: 'kex: diffie-hellman-group1-sha1 (weak)\nmac: hmac-sha1 (weak)',
    },
    after: {
      severity: 'medium',
      cvss: 5.3,
      status: 'Key exchange corrected; one legacy MAC still offered',
      evidence: 'kex: curve25519-sha256 only — resolved\nmac: hmac-sha2-256-etm, hmac-sha1 — hmac-sha1 still present',
    },
    steps: [
      { id: 's1', label: 'Finding confirmed', state: 'complete', at: daysAgo(3) },
      { id: 's2', label: 'Remediation approved', state: 'complete', at: daysAgo(1.5) },
      { id: 's3', label: 'Change applied', state: 'complete', at: daysAgo(1) },
      { id: 's4', label: 'Re-scan', state: 'complete', at: hoursAgo(16) },
      { id: 's5', label: 'Result recorded', state: 'complete', at: hoursAgo(16) },
    ],
    notes:
      'The drop-in file was applied but the appliance merges rather than replaces the MAC list, so hmac-sha1 survives. Severity lowered to medium; a follow-up change is required to set the list explicitly at the appliance layer.',
  },
  {
    id: 'ver-3004',
    findingId: 'fnd-1017',
    findingTitle: 'CORS policy reflects arbitrary Origin with credentials allowed',
    remediationId: 'rem-2013',
    assetId: 'ast-004',
    assetName: 'Partner Portal (Staging)',
    severity: 'high',
    result: 'verification-failed',
    rescanId: 'scn-000117',
    requestedAt: daysAgo(1),
    completedAt: hoursAgo(21),
    before: {
      severity: 'high',
      cvss: 7.4,
      status: 'Arbitrary origin reflected with credentials',
      evidence: 'Access-Control-Allow-Origin: https://unrelated.example\nAccess-Control-Allow-Credentials: true',
    },
    after: {
      severity: null,
      cvss: null,
      status: 'Verification could not complete',
      evidence:
        'Re-scan aborted: staging environment returned 503 for 14 consecutive requests during the verification window. No conclusion can be drawn about the fix.',
    },
    steps: [
      { id: 's1', label: 'Finding confirmed', state: 'complete', at: daysAgo(2) },
      { id: 's2', label: 'Remediation approved', state: 'complete', at: daysAgo(1) },
      { id: 's3', label: 'Change applied', state: 'failed', at: hoursAgo(23) },
      { id: 's4', label: 'Re-scan', state: 'failed', at: hoursAgo(21) },
      { id: 's5', label: 'Result recorded', state: 'complete', at: hoursAgo(21) },
    ],
    notes:
      'The deployment was rolled back by the platform team mid-verification because of an unrelated incident, so the change under test was not in place. Remediation was returned to rejected pending redeployment. This is a process failure, not evidence that the fix does not work.',
  },
];
