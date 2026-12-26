/*
 * Vérification avant publication : joue toutes les séances dans un vrai navigateur, depuis l'accueil, comme un utilisateur.
 * Usage : npm run build, puis npm run verif   (demande Playwright et Chromium)
 */
const { spawn, execSync } = require('child_process')
const path = require('path')
const racine = path.join(__dirname, '../..')
let pw
try { pw = require('playwright') } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')) }

/** npm run verif:android : joue le contenu de l'APK, avec un faux pont Android et sans réseau ni voix de navigateur, comme dans l'app */
const ANDROID = process.argv.includes('--android')
const SEUL = process.argv.slice(2).find(x => !x.startsWith('--'))
const PORT = ANDROID ? 4322 : 4321, URL = `http://127.0.0.1:${PORT}/`
/** problème → écrans touchés */
const ERREURS = new Map()
let ecrans = 0, exos = 0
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
    if (!cible.some(e => /Quitter|Fermer la vidéo|Passer toutes les questions|Retour|Réviser|Progrès|Aujourd|Fermer la caméra|Annuler/.test(e.innerText + (e.getAttribute('aria-label') || '')))) pb.push('aucune sortie')
    for (const e of cible) {
      const b = e.getBoundingClientRect(), nom = (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)
      if (!nom) pb.push('bouton sans nom')
      if (b.height < 36 && !e.closest('.vid')) pb.push(`« ${nom} » trop petit (${Math.round(b.height)} px)`)
      if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'BUTTON') pb.push(`« ${nom} » : texte coupé`)
    }
    // la ponctuation ne passe pas seule à la ligne : l'espace qui la précède est insécable
    const seule = txt.match(/.{0,25} [:;!?»]/)
    if (seule) pb.push(`« ${seule[0]} » : ponctuation qui peut passer seule à la ligne`)
    // un titre ou un chiffre ne sort pas de sa place : une boîte écrasée laisse le texte dépasser dans la marge
    for (const e of [...document.querySelectorAll('h1, h2, .num')].filter(vu)) {
      const t = document.createRange(); t.selectNodeContents(e)
      const de = t.getBoundingClientRect().right - e.getBoundingClientRect().right
      if (de > 2) pb.push(`« ${e.innerText.slice(0, 30)} » dépasse de ${Math.round(de)} px`)
    }
    // le bouton principal d'une séance se voit sans défiler
    const s = document.querySelector('.sess')
    if (s) {
      const g = [...s.querySelectorAll('.btn.big, .s-pause, .nt button, .choix')].filter(vu).filter(e => !e.closest('details')).pop()
      if (!g) pb.push('aucun bouton principal')
      else if (g.getBoundingClientRect().bottom > innerHeight + 1) pb.push('bouton principal hors écran')
    }
    // une vidéo montrée est entière et sans déformation (720 × 1280)
    for (const v of document.querySelectorAll('.demo video')) {
      const b = v.getBoundingClientRect()
      if (getComputedStyle(v).objectFit === 'fill' && Math.abs(b.height / b.width - 16 / 9) > 0.03) pb.push(`vidéo déformée (${Math.round(b.width)} × ${Math.round(b.height)})`)
    }
    // les boutons de la vidéo restent au bord : ils ne cachent ni une tête ni un pied
    for (const e of document.querySelectorAll('.demo-stage:not(.grand) :is(.demo-slow, .demo-big)')) {
      const b = e.getBoundingClientRect(), c = e.closest('.demo-stage').getBoundingClientRect()
      if (b.bottom - c.top > 46 && c.bottom - b.top > 46) pb.push(`bouton « ${(e.getAttribute('aria-label') || e.innerText).slice(0, 20)} » posé sur le mouvement`)
    }
    for (const e of document.querySelectorAll('.fiche-stage > .s-round')) {
      const b = e.getBoundingClientRect(), c = e.parentElement.getBoundingClientRect()
      if (Math.min(b.right - c.left, c.right - b.left) > 42) pb.push(`flèche « ${e.getAttribute('aria-label')} » posée sur le mouvement`)
      if (b.width < 44 || b.height < 44) pb.push(`flèche « ${e.getAttribute('aria-label')} » trop petite`)
    }
    // pendant l'effort : consigne de 5 mots au plus, geste visible, « Ça fait mal » à portée, rien de coupé
    const f = document.querySelector('.sess.effort')
    if (f && !document.querySelector('.sheet')) {
      const mal = f.querySelector('.s-mal'), mot = f.querySelector('.s-mot'), geste = f.querySelector('.demo video, .anim svg')
      if (!mal || !vu(mal) || mal.getBoundingClientRect().bottom > innerHeight + 1) pb.push('« Ça fait mal » absent pendant l’effort')
      if (!f.querySelector('[role=timer]')) pb.push('chrono absent pendant l’effort')
      if (mot && mot.innerText.trim().split(/\s+/).length > 5) pb.push(`consigne de plus de 5 mots : ${mot.innerText}`)
      if (geste && geste.getBoundingClientRect().height < 110) pb.push(`geste trop petit pendant l’effort (${Math.round(geste.getBoundingClientRect().height)} px)`)
      if (f.scrollHeight > f.clientHeight + 1) pb.push('écran d’effort plus haut que le téléphone')
      const ctl = f.querySelector('.s-ctl').getBoundingClientRect().top
      for (const e of f.querySelectorAll('.s-geste > *, .s-cue')) if (vu(e) && e.getBoundingClientRect().bottom > ctl + 2) pb.push('consigne cachée par les boutons')
    }
    return pb
  })
  for (const x of r) ko(ou, x)
}

/** Réglages d'un boxeur en club, équipé, avec les notes de Claude : ce que l'app supposait avant le questionnaire */
const NICO = { depart: true, club: true, clubDays: [4], carnet: true, corde: true, halteres: true, doux: false, pompes: 1 }

/** Le téléphone vu par le contenu : les fonctions de Pont (Accueil.java), et ce qui manque à l'écran web d'Android */
const faux = () => {
  delete window.speechSynthesis; delete window.SpeechSynthesisUtterance
  Object.defineProperty(navigator, 'wakeLock', { value: undefined }); Object.defineProperty(navigator, 'serviceWorker', { value: undefined })
  window.__tel = { allume: false, fichiers: [] }
  window.BoxeNatif = {
    version: () => '2.3', vibre() { __tel.vibre = (__tel.vibre || 0) + 1 }, dis() {}, tais() {}, ecranAllume: o => { __tel.allume = o },
    // les essais écrivent leurs données dans le navigateur : la copie ne sert que dans l'essai « android »
    garde: s => { if (sessionStorage.copie) sessionStorage.copie = s }, reprend: () => sessionStorage.copie || '',
    enregistre: (nom, texte) => __tel.fichiers.push([nom, texte]),
    touche() { __tel.touche = (__tel.touche || 0) + 1 }, rappels: s => { __tel.rappels = JSON.parse(s) },
    reports: () => { const r = sessionStorage.reports || ''; sessionStorage.removeItem('reports'); return r },
    notifiable: () => !!sessionStorage.permis, autorise: o => { __tel.demandes = [...(__tel.demandes || []), o] },
  }
}

/** neuf = true : première ouverture, sans réponse au questionnaire */
async function page(b, etat = {}, vue = { width: 390, height: 844 }) {
  const c = await b.newContext({ viewport: vue, locale: 'fr-FR', permissions: ['camera'], reducedMotion: etat.anime ? 'no-preference' : 'reduce', colorScheme: etat.clair ? 'light' : 'dark' })
  const p = await c.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', e => ko('erreur', e.message))
  p.on('console', m => { if (m.type() === 'error') ko('console', m.text().slice(0, 160)) })
  if (ANDROID) {
    await c.route(u => u.hostname !== '127.0.0.1', r => { ko('réseau', 'l’app appelle ' + r.request().url()); r.abort() })
    await p.addInitScript(faux)
  }
  await p.addInitScript(() => {
    window.__dit = []; if (window.BoxeNatif) BoxeNatif.dis = t => window.__dit.push(t); else speechSynthesis.speak = u => window.__dit.push(u.text)
    // horloge accélérée : on avance le temps au lieu d'attendre
    window.__avance = 0; const o = performance.now.bind(performance); performance.now = () => o() + window.__avance
  })
  await p.goto(URL)
  await p.evaluate(([{ neuf, ...e }, nico]) => { const s = JSON.parse(localStorage['boxe-app-v1'] || '{}'); localStorage['boxe-app-v1'] = JSON.stringify({ ...s, ...(neuf ? {} : { settings: { ...s.settings, ...nico } }), ...e }) }, [etat, NICO])
  await p.reload(); await p.waitForTimeout(200)
  p.etat = () => p.evaluate(() => JSON.parse(localStorage['boxe-app-v1']))
  return p
}
const va = async (p, h) => { await p.goto(URL + '#/' + h); await p.waitForTimeout(150) }
const y = (p, s) => p.locator(s).count()

const fini = p => p.evaluate(() => location.hash === '#/fin')
/** Un appui de plus : finit le round, ou commence le suivant */
const pas = async (p, ms = 70) => { for (const c of ['.s-suite', 'button:text-is("Commencer")']) if (await y(p, c)) { await p.click(c); break } await p.waitForTimeout(ms) }

/** Joue la séance ouverte jusqu'au bilan. seul = true : on ne touche à rien, l'app avance seule. Rend les titres vus. */
async function joue(p, nom, seul) {
  const vus = []
  for (let i = 0; i < 260; i++) {
    if (await fini(p)) return vus
    const h = await p.locator('h1').first().innerText()
    if (vus.at(-1) !== h) vus.push(h)
    await controle(p, `${nom} › ${h}`)
    // jamais de note, de compte ni de caméra pendant la séance
    if (/sur 10|réussis? sur|combien|film|caméra|critère/i.test(await p.locator('.sess').innerText().catch(() => ''))) ko(nom, `la séance demande une note ou une vidéo (${h})`)
    // toucher un exercice montre son mouvement en grand, puis on revient au même endroit
    if (!seul && await y(p, '.exo:visible')) {
      const e = p.locator('.exo:visible').nth(i % await y(p, '.exo:visible')), quoi = await e.innerText()
      await e.click(); await p.waitForTimeout(80); await controle(p, `${nom} › vidéo « ${quoi} »`)
      // sans réseau, un message le dit et on ressort de la même façon
      await p.waitForSelector(/hors ligne/.test(nom) ? 'text=La vidéo ne se charge pas' : '.demo-stage.grand video', { timeout: 3000 }).catch(() => ko(nom, `« ${quoi} » : la vidéo ne s'ouvre pas`))
      if (i % 2) await p.click('[aria-label="Fermer la vidéo"]'); else await p.keyboard.press('Escape')
      await p.waitForTimeout(60); exos++
      if (await y(p, '.demo-stage.grand') || await p.locator('h1').first().innerText() !== h) ko(nom, `« ${quoi} » : on ne revient pas à la séance`)
    }
    // avant un shadow, l'exemple s'ouvre en grand et se referme au même endroit
    if (!seul && await y(p, '.exemple')) {
      await p.click('.exemple'); await p.waitForTimeout(80); await controle(p, `${nom} › exemple de shadow`)
      await p.waitForSelector(/hors ligne/.test(nom) ? 'text=La vidéo ne se charge pas' : '.demo-stage.grand video', { timeout: 3000 }).catch(() => ko(nom, "l'exemple de shadow ne s'ouvre pas"))
      await p.click('[aria-label="Fermer la vidéo"]'); await p.waitForTimeout(60)
      if (await y(p, '.demo-stage.grand') || await p.locator('h1').first().innerText() !== h) ko(nom, "exemple de shadow : on ne revient pas à la séance")
    }
    if (await y(p, '.s-suite') || (seul && await y(p, '[role=timer]'))) {
      if (seul) await p.evaluate(() => { __avance += 400000 }); else await p.click('.s-suite')
    } else if (await y(p, 'button:text-is("Commencer")')) await p.click('button:text-is("Commencer")')
    else { ko(`${nom} › ${h}`, 'écran sans suite'); return vus }
    await p.waitForTimeout(seul ? 260 : 70)
  }
  ko(nom, 'la séance ne se termine pas')
  return vus
}

const p1 = async (p, t) => { await p.click(`.choix:has-text("${t}")`); await p.waitForTimeout(60) }

/** Titre d'une séance, lu dans son aperçu */
async function nomDe(p, id) { await va(p, `apercu/30/${jour}/${id}`); const t = await p.locator('h1').innerText(); await va(p, 'today'); return t }

/** Le programme, dans l'ordre où l'accueil le propose */
const ORDRE = [1, 2, 3, 5, 6, 13, 4, 9, 10, 14, 7, 11, 12, 15, 16, 101, 103, 104, 105, 106, 201, 202, 203, 204]
const VEILLE = h => { const e = JSON.parse(localStorage['boxe-app-v1']); e.sessions.forEach(x => { x.date = h }); localStorage['boxe-app-v1'] = JSON.stringify(e) }
/** Joue 8 séances de suite à partir de la place « debut » : deux moitiés jouées en même temps */
async function suite(b, debut) {
    const faites = Object.fromEntries(ORDRE.slice(0, debut).map(n => [n, 'ok']))
    const p = await page(b, { seances: faites })
    for (const n of ORDRE.slice(debut, debut + 8)) {
      await va(p, 'today'); await controle(p, 'accueil')
      if (!(await p.locator('.hero-title').getAttribute('href')) || !(await p.locator('.hero').innerText()).includes(await nomDe(p, n))) ko('niveau', `la séance ${n} n'est pas proposée`)
      await p.click('text=Démarrer'); await p.waitForTimeout(150)
      await joue(p, `séance ${n}`, false)
      await p.waitForTimeout(100); await controle(p, `bilan ${n}`)
      if (await y(p, '.avis') !== 1 || await y(p, '.avis button') !== 3) ko('niveau', `le bilan de la séance ${n} pose plus d’une question`)
      if (await y(p, '.avis [aria-pressed=true]')) ko('niveau', 'une réponse est cochée d’avance au bilan')
      const gestesAvant = Object.values((await p.etat()).gestes).map(x => JSON.stringify(x))
      await p.click('.avis button:has-text("Acquis")'); await p.waitForTimeout(60); await controle(p, `bilan ${n}, réponse donnée`)
      await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150)
      const s = await p.etat()
      if (s.seances[n] !== 'ok' || s.pos || s.sessions.at(-1).avis !== 'acquis') ko('niveau', `la séance ${n} n'est pas enregistrée`)
      // niveau 6 : la réponse porte sur une intention, aucun geste n'est validé à sa place
      if (n > 200 && Object.values(s.gestes).some(x => x.status === 'acquired' && x.validatedAt === jour && !gestesAvant.includes(JSON.stringify(x)))) ko('niveau', `la séance ${n} valide un geste`)
      // l'accueil dit que c'est fait ; le lendemain, il propose la suite
      await controle(p, `accueil, séance ${n} faite`)
      if (!await y(p, "text=C'est fait pour aujourd'hui") || await y(p, 'text=Démarrer')) ko('niveau', "l'accueil ne change pas après la séance")
      await p.evaluate(VEILLE, hier); await p.reload(); await p.waitForTimeout(150)
    }
    for (const h of ['today', 'parcours', 'carnet']) { await va(p, h); await controle(p, h + ' (programme fini)') }
  }

const essais = {
  /* Toutes les séances, dans l'ordre, depuis l'accueil : « Acquis » propose la suivante */
  async niveau(b) { await suite(b, 0) },
  async niveau2(b) { await suite(b, 8) },
  async niveau3(b) { await suite(b, 16) },
  /* Sans rien toucher, sur un petit téléphone en thème clair */
  async seul(b) {
    for (const [n, m] of [[1, 20], [4, 45], [7, 30], [9, 20], [101, 45], [203, 45], [204, 20]]) {
      const p = await page(b, { clair: true }, { width: 360, height: 640 })
      await va(p, `apercu/${m}/${jour}/${n}`); await controle(p, `aperçu ${n}`)
      await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
      await joue(p, `séance ${n} (${m} min, sans toucher)`, true); await p.context().close()
    }
  },
  /* Refaire ou avancer : deux passages sans réponse, « À revoir » ne bloque jamais, un bouton passe à la suite */
  async avancer(b) {
    const p = await page(b), fait = async rep => {
      await p.evaluate(VEILLE, hier); await p.reload(); await p.waitForTimeout(150); await controle(p, 'accueil, séance à refaire')
      await p.click('text=Démarrer'); await p.waitForTimeout(100); await joue(p, 'séance refaite', false); await p.waitForTimeout(80)
      if (rep) await p.click(`.avis button:has-text("${rep}")`)
      await controle(p, 'bilan, ' + (rep || 'sans réponse')); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150); return (await p.etat()).seances
    }
    if ((await fait('')) [1] !== 'redo' || (await p.etat()).gestes.jab.status !== 'learning') ko('avancer', 'sans réponse, la séance n’est pas à refaire')
    if ((await fait('')) [1] !== 'ok') ko('avancer', 'après deux passages, la séance bloque')
    if ((await fait('À revoir')) [2] !== 'redo') ko('avancer', '« À revoir » ne propose pas de refaire')
    await p.evaluate(VEILLE, hier); await p.reload(); await p.waitForTimeout(150)
    if (!/Encore une fois/.test(await p.locator('.hero').innerText())) ko('avancer', 'l’accueil ne dit pas pourquoi on refait la séance')
    await p.click('text=Passer à la séance suivante'); await p.waitForTimeout(100); await controle(p, 'accueil, séance suivante')
    if ((await p.etat()).seances[2] !== 'ok' || await y(p, 'text=Passer à la séance suivante')) ko('avancer', 'le passage à la suite ne marche pas')
    // les trois durées annoncent bien plus ou moins d'étapes
    const n = []; for (const m of [20, 30, 45]) { await va(p, `apercu/${m}/${jour}/6`); await controle(p, `aperçu ${m} min`); n.push(await y(p, '.prog-etape')) }
    if (!(n[0] <= n[1] && n[1] < n[2])) ko('avancer', 'la version longue n’ajoute rien : ' + n.join())
  },
  /* L'icône : chaque fichier annoncé existe, à la taille annoncée ; iPhone et Android reçoivent un carré plein */
  async icones(b) {
    const p = await page(b)
    const l = await p.evaluate(async () => {
      const m = await (await fetch(document.querySelector('[rel=manifest]').href)).json()
      const f = [...m.icons.map(i => ({ src: i.src, t: +i.sizes.split('x')[0], plein: i.purpose === 'maskable' })), { src: document.querySelector('[rel=icon]').getAttribute('href'), t: 96 }, { src: document.querySelector('[rel=apple-touch-icon]').getAttribute('href'), t: 180, plein: true }]
      return Promise.all(f.map(async x => {
        const i = new Image(); i.src = x.src; await i.decode().catch(() => {})
        const c = new OffscreenCanvas(1, 1).getContext('2d'); if (i.naturalWidth) c.drawImage(i, 0, 0)
        return { ...x, w: i.naturalWidth, h: i.naturalHeight, coin: c.getImageData(0, 0, 1, 1).data[3] }
      }))
    })
    if (l.length !== 5) ko('icônes', `${l.length} icônes au lieu de 5`)
    for (const x of l) if (x.w !== x.t || x.h !== x.t || (x.coin === 255) !== !!x.plein) ko('icônes', `${x.src} : ${x.w} × ${x.h}, coin ${x.coin}`)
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
    // la vidéo s'agrandit à tout l'écran, se réduit par le bouton ou Échap, et rend la fiche telle quelle
    await va(p, 'biblio/hook3'); const avant = await p.locator('.demo video').boundingBox()
    for (const sortie of ['bouton', 'Échap']) {
      await p.click('[aria-label="Agrandir la vidéo"]'); await controle(p, 'vidéo agrandie')
      const g = await p.locator('.demo video').boundingBox()
      if (g.x !== 0 || g.y !== 0 || g.width < 360 || g.height < 640) ko('vidéo agrandie', "n'occupe pas tout l'écran")
      if (sortie === 'bouton') await p.click('[aria-label="Réduire la vidéo"]'); else await p.keyboard.press('Escape')
      const r = await p.locator('.demo video').boundingBox()
      if (r.height !== avant.height) ko('vidéo agrandie', `ne se réduit pas (${sortie})`)
    }
    for (const k of l.filter((_, i) => i % 5 === 0)) {
      await va(p, k); await p.click("text=M'entraîner 5 min"); await p.waitForTimeout(150); await joue(p, `5 min ${k}`, false)
      await p.waitForTimeout(80); await controle(p, `5 min ${k}, fin`); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(100)
    }
  },
  /* Une correction saisie dans l'app : rappelée pendant l'exercice, jamais affichée comme un ordre */
  async correction(b) {
    const p = await page(b), faute = 'Je baisse la main droite'
    // les 5 minutes annoncées sur l'accueil sont celles qui se lancent
    await va(p, ''); const annonce = await p.locator('.mini5 .ink2').innerText(); await p.click('.mini5'); await p.waitForTimeout(200)
    const titre = await p.locator('h1').first().innerText()
    if (!annonce.startsWith(titre)) ko('correction', `l'accueil annonce « ${annonce} », la séance ouvre « ${titre} »`)
    await p.evaluate(() => { const e = JSON.parse(localStorage['boxe-app-v1']); delete e.pos; e.sessions = []; localStorage['boxe-app-v1'] = JSON.stringify(e) }); await p.reload()
    await va(p, 'journal/new'); await p.fill('#corr', faute); await p.click('.pick:text-is("Jab")'); await p.click('text=Enregistrer'); await p.waitForTimeout(150)
    await va(p, `apercu/30/${jour}/1`); await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
    let vu = false
    for (let i = 0; i < 60 && !await fini(p); i++) {
      if (await y(p, '.effort') && (await p.locator('.s-cue, .s-mot').first().innerText()).includes(faute)) ko('correction', "l'erreur est affichée comme consigne")
      if (await y(p, '.effort .s-fil') && (await p.locator('.s-fil').innerText()).includes(faute)) {
        if (!vu) { await p.evaluate(() => { __avance += 65000 }); await p.waitForTimeout(500); if (!(await p.evaluate(() => __dit)).some(x => /^Mi-temps/.test(x))) ko('correction', 'pas de rappel vocal à mi-temps') }
        vu = true
      }
      await pas(p)
    }
    if (!vu) ko('correction', 'la correction du coach ne se voit pas pendant l’exercice')
  },
  /* Annonces du shadow : dites et affichées aux rounds guidés, muettes au round libre et quand on les coupe */
  async annonces(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue), dit = () => p.evaluate(() => __dit.length), passe = async s => { await p.evaluate(x => { __avance += x * 1000 }, s); await p.waitForTimeout(260) }
      await va(p, `apercu/30/${jour}/6`); await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
      for (let i = 0; i < 60 && !await y(p, 'text=/^Annonces\\s:/'); i++) await pas(p)
      await controle(p, 'avant le shadow')
      // le premier round se fait sans annonce, le deuxième est guidé
      await pas(p); await passe(20); if (await y(p, '.s-call')) ko('annonces', 'une annonce au premier round'); await pas(p); await pas(p, 150)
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
      for (let i = 0; i < 6 && !(await y(p, '.effort') && /Libre/.test(await p.locator('.s-cue').innerText())); i++) await pas(p, 150)
      const m = await dit(); await passe(20)
      if (!/Libre/.test(await p.locator('.s-cue').innerText())) ko('annonces', 'le dernier round n’est pas libre')
      if (await dit() !== m || await y(p, '.s-call')) ko('annonces', 'une annonce au round libre')
      await controle(p, 'shadow, round libre'); await p.context().close()
    }
  },
  /* Première ouverture : les questions, passées ou répondues, jusqu'à la première séance */
  async depart(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) for (const clair of [true, false]) {
      // tout passer : rien de supposé, aucune note de Nico
      const p = await page(b, { neuf: true, clair }, vue)
      if (!await y(p, 'text=Tu as déjà boxé ?')) ko('départ', 'le questionnaire ne s’affiche pas à la première ouverture')
      for (let k = 0; k < 5; k++) { await controle(p, `question ${k + 1}`); await p.click('button:text-is("Passer")'); await p.waitForTimeout(60) }
      await controle(p, 'résumé, tout passé'); await p.click("text=Voir l'accueil d'abord"); await p.waitForTimeout(150); await controle(p, 'accueil, tout passé')
      let txt = await p.locator('.wrap').innerText()
      if (/\bcoach|\bcours|sparring|club|à la carte/i.test(txt)) ko('départ', 'le club ou une séance trop avancée s’affiche chez un débutant sans club')
      await va(p, 'carnet'); await controle(p, 'carnet vide'); if (/Un peu trop raide|Club|Noter un cours/.test(await p.locator('.wrap').innerText())) ko('départ', 'les notes de Nico sont visibles')
      await va(p, 'geste/esq4'); if (/ton exercice du/i.test(await p.locator('.wrap').innerText())) ko('départ', 'la fiche du contre au corps parle du cours de Nico')
      // refaire : club, gênes ; puis première séance adaptée
      await va(p, 'reglages'); await controle(p, 'réglages'); await p.click('text=Refaire les 5 questions'); await p.waitForTimeout(100); await controle(p, 'refaire les questions')
      await p.click('text=Quelques mois'); await p.click('.choix:has-text("Oui")'); await p.click('.pick:text-is("Mar")'); await controle(p, 'jours de club'); await p.click('text=Continuer')
      await p.click('.choix:has-text("Haltères")'); await controle(p, 'matériel'); await p.click('text=Continuer'); await p.click('text=20 min')
      await p.click('.choix:has-text("Genou")'); await p.click('.choix:has-text("Épaule")'); await controle(p, 'gênes'); await p.click('text=Continuer'); await controle(p, 'résumé')
      await p.click('text=Enregistrer'); await p.waitForTimeout(150)
      const s = (await p.etat()).settings
      if (!s.club || s.clubDays.join() !== '2' || s.corde || !s.halteres || s.minutes !== 20 || s.genes.join() !== 'genou,epaule' || s.niveau !== 'mois') ko('départ', 'une réponse est perdue : ' + JSON.stringify(s))
      if (!/Raconter mon cours/.test(await p.locator('.wrap').innerText())) ko('départ', 'le club n’apparaît pas')
      await p.click('text=Démarrer'); await p.waitForTimeout(150)
      const vus = await joue(p, 'première séance adaptée', false)
      if (!vus.includes('Mise en route sans sauts') || vus.some(x => /Corde/i.test(x))) ko('départ', 'exercices non adaptés : ' + vus.join(' ; '))
      // bilan sans aucune réponse : rien n'est validé, la même séance reste proposée
      await p.waitForTimeout(80); await controle(p, 'bilan sans réponse'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150); await controle(p, 'accueil, sans réponse')
      const f = await p.etat()
      if (f.seances[1] !== 'redo' || Object.values(f.gestes).some(g => g.status !== 'learning')) ko('départ', 'quelque chose est validé sans réponse')
      if (!/1\s*pratique ce mois-ci/.test(await p.locator('.wrap').innerText())) ko('départ', 'la pratique du mois n’est pas comptée')
      await p.context().close()
    }
    // répondre à tout et commencer tout de suite
    const q = await page(b, { neuf: true })
    for (const t of ['Jamais', 'Non', 'Rien du tout', '20 min', 'Rien de tout ça']) { await p1(q, t) }
    await controle(q, 'résumé, débutant'); await q.click('button:text-is("Commencer")'); await q.waitForTimeout(150)
    if (!await y(q, 'text=/Étape 1 sur/')) ko('départ', 'la première séance ne démarre pas')
    await q.context().close()
    // cœur : pas de séance sans avis médical, les gestes restent ouverts
    const c = await page(b, { neuf: true }, { width: 360, height: 640 })
    for (let k = 0; k < 4; k++) await c.click('button:text-is("Passer")')
    await c.click('text=Cœur, malaises'); await c.click('text=Continuer'); await c.waitForTimeout(150); await controle(c, 'avis médical')
    if (!await y(c, 'text=/15 ou le 112/') || await y(c, 'text=Démarrer')) ko('départ', 'séance proposée malgré un problème de cœur')
    await va(c, `apercu/20/${jour}/1`); await controle(c, 'aperçu, avis médical'); if (await y(c, 'text=Commencer la séance')) ko('départ', 'séance lançable malgré un problème de cœur')
    await va(c, 'biblio/jab'); if (await y(c, "text=M'entraîner 5 min")) ko('départ', '5 minutes lançables malgré un problème de cœur')
    await va(c, 'play'); await controle(c, 'séance, avis médical'); await va(c, 'today'); await c.click("text=Mon médecin est d'accord"); await c.waitForTimeout(100); await controle(c, 'accueil, avec accord')
    if (!await y(c, 'text=Démarrer')) ko('départ', "l'accord du médecin ne débloque pas la séance")
  },
  /* Données d'avant le lot 1 : rien de perdu, notes de Nico visibles, copie de sauvegarde  ; ancienne séance en cours */
  async reprise(b) {
    const vieux = d => ({ v: 1, settings: { clubDays: [4], homePerWeek: 2, minutes: 30, snd: true, voice: true, calls: 'lent', corde: true, pompes: 1 }, seances: { 1: 'ok', 2: 'ok' }, sparring: {}, club: [],
      gestes: { garde: { status: 'acquired', validatedAt: d, interval: 60, nextReview: '2099-01-01' }, carre: { status: 'acquired', validatedAt: d, interval: 3, nextReview: d } }, sessions: [{ id: 'x', date: d, seanceId: 2, minutes: 24, completed: true, criterionMet: true, reps: { carre: [8, 10] } }] })
    const p = await page(b)
    await p.evaluate(e => { localStorage.clear(); localStorage['boxe-app-v1'] = JSON.stringify(e) }, vieux(hier)); await p.reload(); await p.waitForTimeout(200)
    await controle(p, 'accueil, données reprises')
    if (await y(p, 'text=Tu as déjà boxé ?')) ko('reprise', 'le questionnaire est imposé à qui a déjà des données')
    if (!(await p.locator('.hero').innerText()).includes('Niveau 1, séance 3')) ko('reprise', 'la progression est perdue')
    const s = await p.etat()
    if (!s.settings.carnet || s.sessions.length !== 1 || s.gestes.garde.nextReview === '2099-01-01') ko('reprise', 'conversion incomplète')
    if (!await p.evaluate(() => localStorage['boxe-app-v1-avant-refonte']?.includes('2099-01-01'))) ko('reprise', 'pas de copie avant conversion')
    for (const h of ['parcours', 'reglages', 'geste/garde', 'carnet']) { await va(p, h); await controle(p, h + ', données reprises') }
    if (!/Un peu trop raide/.test(await p.locator('.wrap').innerText())) ko('reprise', 'les notes de Nico ont disparu')
    // une séance en cours avant la refonte repart de son début, et une séance retirée garde son nom au carnet
    await p.evaluate(h => { const e = JSON.parse(localStorage['boxe-app-v1']); e.conv = 1; e.pos = { seanceId: 3, step: 11, minutes: 30, date: h, worked: 500, reps: {}, checks: [] }; e.sessions.push({ id: 'y', date: h, seanceId: 8, minutes: 20, completed: true, criterionMet: true, reps: {} }); localStorage['boxe-app-v1'] = JSON.stringify(e) }, hier); await p.reload(); await p.waitForTimeout(200)
    await va(p, 'carnet'); if (!await y(p, 'text=Bilan du niveau')) ko('reprise', 'une ancienne séance n’a plus de nom')
    await va(p, 'today'); await controle(p, 'accueil, séance d’avant la refonte'); await p.click('text=Reprendre la séance'); await p.waitForTimeout(150)
    if (!await y(p, 'text=/Étape 1 sur/')) ko('reprise', 'l’ancienne séance reprend au milieu d’une étape inconnue')
    await joue(p, 'séance 3 après reprise', false); await p.waitForTimeout(80); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150)
    // passer une séance déjà maîtrisée, puis revenir dessus
    await va(p, `apercu/30/${jour}/5`); await p.click('text=Je la maîtrise déjà'); await p.waitForTimeout(150)
    if ((await p.etat()).seances[5] !== 'skip') ko('reprise', 'séance non passée')
    await va(p, 'parcours'); await controle(p, 'parcours, séance passée'); await va(p, `apercu/30/${jour}/5`); await controle(p, 'aperçu, séance passée'); await p.click('text=Remettre au programme'); await p.waitForTimeout(150)
    if ((await p.etat()).seances[5]) ko('reprise', 'séance non remise au programme')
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
      if (!/Niveau 2, séance 1/.test(await p.locator('.rdv-lien').innerText())) ko('retour', 'la prochaine séance n’est pas annoncée')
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
  /* Se filmer (en option, hors séance), quitter, reprendre */
  async retours(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const f = await page(b, {}, vue); await va(f, 'parcours'); await f.click('text=Me filmer'); await f.waitForTimeout(150); await controle(f, 'me filmer')
      await f.click('text=Ouvrir la caméra'); await f.waitForSelector('.film video'); await f.waitForTimeout(400); await controle(f, 'caméra')
      await f.click('text=Démarrer dans 10 secondes'); await f.evaluate(() => { __avance += 11000 }); await f.waitForSelector('.s-rec.on'); await f.waitForTimeout(1200); await controle(f, 'caméra, en cours')
      await f.click('text=Arrêter'); await f.waitForSelector('text=Vidéo enregistrée'); await f.waitForTimeout(300); await controle(f, 'vidéo enregistrée')
      if (!await y(f, '.vid video')) ko('retours', 'la vidéo n’apparaît pas')
      await f.context().close()
    }
    const p = await page(b)
    const jusqua = async s => { for (let i = 0; i < 60 && !await y(p, s); i++) await pas(p, 80); if (!await y(p, s)) throw Error('écran introuvable ' + s) }
    await p.click('text=Démarrer'); await jusqua('text=/Étape 4 sur/'); await p.click('text=Quitter'); await p.waitForTimeout(150)
    if (!await y(p, 'text=Reprendre la séance')) ko('retours', 'séance perdue en quittant')
    // démarrer une autre séance prévient avant d'effacer celle qui est en cours
    let prevenu = false; p.once('dialog', d => { prevenu = true; d.dismiss() })
    const avant = (await p.etat()).pos.step; await p.click('text=Démarrer'); await p.waitForTimeout(150)
    if (!prevenu || (await p.etat()).pos?.step !== avant) ko('retours', 'une séance en cours est effacée sans prévenir')
    await p.click('text=Reprendre la séance'); await p.waitForTimeout(150)
    await jusqua('text=Séance terminée'); await p.click('text=Retour à la séance'); await p.waitForTimeout(150); await controle(p, 'retour du bilan')
    for (const h of ['journal/new', 'journal/new/sparring', 'sparring', 'reglages', 'geste/esquive', 'geste/shadow', 'geste/corde', 'geste/renfo']) { await va(p, h); await controle(p, h) }
  },
  /* Douleur : l'exercice s'arrête, on choisit la suite ; une séance arrêtée ne demande aucun essai de plus */
  async douleur(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue), etape = async () => +(await p.locator('.s-top').innerText()).match(/Étape (\d+)/)[1]
      await va(p, `apercu/20/${jour}/3`); await p.click('text=Commencer la séance'); await p.waitForTimeout(150)
      const effort = async () => { for (let i = 0; i < 20 && !await y(p, '.effort'); i++) await pas(p, 80) }
      await effort(); const e = await etape(), chrono = () => p.locator('[role=timer]').first().innerText()
      await p.click('text=Ça fait mal'); await p.waitForTimeout(150); await controle(p, 'ça fait mal')
      const t = await chrono(); await p.evaluate(() => { __avance += 30000 }); await p.waitForTimeout(300)
      if (await chrono() !== t) ko('douleur', 'le chrono continue')
      await p.click('text=Fausse alerte'); await p.waitForTimeout(150); if (!await y(p, '.effort') || await etape() !== e) ko('douleur', 'la fausse alerte ne reprend pas l’exercice')
      await p.click('text=Ça fait mal'); await p.click('text=Passer à la suite'); await p.waitForTimeout(150); if (await etape() !== e + 1) ko('douleur', 'l’exercice n’est pas passé')
      await effort(); await p.click('text=Ça fait mal'); await p.click('text=Arrêter la séance'); await p.waitForTimeout(150); await controle(p, 'séance arrêtée')
      if (await y(p, '.avis') || !await y(p, 'text=/15 ou le 112/')) ko('douleur', 'la séance arrêtée demande encore un effort')
      // retour en arrière puis reprise : la séance n'est plus « arrêtée »
      await p.goBack(); await p.waitForTimeout(150); await effort(); if ((await p.etat()).pos.arret) ko('douleur', 'séance reprise encore marquée arrêtée')
      await p.click('text=Ça fait mal'); await p.click('text=Arrêter la séance'); await p.waitForTimeout(150)
      await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150); await controle(p, 'accueil, séance arrêtée')
      const s = await p.etat(); if (!s.sessions[0]?.arret || s.pos || s.seances[3]) ko('douleur', 'séance arrêtée mal enregistrée')
      if (await y(p, '.mini5')) ko('douleur', 'l’app pousse à continuer après une douleur')
      await p.context().close()
    }
  },
  /* Révision en 4 minutes : de mémoire, revoir, réparer, mélanger, choisir la date ; découverte d'un geste jamais vu */
  async revision(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, { gestes: { jab: { status: 'acquired', froid: ['2026-01-01'], interval: 3, nextReview: hier } } }, vue)
      await controle(p, 'accueil, geste à revoir'); await p.click('.mini5'); await p.waitForTimeout(150); await controle(p, 'révision, de mémoire')
      if (await y(p, '.demo')) ko('révision', 'la démonstration se voit avant l’essai')
      await p.click('.avis button:has-text("Acquis")'); await p.waitForTimeout(100); await controle(p, 'révision, revoir'); if (!await y(p, '.demo video')) ko('révision', 'pas de démonstration après l’essai')
      await p.click('text=J’ai comparé'); await p.waitForTimeout(100); await controle(p, 'révision, où ça casse')
      await p.click('.choix >> nth=1'); await p.waitForTimeout(150); await controle(p, 'révision, réparer')
      await p.click('[aria-label="Mettre en pause"]'); await p.waitForTimeout(100); const t = await p.locator('[role=timer]').innerText(); await p.evaluate(() => { __avance += 20000 }); await p.waitForTimeout(300); if (await p.locator('[role=timer]').innerText() !== t) ko('révision', 'la pause n’arrête pas le chrono')
      await p.click('[aria-label="Reprendre"]'); await p.waitForTimeout(100); await p.evaluate(() => { __avance += 61000 }); await p.waitForTimeout(400)
      await p.evaluate(() => { __avance += 12000 }); await p.waitForTimeout(300); await controle(p, 'révision, mélanger'); if (!await y(p, '.s-call')) ko('révision', 'aucune annonce pendant le mélange')
      await p.click('text=Ça fait mal'); await p.waitForTimeout(100); await controle(p, 'révision, douleur'); await p.click('text=Fausse alerte'); await p.waitForTimeout(100)
      await p.evaluate(() => { __avance += 61000 }); await p.waitForTimeout(400); await controle(p, 'révision, date')
      await p.click('text=Dans 14 jours'); await p.waitForTimeout(150); await controle(p, 'accueil après révision')
      const s = await p.etat(), dans14 = new Date(Date.parse(jour) + 14 * 864e5).toISOString().slice(0, 10)
      if (s.gestes.jab.nextReview !== dans14 || s.gestes.jab.froid.length !== 2 || !s.sessions[0]?.revision) ko('révision', 'révision mal enregistrée : ' + JSON.stringify(s.gestes.jab))
      if (!await y(p, 'text=Démarrer')) ko('révision', 'la révision remplace la séance du jour')
      await va(p, 'carnet'); await controle(p, 'carnet, révision'); if (!await y(p, 'text=Révision : le jab')) ko('révision', 'révision absente du carnet')
      // jamais vu : on découvre, sans note
      await va(p, 'geste/hook3'); await p.click('text=Le découvrir, 4 min'); await p.waitForTimeout(150); await controle(p, 'découvrir'); if (await y(p, '.avis')) ko('révision', 'un geste jamais vu est évalué')
      await p.click('text=Essayer au ralenti'); await p.waitForTimeout(100); await controle(p, 'découvrir, ralenti')
      for (let k = 0; k < 2; k++) { await p.click('[aria-label="Passer à la suite"]'); await p.waitForTimeout(120) }
      await controle(p, 'découvrir, fin'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(100)
      if ((await p.etat()).gestes.hook3?.status !== 'learning') ko('révision', 'geste découvert mal enregistré')
      await p.context().close()
    }
    // tous les gestes notés s'ouvrent en révision
    const p = await page(b, {}, { width: 360, height: 640 }); await va(p, 'parcours')
    const l = await p.locator('.lvl .grow4').evaluateAll(a => a.map(x => x.getAttribute('href').split('/').pop()))
    if (l.length < 25) ko('révision', 'gestes manquants dans les niveaux')
    for (const g of l) { await va(p, 'reviser/' + g); await controle(p, 'réviser ' + g); await p.click('text=Essayer au ralenti'); await p.waitForTimeout(80); await controle(p, `réviser ${g}, ralenti`) }
  },
  /* Séance libre : seuls les coups cochés sont annoncés ; elle ne change pas la prochaine séance */
  async libre(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue)
      await va(p, 'biblio'); await p.click('text=Séance libre'); await p.waitForTimeout(150); await controle(p, 'séance libre')
      for (const x of await p.locator('.libre [aria-pressed=true]').all()) await p.locator('.libre [aria-pressed=true]').first().click()
      if (!await p.locator('.s-go .btn').isDisabled()) ko('libre', 'séance lançable sans aucun coup')
      await p.click('.choix:has-text("1-2-3")'); await p.click('.choix:has-text("Parade")'); await p.click('text=Coupé'); if (!await p.locator('.s-go .btn').isDisabled()) ko('libre', 'séance lançable sans annonces')
      await p.click('text=Vif'); await controle(p, 'séance libre, choix'); await p.click('text=/^Commencer, /'); await p.waitForTimeout(150)
      const vus = []
      for (let i = 0; i < 40 && !await fini(p); i++) {
        await controle(p, 'séance libre, en cours')
        if (await y(p, '.avec-annonces')) { for (let k = 0; k < 6; k++) { await p.evaluate(() => { __avance += 6000 }); await p.waitForTimeout(230); if (await y(p, '.s-call')) vus.push((await p.locator('.s-call').innerText()).replace(/\u00a0/g, ' ')) } }
        await pas(p)
        await p.waitForTimeout(80)
      }
      if ([...new Set(vus)].sort().join() !== '1-2-3 !,Pare !') ko('libre', 'annonces inattendues : ' + [...new Set(vus)].join(' ; '))
      await p.waitForTimeout(100); await controle(p, 'séance libre, bilan'); await p.click('text=Enregistrer et terminer'); await p.waitForTimeout(150)
      const s = await p.etat(); if (s.sessions[0]?.mini !== 'libre' || s.pos || Object.keys(s.seances).length || s.settings.libre?.length !== 2) ko('libre', 'séance libre mal enregistrée')
      if (!await y(p, 'text=Démarrer')) ko('libre', 'la séance libre remplace la séance du jour')
      await va(p, 'carnet'); await controle(p, 'carnet, séance libre'); await p.context().close()
    }
  },
  /* Mémoire du téléphone : une vignette refaite s'actualise ; sans réseau dès la deuxième ouverture, l'app s'ouvre et une séance se joue */
  async horsligne(b) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000)
    await p.goto(URL)
    // l'APK n'a jamais de réseau : ses fichiers sont servis par l'app, sans mise en cache
    if (!ANDROID) {
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600)
    // une vignette refaite garde son nom : celle du téléphone doit se remplacer toute seule
    const [avant, apres] = await p.evaluate(async () => {
      const u = './videos/jab.jpg', lit = async () => (await (await fetch(u)).blob()).size
      for (const k of await caches.keys()) await (await caches.open(k)).put(u, new Response('vieille'))
      const a = await lit(); await new Promise(r => setTimeout(r, 500)); return [a, await lit()]
    })
    if (avant !== 7 || apres < 1000) ko('hors ligne', `vignette refaite : l'ancienne reste en mémoire (${avant} puis ${apres} octets)`)
    await c.setOffline(true)
    }
    await p.reload(); await p.waitForTimeout(500)
    if (!await y(p, 'text=Tu as déjà boxé')) return ko('hors ligne', 'page blanche sans réseau après une seule ouverture')
    await p.evaluate(() => { const e = JSON.parse(localStorage['boxe-app-v1'] || '{"v":1,"conv":2}'); e.settings = { ...e.settings, depart: true }; localStorage['boxe-app-v1'] = JSON.stringify(e) }); await p.reload()
    await p.click('text=Démarrer'); await p.waitForTimeout(150); await joue(p, ANDROID ? 'séance de l’APK' : 'séance hors ligne', false)
    if (!await fini(p)) ko('hors ligne', 'la séance ne se joue pas sans réseau')
    await c.close()
  },
  /* Plusieurs vidéos pour un round ou une fiche : elles passent seules, un choix à la main reste, et chacune montre autre chose */
  async plusieurs(b) {
    const etat = p => p.evaluate(() => { const l = [...document.querySelectorAll('.demo-pick .pick')], k = l.findIndex(x => x.getAttribute('aria-pressed') === 'true'), r = l[k]?.getBoundingClientRect(); return { n: l.length, k, nom: l[k]?.innerText, src: document.querySelector('.demo video')?.src, vu: !!r && r.left >= -1 && r.right <= innerWidth + 1 } })
    const finVideo = async p => { await p.evaluate(async () => { const v = document.querySelector('.demo video'); if (!(v.duration > 0)) await new Promise(r => v.addEventListener('loadedmetadata', r, { once: true })); v.currentTime = Math.max(0, v.duration - 0.05); await v.play().catch(() => {}) }); await p.waitForTimeout(700) }
    const p = await page(b, {}, { width: 360, height: 640 })
    await p.click('text=Démarrer'); await p.waitForTimeout(150)
    let trouve = false
    for (let i = 0; i < 60 && !await fini(p) && !trouve; i++) { trouve = await y(p, '.sess.effort .demo-pick .pick') > 1; if (!trouve) await pas(p) }
    if (!trouve) ko('plusieurs vidéos', 'aucun round à plusieurs vidéos dans la séance 1')
    else {
      const a = await etat(p); await finVideo(p); const c = await etat(p)
      if (c.src === a.src) ko('plusieurs vidéos', `« ${a.nom} » ne laisse pas la place à la suivante`)
      if (!c.vu) ko('plusieurs vidéos', `« ${c.nom} » est montrée, son nom est hors écran`)
      await controle(p, 'round à plusieurs vidéos')
      await p.locator('.demo-pick .pick').first().click(); const d = await etat(p); await finVideo(p)
      if ((await etat(p)).src !== d.src) ko('plusieurs vidéos', 'une vidéo choisie à la main ne reste pas')
    }
    for (const k of ['direct', 'djab', 'undeux', 'jabcorps', 'c123', 'hook3', 'slipin', 'roll', 'contre2']) {
      await va(p, `biblio/${k}`); const n = (await etat(p)).n, vues = new Set()
      if (n < 2) { ko(`fiche ${k}`, 'la version avec un pas manque'); continue }
      for (let i = 0; i < n; i++) { await p.locator('.demo-pick .pick').nth(i).click(); await p.waitForTimeout(60); const e = await etat(p); vues.add(e.src); if (!e.vu) ko(`fiche ${k}`, `« ${e.nom} » est hors écran`); await controle(p, `fiche ${k}, vidéo ${i + 1}`) }
      if (vues.size !== n) ko(`fiche ${k}`, 'deux boutons montrent la même vidéo')
    }
    await p.context().close()
    // une vidéo qui ne se charge pas laisse la place à l'autre, au lieu de faire tout disparaître
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), q = await c.newPage(); q.setDefaultTimeout(5000)
    await q.route('**/djab-avant.mp4', r => r.abort()); await q.goto(URL + '#/biblio/djab'); await q.waitForTimeout(300)
    if (await y(q, '.demo-pick .pick') < 2) ko('plusieurs vidéos', 'le double jab devrait avoir deux vidéos')
    else { await q.locator('.demo-pick .pick').nth(1).click(); await q.waitForTimeout(400); if (!/djab\.mp4/.test(await q.evaluate(() => document.querySelector('.demo video')?.src || ''))) ko('plusieurs vidéos', 'une vidéo absente fait disparaître l’autre') }
    await c.close()
  },
  /* Échauffement et physique : un chrono par mouvement, un changement de côté annoncé, le temps de s'installer */
  async mouvements(b) {
    const p = await page(b, { anime: true })
    const avance = async s => { await p.evaluate(ms => { __avance += ms }, s * 1000); await p.waitForTimeout(280) }
    const chrono = async () => { const [m, s] = (await p.locator('[role=timer]').innerText()).split(':'); return +m * 60 + +s }
    const mot = () => p.locator('.s-mot').innerText().then(x => x.replace(/\s+/g, ' ')), dit = () => p.evaluate(() => __dit.at(-1))
    await p.click('text=Démarrer'); await p.waitForTimeout(150); await p.click('text=Sans corde')
    if (!await y(p, 'text=/4 mouvements de 30 secondes/')) ko('mouvements', 'la durée d’un mouvement n’est pas annoncée')
    await p.click('button:text-is("Commencer")'); await p.waitForTimeout(250)
    if (await chrono() > 30) ko('mouvements', `le chrono montre toute l'étape (${await chrono()} s), pas le mouvement en cours`)
    const un = await mot(); await avance(31); const deux = await mot()
    if (un === deux || !(await dit()).startsWith(deux.slice(0, 6))) ko('mouvements', 'le mouvement suivant ne s’enchaîne pas, ou la voix ne le dit pas')
    await p.click('.s-suite'); await p.waitForTimeout(260)
    if (await mot() === deux || await chrono() < 29) ko('mouvements', 'le bouton suivant ne passe pas au mouvement d’après')
    if (!await y(p, 'text=/^Ensuite\\s: /')) ko('mouvements', 'la suite n’est pas annoncée')
    // un mouvement à deux côtés
    for (let i = 0; i < 20 && !/change de/.test(await p.locator('.sess').innerText().catch(() => '')); i++) await pas(p, 260)
    while (!await y(p, '.sess.effort')) await pas(p, 260)
    for (let i = 0; i < 6 && !/change de/i.test(await p.locator('.s-geste').innerText()); i++) await pas(p, 260)
    await avance(13); if (!/^Change de/.test(await dit())) ko('mouvements', `la voix ne dit pas de changer de côté (« ${await dit()} »)`)
    // physique : huit secondes pour s'installer
    for (let i = 0; i < 90 && !/^Physique/.test(await p.locator('h1').first().innerText()); i++) await pas(p, 60)
    while (!await y(p, '.sess.effort')) await pas(p, 200)
    await avance(31); if (!await y(p, 'text=Installe-toi') || await chrono() > 8) ko('mouvements', 'pas de temps pour s’installer entre deux exercices')
    await controle(p, 'physique, installation'); await avance(8.2)
    if (await y(p, 'text=Installe-toi') || await chrono() < 28) ko('mouvements', 'l’exercice ne démarre pas après l’installation')
    await p.context().close()
  },
  /* Mise en forme : la même sur un grand écran que sur un petit, et les panneaux se ferment */
  async forme(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue), ici = `${vue.width} × ${vue.height}`
      await va(p, 'libre'); if (await p.evaluate(() => getComputedStyle(document.querySelector('.libre')).gridTemplateColumns.split(' ').length) !== 2) ko('forme', `séance libre sur une colonne (${ici})`)
      await va(p, 'carnet'); if (await p.evaluate(() => document.querySelector('.legende i')?.getBoundingClientRect().height) !== 14) ko('forme', `légende du carnet déformée (${ici})`)
      // la tête du boxeur est en haut de l'affiche : elle ne doit pas sortir du cadre
      await va(p, 'today'); if (await p.evaluate(() => { const i = document.querySelector('.hero .pic :is(img, video)').getBoundingClientRect(), c = document.querySelector('.hero .pic').getBoundingClientRect(); return (c.top - i.top) / i.height }) > 0.04) ko('forme', `la tête est coupée sur l'accueil (${ici})`)
      await p.click('.hero-min'); await p.waitForTimeout(80); await controle(p, `durée (${ici})`)
      await p.click('.sheet .choix:has-text("45 min")'); if (await y(p, '.sheet') || !/45/.test(await p.locator('.hero-min').innerText())) ko('forme', 'la durée choisie n’est pas prise')
      await p.click('.hero-min'); await p.keyboard.press('Escape'); await p.waitForTimeout(60); if (await y(p, '.sheet')) ko('forme', 'Échap ne ferme pas le choix de la durée')
      if (ANDROID) { await p.click('.hero-min'); if (!await p.evaluate(() => boxeRetour()) || await y(p, '.sheet')) ko('forme', 'Retour ne ferme pas le choix de la durée') }
      await p.context().close()
    }
  },
  /* Lecteur à trois vues, et les 6 niveaux ouverts */
  async vues(b) {
    for (const vue of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
      const p = await page(b, {}, vue); await va(p, 'lab/vues'); await p.waitForTimeout(300)
      const pos = []; for (const v of ['corps', 'pieds', 'dessus']) { const r = await p.evaluate(() => { const c = document.querySelector('.vues').getBoundingClientRect(), d = document.querySelector('.cad').getBoundingClientRect(), v = document.querySelector('.vues video').getBoundingClientRect(); return { ok: d.width > 150 && d.bottom <= c.bottom + 1 && d.right <= c.right + 1, cle: [Math.round(v.left - d.left), Math.round(v.top - d.top)].join() } }); if (!r.ok) ko('vues', `vue ${v} mal cadrée`); pos.push(r.cle); await p.click(`text=Vue : ${v}`) }
      if (new Set(pos).size !== 3) ko('vues', 'les trois vues montrent la même chose')
      await p.click('text=Ralenti'); await p.waitForTimeout(100); if (await p.evaluate(() => document.querySelector('video').playbackRate) !== 0.5) ko('vues', 'le ralenti ne s’applique pas')
      await p.click('text=Mains'); await p.click('text=Vue : corps'); if (!await y(p, 'text=Vue : mains')) ko('vues', 'le gros plan des mains est annoncé comme une vue des pieds')
      await va(p, 'parcours'); if (await y(p, '.lvl') !== 6) ko('vues', 'les 6 niveaux ne sont pas affichés')
      await p.evaluate(() => document.querySelectorAll('.lvl:not([open]) > summary').forEach(e => e.click()))
      await p.waitForTimeout(100); await controle(p, 'progrès, tout ouvert'); await p.context().close()
    }
  },
  /* La fiche de séance : « Au programme », dont les durées font le total, et chaque mouvement en image */
  async fiche(b) {
    const ids = [1, 2, 3, 5, 6, 13, 4, 9, 10, 14, 7, 11, 12, 15, 16, 101, 103, 104, 105, 106, 201, 202, 203, 204]
    await Promise.all([[390, 844, 0], [360, 640, 1]].map(async ([width, height, reste]) => {
      const p = await page(b, {}, { width, height })
      for (const [k, id] of ids.entries()) for (const m of [20, 30, 45]) {
        if ((k + m / 5) % 2 !== reste && m !== 30) continue
        const ou = `fiche ${id} (${m} min)`
        await va(p, `apercu/${m}/${jour}/${id}`)
        const l = await p.evaluate(() => ({
          total: parseInt(document.querySelector('.reperes .num').innerText), blocs: [...document.querySelectorAll('.prog summary > .num')].map(e => parseInt(e.innerText)),
          ouverts: [...document.querySelectorAll('.prog details[open] summary b')].map(e => e.innerText), sans: [...document.querySelectorAll('.prog-etape')].filter(e => e.querySelector('.vigs li:not(:has(img))')).length,
          titre: (r => r.right <= innerWidth - 8 && r.left >= 8)(document.querySelector('.af-haut h1').getBoundingClientRect()),
        }))
        if (l.blocs.length < 5) ko(ou, 'des étapes manquent au programme')
        // les pauses entre deux blocs et l'arrondi : quatre minutes d'écart au plus
        if (Math.abs(l.blocs.reduce((a, x) => a + x, 0) - l.total) > 4) ko(ou, `les durées du programme (${l.blocs.join(' + ')}) ne font pas le total (${l.total})`)
        if (l.ouverts.length !== 1 || !/du jour$/.test(l.ouverts[0])) ko(ou, 'le geste du jour n’est pas ouvert au départ')
        if (l.sans) ko(ou, 'un mouvement n’a pas d’image')
        if (!l.titre) ko(ou, 'titre hors du cadre')
        await p.evaluate(() => document.querySelectorAll('.prog details').forEach(e => { e.open = true })); await controle(p, ou + ', tout ouvert')
      }
      // un mouvement se touche, la vidéo s'ouvre et se ferme au même endroit
      await p.locator('.vigs button').first().click(); await p.waitForSelector('.demo-stage.grand video'); await controle(p, 'fiche, vidéo')
      await p.click('[aria-label="Fermer la vidéo"]'); if (await y(p, '.demo-stage.grand')) ko('fiche', 'la vidéo ne se ferme pas')
      await p.locator('.vigs button').nth(1).click(); await p.keyboard.press('Escape'); await p.waitForTimeout(60); if (await y(p, '.demo-stage.grand')) ko('fiche', 'Échap ne ferme pas la vidéo')
      // un round à deux vidéos les montre l'une après l'autre (séance 1, « Bouge, puis mains hautes »)
      await va(p, `apercu/30/${jour}/1`); await p.locator('.prog details[open] .vigs button').nth(2).click(); await p.waitForSelector('.demo-stage.grand video')
      const film = () => p.evaluate(() => document.querySelector('.demo-stage.grand video').src), un = await film()
      await p.evaluate(async () => { const v = document.querySelector('.demo-stage.grand video'); if (!(v.duration > 0)) await new Promise(r => v.addEventListener('loadedmetadata', r, { once: true })); v.currentTime = Math.max(0, v.duration - 0.05); await v.play().catch(() => {}) }); await p.waitForTimeout(700)
      if (await film() === un) ko('fiche', 'la seconde vidéo du round n’est jamais montrée'); await p.keyboard.press('Escape'); await p.waitForTimeout(60)
      // la corde change la fiche tout de suite ; une date passée ouvre la séance d'aujourd'hui
      await p.click('.segm >> text=Avec corde'); await p.waitForTimeout(60); if (!/Corde/.test(await p.locator('.reperes').innerText())) ko('fiche', 'la corde n’est pas annoncée dans le matériel')
      await va(p, `apercu/30/${hier}`); if (!await y(p, 'text=Commencer la séance')) ko('fiche', 'le lien d’hier ne permet pas de commencer')
      await p.click('[aria-label="Retour"]'); await p.waitForTimeout(100); await p.context().close()
    }))
  },
  /* Vibrations : légère au toucher, nette pendant l'effort, et le réglage les coupe vraiment */
  async vibrations(b) {
    const p = await page(b, { anime: true })
    const lis = () => p.evaluate(() => window.__tel ? [__tel.touche || 0, __tel.vibre || 0] : [__vib.filter(x => x === 12).length, __vib.filter(x => x !== 12).length])
    const init = () => p.evaluate(() => { if (window.__tel) { __tel.touche = __tel.vibre = 0 } else { window.__vib = []; navigator.vibrate = x => { __vib.push(x); return true } } })
    const attendu = async (mode, leger, net) => {
      await p.evaluate(m => { const s = JSON.parse(localStorage['boxe-app-v1']); s.settings.vib = m; delete s.pos; localStorage['boxe-app-v1'] = JSON.stringify(s) }, mode)
      await va(p, 'today'); await p.reload(); await p.waitForTimeout(150); await init()
      await p.click('text=Démarrer'); await p.waitForTimeout(150); const [l] = await lis()
      if (!!l !== leger) ko('vibrations', `« ${mode} » : au toucher, ${l} vibration`)
      await p.click('button:text-is("Commencer")'); await p.waitForTimeout(250); const [, un] = await lis()
      await p.evaluate(() => { __avance += 31000 }); await p.waitForTimeout(300); const [, deux] = await lis()
      if ((un > 0) !== net || (deux > un) !== net) ko('vibrations', `« ${mode} » : départ ${un}, puis changement de mouvement ${deux}`)
      await p.evaluate(() => { __avance = 0 })
    }
    await attendu('tout', true, true); await attendu('seance', false, true); await attendu('non', false, false)
    await va(p, 'reglages'); await init(); await p.click('.segm >> text=En séance'); await p.waitForTimeout(60); await controle(p, 'réglages, vibrations')
    if ((await lis())[1] !== 1 || (await p.etat()).settings.vib !== 'seance') ko('vibrations', 'le choix ne se fait pas sentir, ou n’est pas gardé')
    await p.click('.segm >> text=Aucune'); if ((await lis())[1] !== 1) ko('vibrations', '« Aucune » vibre'); await p.context().close()
  },
  /* Rappels : dans l'app Android seulement. Un seul par séance, reporté depuis la notification, et l'autorisation demandée au bon moment */
  async rappels(b) {
    const log = { id: 'a', date: jour, seanceId: 1, minutes: 30, completed: true, reps: {} }
    if (!ANDROID) {
      const p = await page(b, { sessions: [log] }); if (!await y(p, "text=L'app n'envoie pas de notification") || await y(p, '[role=switch]')) ko('rappels', 'le site propose un rappel qu’il ne peut pas tenir')
      await va(p, 'reglages'); if (await y(p, 'h2:text-is("Rappels")')) ko('rappels', 'réglage des rappels visible sur le site'); return p.context().close()
    }
    await Promise.all([{ width: 390, height: 844 }, { width: 360, height: 640 }].map(async vue => {
      const p = await page(b, { sessions: [log] }, vue), liste = () => p.evaluate(() => __tel.rappels), txt = () => p.locator('main').innerText().then(x => x.replace(/\s+/g, ' '))
      if ((await liste()).length || await p.evaluate(() => __tel.demandes)) ko('rappels', 'un rappel ou une demande sans rien avoir choisi')
      await controle(p, 'accueil, tu reviens quand')
      await p.click('[role=switch]'); await p.waitForTimeout(80); await controle(p, 'rappel activé, notifications bloquées')
      if ((await p.evaluate(() => __tel.demandes)).join() !== 'false' || !await y(p, 'text=Autoriser les notifications')) ko('rappels', 'autorisation non demandée au moment d’activer')
      await p.click('text=Autoriser les notifications'); if ((await p.evaluate(() => __tel.demandes)).join() !== 'false,true') ko('rappels', 'le bouton n’ouvre pas les réglages')
      await p.evaluate(() => { sessionStorage.permis = 1; dispatchEvent(new Event('boxe-permis')) }); await p.waitForTimeout(60); if (await y(p, 'text=Autoriser les notifications')) ko('rappels', 'le message reste après l’accord')
      if (await p.locator('input[type=time]').inputValue() !== '18:30' || !/Un seul rappel, \S+ à 18 h\./.test(await txt())) ko('rappels', 'l’heure proposée ou la phrase est fausse')
      await p.click('.segm >> text=/^La veille/'); await p.waitForTimeout(60); if (!/Un seul rappel, \S+ à 19 h\./.test(await txt())) ko('rappels', 'la veille : phrase fausse')
      await p.click("text=À l'heure"); await p.click('.btn:has-text("Noter")'); await p.waitForTimeout(120); await controle(p, 'rendez-vous noté, avec rappel')
      let l = await liste(); const s = await p.etat()
      if (l.length !== 1 || l[0].id !== s.rdv.date || new Date(l[0].at).getHours() !== 18 || !/Rappel : /.test(await txt())) ko('rappels', 'la séance notée n’est pas programmée : ' + JSON.stringify(l))
      // « Plutôt demain » dans la notification, l'app étant restée ouverte derrière
      const r = l[0].report; await p.evaluate(x => { sessionStorage.reports = JSON.stringify([x]); document.dispatchEvent(new Event('visibilitychange')) }, { de: l[0].id, vers: r.alerte.id, time: r.time }); await p.waitForTimeout(150)
      l = await liste(); if ((await p.etat()).rdv.date !== r.alerte.id || l.length !== 1 || l[0].id !== r.alerte.id) ko('rappels', 'le report choisi dans la notification est perdu')
      // jours habituels
      await va(p, 'reglages'); await p.click('.choix:has-text("Mes jours habituels")'); await p.waitForTimeout(60); await controle(p, 'réglages, rappels')
      if (!/Choisis au moins un jour/.test(await txt())) ko('rappels', 'aucun jour choisi, et rien ne le dit')
      const jours = p.locator('.pick:text-is("Mar"), .pick:text-is("Dim")'); for (let k = await jours.count() - 2; k < await jours.count(); k++) await jours.nth(k).click()
      await p.waitForTimeout(80); await controle(p, 'réglages, jours habituels'); l = await liste()
      if (l.length < 7 || new Set(l.map(x => x.id)).size !== l.length || l.some(x => x.at < Date.now() || !x.titre || !x.texte || !x.img)) ko('rappels', 'jours habituels mal programmés : ' + l.map(x => x.id).join())
      await p.click('.choix:has-text("Aucun rappel")'); await p.waitForTimeout(80); if ((await liste()).length) ko('rappels', '« Aucun rappel » en laisse')
      // une notification ouvre la fiche, et on peut commencer
      await va(p, `apercu/30/${jour}`); if (!await y(p, 'text=Commencer la séance')) ko('rappels', '« Voir la séance » ne permet pas de commencer'); await p.context().close()
    }))
  },
  /* App Android : sauvegarde, voix, écran allumé, bouton Retour. Sur le site, rien de tout ça ne doit apparaître. */
  async android(b) {
    if (!ANDROID) {
      const p = await page(b, { neuf: true })
      if (await y(p, 'text=Reprendre ma progression')) ko('android', 'le site propose la reprise réservée à l’APK')
      await va(p, 'reglages'); if (!await y(p, 'text=Installer l\'app') || !await y(p, 'text=Vérifier')) ko('android', 'réglages du site incomplets')
      return p.context().close()
    }
    const retour = p => p.evaluate(() => boxeRetour()).then(async r => { await p.waitForTimeout(150); return r })
    const h = p => p.evaluate(() => location.hash)
    const p = await page(b, { neuf: true }), fichier = e => ({ name: 'boxe-sauvegarde.json', mimeType: 'application/octet-stream', buffer: Buffer.from(e) })
    // questions : Retour revient à la question d'avant, puis sort de l'app
    await controle(p, 'APK, première question'); await p.click('button:text-is("Passer")'); await p.waitForTimeout(60)
    if (!await retour(p) || !await y(p, 'text=Tu as déjà boxé ?')) ko('android', 'Retour ne revient pas à la question d’avant')
    if (await retour(p)) ko('android', 'Retour ne quitte pas l’app à la première question')
    // reprendre sa progression
    await p.setInputFiles('.filebtn input', fichier('bonjour')); await p.waitForTimeout(100)
    if (!await y(p, "text=n'est pas une sauvegarde")) ko('android', 'mauvais fichier accepté sans message')
    const moi = { v: 1, conv: 2, settings: { ...NICO, voice: true, snd: true }, sessions: [{ id: 'a', date: hier, seanceId: 1, minutes: 30, completed: true, reps: {} }], seances: {}, gestes: {}, club: [], sparring: {} }
    await p.setInputFiles('.filebtn input', fichier(JSON.stringify(moi))); await p.waitForTimeout(200)
    if (!await y(p, 'text=Démarrer') || (await p.etat()).sessions.length !== 1) ko('android', 'la progression n’est pas reprise')
    await controle(p, 'APK, accueil repris')
    // réglages : textes de l'app, export
    await va(p, 'reglages'); await controle(p, 'APK, réglages')
    const txt = await p.locator('.wrap').innerText()
    if (/navigateur|Chrome|écran d'accueil|Vérifier/.test(txt) || !/App 2\.3/.test(txt)) ko('android', 'réglages : textes du site dans l’APK')
    await p.click('text=Exporter une sauvegarde')
    const f = await p.evaluate(() => __tel.fichiers[0])
    if (!f || !/^boxe-sauvegarde-.*\.json$/.test(f[0]) || JSON.parse(f[1]).sessions.length !== 1) ko('android', 'export incomplet')
    if (!await retour(p) || await h(p) === '#/reglages') ko('android', 'Retour ne ferme pas les réglages')
    // séance : voix et écran allumé, puis tout s'arrête en sortant
    await va(p, 'today'); await p.click('text=Démarrer'); await p.waitForTimeout(150)
    for (let i = 0; i < 6 && !await p.evaluate(() => __tel.allume); i++) await pas(p, 120)
    if (!await p.evaluate(() => __tel.allume)) ko('android', 'l’écran peut s’éteindre pendant l’effort')
    if (!await p.evaluate(() => __dit.length)) ko('android', 'aucune annonce vocale')
    if (await y(p, '[aria-label="Agrandir la vidéo"]')) {
      await p.click('[aria-label="Agrandir la vidéo"]'); await p.waitForTimeout(80)
      if (!await retour(p) || await y(p, '.demo-stage.grand') || await h(p) !== '#/play') ko('android', 'Retour quitte la séance au lieu de réduire la vidéo')
    } else ko('android', 'pas de vidéo à agrandir')
    await retour(p); if (await h(p) === '#/play') ko('android', 'Retour ne sort pas de la séance')
    if (await p.evaluate(() => __tel.allume)) ko('android', 'l’écran reste allumé après la séance')
    // l'app fermée trop vite : le navigateur n'a rien écrit, la copie du téléphone suffit
    const avant = await p.etat()
    await p.evaluate(e => { sessionStorage.copie = JSON.stringify(e); localStorage.clear() }, avant); await p.goto('about:blank'); await p.goto(URL); await p.waitForTimeout(200)
    if (!await y(p, 'text=Reprendre') && !await y(p, 'text=Démarrer')) ko('android', 'données perdues après une fermeture brutale')
    if ((await p.etat()).sessions.length !== 1) ko('android', 'copie du téléphone non relue')
    await p.context().close()
  },
}

// les icônes de l'onglet et de l'écran d'accueil n'existent que sur le site
if (ANDROID) delete essais.icones

;(async () => {
  const srv = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', ...(ANDROID ? ['--outDir', 'dist-android'] : []), '--host', '127.0.0.1'], { cwd: racine })
  await new Promise((ok, non) => { srv.stdout.on('data', d => /Local/.test(d) && ok()); srv.on('exit', () => non(Error('le serveur local ne démarre pas'))) })
  const b = await pw.chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
  await Promise.all(Object.entries(essais).filter(([k]) => !SEUL || k === SEUL).map(async ([k, f]) => { try { await f(b); console.log('✓', k) } catch (e) { ko(k, e.message.split('\n')[0]) } }))
  srv.removeAllListeners('exit'); await b.close(); srv.kill()
  if (!SEUL && !exos) ko('exercices', 'aucune vidéo d’exercice ouverte')
  console.log(`${ecrans} écrans contrôlés, ${ERREURS.size} problème(s)`)
  for (const [quoi, ou] of ERREURS) { const l = [...new Set(ou)]; console.log(` ✗ ${quoi} (${l.length}) : ${l.slice(0, 5).join(' ; ')}`) }
  process.exit(ERREURS.size ? 1 : 0)
})()
