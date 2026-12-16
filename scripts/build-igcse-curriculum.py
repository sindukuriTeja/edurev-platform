import pathlib,json,re,csv,shutil
r=pathlib.Path(__file__).resolve().parents[1];base=r/'curriculum-audit/igcse'
data=json.loads((base/'headings.json').read_text(encoding='utf8'))
def ch(title,topics=None,page=None):return {'title':title,'topics':topics or [title],**({'sourcePages':[page]} if page else {})}
def tidy(t):
 t=re.sub(r'\s*Notes and examples.*$','',t)
 t=re.sub(r'\s*\(?continued\)?\s*:?$','',t,flags=re.I)
 return t.strip(' :–-')
skills={
 'Reading':['Explicit meaning and relevant detail','Inference, attitudes and viewpoints','Selecting and summarising information','Language, structure and effects on readers'],
 'Writing':['Audience, purpose and register','Organising and developing ideas','Vocabulary, sentence structure and accuracy','Planning, drafting and editing'],
 'Listening':['Main ideas and supporting detail','Attitudes, opinions and inference','Selecting information from spoken texts'],
 'Speaking':['Communicating information and opinions','Developing responses and explanations','Fluency, pronunciation and interaction'],
 'Speaking and Listening':['Presenting and developing ideas','Responding to questions and other speakers','Listening for meaning and viewpoint']}
foreign=['0544','0547','0520','0525','0535','0716','0546','0530']
topics=[ch('Everyday activities',['Time expressions','Food and drink','The human body and health','Travel and transport']),ch('Personal and social life',['Self, family and friends','Home and household','Clothes and accessories','Leisure and holidays']),ch('The world around us',['People and places','Environment, climate and weather','Communications and technology','Buildings and services']),ch('The world of work',['Education and training','Jobs, careers and the workplace']),ch('The international world',['Countries, nationalities and languages','Culture, customs, faiths and celebrations'])]
manual={
 '0509':[ch('Reading',['Modern Chinese fiction and non-fiction','Classical Chinese comprehension','Explicit and implicit meanings','Language, structure and effects']),ch('Writing',['Discursive and argumentative writing','Descriptive and narrative composition','Organisation, vocabulary and accuracy'])],
 '0502':[ch('Reading',skills['Reading']),ch('Writing',skills['Writing'])],
 '0518':[ch('Reading',skills['Reading']),ch('Writing',skills['Writing'])],
 '0523':[ch(k,skills[k])for k in ['Reading','Writing','Listening','Speaking']],
 '0539':[ch(k,skills[k])for k in ['Reading','Writing','Listening','Speaking']],
 '0457':[ch('Research, analysis and evaluation',['Research questions and sources','Evidence, reliability and bias','Arguments, causes and consequences','Local, national and global perspectives']),ch('Reflection, communication and collaboration',['Reflecting on learning and perspectives','Communicating a reasoned response','Planning and evaluating team action']),ch('Global issues: optional enquiry contexts',['Arts, culture and communities','Climate, energy and resources','Conflict, peace and political power','Development, trade and globalisation','Digital world, media and technology','Education, employment and inequality','Health, identity and inclusion','Migration, cities and transport','Environment, food, water and agriculture','Law, values, beliefs, sport and recreation']),ch('Assessment projects',['Written examination: source evaluation','Individual report: research and perspectives','Team project: action and reflective paper'])],
 '0499':[ch('Language: vocabulary and translation',['Prescribed vocabulary list','Unseen Sanskrit prose comprehension','Translation into English']),ch('Grammar',['Nouns, pronouns and adjectives','Verbs, participles and infinitives','Sandhi, compounds and syntax']),ch('Verse: Bhagavad Gītā',['Prescribed passages for 2026–2027','Translation and literary appreciation']),ch('Sanskrit prose and epic civilisation',['Prescribed Mahābhārata prose selections','Cultural and philosophical contexts']),ch('Prose: Pañcatantra',['Six prescribed prose selections','Translation, meaning and literary appreciation'])],
 '0413':[ch('Anatomy and physiology',['Skeletal and muscular system','Respiratory system','Circulatory system','Energy supply and exercise','Simple biomechanics']),ch('Health, fitness and training',['Health and wellbeing','Components of fitness','Fitness testing','Principles and methods of training','Diet, nutrition and performance']),ch('Skill acquisition and psychology',['Skills and abilities','Stages of learning','Guidance and feedback','Goal setting','Motivation and arousal']),ch('Social, cultural and ethical influences',['Participation and access','Commercialisation and the media','Ethics and sporting behaviour','Performance-enhancing drugs']),ch('Practical performance',['Four activities from at least two categories','Skills, technique and performance','Safe practice and assessment evidence'])],
 '0410':[ch('Listening: musical understanding',['Elements of music','Instruments, ensembles and musical traditions']),*[ch('Area of study '+str(i+1)+': '+t)for i,t in enumerate(['Baroque music','Classical music','Romantic music','Music and words','Music for dance','Music for small ensemble','Music for stage and screen'])],ch('Performing',['Individual performance','Ensemble performance']),ch('Composing',['Developing musical ideas','Structure, notation and recording compositions'])],
 '0480':[ch('Language',['Prescribed Latin vocabulary','Morphology','Syntax','Comprehension and translation']),ch('Literature',['Prescribed verse selections for the examination year','Prescribed prose selections for the examination year','Literary analysis and personal response'])],
 '0400':[ch('Common skills',['Recording observations and ideas','Exploring materials and techniques','Developing and refining a personal response']),ch('Areas of study',['Painting and other media','Graphic communication','Three-dimensional design','Textiles and fashion','Photography']),ch('Portfolio',['Research and supporting studies','Developing ideas and final outcomes']),ch('Externally set assignment',['Choosing a paper and preparing studies','Producing the final outcome'])],
 '0411':[ch('From script to performance',['Character, dialogue and dramatic structure','Performance space and staging','Voice, movement and interaction','Design and technical elements']),ch('Devising original drama',['Responding to a stimulus','Developing and rehearsing dramatic ideas','Group collaboration','Evaluating performance decisions']),ch('Dramatic and theatrical terms',['Performance and production vocabulary','Explaining intended effects on an audience'])],
 '0475':[ch('Poetry',['Songs of Ourselves: prescribed 2028 selection','Alternative prescribed poetry selections','Voice, imagery, structure and effects']),ch('Prose',['School choice from the 2028 prescribed prose list','Character, setting and narrative perspective','Themes, language and essay responses']),ch('Drama and unseen texts',['School choice from the 2028 prescribed drama list','Dialogue, dramatic action and stage effects','Unseen poetry and prose responses']),ch('Optional coursework route',['Teacher and learner selection of appropriate texts','Developing a sustained literary argument','Comparative and critical writing'])],
 '0474':[ch('Poetry',['Prescribed poetry for examination in 2028','Voice, imagery, structure and effects']),ch('Prose',['Prescribed prose options for examination in 2028','Narrative, characters and themes']),ch('Drama',['Prescribed drama options for examination in 2028','Dialogue and dramatic effects']),ch('Literary response',['Close analysis and interpretation','Evidence, comparison and essay structure'])],
 '0408':[ch('Coursework portfolio',['Critical response to literature','Empathic response','Reflective commentary']),ch('Unseen response',['Unseen poetry','Unseen prose']),ch('Set texts',['School choice from the 2028 prescribed list','Character, themes and contexts','Language, form and structure'])]
}
for code in foreign:manual[code]=[ch(k,skills[k])for k in ['Listening','Reading','Speaking','Writing']]+topics
courses=[];excluded=[]
for x in data:
 code=x['code'];valid=x['firstYear']<=2028<=x['lastYear']
 if not valid and code!='0499':excluded.append({'code':code,'name':x['name'],'years':x['years'],'reason':'Not available for 2028; see official subject page','url':x['url']});continue
 chapters=[];current=None;section='';seen={};group=''
 if code in manual:chapters=json.loads(json.dumps(manual[code]))
 else:
  for h in x['headings']:
   t=tidy(h['text']);size=h['size']
   if not t or not re.search('[A-Za-z]',t) or re.search(r'[\x00-\x08\x0e-\x1f]',t):continue
   if t in ['Biology','Chemistry','Physics','Christianity','Islam','Judaism']:section=t;continue
   if t.startswith(('Core subject content','Extended subject content','Computer systems','Algorithms, programming','Paper 1','Paper 2')):continue
   if re.match(r'^[CE]\d+\.\d+\s+',t):
    if current is None:continue
    if 'Extended content only' in t:continue
    match=re.match(r'^([CE]\d+\.\d+)\s+(.+)',t);topic=match[1]+' · '+match[2]
    if topic not in current['topics']:current['topics'].append(topic)
    continue
   major=bool(re.match(r'^(?:[BPCIJ]?\d+)\s+(?:–\s+)?\D',t)) or (size>=12 and not re.match(r'^\d+\.\d+',t))
   minor=re.match(r'^([BPC]?\d+\.\d+)\.?\s+(.+)',t)
   if minor:
    if current and minor[2] not in current['topics']:current['topics'].append(minor[2])
   elif major:
    if t in ['Skills','Topic areas','Topics','Glossary of text types','Syllabus content','Detailed specific examples','Accounting ratios','Formulas and ratios','Named studies reference list','considerations','Equipment for Paper 1, 2 and 4','Resource skills']:continue
    if code=='0493' and (h['page']>12 or not re.match(r'^\d+\s+',t)):continue
    if code=='0490' and not re.match(r'^[CIJ]\d+\s+',t):continue
    title=re.sub(r'^(?:[BPCIJ]?\d+)\s+(?:–\s+)?','',t)
    if code=='0454' and title=='Enterprise opportunities, risk, legal obligations and ethical':title+=' considerations'
    if code=='0470' and title=='Depth study E: The Second World War in Europe and the Asia–Pacific,':title+=' 1939–c.1945'
    if section:title=section+' · '+title
    if code=='0479' and title=='Quartiles, percentiles and measures of':title+=' dispersion'
    current=seen.get(title)
    if current is None:current=ch(title,[],h['page']);current['topics']=[];chapters.append(current);seen[title]=current
  for cc in chapters:
   if not cc['topics']:cc['topics']=skills.get(cc['title'],[cc['title']])
 if not chapters:raise ValueError('No chapters for '+code)
 # Prescribed 2028 options with verified complete historical PDFs.
 if code=='0475':
  for cc in chapters:
   if cc['title']=='Prose':cc['topics'].append('Jane Austen · Pride and Prejudice (prescribed 2028 option)')
   if cc['title']=='Drama and unseen texts':cc['topics'].append('William Shakespeare · The Tempest (prescribed 2028 option)')
 # Remove loose table section labels already represented by their detailed units.
 if code=='0493':chapters=[ch('Paper 1: '+t)for t in ['Major themes of the Qur’an','The history and importance of the Qur’an','The life and importance of the Prophet Muhammad (pbuh)','The first Islamic community']]+[ch('Paper 2: '+t)for t in ['Major teachings in the Hadiths of the Prophet','The history and importance of the Hadiths','The Rightly Guided Caliphs and their importance as leaders','The Articles of Faith and the Pillars of Islam']]
 if code=='0470':
  grouped=[];group=None
  for cc in chapters:
   title=cc['title']
   if title=='Depth studies' or title=='1939–c.1945':continue
   if title.startswith(('Core content:','Depth study ')):group=ch(title);group['topics']=[];grouped.append(group)
   elif group:
    if title.endswith('empires in the'):title+=' nineteenth century?'
    group['topics'].append(title)
  chapters=grouped
 if code=='0654':
  old=next((c for c in chapters if c['title']=='Physics · Electricity'),None)
  if old:
   target=next(c for c in chapters if c['title']=='Physics · Electricity and magnetism');target['topics'].extend(old['topics']);chapters.remove(old)
 if code=='0460':
  headings=['Cartographic skills','Graphical skills','GIS and image skills','Mathematical skills','Fieldwork skills']
  target=next((c for c in chapters if c['title']=='Geographical Skills'),None)
  if target:
   target['topics']=headings;chapters=[c for c in chapters if c['title']not in headings]
 for i,cc in enumerate(chapters):
  cc['no']=i+1;cc['topics']=list(dict.fromkeys(tidy(t)for t in cc['topics']));cc['pdfUnavailable']=True
  cc['studyNote']='Syllabus outline. Consult the official document for full learning objectives, optional routes, Core / Extended requirements and assessment details.'
 title=re.sub(r'\s*[-–]?\s*'+code+r'\s*(?:New)?$','',x['name']).strip()
 if code=='0499':title+=' · final assessment June 2027'
 if re.search('Language|English|Sanskrit|Latin|Literature|Chinese|Swahili|Urdu|Thai|Setswana|Vietnamese|Portuguese|Turkish|Indonesia',title,re.I):area='languages';icon='📖'
 elif code in ['0452','0264','0455','0454','0715']:area='business';icon='📊'
 elif code in ['0478','0417','0445']:area='technical';icon='💻'
 elif code in ['0400','0410','0411','0413','0648']:area='creative';icon='🎨'
 elif code in ['0470','0460','0457','0490','0493','0448','0495','0471']:area='humanities';icon='🌍'
 else:area='science';icon='🔬'
 if code in ['0580','0606','0607','0479']:icon='🔢'
 slug={'0580':'math','0606':'additionalmath','0607':'internationalmath','0610':'biology','0620':'chemistry','0625':'physics','0478':'computer','0417':'ict','0452':'accountancy','0264':'business','0455':'economics','0549':'hindi','0499':'sanskrit','0413':'pe','0400':'art','0410':'music','0680':'environmental','0648':'homescience','0460':'geography','0470':'history','0495':'sociology','0266':'psychology'}.get(code, 'english'+code if 'English'in title else re.sub('[^a-z]','',title.lower())[:28]+code)
 notes='Complete two-year course outline shared by Classes 9–10; school teaching order and subject availability vary. The syllabus year is the examination year. Optional units and set texts must be selected using that year’s official document. These are syllabus units, not publisher textbook chapters.'
 if code=='0499':notes='Withdrawn qualification: final assessment June 2027. This 2026–2027 reference is not an option for 2028 examinations.'
 if code in ['0475','0474','0408']:notes+=' Reading-list entries here are route summaries; the official PDF contains the complete prescribed text and edition choices for 2028.'
 courses.append({'subjectCode':code,'name':title,'title':title,'slug':slug,'board':'igcse','boardLabel':'Cambridge IGCSE','academicYear':'Syllabus reference','examYear':2028 if valid else 2027,'examYears':str(x['firstYear']) if x['firstYear']==x['lastYear']else x['years'],'groups':[area],'icon':icon,'coverage':'units','coverageNote':notes,'syllabusUrl':x['url'],'sourceDocuments':[{'title':f"{code} · Official syllabus PDF · {x['years']}",'url':x['pdf']}], 'chapters':chapters,'sourceSha256':x['sha256'],'reviewedOn':'2026-12-16'})
courses.sort(key=lambda x:(0 if x['subjectCode']in ['0500','0510','0475','0580','0610','0620','0625','0549','0499']else 1,x['name']))
payload={'reviewedOn':'2026-12-16','examinationYear':2028,'courses':courses,'excluded':excluded}
js='/* Cambridge IGCSE A*–G subject outlines. Sources and examination years are recorded per course. */\n(function(){\n\'use strict\';\nconst data='+json.dumps(payload,ensure_ascii=False,indent=2)+';\nclassData.igcse=[9,10].map(grade=>{const subjects=data.courses.map(source=>{const key=`igcse_${source.subjectCode}_${grade}`;const course=JSON.parse(JSON.stringify(source));Object.assign(course,{key,grade,codes:[]});fullSyllabus[key]=course;return {key,slug:source.slug,name:source.name+` (${source.subjectCode})`,icon:source.icon,groups:source.groups};});return {class:grade,name:`Class ${grade} · Cambridge IGCSE`,academicYear:\'2028 examination planning\',subjects};});\nwindow.IGCSE_CURRICULUM=data;\n})();\n'
(r/'igcse-curriculum.js').write_text(js,encoding='utf8')
with (base/'coverage.csv').open('w',newline='',encoding='utf8')as f:
 w=csv.writer(f);w.writerow(['code','subject','exam_years','units','topics','syllabus_page','official_pdf','sha256'])
 for c in courses:w.writerow([c['subjectCode'],c['name'],c['examYears'],len(c['chapters']),sum(len(ch['topics'])for ch in c['chapters']),c['syllabusUrl'],c['sourceDocuments'][0]['url'],c['sourceSha256']])
(base/'README.md').write_text('''# Cambridge IGCSE curriculum audit

Reviewed 16 December 2026. Cambridge International official subject pages and syllabus PDFs are the sources. This catalogue targets the **2028 A*–G examinations**, with Sanskrit 0499 explicitly retained as a **final June 2027** reference. It does not represent separate 9–1 entries, Cambridge Primary, Lower Secondary or AS & A Levels.

Classes 9 and 10 share the complete two-year course outline. Cambridge does not prescribe a universal class-by-class teaching order or one textbook; schools choose an appropriate sequence, optional units, assessment routes and reading selections. Units are syllabus outlines, not publisher textbook tables of contents. Read the official syllabus for all detailed learning objectives, assessment rules, selected texts and editions. Literature reading lists in the app are route summaries, with the complete list linked in the official PDF.

The eight existing resource tabs are available. Worked answers and activities are original supporting-skills material, not Cambridge examination mark schemes or publisher exercise answers. No Cambridge textbook PDF has been bundled, and no NCERT book is substituted. Users may import their own textbook into the existing in-site reader.

`coverage.csv` records every published course, exam years, counts, official sources and source hashes. Raw source PDFs and extracted text are ignored by Git and are not deployed. Business uses 0264; legacy 0450 is excluded. Digital Computer Science 0265 starts in 2029 and is excluded from this 2028 catalogue. Other expired subject entries are not offered as current courses.
''',encoding='utf8')
print(json.dumps({'subjects':len(courses),'units':sum(len(c['chapters'])for c in courses),'topics':sum(len(ch['topics'])for c in courses for ch in c['chapters']),'excluded':len(excluded),'minimumTopics':min(sum(len(ch['topics'])for ch in c['chapters'])for c in courses)}))
