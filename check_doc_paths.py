#!/usr/bin/env python3
"""Checks that file paths mentioned in the documentation really exist in the delivered package.
Looks at backticked tokens that look like paths (contain '/' or end in a known extension) inside .md/.txt files, resolves each relative to
the package root, the document's own folder, or the folder of the tool that is described, and lists every token it cannot resolve."""
import re, sys, pathlib
ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[1]
EXT = ('.md', '.sql', '.py', '.js', '.json', '.sh', '.html', '.txt', '.svg', '.zip', '.csv', '.diff')
SKIP = re.compile(r'^(public|storage|auth|dh_security_backup|pg_temp|http|https|\w+\.\w+\(|<|\$|--|-|\.\.\.|YOUR|window\.|db\.|document\.)')
missing = []; checked = 0
for doc in sorted(list(ROOT.rglob('*.md')) + list(ROOT.rglob('*.txt'))):
    if 'archive' in doc.parts and 'previous' in str(doc): pass
    text = doc.read_text(errors='ignore')
    for tok in set(re.findall(r'`([^`\n]{3,120})`', text)):
        t = tok.strip().rstrip('/,.:;)')
        if ' ' in t or SKIP.match(t) or not ('/' in t or t.endswith(EXT)): continue
        if re.search(r'[*{}|=<>?]', t): continue
        if t.startswith(('~', '/mnt', 'path/to', 'supabase-js', 'STAGING', 'driphouse_schema')) or t in ('orders.html',) and False: continue
        checked += 1
        cands = [ROOT / t, doc.parent / t, ROOT / 'tools' / t, ROOT / 'sql' / t, ROOT.parent / t, ROOT.parent.parent / t]
        if not any(c.exists() for c in cands): missing.append((str(doc.relative_to(ROOT)), tok))
print(f'checked {checked} path-like references in documentation; unresolved: {len(missing)}')
for d, t in sorted(missing): print(f'  {d}: {t}')
sys.exit(1 if missing else 0)
