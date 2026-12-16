from pathlib import Path
import requests, concurrent.futures, json, re
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'curriculum-audit/olympiad/sources'
CACHE.mkdir(parents=True,exist_ok=True)
tasks=[]
nav=BeautifulSoup((CACHE/'imo-1.html').read_text(encoding='utf-8'),'html.parser') if (CACHE/'imo-1.html').exists() else None
for exam,grades in [('imo',range(1,13)),('iso',range(1,13)),('ieo',range(1,13)),('igko',range(1,11)),('icso',range(1,11)),('isso',range(3,11)),('iho',range(3,11)),('ico',range(11,13))]:
 for grade in grades:
  path_exam='nso' if exam=='iso' else exam
  candidates=[a['href'] for a in nav.select('a[href]') if re.search(rf'/{path_exam}/class-{grade}/.*syllabus/.+',a['href'])] if nav else []
  url=requests.compat.urljoin('https://sofworld.org/',candidates[0]) if candidates else f'https://sofworld.org/{exam}/class-{grade}/{exam}-syllabus/{exam}-syllabus-class-{grade}'
  tasks.append((exam,grade,url))
def fetch(task):
 exam,grade,url=task; file=CACHE/f'{exam}-{grade}.html'
 if not file.exists():
  for attempt in range(3):
   try:
    r=requests.get(url,timeout=50);r.raise_for_status();r.encoding='utf-8';file.write_text(r.text,encoding='utf-8');break
   except Exception as e:
    if attempt==2:return {'exam':exam,'grade':grade,'error':str(e),'url':url}
 soup=BeautifulSoup(file.read_text(encoding='utf-8'),'html.parser')
 h=soup.select_one('h1'); choices=soup.select('.sof-main'); body=max(choices,key=lambda x:len(x.get_text()),default=None)
 if body is None:
  node=soup.find(string=re.compile(r'Section\s*[–—−-]\s*[1१]'))
  body=node.find_parent('div') if node else soup.select_one('main')
 text=body.get_text('\n',strip=True) if body else ''
 links=[{'title':a.get_text(' ',strip=True),'url':requests.compat.urljoin(url,a['href'])} for a in (body or soup).select('a[href]')]
 return {'exam':exam,'grade':grade,'url':url,'title':h.get_text(' ',strip=True) if h else '', 'text':text,'links':links}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:results=list(pool.map(fetch,tasks))
(ROOT/'curriculum-audit/olympiad/sof-extraction.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
print('Fetched',len(results),'courses; empty:',[(r['exam'],r['grade']) for r in results if not r.get('text')])
