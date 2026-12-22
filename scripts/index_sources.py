"""Build a private review queue. Never publish raw results."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit,urljoin,urldefrag
from urllib.robotparser import RobotFileParser
from html.parser import HTMLParser
from xml.etree import ElementTree
import json, re, time, datetime, subprocess
bot='RayneOpsEduHubBot/1.0 (+https://github.com/RayneOps/eduhub)'
def fetch(url):
    result=subprocess.run(['curl','--proto','=https','--max-time','22','--max-filesize','5000000','-sS','-A',bot,'-w','\n%{http_code}',url],capture_output=True,check=True)
    body,code=result.stdout.decode(errors='replace').rsplit('\n',1)
    return body,code
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links={}
        self.key=''
    def handle_starttag(self,t,a):
        if t=='a':self.key=dict(a).get('href') or ''
    def handle_endtag(self,t):
        if t=='a':self.key=''
    def handle_data(self,d):
        if self.key:self.links[self.key]=self.links.get(self.key,'')+' '+d
def index(url):
    row={'source':url,'items':[]}
    try:
        robots,status=fetch(urljoin(url,'/robots.txt'))
        row['robots']=status
        rules=RobotFileParser()
        if status=='200' and '<html' not in robots.lower():rules.parse(robots.splitlines())
        elif status=='404':rules.parse([])
        else:raise ValueError('Check robots response')
        if not rules.can_fetch(bot,url):raise ValueError('Disallowed')
        rate=rules.request_rate(bot)
        time.sleep(max(2,rules.crawl_delay(bot) or 0,rate.seconds/rate.requests if rate else 0))
        body,status=fetch(url)
        if status!='200':raise ValueError('HTTP '+status)
        if '/feed' in url:
            doc=ElementTree.fromstring(body)
            pairs=[(i.findtext('link'),i.findtext('title')) for i in doc.findall('.//item')]
        else:
            parser=Links()
            parser.feed(body)
            pairs=parser.links.items()
        for href,title in pairs:
            target=urldefrag(urljoin(url,href or ''))[0]
            title=' '.join((title or '').split())[:160]
            if not target.startswith('https://') or not title:continue
            if '/feed' not in url and not re.search('apply|scholar|intern|fellow|grant|competition|deadline|call for|challenge|application|accelerator|prize',title,re.I):continue
            row['items'].append([title,target])
        row['status']='review' if row['items'] else 'no matches'
    except Exception as e:row['status']=str(e)[:220]
    return row
if __name__=='__main__':
    sources=json.loads(Path(__file__).with_name('pilot.json').read_text())
    with ThreadPoolExecutor(6) as pool:
        rows=list(pool.map(index,sources))
    print(json.dumps(dict(run=datetime.datetime.now(datetime.timezone.utc).isoformat(),sources=rows),indent=2))
