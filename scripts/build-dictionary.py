"""Build the bounded game lexicon from an authenticated SCOWL release (no network)."""
from pathlib import Path
import hashlib, json, re, tarfile

ROOT=Path(__file__).resolve().parents[1]
archive=ROOT/'tmp/scowl-2020.12.07.tar.gz'
EXPECTED='5587667caa20c4891390c2d42dbb4d5c4c3f41bee77af1457ece3ba23fb859cc'
assert hashlib.sha256(archive.read_bytes()).hexdigest()==EXPECTED, 'SCOWL archive checksum mismatch'
words=set(); blocked=set(); selected=[]
with tarfile.open(archive) as source:
    for member in source.getmembers():
        name=member.name
        match=re.search(r'/final/(english|british|british_z|american)-words\.(\d+)$',name)
        if match and int(match[2])<=50:
            selected.append(name.split('/final/')[1])
            words.update(w.upper() for w in source.extractfile(member).read().decode('latin1').splitlines() if re.fullmatch('[a-z]{3,16}',w))
        if '/misc/' in name and re.search(r'(offensive|profane)\.\d+$',name):
            blocked.update(w.strip().upper() for w in source.extractfile(member).read().decode('latin1').splitlines() if re.fullmatch('[A-Za-z]+',w.strip()))
    notices=ROOT/'assets/dictionary';notices.mkdir(exist_ok=True)
    for filename,member in [('SCOWL-Copyright.txt','Copyright'),('SCOWL-filter-notes.txt','misc/README')]:
        content=source.extractfile('scowl-2020.12.07/'+member).read()
        (notices/filename).write_bytes(b'\n'.join(line.rstrip() for line in content.splitlines())+b'\n')
# Extra exact exclusions cover mature senses unsuitable for automatic family-game matches.
blocked.update('SEX SEXES SEXY SEXUAL SEXUALLY PORN PORNO PORNOS PORNOGRAPHY RAPE RAPES RAPED RAPING RAPIST RAPISTS SOT SOTS SOTTED SOTTING SOTTISH'.split())
# Exclusions apply to exact entries and ordinary endings, not arbitrary substrings.
blocked_forms=blocked|{base+suffix for base in blocked for suffix in ['S','ES','ED','ING','ER','ERS','Y','IER','IEST']}
excluded=words&blocked_forms
words-=excluded
ordered=sorted(words)
body='\n'.join(' '.join(ordered[i:i+16]) for i in range(0,len(ordered),16))
(ROOT/'dictionary.js').write_text('// SCOWL 2020.12.07, size 50. Copyright 2000-2018 Kevin Atkinson and contributors.\n// Full permission and source notices: assets/dictionary/SCOWL-Copyright.txt\nexport const ENGLISH_WORDS=`\n'+body+'\n`.split(/\\s+/).filter(Boolean);\nexport const EXCLUDED_WORDS='+json.dumps(sorted(blocked_forms))+';\n',encoding='utf-8')
manifest={'source':'https://wordlist.aspell.net/other/','archive':'scowl-2020.12.07.tar.gz','sha256':EXPECTED,'selection':sorted(selected),'policy':'Common size-50 lowercase ASCII words, 3–16 letters (board words are limited to 8), British -ise/-ize and American variants. No proper-name, abbreviation or upper-case lists. Source offensive/profane lists, project mature-term exclusions and ordinary endings excluded. Existing curated longer words remain available in the wordbook.','words':len(words),'excluded':len(excluded)}
(notices/'source.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(f'Prepared {len(words):,} accepted SCOWL words; {len(excluded)} family-filter exclusions.')
