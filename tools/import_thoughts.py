# Writes src/data/strays.js from thoughts.json of the role-day map. Run: python3 tools/import_thoughts.py <folder>
import json, os, sys
d = json.load(open(os.path.join(sys.argv[1], 'thoughts.json'))); at = {}
for a in d['actions']:
    if a['stray_group']:
        for m in a['jobs'] or [a['mission']]:
            for s in a['steps']: at.setdefault(m, {})[s] = a['stray_group']
J = lambda v: json.dumps(v, ensure_ascii=False)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'data', 'strays.js'), 'w') as f:
    f.write("// Written by tools/import_thoughts.py from the project's thoughts data. Change it there, not here.\nexport const STRAY = {\n" + ''.join(f'  {k}: {J(v)},\n' for k, v in d['stray_thoughts'].items()) + '};\n// Which of them can come at which step of which mission. An action that is not here gets none.\nexport const WHERE = {\n' + ''.join(f'  {J(k)}: {J(v)},\n' for k, v in at.items()) + '};\n' + f"export const REPLIES = {J(d['out_of_place_replies'])};\n")
