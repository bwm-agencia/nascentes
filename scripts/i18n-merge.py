#!/usr/bin/env python3
# Junta os blocos de tradução (i18n/parts/*.txt, linhas "N§§EN§§ES") nos dicionários i18n/en.json e i18n/es.json.
# "=" significa "igual ao português". Uso: python3 scripts/i18n-merge.py
import json, glob, os, sys
pt = json.load(open('i18n/pt-textos.json', encoding='utf-8'))
out = {'en': {}, 'es': {}}
for l in out:
    f = f'i18n/{l}.json'
    if os.path.exists(f): out[l] = json.load(open(f, encoding='utf-8'))
n = 0
for f in sorted(glob.glob('i18n/parts/*.txt')):
    for ln in open(f, encoding='utf-8').read().split('\n'):
        if not ln.strip(): continue
        p = ln.split('§§')
        if len(p) != 3: print('LINHA RUIM', f, ln[:80]); continue
        i = int(p[0]); k = pt[i]
        for l, v in (('en', p[1]), ('es', p[2])):
            out[l][k] = k if v.strip() == '=' else v.strip()
        n += 1
for l in out: json.dump(out[l], open(f'i18n/{l}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
print(n, 'linhas mescladas;', {l: len(v) for l, v in out.items()})
