// Ein Platz am Tisch: kleine Karte und Name. Benutzt von PokerTablePage.
// Vor dem Aufdecken sieht man nur, OB jemand gewählt hat (Rückseite), nicht WAS:
// Der Server schickt die Stimmen erst nach dem Aufdecken mit.
import type { ParticipantView } from '../types/api.ts'
import './ParticipantSeat.css'

type Props = {
  participant: ParticipantView
  isOwn: boolean
}

export function ParticipantSeat({ participant, isOwn }: Props) {
  let cardClass = 'seat__card seat__card--empty'
  if (participant.hasVoted) {
    cardClass = 'seat__card seat__card--covered'
  }
  if (participant.vote !== null) {
    cardClass = 'seat__card seat__card--revealed'
  }

  return (
    <li className={isOwn ? 'seat seat--own' : 'seat'}>
      <div className={cardClass}>{participant.vote}</div>
      <span className="seat__name">
        {participant.name}
        {isOwn && <span className="seat__badge">Du</span>}
      </span>
    </li>
  )
}
