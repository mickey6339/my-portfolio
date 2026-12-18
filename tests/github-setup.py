"""기존 Git 인증 정보를 메모리에서만 사용해 승인된 저장소와 Pages를 준비합니다."""
import json
import subprocess
import urllib.request
import urllib.error
import sys

ACCOUNT = 'mickey6339'
REPO = 'my-portfolio'

def run():
    credential = subprocess.run(['git', 'credential', 'fill'], input='protocol=https\nhost=github.com\n\n', text=True, capture_output=True, check=True)
    secret = dict(line.split('=', 1) for line in credential.stdout.splitlines() if '=' in line).get('password')
    if not secret:
        raise RuntimeError('GitHub 인증 정보를 사용할 수 없습니다.')
    def api(method, endpoint, payload=None):
        req = urllib.request.Request('https://api.github.com' + endpoint, data=json.dumps(payload).encode() if payload is not None else None, method=method, headers={'Authorization': 'Bearer ' + secret, 'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Eunhee-Portfolio-Setup'})
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                return response.status, json.load(response) if response.status!=204 else {}
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read().decode())
    status, me = api('GET','/user')
    if status != 200 or me.get('login','').lower() != ACCOUNT:
        raise RuntimeError('인증 계정이 대상 계정과 일치하지 않습니다.')
    if '--pages' in sys.argv:
        status, data = api('GET', f'/repos/{ACCOUNT}/{REPO}/pages')
        if status == 404:
            status, data = api('POST', f'/repos/{ACCOUNT}/{REPO}/pages', {'source':{'branch':'main','path':'/'},'build_type':'legacy'})
        print(json.dumps({'action':'pages','status':status,'url':data.get('html_url'),'build_status':data.get('status'),'message':data.get('message')},ensure_ascii=False))
    else:
        status, data = api('GET',f'/repos/{ACCOUNT}/{REPO}')
        if status == 404:
            status, data = api('POST','/user/repos',{'name':REPO,'description':'이은희의 배움과 나눔을 소개하는 순수 HTML/CSS/JavaScript 포트폴리오','private':False,'auto_init':False})
        print(json.dumps({'action':'repository','status':status,'url':data.get('html_url'),'message':data.get('message')},ensure_ascii=False))

if __name__ == '__main__':
    run()
