from pathlib import Path
import requests,json,re,concurrent.futures
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parent;cache=root/'sources'
nav=BeautifulSoup((cache/'imo-1.html').read_text(encoding='utf-8'),'html.parser')
tasks=[]
for exam,grades in [('imo',range(1,13)),('nso',range(1,13)),('ieo',range(1,13)),('igko',range(1,11)),('icso',range(1,11)),('isso',range(3,11)),('iho',range(3,11)),('ico',range(11,13))]:
 for g in grades:
  urls=[a['href'] for a in nav.select('a[href]') if re.search(rf'/{exam}/class-{g}/.*sample',a['href'])]
  assert urls,(exam,g)
  tasks.append((exam,g,requests.compat.urljoin('https://sofworld.org/',urls[0])))
def fetch(t):
 exam,g,url=t;file=cache/f'sample-{exam}-{g}.html'
 try:
  if not file.exists():
   r=requests.get(url,timeout=45);r.raise_for_status();r.encoding='utf-8';file.write_text(r.text,encoding='utf-8')
  s=BeautifulSoup(file.read_text(encoding='utf-8'),'html.parser');body=max(s.select('.sof-main'),key=lambda n:len(n.get_text()))
  links=[{'title':a.get_text(' ',strip=True),'url':requests.compat.urljoin(url,a['href'])} for a in body.select('a[href]') if re.search(r'\.pdf(?:\?|$)|/download/file/fid/',a['href'])]
  return {'exam':'iso' if exam=='nso' else exam,'grade':g,'page':url,'links':links}
 except Exception as e:return {'exam':exam,'grade':g,'page':url,'links':[],'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as p:data=list(p.map(fetch,tasks))
(root/'samples.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print({'pages':len(data),'linked':sum(bool(d['links']) for d in data),'errors':[d for d in data if d.get('error')]})
