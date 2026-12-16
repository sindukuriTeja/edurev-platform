from pathlib import Path
import requests,json,concurrent.futures,hashlib
root=Path(__file__).resolve().parents[1];folder=root/'curriculum-audit/olympiad'
data=json.loads((folder/'catalogue.json').read_text(encoding='utf-8'))
urls=sorted(set(p['url'] for c in data['courses'] for p in c['papers']))
def check(url):
 try:
  with requests.get(url,stream=True,timeout=40) as r:
   first=next(r.iter_content(1024),b'');r.raise_for_status();assert first.startswith(b'%PDF-'),'Not a PDF'
   return {'url':url,'status':r.status_code,'pdfSignature':True,'contentType':r.headers.get('Content-Type'),'disposition':r.headers.get('Content-Disposition'),'framePolicy':r.headers.get('X-Frame-Options'),'csp':r.headers.get('Content-Security-Policy')}
 except Exception as e:return {'url':url,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:results=list(pool.map(check,urls))
(folder/'paper-link-verification.json').write_text(json.dumps({'checkedOn':'2026-12-16','results':results},indent=2),encoding='utf-8')
bad=[r for r in results if 'error' in r];print(json.dumps({'links':len(results),'verified':len(results)-len(bad),'failures':bad}))
raise SystemExit(bool(bad))
