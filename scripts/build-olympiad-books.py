from pathlib import Path
import json,hashlib,pymupdf
ROOT=Path(__file__).resolve().parents[1];audit=ROOT/'curriculum-audit/olympiad';cache=audit/'sources'
course_data=json.loads((audit/'catalogue.json').read_text(encoding='utf-8'))['courses']
sources=json.loads((audit/'book-source-links.json').read_text(encoding='utf-8'))
assert all(x.get('status')==200 and not x.get('error') for x in sources)
def entry(id,title,author,file,url,source,edition,kind,embedded,note):
 p=cache/file;d=pymupdf.open(p)
 return dict(id=id,title=title,author=author,url=url,sourcePage=source,edition=edition,kind=kind,embedded=embedded,pages=len(d),sha256=hashlib.sha256(p.read_bytes()).hexdigest(),coverageNote=note,mappings=[])
books=[entry('cphb','Competitive Programmer’s Handbook','Antti Laaksonen','cphb.pdf','https://cses.fi/book/book.pdf','https://cses.fi/book/','Draft · 3 July 2018','preparation-textbook',True,'Complete author-hosted competitive programming book recommended by IARCS. Advanced preparation shared across grades, not a separate Class 1–12 school textbook. Examples use C++; ZCO also permits Java/Python.'),entry('ioaa','IOAA Problem Book · 2007–2026','Ioana A. Zelko (compiler/editor)','ioaa.pdf','https://cdn.ioaastrophysics.org/assets/IOAA%20problems/ioaa-problem-book.pdf','https://ioaastrophysics.org/resources/problems-from-past-ioaa','2007–2026 collection · checked December 2026','problem-book',True,'Complete organiser-hosted astronomy problem collection with available official solutions. Advanced IOAA practice supporting selected NSEA astronomy topics, not a comprehensive NSEA theory textbook. Some official solutions were not available to the compiler.'),entry('inpho','Indian National Physics Olympiad · Theory Problems and Solutions (2006–2009)','Vijay A. Singh and Praveen Pathak','inpho.pdf','https://olympiads.hbcse.tifr.res.in/wp-content/uploads/2026/10/INPhO-2006-09.pdf','https://olympiads.hbcse.tifr.res.in/olympiad-books/','First edition · 2009','problem-book',False,'Complete historical Olympiad problem book. HBCSE blocks embedded viewing and reserves republication rights. The official PDF opens on HBCSE; it is not republished here.'),entry('inbo','Indian National Biology Olympiad · Theory Papers (2005–2007)','Rekha Vartak and Anupama Ronad','biology.pdf','https://olympiads.hbcse.tifr.res.in/wp-content/uploads/2026/10/Bio-Theory-2005-2007.pdf','https://olympiads.hbcse.tifr.res.in/olympiad-books/','First edition · 2011','problem-book',False,'Complete historical Olympiad theory-paper collection, not a lesson textbook or a worked-solutions book. HBCSE blocks embedded viewing and reserves republication rights. The PDF remains on HBCSE.')]
books.append(entry('number-theory','Olympiad Number Theory Through Challenging Problems','Justin Stevens','olympiad-number-theory.pdf','https://s3.amazonaws.com/aops-cdn.artofproblemsolving.com/resources/articles/olympiad-number-theory.pdf','https://numbertheoryguy.com/publications/olympiad-number-theory-book/','Third edition · December 2016','preparation-textbook',True,'Complete third-edition Olympiad Number Theory textbook, still offered by the author. This is the older free third edition, not the paid fourth edition or its three-chapter sample. Supports the IOQM Number Theory unit only; other mathematical areas require separate books.'))
number_pages={'Divisibility':(4,'Divisibility'),'Primes and factorisation':(22,'Fundamental Theorem of Arithmetic'),'GCD and LCM':(23,'gcd'),'Congruences':(38,'Modular Arithmetic'),'Diophantine equations':(85,'Diophantine equations')}
chem_book=entry('chem-experimental','Experimental Problems in Chemistry (2003–2007)','Savita Ladage, Swapna Narvekar and Indrani Sen','chemistry-full-experimental.pdf','https://chem.hbcse.tifr.res.in/wp-content/uploads/2019/05/Experimental-problems-in-Chemistry-2003-2007.pdf','https://chem.hbcse.tifr.res.in/resources-by-hbcse/','Second edition · 2012','problem-book',True,'Complete HBCSE laboratory problem book, 111 PDF pages. Advanced OCSC experimental extension for supervised laboratory study, not a complete NSEC theory textbook. The kinetics task studies reaction rate and concentration and includes second-order analysis beyond NSEC’s zero/first-order integrated-rate scope. Hosted directly by HBCSE Chemistry Education; not copied here.')
books.append(chem_book)
program={'Introduction':(13,'Introduction'),'Efficiency':(27,'Time complexity'),'Searching':(41,'Binary search'),'Sorting':(35,'Sorting'),'Basic Graph Algorithms':(127,'Graph traversal'),'Dynamic Programming':(75,'Dynamic programming'),'Greedy Algorithms':(67,'Greedy algorithms'),'Computing Shortest Paths':(133,'Shortest paths'),'Heaps':(53,'Priority queue'),'Permutations':(59,'Generating permutations'),'Directed Acyclic Graphs':(159,'Directed graphs'),'Computing Prefix Sums':(94,'Static array queries'),'Sliding Window Algorithms':(91,'Sliding window minimum')}
for c in course_data:
 if c['slug']=='nsec':
  ch=next(ch for ch in c['chapters'] if ch['title']=='Chemical Kinetics');topic=ch['topics'][0]
  d=pymupdf.open(cache/'chemistry-full-experimental.pdf');assert 'Kinetics' in d[57].get_text()
  chem_book['mappings'].append(dict(subjectKey=c['key'],chapterTitle=ch['title'],topicTitle=topic,page=58,bookSection='Kinetics: reaction rate and concentration (advanced laboratory extension)'))
 if c['slug']=='ioqm':
  ch=next(ch for ch in c['chapters'] if ch['title']=='Number Theory')
  d=pymupdf.open(cache/'olympiad-number-theory.pdf')
  for topic in ch['topics']:
   page,heading=number_pages[topic];assert heading.lower() in d[page-1].get_text().lower()
   section='GCD and LCM via prime factorisation' if topic=='GCD and LCM' else heading
   next(b for b in books if b['id']=='number-theory')['mappings'].append(dict(subjectKey=c['key'],chapterTitle=ch['title'],topicTitle=topic,page=page,bookSection=section))
 if c['slug']=='ziozco':
  for ch in c['chapters']:
   page,heading=program[ch['title']];text=pymupdf.open(cache/'cphb.pdf')[page-1].get_text();assert heading.lower() in text.lower(),(ch['title'],page,heading)
   books[0]['mappings'].append(dict(subjectKey=c['key'],chapterTitle=ch['title'],topicTitle=ch['topics'][0],page=page,bookSection=heading))
 if c['slug']=='nsea':
  ch=next(ch for ch in c['chapters'] if ch['title']=='Elementary Astronomy')
  for topic,(page,heading) in zip(ch['topics'],[(209,'Solar System'),(9,'Positional Astronomy'),(419,'Stellar Astrophysics'),(9,'Positional Astronomy'),(315,'Optics')]):
   text=pymupdf.open(cache/'ioaa.pdf')[page-1].get_text();assert heading.lower() in text.lower(),(topic,page)
   books[1]['mappings'].append(dict(subjectKey=c['key'],chapterTitle=ch['title'],topicTitle=topic,page=page,bookSection=heading))
book_sources={x['key']:dict(url=x['url'],classSpecific=x.get('classSpecific',False)) for x in sources}
data=dict(reviewedOn='2026-12-16',books=books,sources=book_sources)
(ROOT/'olympiad-textbook-pdfs.js').write_text('/* Verified complete books; external-host restrictions and topic scope are explicit. */\nwindow.OLYMPIAD_READING_BOOKS='+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print(json.dumps(dict(books=len(books),embeddable=sum(b['embedded'] for b in books),topicLinks=sum(len(b['mappings']) for b in books),officialSofBookPages=len(sources))))
