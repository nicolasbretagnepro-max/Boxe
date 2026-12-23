# usage: python3 shoot.py out.jpg "js expression returning dataURL"
import sys, base64, subprocess, time, os
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=os.path.dirname(os.path.abspath(__file__)), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.6)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print('LOG', m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_function('window.ready', timeout=20000)
    pg.evaluate('document.fonts.ready')
    for i in range(1, len(sys.argv), 2):
      d = pg.evaluate(sys.argv[i+1])
      open(sys.argv[i],'wb').write(base64.b64decode(d.split(',')[1]))
finally:
  srv.kill()
