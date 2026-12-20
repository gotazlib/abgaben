// Berechnet das Ergebnis einer Runde aus den Stimmen: Durchschnitt, Konsens, Hinweistext.
// Nur reine Funktionen (kein React, kein State). Benutzt von RoundResult.tsx.
import type { DeckId, ParticipantView } from '../types/api.ts'

// T-Shirt-Grössen haben keinen Zahlenwert. Für den Durchschnitt bekommt jede Grösse eine Zahl.
const TSHIRT_SIZES = [
  { size: 'XS', value: 1 },
  { size: 'S', value: 2 },
  { size: 'M', value: 3 },
  { size: 'L', value: 5 },
  { size: 'XL', value: 8 },
]

// Zahlenwert einer Karte, oder null für Karten ohne Zahl ("?")
function toNumber(card: string, deck: DeckId): number | null {
  if (deck === 'tshirt') {
    const tshirt = TSHIRT_SIZES.find((t) => t.size === card)
    if (tshirt === undefined) {
      return null
    }
    return tshirt.value
  }
  if (card === '?') {
    return null
  }
  return Number(card)
}

// Abstand zwischen zwei Zahlen, immer positiv (z. B. 3 und 4.5 -> 1.5)
function distance(a: number, b: number): number {
  if (a > b) {
    return a - b
  }
  return b - a
}

// Die Grösse, deren Zahl am nächsten beim Durchschnitt liegt. Bei Gleichstand
// (z. B. 4 zwischen M=3 und L=5) gewinnt die grössere: Aufrunden ist beim Schätzen sicherer.
function closestSize(average: number): string {
  let best = TSHIRT_SIZES[0]
  for (const tshirt of TSHIRT_SIZES) {
    if (distance(tshirt.value, average) <= distance(best.value, average)) {
      best = tshirt
    }
  }
  return best.size
}

type Estimate = {
  // Alle abgegebenen Karten
  votes: string[]
  // Nur die Karten mit Zahlenwert (ohne "?")
  numbers: number[]
  consensus: boolean
  averageText: string
  // Leer, wenn es nichts zu erklären gibt
  tshirtNote: string
}

export function calculateEstimate(
  participants: ParticipantView[],
  deck: DeckId,
): Estimate {
  const votes: string[] = []
  const numbers: number[] = []
  for (const participant of participants) {
    if (participant.vote !== null) {
      votes.push(participant.vote)
      const value = toNumber(participant.vote, deck)
      if (value !== null) {
        numbers.push(value)
      }
    }
  }

  // Konsens: mindestens zwei Personen, alle haben gewählt, und alle Stimmen sind gleich
  let consensus = votes.length >= 2 && votes.length === participants.length
  for (const vote of votes) {
    if (vote !== votes[0]) {
      consensus = false
    }
  }

  // Durchschnitt auf eine Nachkommastelle, z. B. 4.333 -> 4.3. Ohne Zahl: Strich.
  let averageText = '–'
  let tshirtNote = ''
  if (numbers.length > 0) {
    let sum = 0
    for (const value of numbers) {
      sum = sum + value
    }
    const average = Math.round((sum / numbers.length) * 10) / 10
    averageText = average.toString()
    if (deck === 'tshirt') {
      averageText = closestSize(average)
      // Erklärung zum Nachrechnen (gleiche Zahlen wie in TSHIRT_SIZES oben)
      tshirtNote = `Grössen als Zahlen: XS=1, S=2, M=3, L=5, XL=8. Durchschnitt ${average} ergibt ${averageText}.`
    }
  }

  return { votes, numbers, consensus, averageText, tshirtNote }
}
