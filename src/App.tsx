import { useEffect } from 'react'
import { askPersist } from './logic/storage'
import Apercu from './screens/Apercu'
import Depart from './screens/Depart'
import Filmer from './screens/Filmer'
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
import { StoreProvider, useRoute, useStore } from './store'
import { SvgDefs } from './ui/common'
import UpdateBanner from './ui/Update'
import Libre from './screens/Libre'
import Reviser from './screens/Reviser'
import Lab from './anim/Lab'

function Screen() {
  const [r, ...p] = useRoute()
  const { state } = useStore()
  switch (r) {
    case 'apercu': return <Apercu params={p} />
    case 'play': return <Player />
    case 'fin': return <Fin />
    case 'filmer': return <Filmer />
    case 'journal': return p[0] === 'new' ? <JournalForm params={p.slice(1)} /> : <Carnet />
    // « suivi » et « planning » : anciennes adresses
    case 'carnet': case 'suivi': case 'planning': return <Carnet />
    case 'parcours': return <Parcours />
    case 'biblio': return p[0] ? <Fiche k={p[0]} from="biblio" /> : <Biblio />
    case 'geste': return <Fiche k={p[0]} from="geste" />
    case 'reviser': return <Reviser key={p[0]} k={p[0]} />
    case 'libre': return <Libre />
    case 'sparring': return <Sparring />
    case 'reglages': return <Reglages />
    case 'lab': return <Lab g={p[0]} />
    case 'depart': return <Depart />
    // première ouverture : les questions d'abord
    default: return state.settings.depart ? <Today /> : <Depart />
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
