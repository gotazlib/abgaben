// Startseite: Namen eingeben, neue Session erstellen, offene Sessions anzeigen,
// beitreten oder löschen. Die Liste wird alle 3 Sekunden neu geladen (Polling).
import { useContext } from 'react'
import type { SessionSummary, SessionView } from '../types/api.ts'
import { useQuery } from '../hooks/useQuery.ts'
import { useMutation } from '../hooks/useMutation.ts'
import { UserContext } from '../context/UserContext.ts'
import { ErrorMessage } from './ErrorMessage.tsx'
import { Input } from './Input.tsx'
import './HomePage.css'

type Props = {
  // Wechselt zum Pokertisch dieser Session (setzt den State in App)
  onJoin: (sessionId: string) => void
}

export function HomePage({ onJoin }: Props) {
  const { name, setName } = useContext(UserContext)
  // Nur Leerzeichen zählen nicht als Name (der Server prüft das auch)
  const isNameValid = name.trim() !== ''

  const sessions = useQuery<SessionSummary[]>('/api/sessions', { pollMs: 3000 })
  const create = useMutation<SessionView>('POST')
  const remove = useMutation('DELETE')

  async function handleCreate() {
    const result = await create.send('/api/sessions')
    if (result.error !== null) {
      return
    }
    onJoin(result.data.id)
  }

  async function handleDelete(session: SessionSummary) {
    let question = `Session ${session.id} wirklich löschen?`
    // Sind noch Personen am Tisch, warnt die Rückfrage davor
    if (session.participantCount === 1) {
      question = '1 Person ist noch am Tisch. Trotzdem löschen?'
    } else if (session.participantCount > 1) {
      question = `${session.participantCount} Personen sind noch am Tisch. Trotzdem löschen?`
    }
    if (!window.confirm(question)) {
      return
    }
    await remove.send(`/api/sessions/${session.id}`)
    // Liste sofort neu laden statt auf den nächsten Poll zu warten
    sessions.refetch()
  }

  return (
    <div className="home-page">
      <h1>Gemeinsam schätzen</h1>

      <div className="home-page__columns">
        <section className="home-page__card home-page__card--start">
          <h2>Loslegen</h2>
          <label className="home-page__label">
            Dein Name
            <Input value={name} onChange={setName} placeholder="z. B. Anna" />
          </label>
          {!isNameValid && (
            <p className="home-page__hint">Bitte gib deinen Namen ein.</p>
          )}
          <button
            type="button"
            className="button"
            disabled={!isNameValid || create.isLoading}
            onClick={handleCreate}
          >
            {create.isLoading ? 'Wird erstellt …' : 'Neue Session erstellen'}
          </button>
          {create.error !== null && (
            <ErrorMessage
              message={`Session konnte nicht erstellt werden: ${create.error}`}
            />
          )}
        </section>

        <section className="home-page__card">
          <h2>Offene Sessions</h2>
          {sessions.isLoading && <p>Sessions werden geladen …</p>}
          {sessions.error !== null && (
            <ErrorMessage
              message={`${sessions.error} Neuer Versuch läuft automatisch.`}
            />
          )}
          {remove.error !== null && (
            <ErrorMessage message={`Löschen fehlgeschlagen: ${remove.error}`} />
          )}
          {sessions.data !== null && sessions.data.length === 0 && (
            <p className="home-page__hint">Noch keine offenen Sessions.</p>
          )}
          {sessions.data !== null && (
            <ul className="home-page__sessions">
              {sessions.data.map((session) => (
                <li key={session.id} className="session-item">
                  <span className="session-item__title">
                    Session {session.id}
                  </span>
                  <span className="session-item__meta">
                    {session.participantCount === 1
                      ? '1 Person'
                      : `${session.participantCount} Personen`}
                  </span>
                  <div className="session-item__actions">
                    <button
                      type="button"
                      className="button"
                      disabled={!isNameValid || create.isLoading}
                      onClick={() => onJoin(session.id)}
                    >
                      Beitreten
                    </button>
                    <button
                      type="button"
                      className="button button--danger"
                      disabled={remove.isLoading}
                      onClick={() => handleDelete(session)}
                    >
                      Löschen
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
