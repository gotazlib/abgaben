// Wahl des Decks (Fibonacci oder T-Shirt). Benutzt von PokerTablePage.
// Das Deck gilt für alle am Tisch; ein Wechsel startet auf dem Server eine neue Runde.
import type { DeckId } from '../types/api.ts'
import './DeckSwitcher.css'

type Props = {
  deck: DeckId
  disabled: boolean
  onChange: (deck: DeckId) => void
}

export function DeckSwitcher({ deck, disabled, onChange }: Props) {
  // Klick auf das aktive Deck schickt keinen Request
  function choose(newDeck: DeckId) {
    if (newDeck === deck) {
      return
    }
    onChange(newDeck)
  }

  return (
    <div className="deck-switcher">
      <span className="deck-switcher__label">Deck</span>
      <button
        type="button"
        className={deck === 'fibonacci' ? 'button' : 'button button--secondary'}
        disabled={disabled}
        onClick={() => choose('fibonacci')}
      >
        Fibonacci
      </button>
      <button
        type="button"
        className={deck === 'tshirt' ? 'button' : 'button button--secondary'}
        disabled={disabled}
        onClick={() => choose('tshirt')}
      >
        T-Shirt
      </button>
      <p className="deck-switcher__hint">
        Ein Wechsel startet für alle eine neue Runde.
      </p>
    </div>
  )
}
