/*
 * Vérification avant publication : joue toutes les séances dans un vrai navigateur, depuis l'accueil, comme un utilisateur.
 * Usage : npm run build, puis npm run verif   (demande Playwright et Chromium)
 */
const { spawn, execSync } = require('child_process')
const path = require('path')
const racine = path.join(__dirname, '../..')
let pw
try { pw = require('playwright') } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')) }

const PORT = 4321, URL = `http://127.0.0.1:${PORT}/`
/** problème → écrans touchés */
const ERREURS = new Map()
let ecrans = 0
const ko = (ou, quoi) => ERREURS.set(quoi, [...(ERREURS.get(quoi) || []), ou])
const hier = new Date(Date.now() - 864e5 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const jour = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

/** Ce qui doit être vrai sur chaque écran */
async function controle(p, ou) {
  ecrans++
  const r = await p.evaluate(() => {
    const pb = [], txt = document.body.innerText
    const vu = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && e.checkVisibility({ visibilityProperty: true }) }
    const cible = [...document.querySelectorAll('button, a, summary, select')].filter(vu)
    if (document.documentElement.scrollWidth > innerWidth) pb.push('déborde en largeur')
    if (/\b(undefined|NaN|null)\b|\[object/.test(txt)) pb.push('texte technique visible')
    if (!cible.some(e => /Quitter|Retour|Gestes|Aujourd|Fermer la caméra|Annuler/.test(e.innerText + (e.getAttribute('aria-label') || '')))) pb.push('aucune sortie')
    for (const e of cible) {
      const b = e.getBoundingClientRect(), nom = (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)
      if (!nom) pb.push('bouton sans nom')
      if (b.height < 36 && !e.closest('.vid')) pb.push(`« ${nom} » trop petit (${Math.round(b.height)} px)`)
      if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'BUTTON') pb.push(`« ${nom} » : texte coupé`)
    }
    // le bouton principal d'une séance se voit sans défiler
    const s = document.querySelector('.sess')
    if (s) {
      const g = [...s.querySelectorAll('.btn.big, .s-pause')].filter(vu).filter(e => !e.closest('details')).pop()
      if (!g) pb.push('aucun bouton principal')
      else if (g.getBoundingClientRect().bottom > innerHeight + 1) pb.push('bouton principal hors écran')
    }
    return pb
  })
  for (const x of r) ko(ou, x)
}

async function page(b, etat = {}, vue = { width: 390, height: 844 }) {
  const c = await b.newContext({ viewport: vue, locale: 'fr-FR', permissions: ['camera'], colorScheme: etat.clair ? 'light' : 'dark' })
  const p = await c.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', e => ko('erreur', e.message))
  p.on('console', m => { if (m.type() === 'error') ko('console', m.text().slice(0, 160)) })
  await p.addInitScript(() => {
    window.__dit = []; speechSynthesis.speak = u => window.__dit.push(u.text)
    // horloge accélérée : on avance le temps au lieu d'attendre
    window.__avance = 0; const o = performance.now.bind(performance); performance.now = () => o() + window.__avance
  })
  await p.goto(URL)
  await p.evaluate(e => { const s = JSON.parse(localStorage['boxe-app-v1'] || '{}'); localStorage['boxe-app-v1'] = JSON.stringify({ ...s, ...e }) }, etat)
  await p.reload(); await p.waitForTimeout(200)
  p.etat = () => p.evaluate(() => JSON.parse(localStorage['boxe-app-v1']))
  return p
}
const va = async (p, h) => { await p.goto(URL + '#/' + h); await p.waitForTimeout(150) }
const y = (p, s) => p.locator(s).count()

/** Joue la séance ouverte jusqu'au bilan. seul = true : on ne touche à rien tant que l'app peut avancer seule. */
async function joue(p, nom, seul) {
  const vus = []
  for (let i = 0; i < 160; i++) {
    const h = await p.locator('h1').first().innerText()
    if (vus.at(-1) !== h) vus.push(h)
    await controle(p, `${nom} › ${h}`)
    if (await y(p, 'text=Voir le bilan')) return vus
    if (await y(p, '.s-notes')) {
      if (!/tu en as réussi combien/.test(h)) ko(nom, 'question de la note illisible')
      if (seul) await p.evaluate(() => { __avance += 70000 })
      else { await p.locator('.s-notes button').nth([8, 5, 2, 7][i % 4]).click(); await p.click('text=/^Valider/') }
    } else if (await y(p, 'text=Continuer sans la caméra')) {
      if (seul) { await p.evaluate(() => { __avance += 90000 }); await p.waitForTimeout(300); if (!await y(p, 'text=Continuer sans la caméra')) ko(nom, 'la vidéo de départ démarre seule') }
      await p.click('text=Continuer sans la caméra')
    } else if (await y(p, '[aria-label="Finir la série"]')) {
      if (seul) await p.evaluate(() => { __avance += 400000 }); else await p.click('[aria-label="Finir la série"]')
    } else if (await y(p, 'button:text-is("Commencer")')) {
      const repos = await y(p, '[role=timer]')
      if (seul && repos) await p.evaluate(() => { __avance += 90000 }); else await p.click('button:text-is("Commencer")')
    } else if (await y(p, "text=/^(C'est fait|Tour fait)$/")) await p.click("text=/^(C'est fait|Tour fait)$/")
    else { ko(`${nom} › ${h}`, 'écran sans suite'); return vus }
    await p.waitForTimeout(seul ? 260 : 70)
  }
  ko(nom, 'la séance ne se termine pas')
  return vus
}

const essais = {
  /* Toutes les séances, dans l'ordre, depuis l'accueil : la suivante est proposée quand le critère est atteint */
  async niveau(b) {
    const p = await page(b)
    for (let n = 1; n <= 8; n++) {
      await va(p, 'today'); await controle(p, 'accueil')
      if (!(await p.locator('.hero').innerText()).includes(`Séance ${n} sur 8`)) ko('niveau', `la séance ${n} n'est pas proposée`)
      await p.click('text=Démarrer'); await p.waitForTimeout(150)
      await joue(p, `séance ${n}`, false)
      await p.click('text=Voir le bilan'); await p.waitForTimeout(100); await controle(p, `bilan ${n}`)
      await p.click('text=Oui, validé'); await p.click('text=Juste bien'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150)
      const s = await p.etat()
      if (s.seances[n] !== 'ok' || s.pos) ko('niveau', `la séance ${n} n'est pas enregistrée`)
      // l'accueil dit que c'est fait ; le lendemain, il propose la suite
      await controle(p, `accueil, séance ${n} faite`)
      if (!await y(p, "text=C'est fait pour aujourd'hui") || await y(p, 'text=Démarrer')) ko('niveau', "l'accueil ne change pas après la séance")
      await p.evaluate(h => { const e = JSON.parse(localStorage['boxe-app-v1']); e.sessions.forEach(x => { x.date = h }); localStorage['boxe-app-v1'] = JSON.stringify(e) }, hier); await p.reload(); await p.waitForTimeout(150)
    }
    for (const h of ['today', 'parcours', 'carnet']) { await va(p, h); await controle(p, h + ' (niveau fini)') }
  },
  /* Sans rien toucher, sur un petit téléphone en thème clair */
  async seul(b) {
    for (const [n, m] of [[1, 20], [4, 45], [8, 30]]) {
      const p = await page(b, { clair: true }, { width: 360, height: 640 })
      await va(p, `apercu/${m}/${jour}/${n}`); await controle(p, `aperçu ${n}`)
      await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
      await joue(p, `séance ${n} (${m} min, sans toucher)`, true); await p.context().close()
    }
  },
  /* Séances à la carte, aux trois durées */
  async carte(b) {
    const p = await page(b)
    await va(p, 'parcours')
    const ids = await p.locator('.links a').evaluateAll(a => a.map(x => x.getAttribute('href').split('/').pop()))
    if (!ids.length) ko('à la carte', 'aucune séance trouvée')
    for (const id of ids) for (const m of [20, 45]) {
      await va(p, `apercu/${m}/${jour}/${id}`); await controle(p, `aperçu ${id}`)
      await p.click('text=Commencer la séance'); await p.waitForTimeout(150); await joue(p, `à la carte ${id} (${m} min)`, false)
      await p.click('text=Voir le bilan'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150)
    }
    if ((await p.etat()).sessions.length < ids.length * 2) ko('à la carte', 'séance non enregistrée')
  },
  /* Chaque fiche, ses onglets, et ses 5 minutes */
  async gestes(b) {
    const p = await page(b, {}, { width: 360, height: 640 })
    await va(p, 'biblio'); await controle(p, 'gestes')
    const l = await p.locator('.gestecard').evaluateAll(a => a.map(x => x.getAttribute('href').slice(2)))
    for (const k of l) {
      await va(p, k); await controle(p, k)
      for (const t of ['Erreurs', 'Mon niveau']) if (await y(p, `.segm >> text=${t}`)) { await p.click(`.segm >> text=${t}`); await controle(p, `${k} ${t}`) }
      const v = await p.evaluate(async () => { const s = document.querySelector('.demo video')?.src; return s ? (await fetch(s, { method: 'HEAD' })).headers.get('content-type') : 'ok' })
      if (!/video|ok/.test(v || '')) ko(k, 'vidéo introuvable')
    }
    for (const k of l.filter((_, i) => i % 5 === 0)) {
      await va(p, k); await p.click("text=M'entraîner 5 min"); await p.waitForTimeout(150); await joue(p, `5 min ${k}`, false)
      await p.click('text=Voir le bilan'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(100)
    }
  },
  /* Une correction saisie dans l'app : rappelée pendant l'exercice, jamais affichée comme un ordre */
  async correction(b) {
    const p = await page(b), faute = 'Je baisse la main droite'
    // les 5 minutes annoncées sur l'accueil sont celles qui se lancent
    await va(p, ''); const annonce = await p.locator('.mini5 .ink2').innerText(); await p.click('.mini5'); await p.waitForTimeout(200)
    const titre = await p.locator('h1').first().innerText()
    if (!annonce.startsWith(titre)) ko('correction', `l'accueil annonce « ${annonce} », la séance ouvre « ${titre} »`)
    await p.evaluate(() => localStorage.clear()); await p.reload()
    await va(p, 'journal/new'); await p.fill('#corr', faute); await p.click('.pick:text-is("Jab")'); await p.click('text=Enregistrer'); await p.waitForTimeout(150)
    await va(p, `apercu/30/${jour}/1`); await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
    let vu = false
    for (let i = 0; i < 60 && !await y(p, 'text=Voir le bilan'); i++) {
      if (await y(p, '.effort') && (await p.locator('.s-cue').innerText()).includes(faute)) ko('correction', "l'erreur est affichée comme consigne")
      if (await y(p, '.effort .s-fil') && (await p.locator('.s-fil').innerText()).includes(faute)) {
        if (!vu) { await p.evaluate(() => { __avance += 65000 }); await p.waitForTimeout(500); if (!(await p.evaluate(() => __dit)).some(x => /^Mi-temps/.test(x))) ko('correction', 'pas de rappel vocal à mi-temps') }
        vu = true
      }
      for (const c of ["text=Je n'ai pas compté", '[aria-label="Finir la série"]', 'button:text-is("Commencer")', 'text=Continuer sans la caméra', "text=/^(C'est fait|Tour fait)$/"]) if (await y(p, c)) { await p.click(c); break }
      await p.waitForTimeout(70)
    }
    if (!vu) ko('correction', 'la correction du coach ne se voit pas pendant l’exercice')
  },
  /* Annonces du shadow : dites et affichées aux rounds guidés, muettes au round libre et quand on les coupe */
  async annonces(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue), dit = () => p.evaluate(() => __dit.length), passe = async s => { await p.evaluate(x => { __avance += x * 1000 }, s); await p.waitForTimeout(260) }
      await va(p, `apercu/30/${jour}/6`); await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
      for (let i = 0; i < 60 && !await y(p, 'text=/^Annonces :/'); i++) { for (const c of ["text=Je n'ai pas compté", '[aria-label="Finir la série"]', 'button:text-is("Commencer")', "text=/^(C'est fait|Tour fait)$/"]) if (await y(p, c)) { await p.click(c); break } await p.waitForTimeout(70) }
      await controle(p, 'avant le shadow'); await p.click('button:text-is("Commencer")'); await p.waitForTimeout(150)
      if (await y(p, '.s-call')) ko('annonces', 'une annonce coupe la consigne du round')
      await passe(9); const mot = await y(p, '.s-call') && await p.locator('.s-call').innerText()
      if (!mot) { ko('annonces', 'aucune annonce au round guidé'); continue }
      if (!(await p.evaluate(() => __dit.at(-1)))) ko('annonces', 'annonce non dite')
      await controle(p, 'shadow avec annonces'); await passe(13)
      if (await p.locator('.s-call').innerText() === mot) ko('annonces', 'la même annonce revient de suite')
      await p.click('text=Coupé'); await p.waitForTimeout(250); const n = await dit(); await passe(20)
      if (await dit() !== n || await y(p, '.s-call')) ko('annonces', 'une annonce passe alors que le rythme est coupé')
      await p.click('text=Vif'); await passe(5); await passe(6)
      if (!await y(p, '.s-call') || (await p.etat()).settings.calls !== 'vif') ko('annonces', 'le rythme choisi ne s’applique pas')
      // dernier round : libre
      await p.click('[aria-label="Finir la série"]'); await p.waitForTimeout(150); await p.click('button:text-is("Commencer")'); await p.waitForTimeout(150); const m = await dit(); await passe(20)
      if (!/Libre/.test(await p.locator('.s-cue').innerText())) ko('annonces', 'le dernier round n’est pas libre')
      if (await dit() !== m || await y(p, '.s-call')) ko('annonces', 'une annonce au round libre')
      await controle(p, 'shadow, round libre'); await p.context().close()
    }
  },
  /* Accueil après la séance : rendez-vous noté, retrouvé, puis rappelé */
  async retour(b) {
    const log = d => ({ id: 'x', date: d, seanceId: 3, minutes: 24, completed: true, criterionMet: true, reps: { jab: [8, 10] } })
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) for (const clair of [true, false]) {
      const p = await page(b, { clair, seances: { 1: 'ok', 2: 'ok', 3: 'ok' }, sessions: [log(jour)], gestes: { jab: { status: 'acquired', interval: 3, nextReview: '2099-01-01' } } }, vue)
      await controle(p, 'accueil, séance faite')
      await p.locator('.rdv-jours button').nth(3).click(); await p.fill('input[type=time]', '10:30'); await p.click('text=/^Noter /'); await p.waitForTimeout(100)
      await p.reload(); await p.waitForTimeout(200); await controle(p, 'rendez-vous noté')
      if (!/10 h 30/.test(await p.locator('.wrap').innerText()) || !await y(p, 'text=Changer')) ko('retour', 'le rendez-vous est perdu')
      if (!/Séance 4/.test(await p.locator('.rdv-lien').innerText())) ko('retour', 'la prochaine séance n’est pas annoncée')
      await p.click('text=Changer'); await controle(p, 'changer le rendez-vous')
      // semaine où le cours passe du jeudi au mercredi
      await p.clock.setFixedTime(new Date(2026, 11, 28, 18)); await p.evaluate(() => { const e = JSON.parse(localStorage['boxe-app-v1']); e.sessions[0].date = '2026-12-28'; delete e.rdv; localStorage['boxe-app-v1'] = JSON.stringify(e) }); await p.reload(); await p.waitForTimeout(200)
      const club = await p.locator('.rdv-jours button[aria-label*="jour de club"]').evaluateAll(l => l.map(x => x.getAttribute('aria-label')).join())
      if (club !== 'mercredi 30, jour de club') ko('retour', `cours déplacé mal affiché : ${club}`)
      await p.clock.setFixedTime(new Date())
      await p.evaluate(([h, j]) => { const e = JSON.parse(localStorage['boxe-app-v1']); e.sessions[0].date = h; e.rdv = { date: j, time: '10:30' }; localStorage['boxe-app-v1'] = JSON.stringify(e) }, [hier, jour]); await p.reload(); await p.waitForTimeout(200)
      await controle(p, 'jour du rendez-vous')
      if (!await y(p, "text=C'est ton jour de séance, 10 h 30.") || !await y(p, 'text=Démarrer')) ko('retour', 'le rendez-vous n’est pas rappelé')
      await p.context().close()
    }
  },
  /* Se filmer, revenir, quitter, reprendre */
  async retours(b) {
    const p = await page(b)
    const jusqua = async s => { for (let i = 0; i < 60 && !await y(p, s); i++) { for (const c of ["text=Je n'ai pas compté", '[aria-label="Finir la série"]', 'button:text-is("Commencer")', 'text=Continuer sans la caméra', "text=/^(C'est fait|Tour fait)$/"]) if (await y(p, c)) { await p.click(c); break } await p.waitForTimeout(80) } if (!await y(p, s)) throw Error('écran introuvable ' + s) }
    await p.click('text=Démarrer'); await jusqua('text=Ouvrir la caméra')
    await p.click('text=Ouvrir la caméra'); await p.waitForSelector('.film video'); await p.waitForTimeout(400); await controle(p, 'caméra')
    await p.click('button:text-is("Commencer")'); await p.evaluate(() => { __avance += 11000 }); await p.waitForSelector('.s-rec.on'); await p.waitForTimeout(1200)
    await p.click('text=Arrêter'); await p.waitForSelector('text=Vidéo enregistrée')
    await jusqua('.s-notes'); await p.click('text=Quitter'); await p.waitForTimeout(150)
    if (!await y(p, 'text=Reprendre la séance')) ko('retours', 'séance perdue en quittant')
    // démarrer une autre séance prévient avant d'effacer celle qui est en cours
    let prevenu = false; p.once('dialog', d => { prevenu = true; d.dismiss() })
    const avant = (await p.etat()).pos.step; await p.click('text=Démarrer'); await p.waitForTimeout(150)
    if (!prevenu || (await p.etat()).pos?.step !== avant) ko('retours', 'une séance en cours est effacée sans prévenir')
    await p.click('text=Reprendre la séance'); await p.waitForTimeout(150)
    await jusqua('text=Voir le bilan'); await p.click('text=Voir le bilan'); await p.click('text=Retour à la séance'); await p.waitForTimeout(150); await controle(p, 'retour du bilan')
    if (!await y(p, '.vid video')) ko('retours', 'vidéo de départ absente au bilan')
    for (const h of ['journal/new', 'journal/new/sparring', 'sparring', 'reglages', 'geste/esquive', 'geste/shadow', 'geste/corde', 'geste/renfo']) { await va(p, h); await controle(p, h) }
  },
}

;(async () => {
  const srv = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: racine })
  await new Promise((ok, non) => { srv.stdout.on('data', d => /Local/.test(d) && ok()); srv.on('exit', () => non(Error('le serveur local ne démarre pas'))) })
  const b = await pw.chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
  await Promise.all(Object.entries(essais).filter(([k]) => !process.argv[2] || k === process.argv[2]).map(async ([k, f]) => { try { await f(b); console.log('✓', k) } catch (e) { ko(k, e.message.split('\n')[0]) } }))
  srv.removeAllListeners('exit'); await b.close(); srv.kill()
  console.log(`${ecrans} écrans contrôlés, ${ERREURS.size} problème(s)`)
  for (const [quoi, ou] of ERREURS) { const l = [...new Set(ou)]; console.log(` ✗ ${quoi} (${l.length}) : ${l.slice(0, 5).join(' ; ')}`) }
  process.exit(ERREURS.size ? 1 : 0)
})()
