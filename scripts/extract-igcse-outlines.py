import pathlib,json,re,pymupdf as fitz
root=pathlib.Path(__file__).resolve().parents[1];base=root/'curriculum-audit/igcse'
data=json.loads((base/'catalogue.json').read_text(encoding='utf8'));report=[]
def clean(t):return re.sub(r'\s+',' ',t.replace('\x07','').replace('\ufffd',"'")).strip()
for item in data:
 if 'error'in item:continue
 doc=fitz.open(base/'sources'/(item['code']+'.pdf'));active=False;heads=[]
 for page in doc:
  if page.number<5:continue
  text=page.get_text()
  # First content page; the old-style syllabuses use section 4 or 5 instead.
  match=re.search(r'\n[345]\s+(?:Subject content|Curriculum content|Syllabus content)\s*\n',text)
  if match:active=True
  if active and re.search(r'\n[456]\s+(?:Details of the assessment|Description of components|Assessment|What else)',text):active=False
  if not active:continue
  rows={}
  for b in page.get_text('dict')['blocks']:
   for line in b.get('lines',[]):
    for s in line['spans']:
     if (not s['flags']&16 and s['size']<12) or s['size']<10 or s['size']>=18:continue
     t=clean(s['text'])
     if not t:continue
     row=round(s['bbox'][1]);key=(row,round(s['size']))
     rows.setdefault(key,[]).append((s['bbox'][0],t))
  for (y,size),parts in sorted(rows.items()):
   t=clean(' '.join(t for _,t in sorted(parts)))
   if len(t)>135 or t.startswith(('Cambridge','Back to','www.','Faculty feedback','School feedback')):continue
   if (size>=12 and len(t)>2) or re.match(r'^[BPC]?[CE]?\d+(?:\.\d+)?\.?\s+\D',t):heads.append({'text':t,'size':size,'page':page.number+1})
 item['headings']=heads
 report.append(item['code']+' '+item['name']+' '+item['years']+'\n'+'\n'.join(f" {h['size']} p{h['page']} {h['text']}" for h in heads))
(base/'headings.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
(base/'sources/headings-review.txt').write_text('\n\n'.join(report),encoding='utf8')
print(json.dumps([{'code':x['code'],'years':x.get('years'),'headings':len(x.get('headings',[]))} for x in data]))
