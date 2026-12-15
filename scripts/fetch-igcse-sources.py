import requests,bs4,concurrent.futures,json,pathlib,re,fitz
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'curriculum-audit/igcse/sources';out.mkdir(parents=True,exist_ok=True)
base='https://www.cambridgeinternational.org'
url=base+'/programmes-and-qualifications/cambridge-upper-secondary/cambridge-igcse/subjects/'
s=bs4.BeautifulSoup(requests.get(url,timeout=60).text,'html.parser')
items={}
for a in s.select('a[href]'):
 name=a.get_text(' ',strip=True);href=a['href'];code=re.search(r'\b(\d{4})\b',name)
 if code and ('programmes-and-qualifications/cambridge-igcse-' in href or 'programmes-and-qualifications/english-literature-0475' in href) and '(9-1)' not in name and '(9–1)' not in name:
  items[code[1]]={'code':code[1],'name':name,'url':requests.compat.urljoin(base,href)}
def get(item):
 try:
  p=out/(item['code']+'.html')
  if not p.exists():p.write_text(requests.get(item['url'],timeout=60).text,encoding='utf8')
  soup=bs4.BeautifulSoup(p.read_text(encoding='utf8'),'html.parser');links=[]
  for a in soup.select('a[href]'):
   t=a.get_text(' ',strip=True);years=re.search(r'(20\d\d)(?:\s*[-–]\s*(20\d\d))?\s+Syllabus',t)
   if years and 'update' not in t.lower() and '.pdf' in a['href'].lower():links.append((int(years[1]),int(years[2] or years[1]),requests.compat.urljoin(base,a['href'])))
  eligible=[l for l in links if l[0]<=2028<=l[1]]
  pick=max(eligible or links,key=lambda l:l[0]) if links else None
  if not pick:return dict(item,error='No published syllabus PDF found')
  item.update(years=f'{pick[0]}–{pick[1]}',firstYear=pick[0],lastYear=pick[1],pdf=pick[2])
  pdf=out/(item['code']+'.pdf')
  chosen=out/(item['code']+'.url')
  if not pdf.exists() or not chosen.exists() or chosen.read_text()!=pick[2]:pdf.write_bytes(requests.get(pick[2],timeout=90).content);chosen.write_text(pick[2])
  doc=fitz.open(pdf);pages=[page.get_text() for page in doc];(out/(item['code']+'.txt')).write_text('\n\f\n'.join(pages),encoding='utf8')
  item['pages']=len(doc);item['sha256']=__import__('hashlib').sha256(pdf.read_bytes()).hexdigest()
  return item
 except Exception as e:return dict(item,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:data=list(pool.map(get,items.values()))
(out.parent/'catalogue.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'subjects':len(data),'errors':[(x['code'],x['error']) for x in data if 'error'in x]},ensure_ascii=False))
