from pathlib import Path
import json,re,pymupdf,sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1]/'curriculum-audit/cisce'
roman={'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8}
plans={'primary':[(34,64,'english'),(65,99,'hindi'),(100,154,'math'),(155,190,'evs'),(191,235,'science'),(236,270,'social'),(271,305,'computer'),(306,346,'art')], 'upper':[(27,60,'english'),(61,98,'hindi'),(99,137,'math'),(138,174,'historycivics'),(175,205,'geography'),(206,236,'physics'),(237,268,'chemistry'),(269,296,'biology'),(297,328,'computer'),(329,388,'art')]}
result=[]
def tidy(s):
 s=re.sub(r'[\uf000-\uf8ff]','',s).replace('\x02','').replace('\u00ad','')
 return re.sub(r'\s+',' ',s).strip(' •\uf0ee')
for stage,ranges in plans.items():
 doc=pymupdf.open(root/'sources'/f'{stage}-official.pdf')
 for start,end,slug in ranges:
  grade=None;chapter=None;chapters=[]
  for number in range(start,min(end,len(doc))+1):
   page=doc[number-1];full=page.get_text(sort=True);compact=tidy(full)
   marker=re.search(r'(?:CLASS|क±ा|कक्षा)\s*[-–]?\s*(VIII|VII|VI|IV|III|II|V|I)\b',compact[:900])
   if marker:
    new=roman[marker[1]]
    if new!=grade:grade=new;chapter=None
   if not grade:continue
   if slug=='english':
    headers=['Listening and Speaking','Reading and Writing','Reading','Writing','Grammar and Vocabulary in Context','Grammar and Vocabulary','Grammar in Context','Grammar','Vocabulary']
    # English is organised by skills rather than numbered textbook chapters.
    candidates=[h for h in headers if re.search(r'^\s*(?:ENGLISH\s*)?'+re.escape(h)+r'\s*(?:ENGLISH)?\s*$',full,re.M|re.I)]
    title=candidates[0] if candidates else None
    if title and (not chapter or chapter['title']!=title):
     chapter=next((x for x in chapters if x['grade']==grade and x['title']==title),None)
     if not chapter:chapter={'grade':grade,'slug':slug,'title':title,'topics':[],'sourcePages':[number]};chapters.append(chapter)
   else:
    header=re.search(r'(?:Theme|Topic)\s*(\d+)\s*:\s*([^\n]+)',full)
    if not header:header=re.search(r'थीम\s*(\d+)\s*:\s*([^\n]+)',full)
    if header:
     title=tidy(header[2]);title=re.split(r'\s{3,}',header[2])[0].strip();title=tidy(title)
     title=re.sub(r'\s+(?:MATHEMATICS|SCIENCE|SOCIAL|STUDIES|COMPUTER|ARTS|EDUCATION|BIOLOGY|CHEMISTRY|PHYSICS|GEOGRAPHY|HISTORY)\s*$','',title)
     if not chapter or chapter['title']!=title:
      chapter=next((x for x in chapters if x['grade']==grade and x['title']==title),None)
      if not chapter:chapter={'grade':grade,'slug':slug,'title':title,'topics':[],'sourcePages':[number]};chapters.append(chapter)
   if not chapter:continue
   # The left-hand table column contains the syllabus concepts/content, not teaching suggestions.
   left=page.get_text(clip=pymupdf.Rect(48,0,202,page.rect.height-35),sort=True)
   lines=left.splitlines();collect=False;buffer='';items=[]
   for line in lines:
    if re.search(r'Key Concepts|Suggested Areas|Content|मुख्य अवधारणा',line,re.I):collect=True;continue
    if not collect:continue
    if re.match(r'^\s*[\uf000-\uf8ff•→❖−-]',line):
     if buffer:items.append(tidy(buffer))
     buffer=re.sub(r'^\s*[\uf000-\uf8ff•→❖−-]+\s*','',line)
    elif line.strip() and not re.match(r'^\s*\d+\s*$',line):buffer+=' '+line.strip()
   if buffer:items.append(tidy(buffer))
   for item in items:
    if 5<=len(item)<=270 and item not in chapter['topics'] and not re.search(r'Suggested|Learning Outcomes|Children will|Resources|Processes',item,re.I):chapter['topics'].append(item)
   if number not in chapter['sourcePages']:chapter['sourcePages'].append(number)
  for ch in chapters:ch['stage']=stage;result.append(ch)
(root/'framework-extraction.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf-8')
summary={}
for ch in result:summary.setdefault(str(ch['grade']),{}).setdefault(ch['slug'],[]).append({'title':ch['title'],'topics':len(ch['topics'])})
print(json.dumps(summary,ensure_ascii=False))
