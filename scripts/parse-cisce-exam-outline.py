from pathlib import Path
import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1]/'curriculum-audit/cisce'
rows=json.loads((root/'all-exam-source-manifest.json').read_text())
out=[]
def clean(s):return re.sub(r'\s+',' ',s).strip(' •–-')
def norm(s):return re.sub('[^a-z0-9]','',s.lower())
for row in rows:
 if not row.get('coverYearVerified'):continue
 text=(root/'sources'/row['textFile']).read_text(encoding='utf-8')
 parts=text.split('\f');body='\n'.join(parts[3:]);grade=row['grade'];roman={9:'IX',10:'X',11:'XI',12:'XII'}[grade]
 marker=re.search(r'(?im)^\s*CLASS\s+'+roman+r'\s*$',body)
 if marker:body=body[marker.end():]
 following=re.search(r'(?im)^\s*CLASS\s+(?:IX|X|XI|XII)\s*$',body)
 if following:body=body[:following.start()]
 # Stop before assessment instructions, specimen assignments and marking tables.
 first=re.search(r'(?m)^\s*1[.:-]\s*[A-Za-z]',body)
 stop=re.search(r'(?im)^\s*(?:(?:PAPER\s+(?:II|2)\s*[:(–-]\s*)?(?:INTERNAL ASSESSMENT|SUGGESTED ASSIGNMENTS|PRACTICAL WORK|PRACTICAL EXAMINATION|PROJECT WORK)|PART\s+2\s*:\s*INTERNAL ASSESSMENT)[^\n]*$',body[first.end():] if first else body)
 if stop and first: stopOffset=first.end()+stop.start()
 else:stopOffset=stop.start() if stop else None
 if stopOffset is not None:body=body[:stopOffset]
 chapters=[];by={};active=None;section='';maxn={};page=4
 for raw in body.splitlines():
  line=clean(raw)
  pm=re.fullmatch(r'Page (\d+)',line)
  if pm:page=int(pm[1]);continue
  if re.fullmatch(r'(?:SECTION\s+[ABC](?:\s*[:–-]\s*(?:CIVICS|HISTORY))?|CIVICS|HISTORY)',line):
   section=line;active=None;continue
  m=re.match(r'^(?:Unit\s*)?(\d{1,2})[.:-]\s*([A-Za-z][^\n]{2,170})$',line,re.I)
  if m:
   n=int(m[1]);title=re.sub(r'\s+\d+\s*[Mm]arks\s*$','',m[2]);title=clean(title)
   if title.lower().startswith(('to develop','to acquire','to enable','to provide','to promote')):continue
   key=(section,n);old=by.get(key)
   if old:
    a,b=set(re.findall(r'[a-z]{3,}',old['title'].lower())),set(re.findall(r'[a-z]{3,}',title.lower()))
    if a and b and len(a&b)/max(1,min(len(a),len(b)))>=0.6:
     active=old
     if len(title)>len(old['title']) and len(title)<110:old['title']=title
    elif active and len(title)<140 and title not in active['topics']:active['topics'].append(title)
   elif n==maxn.get(section,0)+1:
    active={'sourceNo':n,'title':title,'section':section,'topics':[],'sourcePages':[page]};by[key]=active;chapters.append(active);maxn[section]=n
   elif active and len(title)<140 and title not in active['topics']:active['topics'].append(title)
   continue
  sub=re.match(r'^\(?([ivx]{1,5})\)[.:]?\s*(.{4,170})$',line,re.I) or re.match(r'^([A-Za-z])\)\s*(.{4,140})$',line)
  if sub and active:
   title=clean(sub[2]);title=re.sub(r'\s*[:;]$','',title)
   if not re.search(r'^(?:Candidates|Students|The teacher|Example)',title,re.I) and title not in active['topics']:active['topics'].append(title)
   if page not in active['sourcePages']:active['sourcePages'].append(page)
  elif active and line.startswith(('•','','❖')) and len(line)<170:
   value=clean(line)
   if value not in active['topics']:active['topics'].append(value)
 for ch in chapters:
  if not ch['topics']:ch['topics']=[ch['title']]
 out.append({**row,'chapters':chapters,'gradeMarkerVerified':bool(marker)})
(root/'exam-outline-extraction.json').write_text(json.dumps(out,indent=2,ensure_ascii=False),encoding='utf-8')
print(json.dumps({'documents':len(out),'empty':[{'grade':r['grade'],'year':r['examYear'],'subject':r['subject']} for r in out if not r['chapters']],'defaultCounts':[{'g':r['grade'],'subject':r['subject'],'units':len(r['chapters'])} for r in out if r['examYear']==(2028 if r['grade'] in [9,11] else 2027)]},ensure_ascii=False))
