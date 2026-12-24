# Gets the Hebrew words of every source that the game names, from Sefaria, and writes src/data/quotes.js. Run it from the game's folder after new sources were added.
# Only editions in the public domain, or with a license that lets everybody use them, are taken. What is long is left out, and the game then gives only the link.
import json,re,subprocess,sys,urllib.parse,urllib.request,html
from concurrent.futures import ThreadPoolExecutor
MOST=1100; FREE=('Public Domain','CC0','CC-BY','CC-BY-SA')
urls=[u for u in subprocess.run(['node','tools/quote_urls.mjs'],capture_output=True,text=True,check=True).stdout.split() if u]
def get(ref,v):
    q='https://www.sefaria.org/api/v3/texts/'+ref+'?version='+urllib.parse.quote(v)
    return json.load(urllib.request.urlopen(urllib.request.Request(q,headers={'User-Agent':'quotes-import'}),timeout=40))
def flat(t): return [t] if isinstance(t,str) else [x for q in t for x in flat(q)]
def clean(t):
    t=re.sub(r'<sup.*?</sup>|<i class="footnote.*?</i>','',t); t=html.unescape(re.sub(r'<[^>]+>','',t)); t=re.sub(r'[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3\u05C6]',lambda m:':' if m[0]=='\u05C3' else '',t); t=re.sub(r'י[\u05b0-\u05bc]*ה[\u05b0-\u05bc]*ו[\u05b0-\u05bc]*ה[\u05b0-\u05bc]*(?![א-ת])','ה׳',t); t=re.sub(r'(אל[\u05b0-\u05bc]*ו?[\u05b0-\u05bc]*)ה(?=[\u05b0-\u05bc]*(י|ך|נ))',r'\1ק',t); return re.sub(r'\s+',' ',t).strip() # the Shem is not written out
def one(u):
    ref=u.split('sefaria.org/')[1].split('?')[0]
    try:
        d=get(ref,'hebrew'); l=[v for v in d['available_versions'] if v['language']=='he' and v.get('actualLanguage','he')=='he' and v['license'] in FREE]; l.sort(key=lambda v:-float(v.get('priority') or 0))
        for v in l:
            r=get(ref,'hebrew|'+v['versionTitle'])['versions']
            if r and r[0]['text']:
                t=clean(' '.join(flat(r[0]['text'])))
                if t: return u,ref,t,v['versionTitle'],v['license']
        return u,ref,'','no free edition',''
    except Exception as e: return u,ref,'',str(e)[:80],''
with ThreadPoolExecutor(8) as p: got=list(p.map(one,urls))
out={r:t for u,r,t,v,l in got if t and len(t)<=MOST}
open('src/data/quotes.js','w').write('// The Hebrew words of the sources, from Sefaria. Made by tools/import_quotes.py, so do not edit it here. The key is the end of the address of the source.\nexport const QUOTES = '+json.dumps(dict(sorted(out.items())),ensure_ascii=False,indent=1)+';\n')
print(len(urls),'sources,',len(out),'quoted,',sum(1 for g in got if g[2] and len(g[2])>MOST),'too long'); 
for g in got:
    if not g[2]: print('none:',g[1],g[3])
import collections; print(collections.Counter((g[3],g[4]) for g in got if g[1] in out).most_common(40))
