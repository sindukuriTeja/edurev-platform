import pathlib,json,re,hashlib,shutil,unicodedata,csv
r=pathlib.Path(__file__).resolve().parents[1];d=r/'curriculum-audit/igcse/sources/textbook-search'
src=json.loads((d/'samples.json').read_text(encoding='utf8'));samples={b['id']:b for b in src if 'error'not in b}
curr=json.loads((r/'igcse-curriculum.js').read_text(encoding='utf8').split('const data=')[1].split(';\nclassData')[0]);courses={c['subjectCode']:c for c in curr['courses']}
rules=[]
def link(id,codes,chapter,topic,page,evidence):rules.append((id,codes.split(','),chapter,topic,page,evidence))
# Curated student-book pages, not automatic keyword matches across entire books.
link('eb38336ab4c2d3b3','0452','fundamentals','purpose of accounting',4,'book-keeping')
link('eb38336ab4c2d3b3','0452','fundamentals','accounting equation',7,'accounting equation')
link('1518cc4fe354cd38','0452','modern practice','Technology and sustainability',6,'technology')
link('74e2913fc49b7571','0610','classification','Characteristics of living organisms',3,'characteristics')
link('74e2913fc49b7571','0610','classification','Concept and uses of classification',5,'classification')
link('74e2913fc49b7571','0610','classification','Features of organisms',10,'animals')
link('599ed0101b4fae8c','0264','Understanding business','^Business activity$',3,'business')
link('52037b237c538a6d','0264','Understanding business','Economic sectors',10,'sectors')
link('40f7e7f30f1eb0b4','0620','States of matter','Solids, liquids and gases',3,'matter')
link('27c168b64d646c7f','0625','Motion, forces and energy','Physical quantities and measurement',3,'measuring length')
link('27c168b64d646c7f','0625','Motion, forces and energy','^Density$',6,'density')
link('27c168b64d646c7f','0653,0654','Physics · Motion, forces and energy','Physical quantities and measurement',3,'measuring length')
link('27c168b64d646c7f','0653,0654','Physics · Motion, forces and energy','^Density$',6,'density')
link('40f7e7f30f1eb0b4','0653,0654','Chemistry · States of matter','Solids, liquids and gases',3,'matter')
link('bf01d2c37d98784e','0653,0654','Characteristics of living organisms','Characteristics',2,'organisms')
link('bf01d2c37d98784e','0653,0654','Biology · Cells','Cell structure',3,'cell')
link('41e5294cf462c58e','0478','Data representation','Number systems',6,'binary')
link('289e9f35d66abca9','0478','Hardware','Computer architecture',6,'CPU')
link('1a28e7eee67788ff','0455','basic economic problem','nature of the basic economic problem',3,'economic problem')
link('0f7dfc5f6c22f9cb','0500','^Reading$','Explicit meaning and relevant detail',3,'reading skills')
link('0f7dfc5f6c22f9cb','0500','^Reading$','Inference, attitudes and viewpoints',5,'inference')
link('b374b987665a96e6','0500','^Reading$','Selecting and summarising information',9,'skimming')
link('5c71b36bcd6bd242','0510,0511','^Reading$','Explicit meaning and relevant detail',4,'reading')
link('5c71b36bcd6bd242','0510,0511','^Speaking$','Communicating information and opinions',9,'speaking')
link('7f4ca36b814dd0c1','0454','Setting up a new enterprise','enterprise process',2,'enterprise process')
link('7f4ca36b814dd0c1','0454','Setting up a new enterprise','Types of business organisation',5,'business organisations')
link('db521d11c335c00c','0680','Ecosystems, biodiversity and fieldwork','Fieldwork investigations',3,'fieldwork')
link('ceff054b17e9a5da','0460','Changing river environments','main hydrological',6,'hydrological')
link('5fe806acf7176273','0460','Geographical Skills','Graphical skills',7,'graph')
link('f7f155baaa2d0c11','0457','Research, analysis and evaluation','Local, national and global perspectives',6,'global')
link('f7f155baaa2d0c11','0457','Reflection, communication','Reflecting on learning and perspectives',3,'perspectives')
link('6f9af1c72dd6e6a2','0470','Core content: Option B','Treaty of Versailles',7,'Versailles')
link('6f9af1c72dd6e6a2','0470','Depth study B: Germany','Weimar Republic',12,'Weimar')
link('0e644e159b7513e1','0417','Types and components','Hardware and software',4,'hardware')
link('0e644e159b7513e1','0417','Types and components','main components',8,'CPU')
link('31d6bac80269aaa7','0417','^Images$','.',7,'image')
link('8b78d142e57cbb90','0580','^Number$','Types of number',6,'number')
link('8b78d142e57cbb90','0580','^Number$','Powers and roots',11,'roots')
link('dfbd073c7055fa69','0607','^Number$','Types of number',3,'Number')
link('dfbd073c7055fa69','0607','^Number$','Powers and roots',10,'index')
link('d90116fad965ff6f','0607','^Algebra$','Equations',7,'quadratic')
link('33aa52bf9e9e87c6','0606','Equations, inequalities and graphs','.',6,'inequalities')
link('33aa52bf9e9e87c6','0606','^Trigonometry$','.',11,'trigonometry')
link('a59154f35fbcb3d6','0606','^Functions$','.',2,'Mappings')
link('b7a0381787a41583','0266','Research methods','Experimental method',3,'experiment')
link('7ed266fb2d9df307','0471','Introduction to the main travel','Main types of tourism',3,'tourism')
link('7ed266fb2d9df307','0471','Introduction to the main travel','Main reasons why people travel',7,'Business travel')
link('7ed266fb2d9df307','0471','Introduction to the main travel','Sustainable travel and tourism',10,'developments')
link('842e52f77198b328','0508','^Reading$','Explicit meaning and relevant detail',2,'')
link('b16fdda1461760f1','0538','^Reading$','Explicit meaning and relevant detail',1,'Liburan')
link('910c1348a9ccd1f1','0509','^Reading$','Modern Chinese fiction and non-fiction',2,'')
link('57170c291f501bc9','0523','^Reading$','Explicit meaning and relevant detail',2,'')
link('0f5f6a9d49b69832','0547','^Speaking$','Fluency, pronunciation and interaction',3,'tones')
link('ed0e4fe203800b29','0520','Personal and social life','Self, family and friends',1,'Bonjour')
link('ed0e4fe203800b29','0520','international world','Countries, nationalities and languages',4,'nationalit')
link('5bed52f68c555dbd','0520','international world','Culture, customs, faiths and celebrations',8,'occasions')
link('f1f72586970c55e1','0525','Personal and social life','Home and household',6,'home')
link('616583cbccd92925','0502','^Reading$','Explicit meaning and relevant detail',7,'textos informativos')
link('48ae97aad994850d','0530','Everyday activities','Time expressions',4,'meses')
link('48ae97aad994850d','0530','Personal and social life','Self, family and friends',2,'saludos')
link('f120835a74d8ad71','0530','international world','Countries, nationalities and languages',8,'nacionalidad')

def norm(t):return re.sub(r'\s+',' ',unicodedata.normalize('NFKC',t)).casefold()
books={};occupied=set();warnings=[]
for id,codes,chapterPattern,topicPattern,page,evidence in rules:
 b=samples[id];pages=(d/(id+'.txt')).read_text(encoding='utf8').split('\n\f\n')
 if evidence and norm(evidence)not in norm(pages[page-1]):warnings.append({'id':id,'page':page,'missingEvidence':evidence});continue
 mappings=[]
 for code in codes:
  c=courses[code]
  for chapter in c['chapters']:
   if not re.search(chapterPattern,chapter['title'],re.I):continue
   for ti,topic in enumerate(chapter['topics']):
    if not re.search(topicPattern,topic,re.I):continue
    key=(code,chapter['title'],topic)
    if key in occupied:continue
    occupied.add(key);mappings.append({'subjectCode':code,'chapterTitle':chapter['title'],'topicTitle':topic,'page':page,'evidence':evidence})
 if not mappings:warnings.append({'id':id,'noMapping':[chapterPattern,topicPattern]});continue
 if id not in books:
  title=re.search(r'978[^\n]+?[—–]\s+(.+?)(?:\n[^\n]*Coursebook[^\n]*)?\n',b['preview'])
  title=title[1]if title else pathlib.PurePosixPath(b['url']).stem.replace('-',' ').replace('sample pages','').replace('sample','').strip()
  overrides={
   '1518cc4fe354cd38':'Cambridge IGCSE and O Level Accounting · Second Edition',
   '52037b237c538a6d':'Cambridge IGCSE and O Level Business · Sixth Edition',
   '41e5294cf462c58e':'Cambridge IGCSE and O Level Computer Science · Second Edition',
   'b374b987665a96e6':'Cambridge IGCSE First Language English · Fifth Edition',
   'ceff054b17e9a5da':'Cambridge IGCSE and O Level Geography · Fourth Edition',
   '6f9af1c72dd6e6a2':'Cambridge IGCSE and O Level History: Option B · Third Edition',
   '31d6bac80269aaa7':'Cambridge IGCSE Information and Communication Technology · Third Edition',
   '8b78d142e57cbb90':'Cambridge IGCSE Mathematics Core and Extended · Fifth Edition',
   'd90116fad965ff6f':'Cambridge IGCSE International Mathematics · Third Edition',
   '33aa52bf9e9e87c6':'Cambridge IGCSE and O Level Additional Mathematics · Second Edition',
   '5bed52f68c555dbd':'Cambridge IGCSE French · Fourth Edition',
   'f1f72586970c55e1':'Cambridge IGCSE German · Second Edition',
   '616583cbccd92925':'Cambridge IGCSE Español como Primera Lengua',
   'f120835a74d8ad71':'Cambridge IGCSE Spanish · Fourth Edition'
  }
  title=overrides.get(id,title)
  if len(title)>170:title=title[:170]
  books[id]={k:b[k]for k in ['id','url','sourcePage','publisher','pages','bytes','sha256']}
  books[id].update(title=title,kind='sample',edition='Public publisher sample; editions and examination coverage may differ from your school book',coverageNote='Only the released sample pages are available. This is not a complete textbook or complete topic coverage.',verifiedOn='2026-12-16',mappings=[])
 books[id]['mappings'].extend(mappings)
if warnings:raise ValueError('Review failed: '+json.dumps(warnings,ensure_ascii=True))
# Complete prescribed texts are historical scans verified separately from public samples.
full_texts=[{'id': 'igcse-tempest-full', 'title': 'The Tempest — William Shakespeare', 'kind': 'full-text', 'file': 'textbooks/igcse/020f50b65965474aa60e2b489d8b28884a6d9855b669e8e1bf28ae8bf48dcec5.pdf', 'edition': 'Historical 1914 school edition, edited by William Allan Neilson; Scott, Foresman and Company', 'publisher': 'Historical public-domain edition', 'sourcePage': 'https://archive.org/details/shakespearestemp01shak', 'pages': 216, 'bytes': 13213670, 'sha256': '020f50b65965474aa60e2b489d8b28884a6d9855b669e8e1bf28ae8bf48dcec5', 'verifiedOn': '2026-12-16', 'coverageNote': 'Complete historical text. Layout, spelling and annotations can differ from your school edition.', 'mappings': [{'subjectCode': '0475', 'chapterTitle': 'Drama and unseen texts', 'topicTitle': 'William Shakespeare · The Tempest (prescribed 2028 option)', 'page': 7}]}, {'id': 'igcse-pride-full', 'title': 'Pride and Prejudice — Jane Austen', 'kind': 'full-text', 'file': 'textbooks/igcse/20fd55d8080ef45a9b577d9811ce000af25ebac4d9226a45903f242f751f68a5.pdf', 'edition': 'Historical Adelphi edition, Martin Secker; this scanned copy is undated', 'publisher': 'Historical public-domain edition', 'sourcePage': 'https://archive.org/details/prideprejudice0000jane_a5n5', 'pages': 462, 'bytes': 18044053, 'sha256': '20fd55d8080ef45a9b577d9811ce000af25ebac4d9226a45903f242f751f68a5', 'verifiedOn': '2026-12-16', 'coverageNote': 'Complete historical text. Layout, spelling and annotations can differ from your school edition.', 'mappings': [{'subjectCode': '0475', 'chapterTitle': 'Prose', 'topicTitle': 'Jane Austen · Pride and Prejudice (prescribed 2028 option)', 'page': 29}]}]
for book in full_texts:
 raw=(r/book['file']).read_bytes()
 if hashlib.sha256(raw).hexdigest()!=book['sha256']:raise ValueError('Historical text differs from the reviewed scan')
payload={'reviewedOn':'2026-12-16','books':list(books.values())+full_texts}
(r/'igcse-textbook-pdfs.js').write_text('/* Verified IGCSE publisher samples and complete historical prescribed texts. */\nwindow.IGCSE_TEXTBOOK_PDFS='+json.dumps(payload,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print(json.dumps({'samples':len(books),'subjects':len({m['subjectCode']for b in books.values()for m in b['mappings']}),'topicMappingsPerClass':len(occupied)}))
