import { useEffect } from 'react'
import { askPersist } from './logic/storage'
import Apercu from './screens/Apercu'
import Fin from './screens/Fin'
import Geste from './screens/Geste'
import Journal, { JournalForm } from './screens/Journal'
import Parcours from './screens/Parcours'
import Suivi from './screens/Suivi'
import Biblio, { Notion } from './screens/Biblio'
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
    case 'journal': return p[0] === 'new' ? <JournalForm params={p.slice(1)} /> : <Journal />
    case 'suivi': case 'planning': return <Suivi />
    case 'parcours': return <Parcours />
    case 'biblio': return p[0] ? <Notion k={p[0]} /> : <Biblio />
    case 'geste': return <Geste k={p[0]} />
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
