"""VAOC - VISTA Autonomous Operations Center.

Discovers the security tools VISTA integrates, proves each one actually
works with a functional self-test against a target VISTA owns (a loopback
HTTP server it starts itself, or synthetic files), records every check,
watches for tools disappearing or recovering, and performs only safe,
application-owned repairs. "ready" is never inferred from an executable
merely existing.
"""
