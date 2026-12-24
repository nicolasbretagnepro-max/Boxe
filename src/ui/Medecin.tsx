import { useStore } from '../store'

/** Cœur, malaises ou douleur à la poitrine : avis médical avant toute séance. Les gestes restent consultables. */
export default function Medecin() {
  const { update } = useStore()
  return (
    <>
      <h1>Parle d'abord à ton médecin</h1>
      <p className="ink2" style={{ margin: 0 }}>Tu as signalé un problème de cœur, des malaises ou une douleur à la poitrine. Demande un avis médical avant de commencer une séance.</p>
      <div className="card alerte"><b>Douleur à la poitrine ou malaise maintenant ?</b><br />Appelle le 15 ou le 112.</div>
      <p className="ink2" style={{ margin: 0 }}>En attendant, tu peux regarder tous les gestes.</p>
      <a className="btn big" href="#/biblio">Voir les gestes</a>
      <button className="btn ghost" onClick={() => update(s => ({ ...s, settings: { ...s.settings, avisMedical: true } }))}>Mon médecin est d'accord</button>
      <a className="btn ghost" href="#/reglages">Changer ma réponse</a>
    </>
  )
}
