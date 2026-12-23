import sys, base64, subprocess, time, json
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd='/home/claude/boxe-video', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.6)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg = b.new_page()
    pg.on('pageerror', lambda e: print('ERR', e))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_function('window.ready', timeout=30000)
    for name in sys.argv[1:]:
      rows = json.loads(base64.b64decode(pg.evaluate(f"audit('{name}')").split(',')[1]))
      print('==', name, 'plan,t,anim,talonD,talonG,ecartLat,ecartLong,gantG-tete,gantD-tete,teteDevantGenou,hanche,hautBassin,angCoudeG,coudeG-gantG(y),teteX,genouGX,teteY,angCoudeD')
      for r in rows: print(r)
finally: srv.kill()
