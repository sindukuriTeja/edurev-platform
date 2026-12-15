from pathlib import Path
import tempfile,json,importlib.util,copy
import pymupdf
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('publisher',root/'scripts/publish-cisce-textbooks.py');pub=importlib.util.module_from_spec(spec);spec.loader.exec_module(pub)
courses=pub.catalogue();course=courses['cisce_math_9'];chapter=course['chapters'][0]
with tempfile.TemporaryDirectory() as temp:
 folder=Path(temp);pdf=folder/'reader-test.pdf';doc=pymupdf.open()
 for n in [1,2]:doc.new_page().insert_text((60,70),f'Reader integration test fixture - page {n}',fontsize=18)
 doc.save(pdf);doc.close()
 record=dict(title='Reader integration test fixture',edition='Test only - not a published textbook',sourceFile='reader-test.pdf',grade=9,examYear=2028,mappings=[dict(subjectKey=course['key'],chapterNo=chapter['no'],chapterTitle=chapter['title'],page=2,topicPages={'0':1})])
 manifest=dict(version=1,books=[record]);data,copies=pub.compile_books(manifest,folder,courses)
 assert len(data['books'])==1 and len(copies)==1 and data['books'][0]['pages']==2
 assert 'sourceFile' not in data['books'][0]
 cases=[]
 for label,change in [('wrong class',lambda b:b.update(grade=10)),('wrong examination',lambda b:b.update(examYear=2027)),('wrong chapter title',lambda b:b['mappings'][0].update(chapterTitle='Different lesson')),('invalid page',lambda b:b['mappings'][0].update(page=3)),('invalid topic',lambda b:b['mappings'][0].update(topicPages={'999':1})),('duplicate mapping',lambda b:b['mappings'].append(b['mappings'][0].copy()))]:
  bad=copy.deepcopy(manifest);change(bad['books'][0])
  try:pub.compile_books(bad,folder,courses);raise AssertionError(label+' was accepted')
  except ValueError:cases.append(label)
 for content in [b'<html>not a PDF</html>',b'%PDF-1.7\nincomplete']:
  pdf.write_bytes(content)
  try:pub.compile_books(manifest,folder,courses);raise AssertionError('Invalid PDF accepted')
  except ValueError:pass
 doc=pymupdf.open();doc.new_page();doc.save(pdf,encryption=pymupdf.PDF_ENCRYPT_AES_256,owner_pw='owner',user_pw='reader');doc.close()
 try:pub.compile_books(manifest,folder,courses);raise AssertionError('Encrypted PDF accepted')
 except ValueError:pass
print(json.dumps(dict(result='PASS',checks=['Verified PDF with exact class/year/chapter/page mapping','Private source paths excluded']+cases+['HTML rejection','Incomplete PDF rejection','Password-protected PDF rejection'])))
