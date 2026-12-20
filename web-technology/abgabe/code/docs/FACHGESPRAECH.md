# Scrum Poker – Spickzettel fürs Fachgespräch

Im Fachgespräch wird jedes Gruppenmitglied einzeln zu beliebigen Stellen im Code befragt. Dieser
Spickzettel fasst jede Datei in zwei bis drei Sätzen zusammen und beantwortet die 15
wahrscheinlichsten Fragen. Verweise wie `PokerTablePage.tsx:39-62` bedeuten Datei und Zeilen.

**In fünf Sätzen:** Der Server ist die unveränderte Vorlage des Dozenten (Express, Daten in einer
`Map` im Arbeitsspeicher). Der Client ist React mit TypeScript und benutzt die Helper des Dozenten
für alle Requests. `App` wechselt über den State `activeSessionId` zwischen Startseite und
Pokertisch. Der Tisch lädt den Zustand alle 2 Sekunden neu (Polling), Aktionen schicken einen
`PUT` und laden danach sofort neu. Der Name liegt im Context und im `localStorage`.

## Roter Faden für die Präsentation

Sechs Punkte in dieser Reihenfolge, jeweils mit der Datei auf dem Bildschirm.

1. **Ansichtswechsel in `App.tsx`.** `App` merkt sich in einem State, an welchem Tisch man sitzt:
   `activeSessionId` (`client/src/components/App.tsx:11`). Ist der Wert `null`, zeigt `App` die
   Startseite, sonst den Pokertisch (`client/src/components/App.tsx:17-20`). Einen Router braucht
   es dafür nicht.
2. **Der Name: `UserProvider` und `useLocalStorage`.** Der `UserProvider` liegt um die ganze App
   und stellt den Namen über einen Context bereit, also für alle Komponenten ohne Weiterreichen
   (`client/src/components/UserProvider.tsx:12-13`). Der eigene Hook `useLocalStorage` speichert
   den Namen im Browser, damit er nach einem Reload noch da ist
   (`client/src/hooks/useLocalStorage.ts:12-29`).
3. **Der Pokertisch (`PokerTablePage.tsx`).** Beim Öffnen tritt man in einem `useEffect` bei
   (`client/src/components/PokerTablePage.tsx:39-62`). Der Button «Verlassen» meldet einen zuerst
   auf dem Server ab und wechselt dann die Ansicht
   (`client/src/components/PokerTablePage.tsx:138-146`). Der Tisch wird alle 2 Sekunden neu geladen
   (Polling, `client/src/components/PokerTablePage.tsx:32`). Die eigene Karte merken wir uns in
   `myVote`, weil der Server sie vor dem Aufdecken nicht schickt
   (`client/src/components/PokerTablePage.tsx:118-124`).
4. **`useQuery` und `useMutation` aus der Vorlage.** `useQuery` lädt Daten mit `GET`, auf Wunsch
   immer wieder (`client/src/hooks/useQuery.ts:21-50`). `useMutation` schickt Änderungen auf Klick
   (`POST`, `PUT`, `DELETE`) und meldet, ob es noch läuft oder einen Fehler gab
   (`client/src/hooks/useMutation.ts:17-24`). Beide hat der Dozent geschrieben, wir benutzen sie
   unverändert.
5. **Routen und Statuscodes laut `server/README.md`.** Die Tabelle zeigt jede Route mit Methode,
   Body und Antwort (`server/README.md:70-81`). Wichtig sind: 200 OK, 201 neu erstellt, 204
   gelöscht (ohne Inhalt), 400 ungültige Eingabe, 404 nicht gefunden, 409 schon aufgedeckt.
6. **Karteileichen bewusst nicht gelöst.** Eine Karteileiche ist ein Platz, der bleibt, obwohl
   die Person weg ist, z. B. nach einem Reload: Dann klickt niemand auf «Verlassen». Die Vorlage kennt keine «zuletzt gesehen»-Zeit,
   und den Server dürfen wir nicht ändern. Wer mit demselben Namen wieder beitritt, bekommt seinen
   Platz zurück, und Löschen räumt die Session auf.

## Server (`server/`, Vorlage des Dozenten, unverändert)

| Datei | Was sie macht |
| --- | --- |
| `src/server.ts` | Startet Express auf Port 3000, liest JSON-Bodies mit `express.json()` und hängt alle Routen unter `/api` ein. Unbekannte Routen geben 404 als JSON, kaputtes JSON 400, alles andere 500. |
| `src/routes/sessions.ts` | Alle neun Routen. Jede holt zuerst die Session (sonst 404), prüft den Body (sonst 400) und antwortet mit Statuscode und JSON. Beitreten ist über den Namen idempotent (200 statt 201). |
| `src/store.ts` | Der Speicher: eine `Map` von Session-ID zu Session, dazu kleine Funktionen wie `createSession`, `addParticipant`, `findParticipantByName`, `clearVotes`. Nach einem Neustart ist alles weg. |
| `src/views.ts` | Wandelt gespeicherte Daten in Antworten um. Vor dem Aufdecken schickt es bei allen `vote: null` und nur `hasVoted`, damit niemand die Karten im Network-Tab sieht. |
| `src/decks.ts` | Die zwei Decks als Listen von Texten und `isDeckId()`, das einen unbekannten Wert auf ein gültiges Deck prüft. |
| `src/types.ts` | Types für gespeicherte Daten (`Session`, `Participant`) und für Antworten (`SessionView`, `ParticipantView`, `SessionSummary`). |
| `package.json`, `tsconfig.json` | `pnpm dev` startet `node --watch src/server.ts`; Node 24 führt TypeScript ohne Build aus. `requests.http` enthält Beispiel-Requests für alle Routen. |

## Client (`client/`)

| Datei | Was sie macht |
| --- | --- |
| `main.tsx` | Startpunkt: rendert `App` in `StrictMode` und im `UserProvider`. StrictMode startet Effekte in der Entwicklung doppelt, damit fehlende Cleanups auffallen. |
| `api/request.ts` (Helper) | Ein `fetch` für alle Requests. Wirft nie, sondern gibt `{ data, error }` zurück; liest die Fehlermeldung `{ error }` des Servers. |
| `hooks/useQuery.ts` (Helper) | Lädt per `GET`, optional alle `pollMs` Millisekunden. Gibt `data`, `error`, `isLoading` und `refetch()`; das Cleanup stoppt das Intervall und ignoriert späte Antworten. |
| `hooks/useMutation.ts` (Helper) | Für `POST`, `PUT`, `DELETE` auf Klick: `send(url, body)` mit `isLoading` und `error`. |
| `hooks/useLocalStorage.ts` | Eigener Hook: ein Text-State, der bei jeder Änderung im `localStorage` gespeichert wird. Hält den Namen über einen Reload. |
| `context/UserContext.ts`, `components/UserProvider.tsx` | Context für den Namen. Der Provider liegt um die ganze App und füllt ihn mit `useLocalStorage`. |
| `types/api.ts` (Helper) | Die Types der API wie im Server, aber mit `type` statt `interface`. |
| `components/App.tsx` | Kopfzeile und Ansichtswechsel: `activeSessionId === null` → `HomePage`, sonst `PokerTablePage`. |
| `components/HomePage.tsx` | Name eingeben (`Input`), Session erstellen, Liste der Sessions alle 3 s laden, beitreten oder löschen. |
| `components/PokerTablePage.tsx` | Der Tisch: tritt im `useEffect` bei, meldet beim Klick auf «Verlassen» ab, pollt den Tisch alle 2 s, merkt sich die eigene Karte in `myVote` und schickt Karte, Aufdecken, neue Runde und Deck-Wechsel. |
| `components/CardDeck.tsx` | Die eigenen Handkarten als Buttons. Kennt die Kartenlisten (gleich wie im Server) und markiert die gewählte Karte. |
| `components/ParticipantSeat.tsx` | Ein Platz: leere, verdeckte oder aufgedeckte Karte und der Name, beim eigenen Platz «Du». |
| `components/DeckSwitcher.tsx` | Zwei Buttons Fibonacci / T-Shirt. Ein Klick auf das aktive Deck schickt keinen Request. |
| `logic/estimate.ts` | Reine Funktionen ohne React: `calculateEstimate` macht aus den Stimmen Durchschnitt und Konsens; T-Shirt-Grössen werden zu Zahlen (XS=1 … XL=8) und zurück zur nächsten Grösse. |
| `components/RoundResult.tsx` | Zeigt das Ergebnis nach dem Aufdecken an. Ruft bei jedem Rendern `calculateEstimate` auf, hat keinen eigenen State. |
| `components/ErrorMessage.tsx`, `Input.tsx` (Helper) | Rote Fehlermeldung mit `role="alert"`; Eingabefeld, das den Text direkt an `onChange` gibt. |
| `*.css` | Eine CSS-Datei pro Komponente, Mobile First mit einem Breakpoint bei 768 px: Grid auf der Startseite, Flexbox am Tisch. |

## Die 15 wahrscheinlichsten Fragen

**1. Wie wechselt die App zwischen Startseite und Tisch?** Über den State `activeSessionId` in
`App` (`App.tsx:11`). `null` zeigt die Startseite, sonst den Tisch (`App.tsx:17-20`). Erstellen und
Beitreten rufen `onJoin(id)` auf, «Verlassen» nach dem Abmelden `onLeave()`. Kein Router.

**2. Verfolgen Sie einen Klick auf eine Karte.** `CardDeck` ruft `onCardClick` auf.
`handleCardClick` schickt mit `useMutation` `PUT …/participants/:id/vote` mit `{ vote: "5" }`
(oder `null` beim zweiten Klick), merkt sich die Karte in `myVote` und ruft `refetch()`
(`PokerTablePage.tsx:111-125`). Die anderen sehen beim nächsten Poll nur `hasVoted: true`.

**3. Warum braucht es `myVote`?** Der Server schickt vor dem Aufdecken bei allen `vote: null`,
auch bei mir (`views.ts:21-25`). Darum merkt sich der Client die eigene Karte. Markiert wird sie
nur, solange der Server für mich `hasVoted: true` meldet (`PokerTablePage.tsx:102-105`); nach einer
neuen Runde verschwindet die Markierung so von selbst.

**4. Was macht StrictMode mit dem Beitreten?** Er startet den Effekt zweimal: Effekt, Cleanup,
Effekt. Beide schicken `POST …/participants` mit demselben Namen; der Server gibt beim zweiten Mal
denselben Teilnehmer zurück (idempotent). Die erste Antwort wird wegen `ignore` verworfen
(`PokerTablePage.tsx:39-62`).

**5. Wann wird die Session verlassen?** Beim Klick auf «Verlassen»: `handleLeave` schickt `DELETE`
und ruft erst bei Erfolg `onLeave()` auf (`PokerTablePage.tsx:138-146`). Während des Requests steht
«Wird verlassen …», bei einem Fehler eine Meldung mit «Trotzdem zur Übersicht». Bei Reload oder
geschlossenem Tab wird nichts geschickt. Wird die Session gelöscht, meldet der Poll 404 «Session
not found.»: Alle am Tisch sehen die Meldung und «Zurück zur Übersicht»
(`PokerTablePage.tsx:64-84`). Dasselbe passiert nach einem Server-Neustart.

**6. Was macht ihr gegen Karteileichen?** Technisch nichts, weil die Vorlage kein `lastSeen` kennt
und wir sie nicht ändern dürfen. Gleicher Name bekommt seinen Platz zurück, Löschen räumt auf.
Nachteil: Eine Karteileiche ohne Stimme hält das Aufdecken auf, weil dafür alle gewählt haben
müssen (`PokerTablePage.tsx:204`). Ausweg: mit ihrem Namen beitreten und den Tisch verlassen, oder
eine neue Session erstellen.

**7. Welche Routen gibt es, mit welcher Methode?** `GET`/`POST /api/sessions`,
`GET`/`DELETE /api/sessions/:id`, `POST …/participants`, `DELETE …/participants/:pid`,
`PUT …/participants/:pid/vote`, `PUT …/revealed`, `PUT …/deck`. `POST` erstellt (201), `PUT` setzt
einen Wert vollständig (idempotent), `DELETE` entfernt (204).

**8. Welche Statuscodes kommen zurück?** 200 OK, 201 erstellt, 204 gelöscht ohne Body, 400 Body
ungültig, 404 Session oder Teilnehmer unbekannt, 409 Abstimmen nach dem Aufdecken.

**9. Wie funktioniert das Polling?** `useQuery(url, { pollMs: 2000 })` lädt sofort und dann mit
`setInterval` alle 2 s. Das Cleanup ruft `clearInterval` und setzt `ignore`, damit späte
Antworten verworfen werden (`useQuery.ts:21-50`). `refetch()` erhöht einen Zähler in den
Dependencies und lädt dadurch sofort neu.

**10. Was passiert, wenn der Server nicht läuft?** `request()` gibt einen Fehler statt einer
Exception zurück. Die Seite zeigt «Server not reachable …» und behält die alten Daten. Das
Polling läuft weiter, und die Meldung verschwindet, sobald der Server wieder da ist.

**11. Warum liegt der Name im Context?** Startseite und Tisch brauchen ihn. Context erspart das
Durchreichen über `App`. `useLocalStorage` speichert ihn, damit er nach einem Reload noch da ist.

**12. Warum ist der Tisch-State in `PokerTablePage` und nicht in den Kindern?** Lifting State Up:
Mehrere Kinder brauchen dieselben Daten. Der Tisch hält sie, die Kinder bekommen Props und melden
Klicks über Callbacks (`onCardClick`, `onChange`).

**13. Wie rechnet ihr den T-Shirt-Durchschnitt?** Jede Grösse bekommt eine Zahl (XS=1, S=2, M=3,
L=5, XL=8), daraus der Durchschnitt, dann die nächste Grösse. Bei Gleichstand gewinnt die grössere
(`<=` in `estimate.ts:42`). Begründung: Abstände wie Fibonacci, Aufrunden ist vorsichtiger.

**14. Warum kein CORS?** Der Client ruft nur `/api/…` auf derselben Adresse auf. Der
Vite-Dev-Server leitet das an Port 3000 weiter (`vite.config.ts:10-12`), für den Browser ist es
dieselbe Herkunft.

**15. Wie ist das Layout responsive?** Mobile First mit `@media (min-width: 768px)`. Startseite:
Grid mit zwei Spalten ab 768 px (`HomePage.css:92-95`). Tisch: Plätze als Flexbox-Spalte auf dem
Handy, als umbrechende Reihe ab 768 px (`PokerTablePage.css:84-89`). `box-sizing: border-box`
gilt überall.

## Demo (max. 3 Minuten)

1. Zwei Terminals: `cd server && pnpm dev`, `cd client && pnpm dev`; Browser auf
   <http://localhost:5173>, zweites Fenster privat.
2. Anna erstellt eine Session, Ben tritt über die Liste bei.
3. Anna wählt 5 (Ben sieht nur die Rückseite, «Karten aufdecken» ist noch gesperrt), Ben wählt 8,
   aufdecken, Durchschnitt zeigen.
4. Neue Runde, auf T-Shirt wechseln, abstimmen, aufdecken, Durchschnitt erklären.
5. Ben verlässt den Tisch, Anna sieht ihn verschwinden. Server mit `Ctrl+C` stoppen: Meldung
   zeigen, Server starten, Meldung verschwindet.
