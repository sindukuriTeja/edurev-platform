from pathlib import Path
import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1]
audit=root/'curriculum-audit/cisce'
framework=json.loads((audit/'framework-extraction.json').read_text(encoding='utf-8'))
exam=json.loads((audit/'exam-outline-extraction.json').read_text(encoding='utf-8'))
corrections=json.loads((audit/'topic-corrections.json').read_text(encoding='utf-8'))
for chapter in framework:
 if chapter['grade']==6 and chapter['slug']=='biology' and chapter['title'] in corrections['chapters']:
  chapter['topics']=corrections['chapters'][chapter['title']]

courses=[]
primary='https://cisce.org/wp-content/uploads/2025/03/PrimaryCurriculum.pdf'
upper='https://cisce.org/wp-content/uploads/2025/03/UpperPrimary.pdf'
prescribed={'icse':'https://cisce.org/wp-content/uploads/2026/04/33.-Appendix-I-List-of-Prescribed-Textbooks.pdf','isc':'https://cisce.org/wp-content/uploads/2026/04/40.-Appendix-I-List-of-Prescribed-Textbooks.pdf'}
def tidy(s):
 s=re.sub(r'\s+',' ',s).strip(' .:;–-')
 s=re.sub(r'\s+\d{1,2}\s*(?:Marks)?$','',s)
 return s
def topic(s):
 s=tidy(s)
 s=re.sub(r'^\([a-zivx]+\)\s*','',s)
 s=s.split(':')[0].strip() if ':' in s else s
 if len(s)>125:
  s=re.split(r';|\.(?:\s|$)|\s[–—]\s|\s-\s',s)[0]
 if len(s)>125:s=s.split(',')[0]
 if len(s)>125:s=s[:125].rsplit(' ',1)[0]
 return s
def ch(title,topics=None,**kw):return {'title':title,'topics':topics or [title],**kw}
def rows(g,s):return [x.copy() for x in framework if x['grade']==g and x['slug']==s]
def record(g,s):return next(x for x in exam if x['grade']==g and x['examYear']==2028 and x['subject']==s)
def add(g,slug,name,chapters,source=None,**kw):
 source=source or (primary if g<=5 else upper if g<=8 else 'https://cisce.org/regulations-and-syllabuses-'+('icse' if g<=10 else 'isc')+'-2028/')
 scope=kw.pop('coverageNote',None) or ('CISCE framework themes and skills. Schools choose reading texts and textbook editions; unit numbers here organise the framework rather than reproduce a publisher’s table of contents.' if g<=8 else 'Latest published examination-year 2028 syllabus. These are syllabus units and prescribed reading selections, not a publisher’s chapter order. Students appearing in 2027 must use the separate 2027 syllabus. Subject combinations and electives depend on your school.')
 c=dict(board='icse',boardLabel='CISCE' if g<=8 else 'ICSE' if g<=10 else 'ISC',grade=g,name=name,title=name,slug=slug,key=f'cisce_{slug}_{g}',icon='📖',academicYear='2026–27',curriculumEdition='CISCE primary/upper-primary framework' if g<=8 else 'Examination 2028',codes=[],coverage='units',unitLabel='Chapters, themes and skills',coverageNote=scope,syllabusUrl=source,groups=['academic'],chapters=[])
 c.update(kw)
 if g>=9:c['examYear']=2028
 for x in chapters:
  title=tidy(x['title']);ts=list(dict.fromkeys((tidy(t) if g==6 and slug=='biology' else topic(t)) for t in x.get('topics',[]) if topic(t)))
  ts=[t for t in ts if len(t)>3 and not re.search(r'^(?:All physical quantities|Numerical problems are included|Candidates|The following terms|To develop|To enable|Since |Note |Practical problems|Scope |Students will)',t,re.I)]
  if not ts:ts=[title]
  unit=dict(no=len(c['chapters'])+1,title=title,bookTitle='CISCE framework' if g<=8 else f'{c["boardLabel"]} syllabus · 2028',bookChapterNo=len(c['chapters'])+1,topics=ts,concepts=[],topicCoverage='curriculum unit')
  for k in ['sourcePages','section','studyNote']: 
   if x.get(k):unit[k]=x[k]
  c['chapters'].append(unit)
 if not c['chapters']:raise ValueError((g,name,'empty'))
 courses.append(c);return c

# Framework courses: reading books are school selections, not invented prescribed texts.
names={'english':'English','hindi':'Hindi · Second Language','math':'Mathematics','evs':'Environmental Studies (EVS)','science':'Science','social':'Social Studies','computer':'Computer Studies','physics':'Physics','chemistry':'Chemistry','biology':'Biology','geography':'Geography','art':'Art'}
icons={'english':'🔤','hindi':'अ','math':'🔢','evs':'🌱','science':'🔬','social':'🌍','computer':'💻','physics':'⚡','chemistry':'⚗️','biology':'🌿','geography':'🗺️','art':'🎨','pe':'🏃','sanskrit':'ॐ'}
for g in range(1,9):
 for slug in (['english','hindi','math','evs','computer'] if g<=2 else ['english','hindi','math','science','social','computer'] if g<=5 else ['hindi','math','physics','chemistry','biology','geography','computer','art']):
  units=rows(g,slug)
  for x in units:
   x['title']=x['title'].replace('Study of Continents: Europe, Africa, Australia and','Study of Continents: Europe, Africa, Australia and Antarctica').replace('Human Body – Endocrine, Circulatory and Nervous','Human Body – Endocrine, Circulatory and Nervous Systems')
   if slug=='hindi':
    x['title']='सुनना और बोलना' if len(units)==2 and x==units[0] or 'सुनना' in x['title'] else 'पढ़ना और लिखना' if 'पढ़' in x['title'] or 'पठन' in x['title'] or 'पढ़' in x['title'] else 'व्याकरण और भाषा'
    x['topics']=({'सुनना और बोलना':['सुनकर अर्थ समझना','स्पष्ट उच्चारण और बातचीत','कहानी और कविता सुनना','अनुभव सुनाना'],'पढ़ना और लिखना':['अर्थ समझकर पढ़ना','वर्ण, शब्द और वाक्य' if g<=2 else 'अनुच्छेद और पत्र लेखन','कहानी और कविता का भाव','वर्तनी और विराम चिह्न'],'व्याकरण और भाषा':['संज्ञा और सर्वनाम','क्रिया और काल','लिंग और वचन','शब्द भंडार और वाक्य रचना']}[x['title']])
  add(g,slug,names[slug],units,icon=icons[slug])
 if g<=5:
  arts=[ch('Form',['Lines and shapes','Two-dimensional and three-dimensional forms']),ch('Colour',['Primary and secondary colours','Colour mixing']),ch('Texture',['Visual and tactile texture','Patterns from nature']),ch('Composition',['Arranging shapes and objects','Foreground and background']),ch('Tools and Techniques',['Drawing and painting tools','Paper construction and modelling']),ch('Art Vocabulary (Visual Arts)',['Describing line, colour and form','Talking about artworks']),ch('Responding to Artefacts and Nature',['Looking at local artworks','Observation and personal response'])]
  add(g,'art','Art',arts,icon='🎨',coverageNote='The seven primary Art themes are shared across the Classes I–III and IV–V bands. Schools adapt complexity and materials to the class; these are not seven prescribed textbook chapters.')
 else:
  english=rows(g,'english')
  add(g,'englishlanguage','English Language',[x for x in english if x['title']!='Reading'],icon='🔤')
  add(g,'englishliterature','English Literature',[ch('Reading and Responding to Prose',['Stories and extracts','Characters and setting','Sequence and inference']),ch('Reading and Responding to Poetry',['Voice and imagery','Sound and rhythm','Personal response supported by the poem']),ch('Drama and Literary Appreciation',['Dialogue and performance','Theme and viewpoint','Comparing readings'])],icon='📚',coverageNote='CISCE upper-primary English reading skills, organised here by genre. Schools select stories, poems, plays and readers; there is no universal prescribed chapter list for these classes.')
  hc=rows(g,'historycivics');civics=hc[-2:];history=hc[:-2]
  for x in civics:
   if x['title'].endswith('Government:'):x['title']+=' Legislature, Executive and Judiciary'
  add(g,'history','History',history,icon='🏛️');add(g,'civics','Civics',civics,icon='⚖️')
  st=[ch('श्रवण, भाषण और पठन',['शुद्ध उच्चारण और वर्ण परिचय','एकवचन, द्विवचन और बहुवचन','दैनिक जीवन की शब्दावली','संख्याएँ 1–30' if g==6 else 'विस्तृत संख्या शब्द और संवाद']),ch('लेखन और भाषा प्रयोग',['सरल संस्कृत वाक्य','शब्द रूप और धातु रूप','पुरुष और वचन','चित्र वर्णन और लघु अनुच्छेद']),ch('व्याकरण और अर्थ बोध',['संज्ञा और सर्वनाम','लकार और वाक्य रचना','विभक्ति का प्रयोग','कथा और सुभाषित का अर्थ'])]
  add(g,'sanskrit','Sanskrit · Third Language',st,'https://cisce.org/wp-content/uploads/2025/03/5.-Sanskrit-V-VIII1.pdf',icon='ॐ',coverageNote='CISCE Sanskrit framework for Classes V–VIII, organised into listening/speaking/reading, writing and grammar practice. Reading selections are chosen by the school.')
 pe=[ch('Movement and Body Awareness',['Moving in different directions','Space and body control']),ch('Balance and Coordination',['Static and dynamic balance','Hand-eye coordination']),ch('Games and Cooperation',['Sharing equipment','Taking turns and fair play']),ch('Health and Active Living',['Rest and daily routines','Hygiene and hydration'])]
 if g>=3:pe+=[ch('Fitness and Movement Skills',['Agility, speed and strength','Throwing, catching and travelling']),ch('Safety and Inclusion',['Recognising hazards','Adapting activities for participation'])]
 if g>=6:pe+=[ch('Team Games and Leadership',['Roles and teamwork','Planning and reflection']),ch('Yoga and Mindful Movement',['Posture awareness','Comfortable breathing and concentration'])]
 add(g,'pe','Physical Education',pe,icon='🏃',coverageNote='School-designed age-appropriate PE learning units. Practical movement, games and participation are organised and assessed by the school. These units are not presented as a prescribed CISCE textbook or annual examination syllabus.')

# Examination theory outlines. Keep the published unit grouping, with manual corrections
# for table-layout ambiguities and papers that have no numbered chapter headings.
overrides={
 (11,'Geography'):['Geography: scope and interdisciplinary connections (not assessed)','Formation of the Earth','Changing Face of the Earth','Atmosphere','The Realms of Water','Biosphere – Life on the Earth','Map Work'],
 (12,'Geography'):['Physical Environment','Population and Human Settlements','Resources of India and their Utilisation','Infrastructural Resources: Transport and Communication','Industries','Regional Economic Development: Case Studies','Map Work'],
 (12,'Accountancy'):['Accounting for Partnership','Accounting for Companies','Financial Statement Analysis','Cash Flow Statement (Only for Manufacturing Companies)','Ratio Analysis','Application of Electronic Spread Sheet'],
 (9,'Fashion Designing'):['Fibres: Natural and Synthetic','Purchase and Estimation of Fabrics','Choice of Clothes','Design and Decorative Stitchery'],
 (10,'Fashion Designing'):['Dressmaking Tools and Equipment','Patterns for Garment Making','Stitches and Garment Construction','Design and Decorative Stitchery'],
}
def outline(g,s):
 row=record(g,s);units=[dict(x) for x in row['chapters']]
 limits={(10,'Environmental Science'):7,(11,'Artificial Intelligence'):7,(12,'Artificial Intelligence'):5,(11,'Robotics'):5,(12,'Robotics'):5}
 if (g,s) in limits:units=units[:limits[g,s]]
 if (g,s) in overrides:
  units=[ch(title,next((x['topics'] for x in row['chapters'] if x['sourceNo']==i),[title])) for i,title in enumerate(overrides[g,s],1)]
 if s=='Art':
  titles=['Drawing or Painting from Still Life','Drawing or Painting from Nature']+(['Drawing or Painting of a Living Person'] if g>=11 else [])+['Original Imaginative Composition in Colour']+(['Crafts A','Craftwork B'] if g>=11 else ['Applied Art'])
  units=[ch(t,['Observation and composition','Materials and technique','Developing an original response'],studyNote='Choose the paper combination allowed in the official Art syllabus; these are examination paper areas rather than textbook chapters.') for t in titles]
 if s=='Music':
  units=[ch('Hindustani Music · Vocal',['Musical terms and forms','Swaras and shrutis','Raga and tala','Alankars and notation']),ch('Hindustani Music · Instrumental',['Instrument construction and technique','Raga and tala','Notation and musical forms']),ch('Hindustani Music · Tabla',['Laya and tala','Theka and rhythmic notation','Instrumental technique']),ch('Carnatic Music',['Theory and terminology','Raga and tala study','Prescribed compositions and performance']),ch('Western Music',['Theory and musical literacy','Prescribed works and appreciation','Practical performance'])]
  for x in units:x['studyNote']='Choose one published Music syllabus: Hindustani (872), Carnatic (873) or Western (874). In Hindustani Music, choose the permitted vocal, instrumental or tabla part. These options are not all compulsory together.'
 if s in skills:
  text=(audit/'sources'/row['textFile']).read_text(encoding='utf-8')
  marker=re.search(r'(?im)^\s*Class\s+'+('IX' if g==9 else 'X')+r'\s*$',text)
  if marker:text=text[marker.end():]
  following=re.search(r'(?im)^\s*Class\s+(?:IX|X)\s*$',text)
  if following:text=text[:following.start()]
  head=re.split(r'PART\s+II\s*:',text,flags=re.I)[0]
  found=re.findall(r'(?im)^\s*Unit\s*[-–]?\s*(\d+)\s*:\s*([^\n]+)',head)
  unique={}
  for num,title in found:
   if int(num) not in unique:unique[int(num)]=title
  if unique:units=[ch(tidy(t),[tidy(t)]) for n,t in sorted(unique.items())]
 if s=='Physical Education':
  if g==9:titles=['The Human Anatomy and Physiology','Muscular System','Respiratory System','Circulatory System','Games and Sports']
  elif g==10:titles=['Human Growth and Development','Physical Education','Body Types','Physical Fitness','Sports Training','Safety in Sports','Health Education','Careers in Physical Education']
  else:titles=[x['title'] for x in units if x.get('section')!='SECTION B' and x['title'] not in ['Cricket','Football','Hockey','Basketball','Volleyball','Badminton','Tennis','Swimming','Athletics']]
  units=[ch(t,next((x['topics'] for x in row['chapters'] if x['title'].lower()==t.lower()),[t])) for t in titles]
  sports=['Cricket','Football','Hockey','Basketball','Volleyball','Badminton']+(['Tennis','Swimming','Athletics'] if g>=11 else [])
  units += [ch(sport,['Rules and terminology','Skills and techniques','Organisation and competition'],studyNote='Selected-game study: follow the number and combination of sports required by your school and the official syllabus. The online activity checks knowledge, not practical performance.') for sport in sports]
 for x in units:
  x['title']=re.sub(r'\s+\d{1,2}$','',x['title']).replace(' Inorganic Chemistry','').replace(' Physical Chemistry','')
  if g==11 and s=='Accountancy' and x.get('sourceNo')==7:x['title']='Final Accounts: Trading, Profit and Loss Account and Balance Sheet'
  if g==11 and s=='Computer Science' and x.get('sourceNo')==3:x['title']='Propositional Logic, Hardware Implementation and Arithmetic Operations'
  if g==11 and s=='Biotechnology' and x.get('sourceNo')==3:x['title']='Biomolecules and Techniques for their Separation and Characterisation'
 return units,row
common=['Mathematics','Physics','Chemistry','Biology','Geography','Computer Applications','Economics','Commercial Studies','Environmental Science','Art','Physical Education','Home Science','Fashion Designing','Hospitality Management','Mass Media and Communication','Robotics and Artificial Intelligence']
senior=['Mathematics','Applied Mathematics','Physics','Chemistry','Biology','Computer Science','Biotechnology','Accountancy','Business Studies','Economics','Entrepreneurship','History','Geography','Political Science','Psychology','Sociology','Legal Studies','Art','Music','Physical Education','Home Science','Fashion Designing','Environmental Science','Mass Media and Communication','Hospitality Management','Artificial Intelligence','Robotics']
skills=['Assistant Beauty Therapist','Assistant Hair Stylist','Basic Data Entry Operator','Dietetic Aide','Cashier','Early Years Physical Activity Facilitator','Auto Service Technician']
slugmap={'Mathematics':'math','Physical Education':'pe','Computer Applications':'computerapplications','Computer Science':'computer','Mass Media and Communication':'massmedia','Business Studies':'business','Political Science':'political','Legal Studies':'legal','Environmental Science':'environmental','Applied Mathematics':'appliedmath','Home Science':'homescience','Fashion Designing':'fashion','Hospitality Management':'hospitality','Robotics and Artificial Intelligence':'roboticsai','Artificial Intelligence':'ai'}
def groups(s):
 if s in ['Mathematics','Applied Mathematics']:return ['science','commerce']
 if s=='Economics':return ['commerce','humanities']
 if s=='Computer Science':return ['science','commerce']
 if s in ['Physics','Chemistry','Biology','Biotechnology']:return ['science']
 if s in ['Accountancy','Business Studies','Entrepreneurship']:return ['commerce']
 if s in ['History','Geography','Political Science','Psychology','Sociology','Legal Studies']:return ['humanities']
 if s in ['Robotics','Artificial Intelligence']:return ['skills','additional']
 return ['additional']
for g in range(9,13):
 for s in (common+skills if g<=10 else senior):
  units,row=outline(g,s)
  slug=slugmap.get(s,re.sub('[^a-z0-9]','',s.lower()))
  name='Business Studies / Commerce' if s=='Business Studies' else s
  c=add(g,slug,name,units,icon=icons.get(slug,'📖'),groups=groups(s) if g>=11 else ['skills'] if s in skills else ['academic'],subjectCode=row.get('subjectCode',''),sourceDocuments=[{'title':s+' · Examination 2028 · Class '+str(g),'url':row['mirrorPage']}])
  if s=='Business Studies':c['coverageNote']+=' For 2028, Business Studies (857) is the renamed Commerce course. Entrepreneurship (859) replaces the former Business Studies (859); it is listed separately.'
 hpe,hpeRow=outline(g,'Health and Physical Education')
 add(g,'healthpe','Health and Physical Education',hpe,icon='🏃',groups=['additional'],sourceDocuments=[{'title':'Health and Physical Education · 2028','url':hpeRow['mirrorPage']}],coverageNote='Mandatory internal Health and Physical Education programme from examination 2028, distinct from the optional examined Physical Education subject. The school organises practical participation and assessment.')
 if g<=10:
  hc,row=outline(g,'History and Civics')
  for slug,section in [('history','HISTORY'),('civics','CIVICS')]:
   add(g,slug,slug.title(),[x for x in hc if section in x.get('section','')],subjectCode='50',icon='🏛️' if slug=='history' else '⚖️',sourceDocuments=[{'title':'History and Civics · 2028','url':row['mirrorPage']}])
  add(g,'skills','Skill Subjects',[ch(s,[x['title'] for x in outline(g,s)[0]]) for s in skills]+[ch('Robotics and Artificial Intelligence',[x['title'] for x in outline(g,'Robotics and Artificial Intelligence')[0]])],groups=['skills'],icon='🛠️',coverageNote='Overview of the published skill subject choices. Open an individual skill subject for its units. Schools offer a selection; these are alternatives, not compulsory subjects taken together.')

# Prescribed English readings: titles only; no copyrighted stories or poems are bundled.
stories={9:['Bonku Babu’s Friend – Satyajit Ray','Oliver Asks for More – Charles Dickens','The Model Millionaire – Oscar Wilde','Home-coming – Rabindranath Tagore','The Boy who Broke the Bank – Ruskin Bond'],10:['With the Photographer – Stephen Leacock','The Elevator – William Sleator','The Girl Who Can – Ama Ata Aidoo','The Pedestrian – Ray Bradbury','The Last Lesson – Alphonse Daudet'],11:['A Living God – Lafcadio Hearn','Advice to Youth – Mark Twain','The Paper Menagerie – Ken Liu','The Great Automatic Grammatizator – Roald Dahl','Thank You, Ma’am – Langston Hughes'],12:['Atithi / Guest – Rabindranath Tagore','The Cookie Lady – Philip K. Dick','There Will Come Soft Rains – Ray Bradbury','Indigo – Satyajit Ray','The Medicine Bag – Virginia Driving Hawk Sneve']}
poems={9:['The Night Mail – W. H. Auden','Skimbleshanks: The Railway Cat – T. S. Eliot','I Remember, I Remember – Thomas Hood','A Doctor’s Journal Entry for August 6, 1945 – Vikram Seth','A Work of Artifice – Marge Piercy'],10:['Haunted Houses – H. W. Longfellow','The Glove and the Lions – Leigh Hunt','When Great Trees Fall – Maya Angelou','A Considerable Speck – Robert Frost','The Power of Music – Sukumar Ray'],11:['Abhisara: The Tryst – Rabindranath Tagore','Why I Like the Hospital – Tony Hoagland','Sonnet 116 – William Shakespeare','Death of a Naturalist – Seamus Heaney','Strange Meeting – Wilfred Owen'],12:['Telephone Conversation – Wole Soyinka','Tithonus – Alfred Lord Tennyson','Beethoven – Shane Koyczan','Small Towns and the River – Mamang Dai','Death be not Proud – John Donne']}
for g in range(9,13):
 lang=[ch('Composition',['Narrative, descriptive and argumentative writing','Planning and paragraph organisation']),ch('Directed Writing and Letters',['Purpose, audience and register','Formal and informal communication']),ch('Comprehension and Summary',['Inference and supporting evidence','Concise writing and vocabulary']),ch('Grammar and Language Use',['Sentence structure and transformation','Tense, agreement and usage']),ch('Listening and Speaking',['Listening for meaning','Clear spoken communication'])]
 if g<=10:
  lang[1]=ch('Letter Writing',['Formal letters','Informal letters','Purpose, audience and format'])
  lang.insert(2,ch('Notices and Email',['Notice format and essential information','Email format, audience and purpose']))
 else:
  lang[0]=ch('Composition',['Narrative and descriptive writing','Reflective and argumentative writing','Expository writing and original short stories','Composition length: 400–450 words'])
  lang[1]=ch('Directed Writing',['Feature articles','Book reviews','Blogs','Newspaper reports','Statements of purpose','Directed writing length: 250–300 words'])
  lang.insert(2,ch('Proposal Writing',['Introduction and heading','Objectives','Proposed measures and conclusion']))
  lang[-1]=ch('Project Work: Listening, Speaking'+(' and Writing' if g==12 else ''),['Listening comprehension','Individual presentation and discussion']+(['Writing assignment'] if g==12 else []))
 texts=[ch(('Julius Caesar' if g<=10 else 'Macbeth')+' – William Shakespeare',['Act '+x for x in (['I','II'] if g in [9,11] else ['III','IV','V'])])]
 texts += [ch(t,['Plot, character and theme','Narrative choices and textual evidence'],studyNote=('Treasure Chest' if g<=10 else 'Prism')+' · prescribed short story.') for t in stories[g]]
 texts += [ch(t,['Speaker, imagery and tone','Form, language and interpretation'],studyNote=('Treasure Chest' if g<=10 else 'Rhapsody')+' · prescribed poem.') for t in poems[g]]
 if g<=10:
  add(g,'englishlanguage','English Language',lang,icon='🔤',subjectCode='01',sourceDocuments=[{'title':'English syllabus · 2028','url':record(g,'English')['mirrorPage']}])
  add(g,'englishliterature','English Literature',texts,icon='📚',subjectCode='01',sourceDocuments=[{'title':'Prescribed textbooks · 2028','url':prescribed['icse']}])
 else:add(g,'english','English',lang+texts,icon='📚',subjectCode='801',groups=['science','commerce','humanities'],sourceDocuments=[{'title':'Prescribed textbooks · 2028','url':prescribed['isc']}])

# Hindi: keep school choice between books, and the IX/X and XI/XII bifurcation.
hindi={9:[('Sahitya Sagar · Stories',['Baat Athanni Ki','Kaaki','Mahayagya Ka Puraskaar','Netaji Ka Chasmaa','Apna Apna Bhaagya']),('Sahitya Sagar · Poems',['Saakhi','Girdhar Ki Kundaliyan','Swarg Bana Sakte Hai','Wah Janmabhoomi Meri','Megh Aaye']),('Naya Raasta – Sushma Agarwal',['Sarg 1–13']),('Ekanki Sanchay',['Sanskar Aur Bhavna','Bahu Ki Vida','Matribhoomi Ka Maan'])],10:[('Sahitya Sagar · Stories',['Bade Ghar Ki Beti','Sandeh','Bheed me Khoya Aadmi','Bheden Aur Bhediye','Do Kalakaar']),('Sahitya Sagar · Poems',['Sur Ke Pad','Vinay Ke Pad','Bikshuk','Chalna Hamaraa Kaam Hai','Matri Mandir Ki Or']),('Naya Raasta – Sushma Agarwal',['Sarg 14–26']),('Ekanki Sanchay',['Sookhi Dali','Mahabharat Ki Ek Saanjh','Deepdan'])],11:[('Saara Aakash – Rajendra Yadav',['Poorvarddh · Adhyaay 1–10']),('Aashad Ka Ek Din – Mohan Rakesh',['Ank 1']),('Gadya Sanklan',['Putra Prem','Gauri','Sharanagat','Sati','Outsider']),('Kavya Manjari',['Sakhi','Bal Leela','Ek Phool Ki Chah','Aah Dharati Kitna Deti Hai','Nadi Ke Dweep'])],12:[('Saara Aakash – Rajendra Yadav',['Uttararddh · Adhyaay 1–10']),('Aashad Ka Ek Din – Mohan Rakesh',['Ank 2','Ank 3']),('Gadya Sanklan',['Dasi','Kya Nirash Hua Jaye','Bhaktin','Sanskriti Kya Hai','Majburi']),('Kavya Manjari',['Tulsi Das Ke Pad','Jag Tujhko Door Jana Hai','Udyami Nar','Badal Ko Ghirte Dekha Hai','Andhere Ka Deepak'])]}
for g in range(9,13):
 units=[ch('भाषा और अभिव्यक्ति',['निबंध और रचनात्मक लेखन','पत्र लेखन' if g<=10 else 'सुसंगत अनुच्छेद और तर्क']),ch('अपठित गद्यांश और व्याकरण',['अर्थ बोध और शब्द प्रयोग','वाक्य शुद्धि और मुहावरे'])]+[ch(t,ts,studyNote='School-selected book option; not every listed book is compulsory.') for t,ts in hindi[g]]
 add(g,'hindi','Hindi · Second Language' if g<=10 else 'Hindi',units,icon='अ',groups=['additional'],subjectCode='05' if g<=10 else '805',sourceDocuments=[{'title':'Hindi prescribed texts and class bifurcation · 2027/2028','url':'https://cisce.org/wp-content/uploads/2026/08/Circular-for-Bifurcation-of-Indian-Languages.pdf'}],coverageNote='Hindi language skills plus the published class-wise prescribed book options. '+('Only two of the prescribed books are offered; confirm the choice with your school.' if g<=10 else 'Any three of the prescribed books are offered; confirm the choice with your school.'))
 units=[ch('Elementary Sanskrit Grammar',['शब्द रूप और धातु रूप','विभक्ति और वाक्य प्रयोग']),ch('English to Sanskrit Translation',['सरल गद्य वाक्य','शुद्ध व्याकरण और अर्थ']),ch('Sanskrit to English Translation',['गद्यांश का अर्थ','शब्दार्थ और वाक्य संरचना'])]
 if g>=11:units += [ch('Chandrapid Katha',['गद्य पठन और अर्थ','व्याकरण और साहित्यिक विवेचन']),ch('Raghuvamsa – Kalidasa',['Canto I','पद्य पठन और अर्थ'])]
 add(g,'sanskrit','Sanskrit · Classical Language',units,icon='ॐ',groups=['additional'],subjectCode='76' if g<=10 else '838',sourceDocuments=[{'title':'Classical language syllabus · 2028','url':record(g,'Classical Language' if g<=10 else 'Classical Languages')['mirrorPage']}],coverageNote='Sanskrit as the classical-language elective. This is distinct from the Hindi second-language option. '+('The classical paper covers elementary grammar and translation; do not confuse it with Sanskrit offered as a second-language course.' if g<=10 else 'The prescribed reference texts are Chandrapid Katha and Raghuvamsa, Canto I. Confirm classroom portions with your school.'))

priority=['english','englishlanguage','englishliterature','hindi','sanskrit','math','appliedmath','evs','science','physics','chemistry','biology','social','history','civics','geography','computer','computerapplications']
courses.sort(key=lambda c:(c['grade'],priority.index(c['slug']) if c['slug'] in priority else 50,c['name']))
data={'reviewedOn':'2026-12-16','examYear':2028,'frameworkEdition':'Published CISCE primary and upper-primary frameworks; current official copies checked in December 2026','scope':'Hindi second language and Sanskrit third/classical language. Latest published examination 2028 courses. Primary and upper-primary books and co-curricular units depend on the school.','courses':courses}
runtime='''\nfor(const c of data.courses)fullSyllabus[c.key]=c;
const previous=classData.icse||[];
classData.icse=Array.from({length:12},(_,i)=>{const grade=i+1;const selected=data.courses.filter(c=>c.grade===grade);return {class:grade,name:'Class '+grade,academicYear:grade>=9?'Examination 2028':'CISCE framework',subjects:selected.map(c=>({key:c.key,name:c.name,slug:c.slug,icon:c.icon,groups:c.groups}))};});
const aliases={};for(const grade of previous)for(const old of grade.subjects){const name=old.name.toLowerCase(),all=classData.icse.find(x=>x.class===grade.class).subjects;const match=all.find(s=>s.name.toLowerCase()===name)||all.find(s=>s.slug===old.slug)||all.find(s=>name.includes('english')&&s.slug==='englishlanguage')||all.find(s=>name.includes('computer')&&/computer/.test(s.slug))||all.find(s=>name.includes('hindi')&&s.slug==='hindi');if(match)aliases[old.key]=match.key;}
window.CISCE_CURRICULUM=data;window.CisceCurriculum={resolveAlias:key=>aliases[key]||key};
})();\n'''
(root/'cisce-curriculum.js').write_text('/* CISCE framework and examination-2028 unit catalogue; see curriculum-audit/cisce/README.md. */\n(function(){"use strict";const data='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';'+runtime,encoding='utf-8')
(audit/'catalogue.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'courses':len(courses),'units':sum(len(c['chapters']) for c in courses),'topics':sum(len(x['topics']) for c in courses for x in c['chapters']),'classes':{g:len([c for c in courses if c['grade']==g]) for g in range(1,13)}},ensure_ascii=False))

