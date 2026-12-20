// Ergebnis nach dem Aufdecken: Konsens, Durchschnitt und Anzahl Stimmen. Benutzt von
// PokerTablePage. Zeigt nur an, gerechnet wird in logic/estimate.ts. Das passiert bei jedem
// Rendern neu (kein eigener State), der Server liefert nur die Karten.
import type { DeckId, ParticipantView } from '../types/api.ts'
import { calculateEstimate } from '../logic/estimate.ts'
import './RoundResult.css'

type Props = {
  participants: ParticipantView[]
  deck: DeckId
}

export function RoundResult({ participants, deck }: Props) {
  const { votes, numbers, consensus, averageText, tshirtNote } =
    calculateEstimate(participants, deck)

  return (
    <div className="round-result">
      {consensus && (
        <p className="round-result__consensus">
          Konsens! Alle haben {votes[0]} gewählt.
        </p>
      )}
      <div className="round-result__figures">
        <div className="round-result__figure">
          <span className="round-result__label">Durchschnitt</span>
          <span className="round-result__average">{averageText}</span>
        </div>
        <div className="round-result__figure">
          <span className="round-result__label">Stimmen</span>
          <span className="round-result__count">{votes.length}</span>
        </div>
      </div>
      {tshirtNote !== '' && <p className="round-result__note">{tshirtNote}</p>}
      {votes.length > numbers.length && (
        <p className="round-result__note">«?» zählt nicht zum Durchschnitt.</p>
      )}
    </div>
  )
}
