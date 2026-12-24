"""Copies the researched rules (project-files/role-day-map/issurim.json and kohen-korban.json) into src/data/rules.js. Run: python3 import_rules.py <folder with the json files>"""
import json, os, sys
src = sys.argv[1]; load = lambda n: json.load(open(os.path.join(src, n)))
iss, kor = load('issurim.json'), load('kohen-korban.json')
cut = lambda l: [[s['text'], s['url']] for s in l]
out = {e['id'].replace('issur-', ''): dict(act=e['act'], places=e['places'], codes=e['punishment_codes'], on=e['on_purpose'], by=e['by_mistake'], warn=e['needs_witnesses_and_warning'], points=e['points'], flags=e['flags'], src=cut(e['sources'])) for e in iss['issurim']}
korban = dict(types={k['id']: {**{q: k[q] for q in k if q not in ('id', 'sources')}, 'src': cut(k['sources'])} for k in kor['korban_types']}, thoughts={k['id']: dict(name=k['name'], results=k['results'], details=k['details'], flags=k['flags'], src=cut(k['sources'])) for k in kor['wrong_thoughts']},
              steps={k['id']: dict(do=k['do'], mind=k['have_in_mind'], flags=k['flags'], src=cut(k['sources'])) for k in kor['steps']}, codes=kor['result_codes'], after=[dict(rule=k['rule'], flags=k['flags'], src=cut(k['sources'])) for k in kor['afterwards']], harmless=[dict(thought=k['thought'], flags=k['flags'], src=cut(k['sources'])) for k in kor['harmless']])
dump = lambda v: json.dumps(v, ensure_ascii=False)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'data', 'rules.js'), 'w') as f:
    f.write('// Written by tools/import_rules.py from the project\'s role-day-map data. Change it there, not here.\nexport const ISSURIM = {\n' + ''.join(f'  {dump(k)}: {dump(v)},\n' for k, v in out.items()) + '};\nexport const KORBAN = {\n' + ''.join(f'  {k}: {dump(v)},\n' for k, v in korban.items()) + '};\n')
