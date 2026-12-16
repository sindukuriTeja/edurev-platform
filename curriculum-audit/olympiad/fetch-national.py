from pathlib import Path
import requests,json,concurrent.futures
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parent; cache=root/'sources'
urls={
'hbcse-syllabus':'https://olympiads.hbcse.tifr.res.in/syllabus/',
'iarcs-topics':'https://www.iarcs.org.in/inoi/online-study-material/topics/',
'iarcs-2026':'https://www.iarcs.org.in/inoi/2026/',
'iapt-2025':'https://iapt.org.in/nse-2025-26/',
'science-eligibility':'https://olympiads.hbcse.tifr.res.in/eligibility-of-science-olympiad/',
}
def fetch(item):
 name,url=item;file=cache/(name+'.html')
 if not file.exists():
  r=requests.get(url,timeout=60);r.raise_for_status();r.encoding=r.apparent_encoding;file.write_text(r.text,encoding='utf-8')
 s=BeautifulSoup(file.read_text(encoding='utf-8'),'html.parser');body=s.select_one('article') or s.select_one('main') or s
 return name,{'url':url,'text':body.get_text('\n',strip=True),'links':[{'title':a.get_text(' ',strip=True),'url':requests.compat.urljoin(url,a['href'])} for a in body.select('a[href]')]}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as p:data=dict(p.map(fetch,urls.items()))
(root/'national-extraction.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print({k:len(v['text']) for k,v in data.items()})
s=BeautifulSoup((cache/'hbcse-syllabus.html').read_text(encoding='utf-8'),'html.parser')
print([(x.get('id'),x.get('class'),x.get_text(' ',strip=True)[:60]) for x in s.select('[role=tabpanel],.elementor-tab-content,.tab-pane,.wpb_tab')])
