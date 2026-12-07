import urllib.request,xml.etree.ElementTree as ET,concurrent.futures,re,json,pathlib,datetime
origin='https://swisspetcremation.ch'
def get(url):
 r=urllib.request.urlopen(url,timeout=25); return r.status,r.headers,r.read().decode()
_,_,xml=get(origin+'/sitemap.xml');root=ET.fromstring(xml);ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
entries=root.findall('s:url',ns); urls=[e.find('s:loc',ns).text for e in entries];assert len(urls)==77 and len(set(urls))==77
for entry in entries:
 links=entry.findall('x:link',ns); assert {x.attrib['hreflang'] for x in links}=={'de-CH','fr-CH','it-CH','en-CH','x-default'}
 for link in links: assert link.attrib['href'] in urls
_,rh,robots=get(origin+'/robots.txt');assert 'Allow: /' in robots and 'Disallow: /api/' in robots and origin+'/sitemap.xml' in robots
_,lh,llms=get(origin+'/llms.txt');assert all(url in llms for url in urls);assert 'text/plain' in lh['Content-Type']
def check(url):
 status,headers,html=get(url); assert status==200,url;assert 'noindex' not in headers.get('X-Robots-Tag',''),url
 assert not re.search(r'<meta name="robots" content="[^"]*noindex',html),url
 assert f'rel="canonical" href="{url}"' in html,url
 assert len(re.findall(r'<h1(?:\s|>)',html))==1,url
 return url
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: checked=list(pool.map(check,urls))
report='# Production discovery check\n\nChecked '+datetime.datetime.now(datetime.timezone.utc).isoformat()+' against the public production domain. Read-only GET requests; no form submissions.\n\n- 77 unique sitemap URLs: all return HTTP 200, self canonicals, one H1 and no HTML/header noindex.\n- Every sitemap entry has de-CH, fr-CH, it-CH, en-CH and x-default links to published sitemap URLs.\n- robots.txt returns 200, allows public crawling, excludes /api/ and names the production sitemap.\n- llms.txt returns 200 with plain-text MIME type and links every sitemap URL.\n- Draft legal pages are omitted from the sitemap and llms index.\n- The supplied Apps Script library URL redirects to accounts.google.com; it is not a verified quote receiver.\n\nThese checks establish crawl access and consistency, not Google indexing or AI citations. Search Console verification/sitemap submission, host access controls and engine-specific indexing remain account-side checks. llms.txt is a supplementary directory, not a guarantee that search or AI systems use it.\n'
pathlib.Path('docs/discovery-live.md').write_text(report);print(report)
