// Der Pokertisch einer Session. Benutzt von App.tsx, sobald eine Session aktiv ist.
// Tritt beim Öffnen bei, verlässt die Session beim Schliessen, lädt den Tisch alle
// 2 Sekunden neu (Polling) und schickt die Aktionen (Karte, Aufdecken, Neue Runde, Deck).
import { useContext, useEffect, useState } from 'react'
import type { DeckId, ParticipantView, SessionView } from '../types/api.ts'
import { request } from '../api/request.ts'
import { useQuery } from '../hooks/useQuery.ts'
import { useMutation } from '../hooks/useMutation.ts'
import { UserContext } from '../context/UserContext.ts'
import { CardDeck } from './CardDeck.tsx'
import { DeckSwitcher } from './DeckSwitcher.tsx'
import { ErrorMessage } from './ErrorMessage.tsx'
import { ParticipantSeat } from './ParticipantSeat.tsx'
import { RoundResult } from './RoundResult.tsx'
import './PokerTablePage.css'

type Props = {
  sessionId: string
  // Zurück zur Startseite (setzt den State in App zurück)
  onLeave: () => void
}

export function PokerTablePage({ sessionId, onLeave }: Props) {
  const { name } = useContext(UserContext)
  const url = `/api/sessions/${sessionId}`

  const [participantId, setParticipantId] = useState<string | null>(null)
  const [joinError, setJoinError] = useState<string | null>(null)
  // Der Server schickt die eigene Karte erst nach dem Aufdecken. Darum merken wir sie hier.
  const [myVote, setMyVote] = useState<string | null>(null)

  const session = useQuery<SessionView>(url, { pollMs: 2000 })
  const change = useMutation('PUT')

  // Beitreten beim Öffnen (Mount), Verlassen im Cleanup beim Schliessen (Unmount).
  // StrictMode startet den Effekt in der Entwicklung zweimal. Beitreten ist auf dem Server
  // idempotent (gleicher Name = gleicher Platz), darum sitzen wir trotzdem nur einmal am Tisch.
  useEffect(() => {
    let ignore = false
    let joinedId: string | null = null

    async function join() {
      const joinUrl = `${url}/participants`
      const result = await request<ParticipantView>('POST', joinUrl, { name })
      // Antwort des ersten (aufgeräumten) Durchlaufs ignorieren. Kein Leave schicken:
      // Der zweite Durchlauf hat denselben Platz bekommen.
      if (ignore) {
        return
      }
      if (result.error !== null) {
        setJoinError(result.error)
        return
      }
      joinedId = result.data.id
      setParticipantId(result.data.id)
    }

    join()

    return () => {
      ignore = true
      if (joinedId !== null) {
        request('DELETE', `${url}/participants/${joinedId}`)
      }
    }
  }, [url, name])

  // Session gelöscht oder Server neu gestartet («Session not found.»): zurück zur Startseite
  useEffect(() => {
    if (session.error === 'Session not found.') {
      onLeave()
    }
  }, [session.error, onLeave])

  // Ohne Platz am Tisch oder ohne geladenen Tisch: Fehlermeldung mit Weg zurück
  let fatalError = joinError
  if (session.data === null && session.error !== null) {
    fatalError = session.error
  }
  if (fatalError !== null) {
    return (
      <section>
        <h1>Session {sessionId}</h1>
        <ErrorMessage message={fatalError} />
        <button type="button" className="button" onClick={onLeave}>
          Zurück zur Übersicht
        </button>
      </section>
    )
  }

  if (participantId === null || session.data === null) {
    return (
      <section>
        <h1>Session {sessionId}</h1>
        <p>Tisch wird geladen …</p>
      </section>
    )
  }

  const { deck, revealed, participants } = session.data
  // Der eigene Platz am Tisch
  const me = participants.find(
    (participant) => participant.id === participantId,
  )
  // Eigene Karte nur markieren, solange der Server für uns «hat gewählt» meldet.
  // Startet jemand eine neue Runde oder wechselt das Deck, verschwindet die Markierung.
  let selectedCard: string | null = null
  if (me !== undefined && me.hasVoted) {
    selectedCard = myVote
  }
  // Wie viele haben schon eine Karte gewählt?
  const voteCount = participants.filter(
    (participant) => participant.hasVoted,
  ).length

  async function handleCardClick(card: string) {
    // Ein zweiter Klick auf die gewählte Karte nimmt sie zurück (null)
    let vote: string | null = card
    if (card === selectedCard) {
      vote = null
    }
    const result = await change.send(
      `${url}/participants/${participantId}/vote`,
      { vote },
    )
    if (result.error === null) {
      setMyVote(vote)
    }
    session.refetch()
  }

  // true = aufdecken, false = neue Runde (der Server löscht dann alle Stimmen)
  async function sendRevealed(value: boolean) {
    await change.send(`${url}/revealed`, { revealed: value })
    session.refetch()
  }

  async function handleDeckChange(newDeck: DeckId) {
    await change.send(`${url}/deck`, { deck: newDeck })
    session.refetch()
  }

  return (
    <section className="poker-table-page">
      <h1>Session {sessionId}</h1>

      <div className="poker-table-page__toolbar">
        <DeckSwitcher
          deck={deck}
          disabled={change.isLoading}
          onChange={handleDeckChange}
        />
        <button
          type="button"
          className="button button--secondary"
          onClick={onLeave}
        >
          Verlassen
        </button>
      </div>

      {session.error !== null && (
        <ErrorMessage message={`${session.error} Neuer Versuch läuft …`} />
      )}
      {change.error !== null && <ErrorMessage message={change.error} />}

      <ul className="poker-table-page__seats">
        {participants.map((participant) => (
          <ParticipantSeat
            key={participant.id}
            participant={participant}
            isOwn={participant.id === participantId}
          />
        ))}
      </ul>

      <div className="poker-table-page__felt">
        {revealed ? (
          <RoundResult participants={participants} deck={deck} />
        ) : (
          <p>
            {voteCount} von {participants.length} haben gewählt
          </p>
        )}
        <div className="poker-table-page__controls">
          {!revealed && (
            <button
              type="button"
              className="button"
              disabled={voteCount === 0 || change.isLoading}
              onClick={() => sendRevealed(true)}
            >
              Karten aufdecken
            </button>
          )}
          <button
            type="button"
            className="button button--secondary"
            disabled={change.isLoading}
            onClick={() => sendRevealed(false)}
          >
            Neue Runde
          </button>
        </div>
      </div>

      <CardDeck
        deck={deck}
        selected={selectedCard}
        disabled={revealed || change.isLoading}
        onCardClick={handleCardClick}
      />
    </section>
  )
}
