# usage: python3 render.py jab  → out/jab.mp4 (un fichier par plan, puis concaténation)
import sys, os
PORT=str(20000+os.getpid()%20000)
import sys, base64, subprocess, time, os, json
from playwright.sync_api import sync_playwright
name = sys.argv[1]; only = [int(x) for x in sys.argv[2:]]
os.makedirs('out', exist_ok=True)
srv = subprocess.Popen(['python3','-m','http.server',PORT], cwd='/home/claude/boxe-video', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.6)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.goto(f'http://localhost:{PORT}/index.html'); pg.wait_for_function('window.ready', timeout=20000)
    durs = pg.evaluate(f"durations('{name}')")
    for i, d in enumerate(durs):
      if only and i not in only: continue
      n = round(d * 30); tmp = f'out/{name}_{i}.tmp.mp4'; t0 = time.time()
      ff = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',
        '-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-r','30', tmp], stdin=subprocess.PIPE)
      for k in range(n):
        dat = pg.evaluate(f"frame('{name}',{i},{k/30})")
        ff.stdin.write(base64.b64decode(dat.split(',')[1]))
      ff.stdin.close(); assert ff.wait() == 0
      os.replace(tmp, f'out/{name}_{i}.mp4'); print(f'plan {i}: {n} images en {time.time()-t0:.0f}s', flush=True)
    with open(f'out/{name}.txt','w') as f:
      for i in range(len(durs)): f.write(f"file '{name}_{i}.mp4'\n")
finally: srv.kill()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'out/{name}.txt','-c','copy','-movflags','+faststart',f'out/{name}.mp4'], check=True)
print('ok', name)
