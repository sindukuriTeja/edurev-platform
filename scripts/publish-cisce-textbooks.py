"""Validate authorised source PDFs and build same-origin textbook assets.

Usage: python scripts/publish-cisce-textbooks.py --manifest path/to/books.json
       python scripts/publish-cisce-textbooks.py --template path/to/books.json
"""
from pathlib import Path
import argparse,hashlib,json,re,shutil,sys
import pymupdf
ROOT=Path(__file__).resolve().parents[1]
def catalogue():
 text=(ROOT/'cisce-curriculum.js').read_text(encoding='utf-8')
 data=json.JSONDecoder().raw_decode(text.split('const data=',1)[1])[0]
 return {course['key']:course for course in data['courses']}
def compile_books(manifest,source_dir,courses):
 if manifest.get('version')!=1 or not isinstance(manifest.get('books'),list):raise ValueError('Expected version 1 and a books list.')
 result=[];copies={};seen=set()
 for item in manifest['books']:
  title=item.get('title','').strip();edition=item.get('edition','').strip()
  if not title or not edition:raise ValueError('Each PDF needs its actual book title and edition.')
  source=Path(item.get('sourceFile',''))
  if not source.is_absolute():source=source_dir/source
  source=source.resolve()
  if not source.is_file() or source.suffix.lower()!='.pdf':raise ValueError(f'Missing source PDF: {source.name}')
  size=source.stat().st_size
  if size>90*1024*1024:raise ValueError(f'{source.name} exceeds the per-file Pages limit used by this publisher. Use the PDF storage service for this book.')
  with source.open('rb') as stream:
   head=stream.read(8);stream.seek(max(0,size-2048));tail=stream.read()
  if not head.startswith(b'%PDF-') or b'%%EOF' not in tail:raise ValueError(f'{source.name} is not a complete PDF.')
  with pymupdf.open(source) as doc:
   if doc.needs_pass or doc.page_count<1:raise ValueError(f'{source.name} is encrypted or has no pages.')
   pages=doc.page_count
   # Resolve each page to detect invalid page trees before making the book public.
   for page in doc:page.rect
  with source.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
  mappings=[]
  if not item.get('mappings'):raise ValueError(f'{title} has no confirmed chapter/page mapping.')
  for mapping in item['mappings']:
   key=mapping.get('subjectKey');course=courses.get(key);no=mapping.get('chapterNo')
   chapter=next((x for x in course.get('chapters',[]) if x['no']==no),None) if course else None
   if not course or course.get('board')!='icse' or not chapter:raise ValueError(f'Unknown CISCE subject/chapter: {key}:{no}')
   if mapping.get('chapterTitle')!=chapter['title']:raise ValueError(f'Chapter title mismatch: {key}:{no}')
   if item.get('grade')!=course['grade'] or item.get('examYear')!=course.get('examYear'):raise ValueError(f'Class or examination-year mismatch: {key}')
   if (key,no) in seen:raise ValueError(f'Duplicate textbook mapping: {key}:{no}')
   seen.add((key,no))
   start=mapping.get('page');topic_pages=mapping.get('topicPages',{})
   valid_page=lambda n:type(n) is int and 1<=n<=pages
   if not valid_page(start):raise ValueError(f'Invalid page for {key}:{no}')
   if any(not str(ti).isdigit() or int(ti)>=len(chapter['topics']) or not valid_page(page) for ti,page in topic_pages.items()):raise ValueError(f'Invalid topic-page mapping for {key}:{no}')
   mappings.append(dict(subjectKey=key,chapterNo=no,chapterTitle=chapter['title'],page=start,topicPages=topic_pages))
  name='textbooks/cisce/'+digest+'.pdf';copies[name]=source
  result.append(dict(title=title,edition=edition,kind=item.get('kind','book'),grade=item['grade'],examYear=item.get('examYear'),source=item.get('source',''),file=name,sha256=digest,bytes=size,pages=pages,mappings=mappings))
 if sum(p.stat().st_size for p in copies.values())>850*1024*1024:raise ValueError('This collection needs external PDF storage; it exceeds the static Pages budget.')
 return dict(version=1,books=result),copies
def main():
 args=argparse.ArgumentParser();group=args.add_mutually_exclusive_group(required=True);group.add_argument('--manifest',type=Path);group.add_argument('--template',type=Path);args.add_argument('--check',action='store_true');options=args.parse_args();courses=catalogue()
 if options.template:
  # A mapping template is private preparation, not a fake published textbook list.
  books=[]
  for course in courses.values():
   books.append(dict(title='',edition='',sourceFile='',grade=course['grade'],examYear=course.get('examYear'),source='',rightsNote='',mappings=[dict(subjectKey=course['key'],chapterNo=ch['no'],chapterTitle=ch['title'],page=None,topicPages={}) for ch in course['chapters']]))
  options.template.parent.mkdir(parents=True,exist_ok=True);options.template.write_text(json.dumps(dict(version=1,books=books),ensure_ascii=False,indent=2),encoding='utf-8');print(f'Template written for {len(books)} courses. Fill actual book selections and page mappings; remove unused alternatives.');return
 data,copies=compile_books(json.loads(options.manifest.read_text(encoding='utf-8')),options.manifest.resolve().parent,courses)
 if not options.check:
  for name,source in copies.items():
   target=ROOT/name;target.parent.mkdir(parents=True,exist_ok=True)
   if source!=target:shutil.copyfile(source,target)
  (ROOT/'cisce-textbook-manifest.js').write_text('/* Verified published original PDFs. No source PDFs have been supplied yet when books is empty. */\nwindow.CISCE_TEXTBOOK_MANIFEST = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
 print(json.dumps(dict(result='VALID' if options.check else 'PREPARED',books=len(data['books']),files=len(copies),chapters=sum(len(b['mappings']) for b in data['books']),next='Run reader checks and scripts/build-pages.cjs before deploying.')))
if __name__=='__main__':
 try:main()
 except (ValueError,OSError,KeyError,TypeError) as error:print(str(error),file=sys.stderr);raise SystemExit(1)
