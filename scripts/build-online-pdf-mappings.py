from pathlib import Path
import json,re,sys,pymupdf
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1];r=root/'curriculum-audit/cisce/sources/online-pdf-search'
text=(root/'cisce-curriculum.js').read_text(encoding='utf-8');catalogue=json.JSONDecoder().raw_decode(text.split('const data=',1)[1])[0];courses={c['key']:c for c in catalogue['courses']}
samples=json.loads((r/'real-sample-inspection.json').read_text(encoding='utf-8'));books=[];used=set();misses=[]
def bind(prefix,grade,slug,chapter_re,topic_re,start,title=None,end=18):
 source=next((s for s in samples if s['file'].startswith(prefix)),None)
 if not source or source['isTeacherManual']:misses.append((prefix,'missing/teacher'));return
 course=courses['cisce_'+slug+'_'+str(grade)];maps=[]
 for ch in course['chapters']:
  if not re.search(chapter_re,ch['title'],re.I):continue
  tp={}
  for ti,topic in enumerate(ch['topics']):
   if not re.search(topic_re,topic,re.I):continue
   key=(course['key'],ch['no'],ti)
   if key in used:continue
   used.add(key);tp[str(ti)]=start
  if tp:maps.append(dict(key=course['key'],chapterNo=ch['no'],chapterTitle=ch['title'],topicPages=tp))
 if not maps:misses.append((prefix,course['key']));return
 publisher='Orient BlackSwan' if not prefix.startswith('kopy-') else ('Ratna Sagar' if 'Living Science' in source.get('title','') or 'Geography' in source.get('title','') or 'History' in source.get('title','') else 'Nageen Prakashan')
 books.append(dict(id=Path(source['file']).stem,title=title or source.get('title') or source['series'].replace('-',' ').title()+' '+str(grade),grade=grade,publisher=publisher,edition='Public publisher preview; may be an earlier edition than your school book',kind='sample',url=source['url'],sourcePage=source['sourcePage'],pages=source['pages'],bytes=source['bytes'],sha256=source['sha256'],coverageNote='Only the sample pages released by the publisher are available. This is not a complete textbook or complete coverage of this topic.',verifiedOn='2026-12-16',mappings=maps,evidence={'file':source['file'],'bodyPages':[start,min(end,source['pages'])]}))

# Student textbook pages, not the teacher-resource manuals returned by some catalogue links.
bind('inspired-environmental-studies-1-',1,'evs',r'About Me',r'sense',9,'Inspired Environmental Studies 1 · My Senses')
bind('inspired-environmental-studies-2-',2,'evs',r'Water',r'.',10,'Inspired Environmental Studies 2 · Water')
bind('inspired-science-3-0c1',3,'science',r'Insects',r'.',5,'Inspired Science 3 · Insects')
bind('inspired-science-4-d53',4,'science',r'Adaptation in Animals',r'.',5,'Inspired Science 4 · Adaptation in Animals')
bind('inspired-science-5-e5f',5,'science',r'Work and Energy',r'.',5,'Inspired Science 5 · Work and Energy')
bind('inspired-science-6-99e',6,'physics',r'Force',r'.',6,'Inspired Physics 6 · Force')
bind('inspired-science-6-147',6,'chemistry',r'Matter',r'.',6,'Inspired Chemistry 6 · Matter')
bind('inspired-science-6-18f',6,'biology',r'Human Body',r'digest|carbohydrate|alimentary',7,'Inspired Biology 6 · Digestion')
# Start the macronutrient digestion topic at the actual chemical-digestion pages.
for book in books:
 if book['id']=='inspired-science-6-18f05b0c':
  book['mappings'][0]['topicPages']['2']=10

bind('inspired-science-7-23e',7,'physics',r'Light',r'.',6,'Inspired Physics 7 · Light Energy')
bind('inspired-science-7-dd0',7,'chemistry',r'Elements|Compounds|Mixtures',r'.',6,'Inspired Chemistry 7 · Elements, Compounds and Mixtures')
bind('inspired-science-7-775',7,'biology',r'Plant Life',r'photosynth|transport|xylem|phloem',6,'Inspired Biology 7 · Plant Life')
bind('inspired-science-8-6bb',8,'physics',r'Force|Pressure',r'force|pressure|moment|friction',6,'Inspired Physics 8 · Force and Pressure')
bind('inspired-science-8-c01',8,'chemistry',r'Chemical Reactions',r'.',6,'Inspired Chemistry 8 · Chemical Reactions')
bind('inspired-science-8-88b',8,'biology',r'Ecosystem',r'.',6,'Inspired Biology 8 · Ecosystems')
bind('inspired-social-studies-1-',3,'social',r'Heritage',r'.',5,'Inspired Social Studies 3 · Our Heritage')
bind('inspired-social-studies-2-',4,'social',r'Citizen',r'.',5,'Inspired Social Studies 4 · Understanding Civics')
bind('inspired-social-studies-3-',5,'social',r'Earth',r'eclipse|sun|moon|solar|lunar',5,'Inspired Social Studies 5 · Eclipses')
bind('inspired-history-6-',6,'history',r'River Valley',r'Indus|Harappa',6,'Inspired History 6 · Harappan Civilisation')
# The regional-kingdom sample for Class 7 does not match the current listed units; omitted.
bind('inspired-history-8-',8,'history',r'India in the 18th',r'.',6,'Inspired History 8 · India in the Eighteenth Century')
bind('inspired-geography-6-',6,'geography',r'Landforms',r'.',6,'Inspired Geography 6 · Landforms')
bind('inspired-geography-7-',7,'geography',r'Weather|Climate',r'.',6,'Inspired Geography 7 · Weather and Climate')
bind('inspired-geography-8-',8,'geography',r'Migration',r'.',6,'Inspired Geography 8 · Migration')
for g in [1,2]:bind(f'inspired-maths-{g}-',g,'math',r'^Numbers$',r'number|count|digit|place|compar|before|after|order|zero',7,'Inspired Maths '+str(g)+' · Number Work')
bind('inspired-maths-3-',3,'math',r'^Numbers$',r'.',7,'Inspired Maths 3 · Four-Digit Numbers')
bind('inspired-maths-4-',4,'math',r'Number Operations',r'multipli|product',7,'Inspired Maths 4 · Multiplication')
bind('inspired-maths-5-',5,'math',r'Factors|Playing',r'.',8,'Inspired Maths 5 · Factors and Multiples')
bind('inspired-maths-6-',6,'math',r'Geometry',r'line|angle|parallel|perpend',7,'Inspired Maths 6 · Lines and Angles')
bind('inspired-maths-7-',7,'math',r'Mensuration',r'.',7,'Inspired Maths 7 · Perimeter and Area')
bind('inspired-maths-8-',8,'math',r'Ratio and Proportion',r'direct|inverse|variatio',7,'Inspired Maths 8 · Direct and Inverse Variation')
for g in range(1,9):
 # Generic English readers are supporting texts selected for reading practice, not
 # falsely prescribed ICSE literature titles.
 bind(f'new-buzzword-{g}-',g,'english' if g<=5 else 'englishliterature',r'Reading and Writing|Reading and Responding to Prose',r'stor|read|Picture|character|sequence|inference',8,'New Buzzword '+str(g)+' · Reading Sample')
 # Hindi previews are genuine language-reader pages. Limit links to reading skills.
 bind(f'anurag-hindi-pathmala-{g}-',g,'hindi',r'पढ़ना',r'अर्थ समझकर पढ़ना',8,'Anurag Hindi Pathmala '+str(g)+' · Reading Sample')

# Public retailer previews of actual textbooks; front matter alone is never mapped.
bind('kopy-a5a4',9,'chemistry',r'Language of Chemistry',r'symbol|valen|formula|radical',8)
bind('kopy-24b7',9,'biology',r'Basic Biology',r'cell|protoplasm|prokary|eukary',8)
bind('kopy-922b',9,'physics',r'Measurements',r'.',8)
bind('kopy-8579',9,'civics',r'Our Constitution',r'.',7)
bind('kopy-48b1',9,'geography',r'Our World',r'Earth|planet|shape|globe|oblate',8)
bind('kopy-bd7c',9,'pe',r'Human Anatomy',r'skelet|bone|anatom',14)
bind('kopy-5b97',10,'chemistry',r'Periodic Properties',r'.',8)
bind('kopy-2ca4',10,'biology',r'Basic Biology',r'Cell Cycle|Division',8)
bind('kopy-20cb',10,'physics',r'Force, Work',r'Turning|moment|equilibrium|gravity',8)
bind('kopy-abb5',10,'civics',r'Union Legislature',r'.',7)
bind('kopy-c150',10,'geography',r'Topographical',r'.',8)
bind('kopy-451f',11,'biotechnology',r'Introduction to Biotechnology',r'Historical|definition|discover',10)
bind('kopy-90f5',11,'accountancy',r'Introduction to Accounting',r'Meaning and definition',10)
bind('kopy-43b1',11,'chemistry',r'Redox Reactions',r'.',12)
bind('kopy-2b2f',11,'physics',r'Properties of Bulk Matter',r'Solids',10)
bind('kopy-1535',12,'biotechnology',r'Molecular Biology',r'Nucleic acids',10)
bind('kopy-20f2',12,'accountancy',r'Financial Statement Analysis',r'.',10)
bind('kopy-1bd5',12,'physics',r'Optics',r'Ray Optics',10)

data=dict(reviewedOn='2026-12-16',books=books)
(root/'cisce-publisher-pdfs.js').write_text('/* Genuine public student-textbook previews; each link is limited to verified related topics. */\nwindow.CISCE_PUBLISHER_PDFS = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
(root/'curriculum-audit/cisce/publisher-pdf-mappings.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(books=len(books),courses=len(set(m['key'] for b in books for m in b['mappings'])),topics=len(used),unmatched=misses),ensure_ascii=False))

# Complete historical editions. Copyrighted modern annotations/collections are not copied.
local=[]
plays=[('shakespearesjul00kellgoog','Julius Caesar',[9,10],{'I':50,'II':72,'III':96,'IV':123,'V':141},'1910 · Brainerd Kellogg edition'),('shakespearestra24rolfgoog','Macbeth',[11,12],{'I':54,'II':76,'III':92,'IV':114,'V':137},'1903 · W. J. Rolfe edition')]
for identifier,title,grades,actpages,edition in plays:
 for grade in grades:
  course=courses['cisce_'+('englishliterature' if grade<=10 else 'english')+'_'+str(grade)];ch=next(ch for ch in course['chapters'] if ch['title'].startswith(title))
  tp={str(i):actpages[t.split()[-1]] for i,t in enumerate(ch['topics'])}
  local.append(dict(title=title+' – William Shakespeare (complete historical edition)',edition=edition+'. Historical reading edition; school annotations and pagination may differ.',kind='full-text',sourceFile=str(r/(identifier+'.pdf')),grade=grade,examYear=2028,source='https://archive.org/details/'+identifier,rightsNote='Historical edition, original authors and editor in the public domain; preserve the original scan.',mappings=[dict(subjectKey=course['key'],chapterNo=ch['no'],chapterTitle=ch['title'],page=next(iter(tp.values())),topicPages=tp)]))
private=root/'textbooks/cisce-import/online-full-plays.json';private.parent.mkdir(parents=True,exist_ok=True);private.write_text(json.dumps(dict(version=1,books=local),ensure_ascii=False,indent=2),encoding='utf-8')
