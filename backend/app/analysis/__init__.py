"""What the findings mean together: priority, fixes and attack paths.

The app works these out itself so its screens respond at once
(src/lib/priority.ts, simulate.ts, attackPaths.ts); reports are made here. The
attack path rules are one shared file, and tests/shared/analysis-cases.json
holds cases both sides must answer identically. Findings are the dicts
Finding.to_dict() returns, plus `kev_matches` and `epss`.
"""
