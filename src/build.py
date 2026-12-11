import json
s=open('src/src.html').read()
s=s.replace('/*FONTFACE*/',open('src/ff.css').read()).replace('/*FS*/',open('src/fs.js').read()).replace('/*PAL*/',open('src/pal.json').read())
s=s.replace('/*DATA*/',json.dumps(json.load(open('news.json')),ensure_ascii=False))
open('index.html','w').write(s);print('built',len(s))
