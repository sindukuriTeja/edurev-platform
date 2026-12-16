import pathlib,json,concurrent.futures,requests,hashlib,pymupdf
r=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((r/'igcse-textbook-pdfs.js').read_text(encoding='utf8').split('window.IGCSE_TEXTBOOK_PDFS=')[1].rstrip(';\n'))
def check(b):
 if b['kind']=='full-text':
  raw=(r/b['file']).read_bytes();doc=pymupdf.open(stream=raw,filetype='pdf')
  assert len(doc)==b['pages'] and not doc.is_encrypted
  assert hashlib.sha256(raw).hexdigest()==b['sha256']
  return {'id':b['id'],'kind':b['kind'],'status':'local hash and PDF structure verified','pages':len(doc)}
 response=requests.get(b['url'],stream=True,timeout=45)
 try:
  assert response.status_code==200,(b['id'],response.status_code)
  assert 'application/pdf'in response.headers.get('content-type','').lower(),b['id']
  assert not response.headers.get('x-frame-options'),(b['id'],'frame restriction')
  assert 'frame-ancestors'not in response.headers.get('content-security-policy',''),(b['id'],'frame restriction requires review')
  first=next(response.iter_content(chunk_size=1024));assert first.startswith(b'%PDF-'),b['id']
  return {'id':b['id'],'kind':'sample','status':response.status_code,'contentType':response.headers.get('content-type'),'publisher':b['publisher']}
 finally:response.close()
with concurrent.futures.ThreadPoolExecutor(max_workers=8)as pool:results=list(pool.map(check,data['books']))
(r/'curriculum-audit/igcse/sources/textbook-search/live-source-check.json').write_text(json.dumps(results,indent=2),encoding='utf8')
print(json.dumps({'result':'PASS','publisherPDFs':sum(b['kind']=='sample'for b in data['books']),'completeHistoricalPDFs':sum(b['kind']=='full-text'for b in data['books']),'checks':'Accessible real PDFs, frame permission headers, and complete local PDF structure/hashes'}))
