import { useEffect } from 'react'
import { askPersist } from './logic/storage'
import Apercu from './screens/Apercu'
import Fin from './screens/Fin'
import Fiche from './screens/Fiche'
import JournalForm from './screens/Journal'
import Parcours from './screens/Parcours'
import Biblio from './screens/Biblio'
import Carnet from './screens/Carnet'
import Player from './screens/Player'
import Reglages from './screens/Reglages'
import Sparring from './screens/Sparring'
import Today from './screens/Today'
import { StoreProvider, useRoute } from './store'
import { SvgDefs } from './ui/common'
import UpdateBanner from './ui/Update'
import Lab from './anim/Lab'

function Screen() {
  const [r, ...p] = useRoute()
  switch (r) {
    case 'apercu': return <Apercu params={p} />
    case 'play': return <Player />
    case 'fin': return <Fin />
    case 'journal': return p[0] === 'new' ? <JournalForm params={p.slice(1)} /> : <Carnet />
    // « suivi » et « planning » : anciennes adresses
    case 'carnet': case 'suivi': case 'planning': return <Carnet />
    case 'parcours': return <Parcours />
    case 'biblio': return p[0] ? <Fiche k={p[0]} from="biblio" /> : <Biblio />
    case 'geste': return <Fiche k={p[0]} from="geste" />
    case 'sparring': return <Sparring />
    case 'reglages': return <Reglages />
    case 'lab': return <Lab g={p[0]} />
    default: return <Today />
  }
}

export default function App() {
  useEffect(() => { askPersist() }, [])
  return (
    <StoreProvider>
      <SvgDefs />
      <UpdateBanner />
      <main><Screen /></main>
    </StoreProvider>
  )
}
