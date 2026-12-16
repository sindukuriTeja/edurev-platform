"""Build factual syllabus outlines from reviewed organiser pages, never textbook substitutes."""
from pathlib import Path
import json,re,copy
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]; AUDIT=ROOT/'curriculum-audit/olympiad'
raw=json.loads((AUDIT/'sof-extraction.json').read_text(encoding='utf-8'))
META={'imo':('SOF IMO · Mathematics','math','🔢'),'iso':('SOF ISO / NSO · Science','science','🔬'),'ieo':('SOF IEO · English','english','🔤'),'igko':('SOF IGKO · General Knowledge','general','🌍'),'icso':('SOF ICSO · Computer Science','computer','💻'),'isso':('SOF ISSO · Social Studies','social','🗺️'),'iho':('SOF IHO · Hindi','hindi','📚'),'ico':('SOF ICO · Commerce','commerce','📊')}
def clean(x):return re.sub(r'\s+',' ',x.replace('\ufffd','–')).strip(' ,.;:–')
def split(x,keep_lines=False):
 if not keep_lines:x=re.sub(r'\s+',' ',x)
 out=[];start=0;depth=0
 for i,c in enumerate(x):
  if c in '([':depth+=1
  if c in ')]':depth=max(0,depth-1)
  if c in ',;\n' and depth==0:
   if clean(x[start:i]):out.append(clean(x[start:i]))
   start=i+1
 if clean(x[start:]):out.append(clean(x[start:]))
 return list(dict.fromkeys(out))
def chapter(title,topics=None,**extra):return {'title':clean(title),'topics':topics or [clean(title)],'pdfUnavailable':True,**extra}
courses=[]
for r in raw:
 code=r['exam'];g=r['grade'];name,domain,icon=META[code];text=r['text']
 assert text and 'Syllabus' in text or code=='iho'
 text=re.split(r'PATTERN OF SOF|Update\s*Zone',text)[0]
 text=re.split(r'\nSyllabus\s*\*?\s*:?\s*\n|\nपाठ्यक्रम\s*\n',text,maxsplit=1)[-1]
 # Four organisers' section labels differ. Preserve topic names, not publisher chapter order.
 sections=list(re.finditer(r'(?:Section\s*[–—-]\s*(\d+)\s*:|खंड\s*-?\s*(\d+)\s*:)',text))
 chapters=[]
 if sections:
  math_option=0
  for i,m in enumerate(sections):
   n=int(m.group(1) or m.group(2));body=text[m.end():sections[i+1].start() if i+1<len(sections) else len(text)].strip()
   body=re.sub(r'\nOR\s*$','',body)
   if re.search(r'Higher Order|उच्चतर|^Syllabus as per',body,re.I):continue
   if code=='imo' and n==3 and body.startswith('The syllabus'):
    chapters.append(chapter('Everyday Mathematics',['Mathematical reasoning and quantitative aptitude']));continue
   if code=='imo' and g>=11 and n in [2,4]:
    if n==2:math_option+=1
    section='Achievers Section' if n==4 else 'Mathematics option' if math_option==1 else 'Applied Mathematics option'
    chapters.extend(chapter(t,section=section) for t in split(body));continue
   if code in ['imo','iso','icso'] and n==1 and not (code=='iso' and g>=11):
    chapters.append(chapter('Logical Reasoning',split(body),section='Logical Reasoning'));continue
   if code=='iso' and g>=11:
    if n==1:
     parts=re.split(r'(Physics|Chemistry)\s*:',body)
     for j in range(1,len(parts),2):
      for t in split(parts[j+1]):chapters.append(chapter(t,section=parts[j]))
    else:
     choice='Mathematics option' if 'Sets' in body or 'Relations' in body else 'Biology option'
     chapters.extend(chapter(t,section=choice) for t in split(body))
   else:
    section=({1:'Economics',2:'Business Studies',3:'Accountancy'}.get(n) if code=='ico' else None)
    chapters.extend(chapter(t,**({'section':section} if section else {})) for t in split(body))
 else:
  text=re.split(r'Achievers Section\s*:',text)[0]
  chapters.extend(chapter(t) for t in split(text))
 # Source notes following SOF section text are not additional topics.
 chapters=[c for c in chapters if not re.match(r'Questions are based|NOTE|Questions of|Syllabus\*|\*',c['title'])]
 if code=='ieo' and g>=11:
  chapters=[chapter('Word and Structure Knowledge',['Vocabulary in context','Grammar and usage']),chapter('Reading',['Prose comprehension','Poetry comprehension']),chapter('Spoken and Written Expression',['Purpose, audience and appropriate register']),chapter('Achievers Section',['Higher-order language application'])]
 for ch in chapters:
  ch['title']=re.split(r'Questions are based|NOTE:|\*\s*',ch['title'])[0].strip()
  ch['topics']=[re.split(r'Questions are based|NOTE:|\*\s*',t)[0].strip() for t in ch['topics']]
 assert chapters,(code,g,text)
 note='Organiser syllabus topics grouped into learning units; unit numbers are site navigation, not textbook chapters. Original practice supports the syllabus and is not an official paper.'
 if code=='iso':note+=' SOF renamed NSO to ISO for 2026–27.'
 if code=='iso' and g>=11:note+=' Physics and Chemistry are common; choose Mathematics OR Biology, not both.'
 if code=='icso':note+=' Computer Science is ICSO; SOF ICO is Commerce for Classes 11–12.'
 if code=='iho':note+=' Official IHO eligibility starts at Class 3; Classes 1–2 are not offered as IHO.'
 if code=='ieo' and g>=11:note+=' The senior-class page specifies the school-prescribed syllabus rather than a detailed topic list; these preparation units follow the official section pattern.'
 if code=='imo' and g>=11:note+=' Mathematics and Applied Mathematics are alternatives in Section 2; prepare the option you enter, together with the common sections.'
 if code in ['imo','iso'] and g>=2:note+=' Level 1 includes current- and previous-class topics (60% / 40%); Achievers and Level 2 use current-class topics, as stated by SOF.'
 courses.append({'key':f'olympiad_{code}_{g}','board':'olympiad','boardLabel':'Olympiads','grade':g,'title':name,'name':name,'slug':code,'examCode':code.upper(),'domain':domain,'icon':icon,'academicYear':'2026–27','organiser':'Science Olympiad Foundation','groups':['sof'],'coverage':'units','coverageNote':note,'eligibility':f'Class {g}; school registration and organiser rules apply.','syllabusUrl':r['url'],'sourceDocuments':[],'chapters':chapters,'papers':[],'samplePage':None,'examPattern':{'questions':35 if g<=4 else 50,'minutes':60}})

soup=BeautifulSoup((AUDIT/'sources/hbcse-syllabus.html').read_text(encoding='utf-8'),'html.parser')
tabs=soup.select('[role=tabpanel]')
def national_units(index):
 text=tabs[index].get_text('\n',strip=True)
 if index==4:text=text.split('Elementary Astronomical notions:')[0]
 matches=list(re.finditer(r'(?:^|\n)([IVX]+)[.:]\s*([^\n]+)',text))
 result=[]
 for i,m in enumerate(matches):
  body=text[m.end():matches[i+1].start() if i+1<len(matches) else len(text)]
  # Reflow PDF-style wrapped paragraphs; split on semicolons into meaningful scopes.
  body=re.sub(r'\s+',' ',body).strip()
  topics=[clean(t) for t in re.split(r';|\.\s+(?=[A-Z])',body) if clean(t)]
  if index==4:topics=split(text[m.end():matches[i+1].start() if i+1<len(matches) else len(text)],True)
  result.append(chapter(m.group(2),topics or [clean(m.group(2))]))
 return result
biology=national_units(1);chemistry=national_units(2);physics=national_units(3);junior=national_units(5)
assert len(physics)>=15 and len(chemistry)>=12 and len(biology)>=8 and len(junior)>=10
junior.insert(0,chapter('Mathematical tools',['Polynomials','Linear and quadratic equations','Number systems','Triangles and trigonometry','Circles','Surface areas and volumes','Statistics']))
astro_text=tabs[4].get_text('\n',strip=True)
astronomy=[dict(ch,studyDomain='physics') for ch in copy.deepcopy(physics)]+[dict(ch,studyDomain='math') for ch in national_units(4)]+[chapter('Elementary Astronomy',[
'Solar System: Sun, planets, moons, comets and asteroids','Earth rotation, lunar phases, seasons, eclipses and tides','Stars, galaxies and galaxy clusters','Night sky, constellations, Milky Way, rising and setting','Telescopes, angular scales and astronomical observations'])]
ioqm=[chapter('Algebra',['Inequalities','Arithmetic, geometric and harmonic progressions','Indices','Systems of linear equations','Theory of equations','Binomial theorem and coefficients','Complex numbers','Polynomials','Functional equations','Sequences']),chapter('Plane Geometry',['Triangles, quadrilaterals and circles','Euclidean constructions','Ceva and Menelaus theorems','Trigonometric identities and compound angles','Sine and cosine rules','Coordinate geometry and conics','Vectors']),chapter('Combinatorics',['Counting principles','Permutations and combinations','Pigeonhole principle','Inclusion and exclusion','Recurrence relations','Graph arguments']),chapter('Number Theory',['Divisibility','Primes and factorisation','GCD and LCM','Congruences','Diophantine equations'])]
iarcs=BeautifulSoup((AUDIT/'sources/iarcs-topics.html').read_text(encoding='utf-8'),'html.parser')
basic=iarcs.find(lambda t:t.name in ['h2','h3'] and 'Basic topics' in t.get_text())
assert basic
basic_links=basic.find_next('ul').select('a[href]')
programming=[chapter(a.get_text(' ',strip=True),sourceUrl='https://www.iarcs.org.in'+a['href'] if a['href'].startswith('/') else __import__('urllib.parse',fromlist=['urljoin']).urljoin('https://www.iarcs.org.in/inoi/online-study-material/topics/',a['href'])) for a in basic_links]
assert len(programming)==13
RULES={
'ioqm':('IOQM · Advanced Mathematics','math','🔢',range(8,13),ioqm,'MTA(I) / HBCSE','https://ioqm.mtai.org.in/documents/elcrIOQM.pdf','Classes 8–12; born 1 August 2007–31 July 2014 inclusive for IOQM 2026. Passport, residency, school completion and university-entry conditions also apply.'),
'nsejs':('NSEJS · Junior Science','science','🔬',range(8,11),junior,'IAPT','https://iapt.manageexam.com/Student2026/Auth/Login','Classes 8–10 on 30 November 2026; born 1 January 2012–31 December 2013 inclusive. Full IAPT eligibility conditions apply.'),
'nsep':('NSEP · Physics','physics','⚛️',range(10,13),physics,'IAPT / HBCSE',None,None),
'nsec':('NSEC · Chemistry','chemistry','🧪',range(10,13),chemistry,'IAPT / HBCSE',None,None),
'nseb':('NSEB · Biology','biology','🧬',range(10,13),biology,'IAPT / HBCSE',None,None),
'nsea':('NSEA · Astronomy','astronomy','🔭',range(10,13),astronomy,'IAPT / HBCSE',None,None),
'ziozco':('ZIO / ZCO · Informatics & Programming','programming','⌨️',range(1,13),programming,'IARCS','https://www.iarcs.org.in/inoi/index.php','Open to school students up to Class 12 in 2026–27, with no minimum age. Completed Class 12 students are ineligible. Advanced programming preparation is shared across grades; ZCO supports C++, Java and Python, while INOI 2027 uses C++ only.')}
nat=json.loads((AUDIT/'national-extraction.json').read_text(encoding='utf-8'))
for code,(name,domain,icon,grades,units,organiser,eligurl,eligibility) in RULES.items():
 if not eligurl:eligurl='https://olympiads.hbcse.tifr.res.in/eligibility-of-science-olympiad/'
 if not eligibility:eligibility='Classes 10–12 at enrolment for NSE 2026; born 1 July 2007–30 June 2012 inclusive. Passport, residency, school completion and university-entry rules also apply. Not open to a simultaneous NSEJS 2026 candidate.'
 syllabus='https://www.iarcs.org.in/inoi/online-study-material/topics/' if code=='ziozco' else 'https://olympiads.hbcse.tifr.res.in/syllabus/'
 papers=[]
 if code.startswith('nse'):
  links=nat['iapt-2025']['links']; found=[x for x in links if re.search(rf'/{code.upper()}_-_2025_Set_\d+\.pdf$',x['url'],re.I)]
  assert found,code
  papers=[{'title':code.upper()+' 2025 · Official question paper','url':found[0]['url'],'kind':'past','year':2025}]
  # Final answer keys, not tentative keys; exact organiser links.
  candidates=[x for x in links if code.upper() in x['url'].upper() and re.search('Final.*(?:Key|Answer)|(?:Key|Answer).*Final',x['url'],re.I)]
  for x in candidates[:1]:papers.append({'title':code.upper()+' 2025 · Final answer key','url':x['url'],'kind':'answer-key','year':2025})
  archive='https://iapt.org.in/nse-2025-26/'
 elif code=='ioqm':
  archive='https://olympiads.hbcse.tifr.res.in/past-papers-sample-questions/'
  papers=[{'title':'IOQM 2024 · Official question paper · English','url':'https://olympiads.hbcse.tifr.res.in/wp-content/uploads/2026/10/ioqm-2024-english.pdf','kind':'past','year':2024},{'title':'IOQM 2024 · Official answer key','url':'https://olympiads.hbcse.tifr.res.in/wp-content/uploads/2026/10/ioqm2024-answerkey.pdf','kind':'answer-key','year':2024}]
 else:
  archive='https://www.iarcs.org.in/inoi/archives.php'
  for x in nat['iarcs-2026']['links']:
   if re.search(r'\.pdf$',x['url']) and re.search('zio|zco',x['url'],re.I):
    exam='ZIO' if '/zio2026/' in x['url'] else 'ZCO'
    solutions='solution' in x['url'].lower()
    papers.append({'title':exam+' 2026 · Official '+('worked solutions and cutoffs' if solutions else 'question paper'),'url':x['url'],'kind':'worked-solutions' if solutions else 'past','year':2026})
 for g in grades:
  courses.append({'key':f'olympiad_{code}_{g}','board':'olympiad','boardLabel':'Olympiads','grade':g,'title':name,'name':name,'slug':code,'examCode':code.upper(),'domain':domain,'icon':icon,'academicYear':'2026–27','organiser':organiser,'groups':['national'],'coverage':'units','coverageNote':'Shared examination syllabus, not a separate grade-specific book. Units organise the official topic scope; earlier-class knowledge is included. Original lessons and practice are supplementary. This course selection does not establish exam eligibility.','eligibility':eligibility,'eligibilityUrl':eligurl,'syllabusUrl':syllabus,'sourceDocuments':[],'chapters':copy.deepcopy(units),'papers':papers,'paperArchive':archive,'examPattern':{'questions':None,'minutes':None}})
for c in courses:
 seen=set(); unique=[]
 for ch in c['chapters']:
  identity=(ch['title'],ch.get('section'))
  if identity in seen:continue
  seen.add(identity);ch['no']=len(unique)+1;ch['topics']=list(dict.fromkeys(ch['topics']));unique.append(ch)
 c['chapters']=unique
 # Turn long parenthesised chapter headings into readable units with their subtopics.
 for ch in c['chapters']:
  if c['groups']==['sof'] and '(' in ch['title'] and ch['title'].endswith(')') and len(ch['title'])>75:
   heading,details=ch['title'].split('(',1)
   ch['title']=heading.strip();ch['topics']=split(details[:-1])
  ch['title']=ch['title'].replace('The d -and f -Block Elements','The d- and f-Block Elements')
  if ch['title']=='and other Developments in the Field of IT':ch['title']='Developments in Information Technology'
  for p in c['papers']:p['preview']=p['url'].lower().endswith('.pdf')
samples=json.loads((AUDIT/'samples.json').read_text(encoding='utf-8')) if (AUDIT/'samples.json').exists() else []
for c in courses:
 if c['groups']!=['sof']:continue
 sample=next((s for s in samples if s['exam']==c['slug'] and s['grade']==c['grade']),None)
 if sample:
  c['samplePage']=sample['page']
  c['papers']=[{'title':c['examCode']+' · Class '+str(c['grade'])+' · Official sample paper','url':x['url'],'kind':'sample'} for x in sample['links']]
data={'reviewedOn':'2026-12-16','academicYear':'2026–27','courses':courses}
(AUDIT/'catalogue.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
out='/* Organiser-linked Olympiad syllabus outlines. Sources and scope: curriculum-audit/olympiad/README.md. */\n(function(){\n\'use strict\';\nconst data='+json.dumps(data,ensure_ascii=False,indent=2)+';\n'
out+='for(const key of Object.keys(fullSyllabus))if(/^(?:imo|iso|ieo|igko|ico)Class\\d+$/.test(key))delete fullSyllabus[key];\nfor(const c of data.courses)fullSyllabus[c.key]=c;\nclassData.olympiad=Array.from({length:12},(_,i)=>({class:i+1,name:"Class "+(i+1),academicYear:data.academicYear,subjects:data.courses.filter(c=>c.grade===i+1).map(c=>({key:c.key,name:c.name,slug:c.slug,icon:c.icon,groups:c.groups}))}));\nwindow.OLYMPIAD_CURRICULUM=data;\nwindow.OlympiadCurriculum={resolveAlias(key){const m=String(key).match(/^(imo|iso|nso|ieo|igko|ico|icso)Class(\\d+)$/i);return m?"olympiad_"+({nso:"iso",ico:"icso"}[m[1].toLowerCase()]||m[1].toLowerCase())+"_"+m[2]:key;}};\n})();\n'
(ROOT/'olympiad-curriculum.js').write_text(out,encoding='utf-8')
print(json.dumps({'courses':len(courses),'units':sum(len(c['chapters']) for c in courses),'topics':sum(len(ch['topics']) for c in courses for ch in c['chapters']),'exams':sorted(set(c['examCode'] for c in courses))}))
