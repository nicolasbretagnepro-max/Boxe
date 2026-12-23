import sys, os
PORT=str(20000+os.getpid()%20000)
import sys,subprocess,time,json,base64
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server',PORT],cwd='/home/claude/boxe-video',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(0.6)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page()
    pg.on('pageerror',lambda e:print('ERR',e)); pg.goto(f'http://localhost:{PORT}/index.html'); pg.wait_for_function('window.ready',timeout=30000)
    for a in sys.argv[1:]:
      k,ts=a.split(':'); print('==',k)
      for r in json.loads(base64.b64decode(pg.evaluate(f"contact7('{k}',[{ts}])").split(',')[1])): print(r)
finally: srv.kill()
