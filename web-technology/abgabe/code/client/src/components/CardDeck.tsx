// Die eigenen Handkarten unten am Tisch. Benutzt von PokerTablePage.
// Welche Karte markiert ist, bestimmt PokerTablePage (Props).
import type { DeckId } from '../types/api.ts'
import './CardDeck.css'

// Gleiche Karten wie auf dem Server (server/src/decks.ts). Andere Karten lehnt er mit 400 ab.
const CARDS: Record<DeckId, string[]> = {
  fibonacci: ['0', '1', '2', '3', '5', '8', '13', '21', '?'],
  tshirt: ['XS', 'S', 'M', 'L', 'XL'],
}

type Props = {
  deck: DeckId
  // Eigene Karte, null = keine markiert
  selected: string | null
  disabled: boolean
  onCardClick: (card: string) => void
}

export function CardDeck({ deck, selected, disabled, onCardClick }: Props) {
  return (
    <section className="card-deck">
      <h2 className="card-deck__title">Deine Karten</h2>
      <div className="card-deck__cards">
        {CARDS[deck].map((card) => (
          <button
            key={card}
            type="button"
            className={
              card === selected
                ? 'playing-card playing-card--selected'
                : 'playing-card'
            }
            disabled={disabled}
            onClick={() => onCardClick(card)}
          >
            {card}
          </button>
        ))}
      </div>
    </section>
  )
}
