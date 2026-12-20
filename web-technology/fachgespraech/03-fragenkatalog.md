# Scrum Poker – Fragenkatalog fürs Fachgespräch

Teil 03 der Vorbereitung (Übersicht: [README](README.md)). 40 wahrscheinliche Fragen mit kurzen
Musterantworten, ergänzend zu den 15 Fragen im Spickzettel
([docs/FACHGESPRAECH.md](../FACHGESPRAECH.md)). Zu zweit üben: Eine Person fragt, die andere
antwortet mit dem Code auf dem Bildschirm und zeigt die Stelle.

Verweise wie `client/src/components/App.tsx:11` sind Datei und Zeile ab dem Projektordner.
«09/30» heisst Foliensatz 09, Folie 30.

## A. Web, Server und REST

**A1. Was ist der Unterschied zwischen Client und Server in eurer App?** Der Client (React im
Browser) zeigt die Oberfläche und schickt HTTP-Requests. Der Server (Express) hält die Daten im
Arbeitsspeicher und antwortet mit JSON. Sie teilen keinen Code.

**A2. Woher kommt der Server?** Es ist die Server-Vorlage des Dozenten, unverändert. Wir haben
keine Route hinzugefügt. Im Gespräch erklären wir, welche Routen wir aufrufen, mit welcher Methode
und welche Statuscodes zurückkommen.

**A3. Wo speichert der Server die Daten?** In einer `Map` von Session-ID zu Session
(`server/src/store.ts:5`). Nach einem Neustart sind alle Sessions weg. Wer gerade am Tisch sitzt,
bekommt beim nächsten Poll 404 und sieht «Session not found.» mit «Zurück zur Übersicht».

**A4. Warum enden die Imports im Server auf `.ts`?** Node 24 führt TypeScript direkt aus, indem es
die Types weglässt. Es gibt keinen Build-Schritt, darum muss der echte Dateiname im Import stehen.

**A5. Was macht `express.json()`?** Die Zeile `app.use(express.json())`
(`server/src/server.ts:10`) liest JSON-Bodies. Danach steht der Body als Objekt in `req.body`;
ohne sie wäre er leer.

**A6. Warum gibt der Server bei unbekannten Routen JSON statt HTML zurück?** Damit der Client die
Antwort immer gleich lesen kann: `{ "error": "…" }` (`server/src/server.ts:15-17`).

**A7. Wann antwortet der Server mit 201, wann mit 200 beim Beitreten?** 201, wenn ein neuer
Teilnehmer entsteht; 200, wenn der Name schon am Tisch sitzt
(`server/src/routes/sessions.ts:135-140`).

**A8. Warum `PUT` für die Stimme und nicht `POST`?** Der Client setzt den Wert «vote» vollständig
neu. Derselbe Request zweimal ergibt denselben Zustand (idempotent). `POST` erstellt etwas Neues.

**A9. Was bedeutet 409?** Conflict: Der Request ist gültig, passt aber nicht zum Zustand. Hier:
abstimmen, obwohl schon aufgedeckt ist (`server/src/routes/sessions.ts:189-194`).

**A10. Was bedeutet 204?** Erfolg ohne Body, z. B. nach dem Löschen. `request()` gibt dann
`data: undefined` zurück und liest keinen JSON-Body (`client/src/api/request.ts:35-38`).

**A11. Warum schickt der Server vor dem Aufdecken keine Stimmen mit?** Sonst könnte jeder die
Karten der anderen im Network-Tab der DevTools lesen. `views.ts` setzt `vote` auf `null`
(`server/src/views.ts:21-25`).

**A12. Was passiert beim Deck-Wechsel auf dem Server?** Deck setzen, `revealed` auf `false`, alle
Stimmen löschen (`server/src/routes/sessions.ts:261-263`), weil alte Karten nicht ins neue Deck
passen.

## B. React und Hooks

**B1. Was macht `useState`?** Es speichert einen Wert zwischen zwei Renders und gibt eine
Setter-Funktion zurück. Ein Aufruf des Setters rendert die Komponente neu.

**B2. Was ist ein Effekt, und warum braucht er ein Cleanup?** Code, der nach dem Rendern läuft,
z. B. ein Request oder ein Intervall. Das Cleanup räumt auf, wenn die Komponente verschwindet oder
sich die Dependencies ändern, z. B. `clearInterval` (`client/src/hooks/useQuery.ts:45-49`).

**B3. Was steht im Dependency-Array des Join-Effekts und warum?** `[url, name]`
(`client/src/components/PokerTablePage.tsx:62`). Der Effekt nutzt beide Werte. Ändert sich einer,
soll er neu beitreten.

**B4. Was macht das `ignore`-Flag?** Kommt eine Antwort erst nach dem Cleanup an, wird sie
verworfen. So setzt keine alte Antwort den State einer verschwundenen Komponente.

**B5. Was ist ein Custom Hook? Nennt einen eigenen.** Eine Funktion, die mit `use` beginnt und
andere Hooks benutzt. Eigener: `useLocalStorage`; vom Dozenten: `useQuery` und `useMutation`.

**B6. Wie funktioniert `refetch()`?** Es erhöht einen Zähler im State (`reloadCount`). Der Zähler
steht in den Dependencies des Effekts, darum startet der Effekt neu und lädt sofort
(`client/src/hooks/useQuery.ts:53-55`).

**B7. Warum gibt `request()` ein Objekt zurück, statt zu werfen?** Die Komponenten brauchen kein
`try`/`catch`. Sie prüfen nur `result.error !== null`. Danach weiss TypeScript, dass `data` da ist.

**B8. Was ist Context, und wann sind Props besser?** Context stellt einen Wert allen Komponenten
darunter bereit. Wir nutzen ihn nur für den Namen, den zwei Seiten brauchen. Für Daten, die nur
ein Kind braucht, sind Props einfacher und klarer.

**B9. Warum `useState(() => …)` in `useLocalStorage`?** Die Funktion läuft nur beim ersten Render.
So wird `localStorage` nur einmal gelesen (`client/src/hooks/useLocalStorage.ts:14-20`).

**B10. Was bedeutet «Lifting State Up» bei euch?** Der Zustand des Tisches liegt in
`PokerTablePage`. `CardDeck`, `DeckSwitcher` und `ParticipantSeat` bekommen ihn über Props und
melden Klicks über Callbacks.

**B11. Warum braucht jede Liste einen `key`?** Damit React beim Neurendern weiss, welches Element
welches ist. Wir nehmen stabile IDs, z. B. `key={participant.id}`.

**B12. Was macht StrictMode?** Nur in der Entwicklung: Effekte laufen zweimal (Effekt, Cleanup,
Effekt), damit fehlende Cleanups auffallen. In der Produktion läuft der Effekt einmal.

## C. TypeScript

**C1. Warum `type` statt `interface` im Client?** Einheitlich im ganzen Client (Projekt-Tipp
09/37). Die Helper-Types in `client/src/types/api.ts` sind schon als `type` geschrieben.

**C2. Was ist `DeckId`?** Ein Union Type: `'fibonacci' | 'tshirt'`. TypeScript erlaubt nur diese
zwei Texte.

**C3. Was heisst `string | null` bei `vote`?** Entweder eine Karte als Text oder `null` für «keine
Karte» bzw. «noch verdeckt».

**C4. Wozu das `<T>` bei `useQuery<SessionView>`?** Ein Generic: Es sagt, welchen Type `data`
hat. So kennt TypeScript die Felder der Antwort.

**C5. Warum `unknown` statt `any` im Server?** Mit `unknown` muss man den Wert prüfen, bevor man
ihn benutzt; mit `any` prüft TypeScript gar nichts. Der Server prüft so jeden Body.

## D. Unser Projekt

**D1. Zeig mir, wo die App zwischen Startseite und Tisch wechselt.**
`client/src/components/App.tsx:17-20`: bedingtes Rendering abhängig von `activeSessionId`.

**D2. Was passiert, wenn zwei Fenster denselben Namen verwenden?** Beide bekommen denselben
Teilnehmer, weil Beitreten über den Namen geht. Verlässt eines den Tisch, ist der Platz für beide
weg.

**D3. Was passiert bei einem Reload am Tisch?** Die App startet neu auf der Startseite, der Name ist
noch da. Der alte Platz bleibt stehen (kein Leave). Tritt man mit demselben Namen wieder bei, ist
es derselbe Platz.

**D4. Was passiert, wenn jemand die Session löscht, während ich am Tisch sitze?** Der nächste Poll
bekommt 404 «Session not found.». Statt des Tisches sehe ich die Meldung und «Zurück zur
Übersicht» (`client/src/components/PokerTablePage.tsx:64-84`). Ein Leave braucht es nicht, die
Session ist schon weg. Wer löscht, wird vorher gewarnt: «2 Personen sind noch am Tisch. Trotzdem
löschen?» (`client/src/components/HomePage.tsx:34-43`). Sperren dürfen wir das Löschen nicht, die
Aufgabe verlangt es auch mit Teilnehmenden.

**D5. Warum wird die eigene Karte nach einer neuen Runde nicht mehr markiert?** Markiert wird
`myVote` nur, solange der Server für mich `hasVoted: true` meldet
(`client/src/components/PokerTablePage.tsx:102-105`). Nach der neuen Runde ist das `false`.

**D6. Was passiert bei einem zweiten Klick auf dieselbe Karte?** `handleCardClick` schickt
`{ vote: null }` und nimmt die Stimme zurück (`client/src/components/PokerTablePage.tsx:111-125`).

**D7. Warum wird nach jeder Aktion `refetch()` aufgerufen?** Die Antwort eines `PUT` enthält nicht
den ganzen Tisch (bei der Stimme nur den Teilnehmer). Mit `refetch()` sieht man das Ergebnis
sofort, statt bis zu 2 s zu warten.

**D8. Wie verhindert ihr, dass zu früh aufgedeckt wird?** Der Button ist gesperrt, bis alle am
Tisch gewählt haben (`voteCount < participants.length`,
`client/src/components/PokerTablePage.tsx:204`). Die Regel steht nur im Client: Die
Server-Vorlage prüft das nicht, und wir dürfen sie nicht ändern.

**D9. Was macht ihr gegen Karteileichen?** Technisch nichts, weil die Vorlage kein `lastSeen`
kennt. Gleicher Name bekommt seinen Platz zurück, Löschen räumt auf. Nachteil: Eine
Karteileiche ohne Stimme hält das Aufdecken auf. Ausweg: mit ihrem Namen beitreten und den Tisch
verlassen, oder eine neue Session erstellen. Ein Heartbeat bräuchte Änderungen am Server.

**D10. Wie rechnet ihr den Durchschnitt bei Fibonacci, wenn jemand «?» wählt?** `toNumber` gibt
für «?» `null` zurück. Die Karte zählt bei den Stimmen, aber nicht zum Durchschnitt.

**D11. Warum stehen die Kartenlisten zweimal?** Client und Server sind getrennte Projekte. Der
Client braucht die Karten für die Buttons, der Server zum Prüfen. Ändert man eine, muss man die
andere auch ändern.

**D12. Wo kommen die englischen Fehlermeldungen her?** Vom Server und vom Helper `request.ts`,
beides Vorlagen des Dozenten. Wir haben sie nicht verändert.

**D13. Wie habt ihr geprüft, dass alles funktioniert?** `pnpm lint`, `pnpm format:check` und die
Typprüfung in beiden Projekten, dazu zwei Browserfenster: erstellen, beitreten, abstimmen,
aufdecken, neue Runde, Deck wechseln, löschen, verlassen, Server stoppen, Reload.

## E. KI-Nutzung

**E1. Wie habt ihr KI eingesetzt?** Der Client-Code und die Dokumentation sind grösstenteils mit
Claude Code entstanden. Der Server und die Helper sind Vorlagen des Dozenten. Wir haben die
Aufgaben formuliert, die Ergebnisse geprüft und freigegeben.

**E2. Wie stellt ihr sicher, dass ihr den Code versteht?** Jede Datei Zeile für Zeile mit dem
Lernmaterial durchgehen, den Klick auf eine Karte vom Button bis zum Server verfolgen, und uns
gegenseitig zu zufälligen Zeilen abfragen.
