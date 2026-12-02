#!/usr/bin/env python3
# Gera traduções para textos repetitivos (um por suíte) -> i18n/parts/pat.txt (linhas N§§EN§§ES)
import json, re
pt = json.load(open('i18n/pt-textos.json', encoding='utf-8'))
done = set(json.load(open('i18n/en.json', encoding='utf-8')).keys())
R = [
 (r'^O que a Suíte (.+) oferece$', 'What the {0} Suite offers', 'Lo que ofrece la Suite {0}'),
 (r'^Suíte (.+), foto (\d+)$', '{0} Suite, photo {1}', 'Suite {0}, foto {1}'),
 (r'^Suíte (.+) — Pousada das Nascentes em Brotas$', '{0} Suite — Pousada das Nascentes in Brotas', 'Suite {0} — Pousada das Nascentes en Brotas'),
 (r'^Suíte ([^,—.]+)$', '{0} Suite', 'Suite {0}'),
 (r'^Vamos reservar a sua Suíte (.+)\?$', "Shall we book your {0} Suite?", '¿Reservamos tu Suite {0}?'),
 (r'^Ver a Suíte (.+)$', 'See the {0} Suite', 'Ver la Suite {0}'),
 (r'^Quarto da Suíte (.+)$', 'Bedroom of the {0} Suite', 'Habitación de la Suite {0}'),
 (r'^Ofurô da Suíte (.+)$', 'Soaking tub in the {0} Suite', 'Ofurô de la Suite {0}'),
 (r'^Olá! Gostaria de reservar a Suíte (.+)\.$', 'Hello! I would like to book the {0} Suite.', '¡Hola! Me gustaría reservar la Suite {0}.'),
 (r'^Olá! Quero o pacote Aniversariante do Mês na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the Birthday Month package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Mes del Cumpleañero en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
 (r'^Olá! Quero o pacote Escapada a dois na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the Couples' Escape package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Escapada para dos en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
 (r'^Olá! Quero o pacote Refúgio Primavera na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the Spring Retreat package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Refugio de Primavera en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
 (r'^Olá! Quero o pacote Fique 3, pague 2 na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the Stay 3, Pay 2 package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Quédate 3, paga 2 en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
 (r'^Olá! Quero o pacote Natal 2026 na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the Christmas 2026 package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Navidad 2026 en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
 (r'^Olá! Quero o pacote Réveillon 2027 na Suíte (.+)\. Tem disponibilidade para as datas que vou informar\?$', "Hello! I'd like the New Year's Eve 2027 package in the {0} Suite. Is it available for the dates I'll share?", '¡Hola! Quiero el paquete Fin de Año 2027 en la Suite {0}. ¿Hay disponibilidad para las fechas que voy a indicar?'),
]
out = []
for i, k in enumerate(pt):
    if k in done: continue
    for rx, en, es in R:
        m = re.match(rx, k)
        if m:
            out.append(f'{i}§§{en.format(*m.groups())}§§{es.format(*m.groups())}'); break

PK = {'Aniversariante do Mês':('Birthday Month','Mes del Cumpleañero'),'Escapada a dois':("Couples' Escape",'Escapada para dos'),'Fique 3, pague 2':('Stay 3, Pay 2','Quédate 3, paga 2'),'Natal 2026':('Christmas 2026','Navidad 2026'),'Refúgio Primavera':('Spring Retreat','Refugio de Primavera'),'Réveillon 2027':("New Year's Eve 2027",'Fin de Año 2027')}
IT = {'da ambientação romântica':('the romantic setting','la ambientación romántica'),'da massagem com pedras quentes':('the hot stone massage','el masaje con piedras calientes'),'do fondue na suíte':('the in-suite fondue','la fondue en la suite')}
for i, k in enumerate(pt):
    if k in done: continue
    m = re.match(r'^Olá! Vou reservar o pacote (.+) e quero saber o valor (da ambientação romântica|da massagem com pedras quentes|do fondue na suíte)\.$', k)
    if m and m.group(1) in PK:
        a, b = PK[m.group(1)]; c, d = IT[m.group(2)]
        out.append(f"{i}§§Hello! I'm going to book the {a} package and would like to know the price of {c}.§§¡Hola! Voy a reservar el paquete {b} y quiero saber el valor de {d}.")
    m = re.match(r'^Olá! Quero saber mais sobre o pacote (.+)\.$', k)
    if m and m.group(1) in PK:
        a, b = PK[m.group(1)]
        out.append(f"{i}§§Hello! I'd like to know more about the {a} package.§§¡Hola! Quiero saber más sobre el paquete {b}.")
open('i18n/parts/pat.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(len(out), 'por padrão')
