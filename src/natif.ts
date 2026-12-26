/**
 * Pont vers l'app Android autonome (android/autonome). Absent sur le site : tout se passe alors dans le navigateur.
 * L'app Android n'a pas accès à Internet : écrans, vidéos et polices sont dans l'APK.
 */
export interface Natif {
  /** version de l'APK, par exemple « 2.0 » */
  version(): string
  /** dit une phrase avec la voix du téléphone et coupe la précédente */
  dis(texte: string): void
  tais(): void
  ecranAllume(oui: boolean): void
  /** vibration courte du système : aucune permission, et muette si le téléphone est réglé ainsi */
  vibre?(): void
  /** vibration légère, au toucher d'un bouton */
  touche?(): void
  /** remplace tous les rappels programmés (liste d'Alerte, src/logic/rappels.ts) */
  rappels?(json: string): void
  /** reports choisis dans une notification depuis la dernière lecture (liste de Report), ou chaîne vide */
  reports?(): string
  /** les notifications sont-elles autorisées ? */
  notifiable?(): boolean
  /** demande l'autorisation ; si le téléphone ne pose plus la question, ouvre ses réglages (`reglages`). La réponse arrive par l'événement « boxe-permis » */
  autorise?(reglages: boolean): void
  /** copie des données dans un fichier de l'app, écrite à chaque changement */
  garde(json: string): void
  /** dernière copie, ou chaîne vide */
  reprend(): string
  /** ouvre « Enregistrer sous » */
  enregistre(nom: string, texte: string): void
}

declare global {
  interface Window { BoxeNatif?: Natif; boxeRetour?: () => boolean }
}

export const natif: Natif | undefined = typeof window === 'undefined' ? undefined : window.BoxeNatif
/** Les rappels demandent l'app Android : un site ne peut pas en programmer sans serveur */
export const rappelsPossibles = !!natif?.rappels

/** Bouton Retour du téléphone. true : c'est fait ici ; false : l'app passe en arrière-plan. */
export function retour(): boolean {
  const grand = document.querySelector<HTMLElement>('.demo-stage.grand > .demo-big, .demo-stage.grand .demo-big')
  if (grand) { grand.click(); return true }
  const feuille = document.querySelector<HTMLElement>('.sheet [data-ferme]')
  if (feuille) { feuille.click(); return true }
  if (/^(#\/?(today)?)?$/.test(location.hash)) {
    // premières questions : revenir à la question d'avant
    const b = document.querySelector<HTMLElement>('main button.back')
    b?.click()
    return !!b
  }
  if (history.length > 1) history.back()
  else location.hash = '#/today'
  return true
}
if (natif) window.boxeRetour = retour
