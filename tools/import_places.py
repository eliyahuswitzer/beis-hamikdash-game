"""Copies what follows from doing a thing in the wrong place (role-day-map/wrong-places.json) into src/data/places.js. Run: python3 import_places.py <folder with the json file>"""
import json, os, re, sys
data = json.load(open(os.path.join(sys.argv[1], 'wrong-places.json')))
# The rows the game can show. Left out: rows that need an animal half outside, a machlokes about which nothing was found, and what can't be reached.
USED = '''shechitah-south shechitah-ring shechitah-outside holachah-spill zerikah-below zerikah-southeast zerikah-ramp zerikah-order zerikah-outside shirayim-floor shirayim-outside
 limbs-lower-east limbs-upper-half limbs-top limbs-floor limbs-outside salting-elsewhere burning-beside ash-west nesachim-fire nesachim-other-corner nesachim-feet nesachim-outside flour-outside tenufah-west'''.split()
SHORT = {'limbs-lower-east': "Nothing is spoiled. By the Rambam this is the side for the musaf. In Rashi's text of the Gemara it is the other way around."}
def plain(t):
    if not t: return ''
    t = t.replace('GUESS: valid,', 'Most likely it is valid,')
    t = re.sub(r'GUESS: (\w)', lambda m: 'Most likely, ' + (m[1].lower() if not m.string[m.start(1):].startswith('The ') else 't'), t).replace('I did not find', 'We did not find')
    return t if t.endswith('.') else t + '.'
rows = {}
for a in data['actions']:
    for r in next(v for v in a.values() if isinstance(v, list) and v and 'outcome' in v[0]):
        if r['id'] in USED: rows[r['id']] = dict(out=r['outcome'], points=r['points'], what=SHORT.get(r['id']) or plain(r['what_follows']), fix=plain(r['how_to_fix']), again=r['can_fix'] == 'yes', src=[[s['text'], s['url']] for s in r['sources']])
missing = [i for i in USED if i not in rows]; assert not missing, missing
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'data', 'places.js'), 'w') as f:
    f.write('// Written by tools/import_places.py from the researched wrong places. Change it there, not here.\nexport const PLACES = {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in rows.items()) + '};\n')
