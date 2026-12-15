from pathlib import Path
from lxml import html
import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parents[1]/'curriculum-audit/cisce'
rows=json.loads((root/'all-exam-source-manifest.json').read_text())
for row in rows:
 tree=html.fromstring((root/'sources'/row['file']).read_bytes())
 elements=tree.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," dt-page ")]')
 pages=[]
 for e in elements:
  for br in e.xpath('.//br'):br.tail='\n'+(br.tail or '')
  pages.append(e.text_content().replace('\xa0',' ').strip())
 row['pages']=len(pages);row['coverYearVerified']=any(str(row['examYear']) in t and ('EXAMINATION' in t or 'YEAR' in t) for t in pages[:3])
 row['textFile']=row['file'].replace('.html','.txt')
 row['subjectCode']=re.search(r'\((\d{2,3})\)',pages[0] if pages else '').group(1) if re.search(r'\((\d{2,3})\)',pages[0] if pages else '') else ''
 (root/'sources'/row['textFile']).write_text('\n\f\n'.join(pages),encoding='utf-8')
(root/'all-exam-source-manifest.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False),encoding='utf-8')
print(json.dumps({'count':len(rows),'unverified':[{k:r[k] for k in ['grade','examYear','subject']} for r in rows if not r['coverYearVerified']]},ensure_ascii=False))
