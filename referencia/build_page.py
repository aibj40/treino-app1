"""Monta index.html a partir do modelo: botoes de ouvir em cada trecho com data-say e ilustracoes nos marcadores <!--ilu:id-->."""
import json, re, sys
src, data, out = sys.argv[1:4]
html = open(src, encoding='utf-8').read()
svgs = json.load(open(data, encoding='utf-8'))

BTN = ('<button class="ouvir" type="button" aria-label="Listen"><svg viewBox="0 0 24 24" aria-hidden="true">'
       '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>'
       '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
       '</svg></button>')
corpo, sep, resto = html.partition('<script>')
pat = re.compile(r'<(\w+)((?:\s[^<>]*?)?\sdata-say(?:="[^"]*")?[^<>]*)>(.*?)</\1>', re.S)
corpo, n = pat.subn(lambda m: '<%s%s>%s%s</%s>' % (m.group(1), m.group(2), m.group(3), BTN, m.group(1)), corpo)
html = corpo + sep + resto
sil = open('build/audio/silence.b64').read().strip()
assert html.count('@@SIL@@') == 1
html = html.replace('@@SIL@@', sil)

for sid, svg in svgs.items():
    tag = '<!--ilu:%s-->' % sid
    assert html.count(tag) == 1, sid
    html = html.replace(tag, svg)
assert '<!--ilu:' not in html
open(out, 'w', encoding='utf-8').write(html)
print('ilustracoes', html.count('<svg class="ilu"'), 'botoes de ouvir', n, 'bytes', len(html.encode()),
      'travessoes', html.count('\u2014'), 'tr', html.count('class="tr'))
