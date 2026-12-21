"""Final source, artifact and current-document link integrity; no Git mutation."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

root = Path(__file__).resolve().parents[3]
base = root / 'artifacts/qa04/qa046'
run = sys.argv[1]
current = base / run
read = lambda path: json.loads(path.read_text(encoding='utf-8-sig'))
digest = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
write = lambda path, value: path.write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding='utf-8')
freeze_run = sys.argv[2] if len(sys.argv) > 2 else run
freeze = read(base / freeze_run / 'source-fixture-freeze.json')['files']
assert all(digest(root / name) == value for name, value in freeze.items()), 'Source/fixture freeze differs'
deterministic = read(current / 'deterministic-build.json')
assert all(digest(root / 'dist' / name) == value for name, value in deterministic['manifest']), 'Distribution differs from deterministic build'
ledger = read(base / 'final-command-ledger.json')
assert ledger['completeSerialExecution'], 'Complete final serial execution is required'
baseline = read(base / 'baseline.json')
icons = {name: digest(root / name) == value for name, value in baseline['files'].items() if name.startswith('icons/')}
assert all(icons.values()), 'Official icon bytes changed'
write(base / 'final-build-manifest.json', {'candidate': deterministic['build'], 'deterministic': deterministic,
      'frozenSourceAndFixtures': freeze, 'officialIconsUnchanged': icons,
      'auxiliaryEvidenceScripts': {str(path.relative_to(root)).replace('\\', '/'): digest(path)
                                 for path in base.glob('*') if path.suffix in ['.py', '.mjs']}})

# Validate newly added documentation links, preserving historical records as history.
diff = subprocess.check_output(['git', '--no-pager', 'diff', '--unified=0', '--', '*.md'], cwd=root, encoding='utf-8', errors='replace', stderr=subprocess.DEVNULL)
links = []
owner = None
for line in diff.splitlines():
    if line.startswith('+++ b/'):
        owner = root / line[6:]
    elif owner and line.startswith('+') and not line.startswith('+++'):
        for value in re.findall(r'\]\(([^)]+)\)', line):
            target = unquote(value.strip('<>').split('#')[0])
            if target and not re.match(r'[a-z]+:', target, re.I):
                path = (owner.parent / target).resolve()
                links.append({'owner': str(owner.relative_to(root)), 'target': target, 'exists': path.exists()})
for name in ['docs/QA046_REPORT.md', 'docs/QA046_LOCAL_REVIEW.md']:
    owner = root / name
    for value in re.findall(r'\]\(([^)]+)\)', owner.read_text(encoding='utf-8')):
        target = unquote(value.strip('<>').split('#')[0])
        if target and not re.match(r'[a-z]+:', target, re.I):
            links.append({'owner': name, 'target': target, 'exists': (owner.parent / target).resolve().exists()})
write(base / 'documentation-links.json', {'newAndCurrentLinks': links, 'passed': all(row['exists'] for row in links)})
assert all(row['exists'] for row in links), 'Broken current documentation link'

changed = subprocess.check_output(['git', '--no-pager', 'diff', '--name-only'], cwd=root, encoding='utf-8', stderr=subprocess.DEVNULL).splitlines()
new = subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard'], cwd=root, encoding='utf-8').splitlines()
predicted = [f'artifacts/qa04/qa046/{name}' for name in ['reviewed-paths.json', 'artifact-manifest.json', 'final-integrity.json']]
write(base / 'reviewed-paths.json', sorted(set(changed + new + predicted)))
artifacts = [{'path': str(path.relative_to(base)).replace('\\', '/'), 'bytes': path.stat().st_size, 'sha256': digest(path)}
             for path in sorted(base.rglob('*')) if path.is_file() and path.name not in ['artifact-manifest.json', 'final-integrity.json']]
write(base / 'artifact-manifest.json', {'candidate': ledger['candidate'], 'files': artifacts})
write(base / 'final-integrity.json', {'candidate': ledger['candidate'], 'frozenSourceAndFixturesUnchanged': True,
      'currentDistributionMatchesDeterministicManifest': True, 'officialIconsUnchanged': all(icons.values()),
      'newDocumentationLinksPass': True, 'artifactManifestSha256': digest(base / 'artifact-manifest.json'),
      'artifacts': len(artifacts), 'artifactBytes': sum(row['bytes'] for row in artifacts),
      'gitPublicationPerformed': False, 'deploymentPerformed': False, 'qa05Started': False})
print((base / 'final-integrity.json').read_text(encoding='utf-8'))
