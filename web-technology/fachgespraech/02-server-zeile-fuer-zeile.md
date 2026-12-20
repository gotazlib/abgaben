<!-- Erzeugt von docs/fachgespraech/tools/server_zeilen.py aus den echten Code-Zeilen.
     Nicht von Hand ändern: Erklärungen in tools/quellen/02-server.*.txt bearbeiten. -->

# Scrum Poker – Server Zeile für Zeile

Teil 02 der Vorbereitung aufs Fachgespräch (Übersicht: [README](README.md)). Hier wird jede Datei
unter `server/` erklärt, die Quelltexte in Blöcken mit den echten Zeilennummern.

**Wichtig vorweg:** Der Server ist die **Server-Vorlage des Dozenten, unverändert**. Wir haben
keine Zeile und keine Route hinzugefügt. Im Fachgespräch müssen wir trotzdem erklären können,
welche Routen unser Client aufruft, mit welcher HTTP-Methode und welche Statuscodes zurückkommen.
Die Kommentare im Code sind englisch, weil sie aus der Vorlage stammen.

**Express in den Folien:** Die Foliensätze 1–9 nennen Express nur (01/4, 02/4, 09/37), erklären es
aber nicht. Im Gespräch ruhig sagen: «Das steht noch nicht in den Folien, wir haben es so
verstanden: …».

**Inhalt**

1. [Der Server in fünf Sätzen](#1-der-server-in-fünf-sätzen)
2. [Begriffe](#2-begriffe)
3. [Ablauf eines Requests: PUT …/vote](#3-ablauf-eines-requests-put-vote)
4. [REST-API und Regeln](#4-rest-api-und-regeln)
5. [Rundgang durch alle Dateien](#5-rundgang-durch-alle-dateien)

---

## 1. Der Server in fünf Sätzen

1. Ein **Express-5-Server** in TypeScript, gestartet mit `pnpm dev` (`node --watch src/server.ts`)
   auf Port 3000.
2. **Kein Build-Schritt:** Node 24 führt die `.ts`-Dateien direkt aus, es lässt die Types einfach
   weg. Darum enden die Imports auf `.ts`.
3. **Daten nur im Arbeitsspeicher:** Alle Sessions liegen in einer `Map` in `store.ts`. Nach einem
   Neustart sind sie weg.
4. **Eine Datei pro Aufgabe:** `server.ts` startet, `routes/sessions.ts` hat alle Routen,
   `store.ts` speichert, `views.ts` baut die Antworten, `decks.ts` kennt die Karten, `types.ts`
   die Types.
5. **Der Client spricht nur über `/api/…`** mit dem Server; der Vite-Proxy leitet weiter, darum
   braucht es kein CORS.

---

## 2. Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Route | Methode + Pfad + Funktion, z. B. `sessionsRouter.put('/sessions/:sessionId/revealed', …)` |
| Router | Sammlung von Routen; `server.ts` hängt ihn unter `/api` ein |
| Pfadparameter | `:sessionId` im Pfad; Express liest ihn als Text in `req.params.sessionId` |
| `req` / `res` | Request (was kam an: Pfad, Body) und Response (was wir zurückschicken) |
| `res.status(201).json(…)` | Statuscode setzen und ein Objekt als JSON schicken |
| Middleware | Funktion, die vor den Routen läuft, z. B. `express.json()` liest den JSON-Body |
| DTO / View | Form der Daten, wie der Client sie bekommt (`SessionView`, `ParticipantView`) |
| Idempotent | Zweimal derselbe Request ergibt denselben Zustand (PUT, Beitreten mit gleichem Namen) |

---

## 3. Ablauf eines Requests: PUT …/vote

Anna klickt auf die Karte «5». Der Client schickt
`PUT /api/sessions/:sessionId/participants/:participantId/vote` mit dem Body `{ "vote": "5" }`.

1. `express.json()` liest den Body und legt ihn in `req.body` ab.
2. Der Router findet die passende Route (Methode PUT, Pfad mit `/vote`).
3. Session suchen; gibt es sie nicht: **404**. Teilnehmer suchen; unbekannt: **404**.
4. Ist die Runde schon aufgedeckt: **409** Conflict.
5. `vote` aus dem Body lesen: `null` nimmt die Karte zurück; kein Text: **400**; Karte nicht im
   Deck der Session: **400**.
6. Stimme speichern und mit **200** und einer `ParticipantView` antworten. Darin ist `vote` noch
   `null`, weil die Runde verdeckt ist (`views.ts`).
7. Der Client lädt danach die Session neu (`GET /api/sessions/:sessionId`). Die anderen sehen
   beim nächsten Poll nur `hasVoted: true`.

```mermaid
sequenceDiagram
  participant C as Client
  participant R as routes/sessions.ts
  participant S as store.ts
  participant V as views.ts
  C->>R: PUT …/vote { vote: "5" }
  R->>S: findSession, findParticipant
  R->>R: revealed? Karte im Deck?
  R->>S: participant.vote = "5"
  R->>V: toParticipantView(participant, false)
  R-->>C: 200 { hasVoted: true, vote: null }
```

---

## 4. REST-API und Regeln

| Methode | Pfad (nach `/api`) | Body | Antwort |
| --- | --- | --- | --- |
| GET | `/sessions` | – | 200 Liste |
| POST | `/sessions` | – | 201 `SessionView` |
| GET | `/sessions/:sessionId` | – | 200, 404 |
| DELETE | `/sessions/:sessionId` | – | 204, 404 |
| POST | `/sessions/:sessionId/participants` | `{ "name": "Anna" }` | 201 neu, 200 bekannt, 400, 404 |
| DELETE | `/sessions/:sessionId/participants/:participantId` | – | 204, 404 |
| PUT | `…/participants/:participantId/vote` | `{ "vote": "5" }` / `null` | 200, 400, 404, 409 |
| PUT | `/sessions/:sessionId/revealed` | `{ "revealed": true }` / `false` | 200, 400, 404 |
| PUT | `/sessions/:sessionId/deck` | `{ "deck": "tshirt" }` | 200, 400, 404 |

**Regeln, die der Server durchsetzt**

- **Beitreten ist idempotent über den Namen:** Sitzt «Anna» schon am Tisch, kommt derselbe
  Teilnehmer mit 200 zurück statt einem neuen mit 201. Das verhindert doppelte Plätze bei
  StrictMode und nach einem Reload.
- **Stimmen sind verdeckt:** Bis zum Aufdecken schickt `views.ts` bei allen `vote: null`, auch bei
  der eigenen Person. `hasVoted` sagt nur, ob jemand gewählt hat. Darum merkt sich der Client
  seine Karte selbst (`myVote`).
- **`revealed: false` startet eine neue Runde** und löscht alle Stimmen.
- **Deck wechseln startet immer eine neue, verdeckte Runde**, weil alte Karten nicht ins neue
  Deck passen.
- **409** beim Abstimmen nach dem Aufdecken: Der Request ist gültig, passt aber nicht zum Zustand.
- Kein `lastSeen`, kein Timeout: Karteileichen räumt der Server nicht selbst auf.

---

## 5. Rundgang durch alle Dateien

Zuerst die Konfiguration (nur kurz), dann der Code in der Reihenfolge, in der ein Request ihn
durchläuft.

### `server/package.json`

*28 Zeilen.*

Beschreibt das Projekt `server/`: Name, Scripts und Abhängigkeiten (Folie 03/10).

#### `server/package.json:1-9` · Name, Modul-Typ, Versionen

```json
1  {
2    "name": "scrum-poker-hwz-server",
3    "private": true,
4    "version": "0.0.0",
5    "type": "module",
6    "packageManager": "pnpm@12.11.2",
7    "engines": {
8      "node": ">=24"
9    },
```

- **Was macht das?** `"type": "module"` erlaubt `import`/`export` statt `require`. `packageManager` und `engines` legen pnpm 12 und Node 24 fest.
- **Warum so?** Node 24 braucht es, weil es die `.ts`-Dateien direkt ausführt.
- **Folie:** 03/10, 03/17

#### `server/package.json:10-17` · Scripts

```json
10    "scripts": {
11      "dev": "node --watch src/server.ts",
12      "start": "node src/server.ts",
13      "typecheck": "tsc --noEmit",
14      "lint": "oxlint",
15      "format": "prettier --write .",
16      "format:check": "prettier --check ."
17    },
```

- **Was macht das?** `pnpm dev` startet den Server mit `--watch` (Neustart bei jeder Änderung), `pnpm start` ohne. `typecheck` prüft die Types mit `tsc`, `lint` startet oxlint, `format` und `format:check` Prettier.
- **Warum so?** Es gibt keinen Build: Node lässt die Types beim Ausführen einfach weg. Die Typprüfung ist darum ein eigener Befehl.
- **Prüfungsfrage:** Warum gibt es im Server kein `pnpm build`? *Antwort:* Node 24 führt TypeScript direkt aus (Type Stripping); `tsc --noEmit` prüft nur die Types und erzeugt keine Dateien.

#### `server/package.json:18-28` · Abhängigkeiten

```json
18    "dependencies": {
19      "express": "^5.3.0"
20    },
21    "devDependencies": {
22      "@types/express": "^5.0.6",
23      "@types/node": "^24.19.2",
24      "oxlint": "^1.89.0",
25      "prettier": "^3.9.10",
26      "typescript": "~6.0.3"
27    }
28  }
```

- **Was macht das?** Zur Laufzeit braucht es nur Express. Die devDependencies (Types für Express und Node, oxlint, Prettier, TypeScript) braucht man nur beim Entwickeln.
- **Warum so?** Express ist laut Folie 09/37 als einzige zusätzliche Library erlaubt.
- **Folie:** 03/10, 09/37

### `server/tsconfig.json`

*26 Zeilen.*

Einstellungen für TypeScript. Wichtig: `noEmit` (tsc schreibt keine Dateien, es prüft nur),
`allowImportingTsExtensions` (Imports wie `'./types.ts'` sind erlaubt), `erasableSyntaxOnly`
(nur Syntax, die Node beim Ausführen einfach weglassen kann, also z. B. kein `enum`) und `strict`
mit den `noUnused…`-Regeln (strenge Prüfung, unbenutzte Variablen sind Fehler).

### `server/pnpm-lock.yaml`

*1044 Zeilen.*

Wird von pnpm geschrieben und hält die genauen Versionen aller Pakete fest, damit alle in der
Gruppe dieselben installieren. Nie von Hand ändern.

### `server/.gitignore`

*24 Zeilen.*

Sagt Git, welche Dateien nicht ins Repository gehören, vor allem `node_modules` (wird mit
`pnpm install` neu erzeugt) und Logdateien.

### `server/.oxlintrc.json`

*4 Zeilen.*

Einstellungen für den Linter oxlint (`pnpm lint`): Regeln für TypeScript, oxc und Node.

### `server/.prettierrc`

*4 Zeilen.*

Einstellungen für Prettier: keine Semikolons, einfache Anführungszeichen. Gleich wie im Client.

### `server/.prettierignore`

*2 Zeilen.*

Prettier soll `pnpm-lock.yaml` und `dist` nicht formatieren.

### `server/.vscode/extensions.json`

*7 Zeilen.*

Empfiehlt in VS Code die Erweiterungen Oxc, Prettier und REST Client.

### `server/README.md`

*124 Zeilen.*

Anleitung der Vorlage: Start, Scripts, Struktur, API-Tabelle und die Regeln des Servers. Die
API-Tabelle oben in Kapitel 4 ist eine Kurzfassung davon.

### `server/requests.http`

*108 Zeilen.*

Beispiel-Requests für alle Routen, auch für Fehlerfälle (400, 404). Mit der VS-Code-Erweiterung
«REST Client» schickt man jeden per Klick auf «Send Request». Gut, um im Fachgespräch eine Route
live zu zeigen, ohne den Client zu starten.

### `server/src/server.ts`

*47 Zeilen.*

Der Startpunkt: baut die Express-App, hängt die Routen ein und startet den Server.

#### `server/src/server.ts:1-6` · Imports und App

```ts
1  import express from 'express'
2  import type { ErrorResponse } from './types.ts'
3  import type { NextFunction, Request, Response } from 'express'
4  import { sessionsRouter } from './routes/sessions.ts'
5
6  const app = express()
```

- **Was macht das?** Holt Express, die Types und den Router mit allen Routen. `express()` erzeugt die App.
- **Warum so?** `import type` holt nur Types; sie verschwinden beim Ausführen.
- **Folie:** 07/8-11 (Module, Named und Default Export)

#### `server/src/server.ts:8-12` · JSON lesen und Routen einhängen

```ts
 8  // Parses JSON bodies and exposes them as req.body.
 9  // No CORS needed: the Vite proxy forwards /api to this server.
10  app.use(express.json())
11
12  app.use('/api', sessionsRouter)
```

- **Was macht das?** `express.json()` liest bei jedem Request den JSON-Body und legt ihn in `req.body` ab. Danach gelten alle Routen aus `sessionsRouter` unter dem Pfad `/api`.
- **Warum so?** Ohne `express.json()` wäre `req.body` leer. CORS braucht es nicht, weil der Vite-Proxy `/api` weiterleitet.
- **Prüfungsfrage:** Warum steht im Router nur `/sessions`, der Client ruft aber `/api/sessions` auf? *Antwort:* `app.use('/api', sessionsRouter)` setzt `/api` vor alle Routen des Routers.

#### `server/src/server.ts:14-17` · Unbekannte Route

```ts
14  // Unknown route -> JSON instead of HTML, so the frontend can read the response.
15  app.use((_req: Request, res: Response<ErrorResponse>) => {
16    res.status(404).json({ error: 'Route not found.' })
17  })
```

- **Was macht das?** Passt keine Route, antwortet diese Funktion mit 404 und `{ error: 'Route not found.' }`.
- **Warum so?** JSON statt der HTML-Fehlerseite von Express, damit der Client die Meldung lesen kann.

#### `server/src/server.ts:19-30` · Fehler-Handler (Anfang)

```ts
19  // Error handler (needs 4 parameters, otherwise Express does not recognise it).
20  // Broken JSON in the body is a client error (400), anything else is a server bug (500).
21  app.use(
22    (
23      err: unknown,
24      _req: Request,
25      res: Response<ErrorResponse>,
26      _next: NextFunction,
27    ) => {
28      const isObject = typeof err === 'object' && err !== null
29      const hasType = isObject && 'type' in err
30      const isBadJson = hasType && err.type === 'entity.parse.failed'
```

- **Was macht das?** Eine Middleware mit vier Parametern ist für Express ein Fehler-Handler. Sie prüft Schritt für Schritt, ob der Fehler ein Objekt mit dem Feld `type` ist und ob dieses `entity.parse.failed` heisst.
- **Warum so?** Der Fehler ist `unknown`: Wir wissen nicht, was geworfen wurde, und prüfen darum mit `typeof` und `in`.

#### `server/src/server.ts:31-40` · Fehler-Handler (Antwort)

```ts
31      if (isBadJson) {
32        res
33          .status(400)
34          .json({ error: 'The request body must be a valid JSON object.' })
35        return
36      }
37      console.error(err)
38      res.status(500).json({ error: 'Internal server error.' })
39    },
40  )
```

- **Was macht das?** Kaputtes JSON im Body ist ein Fehler des Clients: 400. Alles andere ist ein Fehler im Server: Meldung ins Terminal und 500.
- **Warum so?** Der Client bekommt immer JSON und nie einen Stacktrace.
- **Prüfungsfrage:** Wann antwortet der Server mit 500? *Antwort:* Nur bei einem unerwarteten Fehler im Server, nie bei falschen Eingaben (die ergeben 400).

#### `server/src/server.ts:42-47` · Port und Start

```ts
42  const rawPort = process.env.PORT ?? '3000'
43  const port = Number(rawPort)
44
45  app.listen(port, () => {
46    console.log(`Server running at http://localhost:${port}`)
47  })
```

- **Was macht das?** Port aus der Umgebungsvariable `PORT`, sonst 3000. `app.listen` startet den Server und schreibt die Adresse ins Terminal.
- **Warum so?** Auf Port 3000 zeigt der Vite-Proxy des Clients. `??` nimmt den rechten Wert, wenn links `undefined` steht.
- **Folie:** 06/9 (Template-Strings), 06/29 (Arrow Functions)

### `server/src/types.ts`

*43 Zeilen.*

Alle Types des Servers. Hier mit `interface`, im Client mit `type` (gleiche Felder).

#### `server/src/types.ts:1-17` · Gespeicherte Daten

```ts
 1  // Domain types: how the server stores the data.
 2
 3  export type DeckId = 'fibonacci' | 'tshirt'
 4
 5  export interface Participant {
 6    id: string
 7    name: string
 8    // null = not voted yet
 9    vote: string | null
10  }
11
12  export interface Session {
13    id: string
14    deck: DeckId
15    revealed: boolean
16    participants: Participant[]
17  }
```

- **Was macht das?** `DeckId` ist entweder `'fibonacci'` oder `'tshirt'` (Union Type). `Participant` hat id, name und vote (`null` = noch nicht gewählt). `Session` hat id, deck, revealed und die Teilnehmer.
- **Warum so?** So speichert der Server die Daten, mit der echten Stimme.
- **Folie:** 06/22 (type und interface), 07/16 (Union Types)

#### `server/src/types.ts:19-32` · Antworten an den Client (Liste, Teilnehmer)

```ts
19  // Response types (DTOs): how the client sees the data.
20
21  export interface SessionSummary {
22    id: string
23    participantCount: number
24  }
25
26  export interface ParticipantView {
27    id: string
28    name: string
29    hasVoted: boolean
30    // Always null until the round is revealed (see views.ts)
31    vote: string | null
32  }
```

- **Was macht das?** `SessionSummary` für die Liste (id, Anzahl Personen). `ParticipantView` hat zusätzlich `hasVoted`; `vote` bleibt bis zum Aufdecken `null`.
- **Warum so?** Der Client bekommt nicht die gespeicherten Daten, sondern eine eigene Form ohne geheime Stimmen.
- **Prüfungsfrage:** Was ist der Unterschied zwischen Participant und ParticipantView? *Antwort:* `Participant` ist gespeichert und enthält die echte Stimme; `ParticipantView` geht an den Client, hat `hasVoted` und verdeckt die Stimme bis zum Aufdecken.

#### `server/src/types.ts:34-43` · Antworten an den Client (Session, Fehler)

```ts
34  export interface SessionView {
35    id: string
36    deck: DeckId
37    revealed: boolean
38    participants: ParticipantView[]
39  }
40
41  export interface ErrorResponse {
42    error: string
43  }
```

- **Was macht das?** `SessionView` ist eine Session mit Views statt Teilnehmern. `ErrorResponse` ist die Form aller Fehler: `{ error: '…' }`.
- **Warum so?** Alle Fehler sehen gleich aus; der Client liest immer das Feld `error`.

### `server/src/decks.ts`

*17 Zeilen.*

#### `server/src/decks.ts:1-8` · Die Karten

```ts
1  import type { DeckId } from './types.ts'
2
3  // Cards are always strings. The frontend computes the average
4  // (and, for T-shirt sizes, the mapping to numbers).
5  export const DECKS: Record<DeckId, string[]> = {
6    fibonacci: ['0', '1', '2', '3', '5', '8', '13', '21', '?'],
7    tshirt: ['XS', 'S', 'M', 'L', 'XL'],
8  }
```

- **Was macht das?** Für jedes Deck die erlaubten Karten, immer als Text. `Record<DeckId, string[]>` heisst: für jede DeckId eine Liste von Texten.
- **Warum so?** Der Server prüft beim Abstimmen, ob die Karte im Deck der Session ist. Den Durchschnitt rechnet der Client.

#### `server/src/decks.ts:10-17` · isDeckId

```ts
10  // Checks an unknown value (e.g. from the request body) for a valid deck ID.
11  export function isDeckId(value: unknown): value is DeckId {
12    if (typeof value !== 'string') {
13      return false
14    }
15    const isKnownDeck = Object.hasOwn(DECKS, value)
16    return isKnownDeck
17  }
```

- **Was macht das?** Prüft einen unbekannten Wert aus dem Body: Ist es ein Text, und gibt es ein Deck mit diesem Namen?
- **Warum so?** `value is DeckId` sagt TypeScript: Wenn die Funktion `true` liefert, ist der Wert eine DeckId. Die Route kann ihn danach direkt speichern.

### `server/src/store.ts`

*77 Zeilen.*

Der Speicher. Hier steht nichts von HTTP: nur Daten und kleine Helfer.

#### `server/src/store.ts:1-10` · Map und Liste

```ts
 1  import type { Participant, Session } from './types.ts'
 2
 3  // All sessions in memory. Key = session ID.
 4  // Everything is gone after a server restart.
 5  const sessions = new Map<string, Session>()
 6
 7  export function listSessions(): Session[] {
 8    const allSessions = Array.from(sessions.values())
 9    return allSessions
10  }
```

- **Was macht das?** Alle Sessions liegen in einer `Map` (Schlüssel = Session-ID). `listSessions` gibt sie als Array zurück.
- **Warum so?** Eine Map findet eine Session direkt über ihre ID. Nach einem Neustart ist alles weg (in-memory).
- **Prüfungsfrage:** Wo sind die Daten nach einem Neustart des Servers? *Antwort:* Weg; sie liegen nur im Arbeitsspeicher.

#### `server/src/store.ts:12-30` · Erstellen, finden, löschen

```ts
12  export function createSession(): Session {
13    const session: Session = {
14      id: crypto.randomUUID(),
15      deck: 'fibonacci',
16      revealed: false,
17      participants: [],
18    }
19    sessions.set(session.id, session)
20    return session
21  }
22
23  export function findSession(id: string): Session | undefined {
24    return sessions.get(id)
25  }
26
27  export function deleteSession(id: string): boolean {
28    const wasDeleted = sessions.delete(id)
29    return wasDeleted
30  }
```

- **Was macht das?** `createSession` legt eine Session mit zufälliger ID (`crypto.randomUUID()`) an, Deck Fibonacci, verdeckt, ohne Teilnehmer. `findSession` liefert die Session oder `undefined`, `deleteSession` sagt, ob es sie gab.
- **Warum so?** Die ID vergibt der Server, nicht der Client. Die Routen machen aus `undefined` bzw. `false` einen 404.

#### `server/src/store.ts:32-48` · Teilnehmer anlegen und finden

```ts
32  export function addParticipant(session: Session, name: string): Participant {
33    const participant: Participant = {
34      id: crypto.randomUUID(),
35      name,
36      vote: null,
37    }
38    session.participants.push(participant)
39    return participant
40  }
41
42  export function findParticipant(
43    session: Session,
44    participantId: string,
45  ): Participant | undefined {
46    const participant = session.participants.find((p) => p.id === participantId)
47    return participant
48  }
```

- **Was macht das?** `addParticipant` legt eine Person mit neuer ID und ohne Stimme an. `findParticipant` sucht über die ID.
- **Warum so?** Den Server-Zustand direkt zu ändern (`push`) ist hier in Ordnung; React-State dagegen nie.

#### `server/src/store.ts:50-59` · Teilnehmer über den Namen finden

```ts
50  // The name is the key for joining: same name = same seat.
51  // The comparison is exact (case-sensitive); surrounding whitespace
52  // has already been trimmed.
53  export function findParticipantByName(
54    session: Session,
55    name: string,
56  ): Participant | undefined {
57    const participant = session.participants.find((p) => p.name === name)
58    return participant
59  }
```

- **Was macht das?** Sucht eine Person mit genau diesem Namen (Gross-/Kleinschreibung zählt).
- **Warum so?** Darauf beruht das idempotente Beitreten: gleicher Name = gleicher Platz.

#### `server/src/store.ts:61-77` · Stimmen löschen, Teilnehmer entfernen

```ts
61  export function clearVotes(session: Session): void {
62    for (const participant of session.participants) {
63      participant.vote = null
64    }
65  }
66
67  export function removeParticipant(
68    session: Session,
69    participantId: string,
70  ): boolean {
71    const index = session.participants.findIndex((p) => p.id === participantId)
72    if (index === -1) {
73      return false
74    }
75    session.participants.splice(index, 1)
76    return true
77  }
```

- **Was macht das?** `clearVotes` setzt alle Stimmen auf `null` (neue Runde). `removeParticipant` sucht den Index und entfernt die Person mit `splice`; gibt `false` zurück, wenn es sie nicht gab.
- **Warum so?** Beide Funktionen brauchen mehrere Routen.

### `server/src/views.ts`

*44 Zeilen.*

Baut aus den gespeicherten Daten die Antworten an den Client.

#### `server/src/views.ts:1-14` · Zusammenfassung für die Liste

```ts
 1  import type {
 2    Participant,
 3    ParticipantView,
 4    Session,
 5    SessionSummary,
 6    SessionView,
 7  } from './types.ts'
 8
 9  export function toSessionSummary(session: Session): SessionSummary {
10    return {
11      id: session.id,
12      participantCount: session.participants.length,
13    }
14  }
```

- **Was macht das?** `toSessionSummary` liefert nur ID und Anzahl Personen.
- **Warum so?** Die Startseite braucht nicht mehr.

#### `server/src/views.ts:16-32` · Stimme verdecken

```ts
16  export function toParticipantView(
17    participant: Participant,
18    revealed: boolean,
19  ): ParticipantView {
20    const hasVoted = participant.vote !== null
21    // Important: until the round is revealed, the vote is NOT sent.
22    // Otherwise anyone could read the other cards in the DevTools "Network" tab.
23    if (!revealed) {
24      return { id: participant.id, name: participant.name, hasVoted, vote: null }
25    }
26    return {
27      id: participant.id,
28      name: participant.name,
29      hasVoted,
30      vote: participant.vote,
31    }
32  }
```

- **Was macht das?** `hasVoted` ist wahr, wenn eine Stimme da ist. Solange nicht aufgedeckt ist, geht `vote: null` mit, sonst die echte Stimme.
- **Warum so?** Sonst könnte jeder die Karten der anderen im Network-Tab der DevTools lesen. Das gilt auch für die eigene Karte; der Client merkt sie sich darum selbst.
- **Prüfungsfrage:** Warum sieht man vor dem Aufdecken die eigene Karte nicht in der Antwort? *Antwort:* `toParticipantView` schickt bis zum Aufdecken bei allen `vote: null`; der Client merkt sich seine Karte in `myVote`.

#### `server/src/views.ts:34-44` · Ganze Session

```ts
34  export function toSessionView(session: Session): SessionView {
35    const participants = session.participants.map((p) =>
36      toParticipantView(p, session.revealed),
37    )
38    return {
39      id: session.id,
40      deck: session.deck,
41      revealed: session.revealed,
42      participants,
43    }
44  }
```

- **Was macht das?** Wandelt jeden Teilnehmer mit `map` in eine View um und baut daraus die `SessionView`.
- **Warum so?** Alle Routen, die eine Session zurückgeben, nutzen diese Funktion; das Verdecken passiert so an einer Stelle.

### `server/src/routes/sessions.ts`

*267 Zeilen.*

Alle Routen. Jede Route hat denselben Aufbau: Session holen (sonst 404) → Body prüfen (sonst 400)
→ Daten ändern → mit Statuscode und JSON antworten.

#### `server/src/routes/sessions.ts:1-21` · Kommentar und Imports

```ts
 1  // All routes of the Scrum Poker backend. The server is complete:
 2  //   - list, create, get and delete sessions
 3  //   - add (join) and remove (leave) participants
 4  //   - pick a card, reveal / new round, switch deck
 5  // The README lists all routes.
 6
 7  import { Router } from 'express'
 8  import type { Request, Response } from 'express'
 9  import {
10    addParticipant,
11    clearVotes,
12    createSession,
13    deleteSession,
14    findParticipant,
15    findParticipantByName,
16    findSession,
17    listSessions,
18    removeParticipant,
19  } from '../store.ts'
20  import { DECKS, isDeckId } from '../decks.ts'
21  import { toParticipantView, toSessionSummary, toSessionView } from '../views.ts'
```

- **Was macht das?** Der Kommentar der Vorlage zählt auf, was die Routen können. Dann Router und Types aus Express, die Helfer aus store.ts, die Decks und die Views.
- **Warum so?** Die Routen selbst speichern nichts; sie rufen die Helfer auf.

#### `server/src/routes/sessions.ts:22-39` · Types und Router

```ts
22  import type {
23    ErrorResponse,
24    ParticipantView,
25    SessionSummary,
26    SessionView,
27  } from '../types.ts'
28
29  export const sessionsRouter = Router()
30
31  // Express reads path parameters as strings (Express 5 types them that way).
32  // These params types tell TypeScript which parameters a route has.
33  interface SessionParams {
34    sessionId: string
35  }
36
37  interface ParticipantParams extends SessionParams {
38    participantId: string
39  }
```

- **Was macht das?** Types der Antworten, dann `Router()` für alle Routen. `SessionParams` und `ParticipantParams` sagen TypeScript, welche Pfadparameter eine Route hat.
- **Warum so?** So weiss TypeScript, dass `req.params.sessionId` ein Text ist.

#### `server/src/routes/sessions.ts:41-59` · GET /sessions und POST /sessions

```ts
41  // All sessions as a summary (ID + participant count) for the home page.
42  sessionsRouter.get(
43    '/sessions',
44    (_req: Request, res: Response<SessionSummary[]>) => {
45      const sessions = listSessions()
46      const summaries = sessions.map(toSessionSummary)
47      res.status(200).json(summaries)
48    },
49  )
50
51  // Create a new session. The server generates the ID, not the client.
52  sessionsRouter.post(
53    '/sessions',
54    (_req: Request, res: Response<SessionView>) => {
55      const session = createSession()
56      const view = toSessionView(session)
57      res.status(201).json(view)
58    },
59  )
```

- **Was macht das?** GET liefert die Liste aller Sessions als Zusammenfassung (200); die Startseite fragt sie alle 3 Sekunden ab. POST erstellt eine Session und antwortet mit 201 und der ganzen `SessionView`.
- **Warum so?** 201 Created heisst: Es wurde etwas Neues angelegt. Die ID vergibt der Server; der Client wechselt mit ihr an den Tisch.
- **Folie:** 02/10-11 (HTTP-Methoden)

#### `server/src/routes/sessions.ts:61-73` · GET /sessions/:sessionId

```ts
61  // Get one session. The frontend requests this regularly (polling).
62  sessionsRouter.get(
63    '/sessions/:sessionId',
64    (req: Request<SessionParams>, res: Response<SessionView | ErrorResponse>) => {
65      const session = findSession(req.params.sessionId)
66      if (!session) {
67        res.status(404).json({ error: 'Session not found.' })
68        return
69      }
70      const view = toSessionView(session)
71      res.status(200).json(view)
72    },
73  )
```

- **Was macht das?** Liefert eine Session (200) oder 404, wenn es sie nicht gibt.
- **Warum so?** Diese Route fragt der Tisch alle 2 Sekunden ab (Polling).

#### `server/src/routes/sessions.ts:75-88` · DELETE /sessions/:sessionId

```ts
75  // Delete a session, even if participants are still in it.
76  // 204 = success without a response body.
77  sessionsRouter.delete(
78    '/sessions/:sessionId',
79    // On success (204) there is no body, so only the error type appears.
80    (req: Request<SessionParams>, res: Response<ErrorResponse>) => {
81      const wasDeleted = deleteSession(req.params.sessionId)
82      if (!wasDeleted) {
83        res.status(404).json({ error: 'Session not found.' })
84        return
85      }
86      res.status(204).end()
87    },
88  )
```

- **Was macht das?** Löscht die Session, auch mit Personen darin. 204 ohne Body, sonst 404.
- **Warum so?** Löschen räumt Karteileichen weg.

#### `server/src/routes/sessions.ts:90-98` · readField

```ts
90  // Reads a field from an unknown body. Returns undefined if the field is missing.
91  function readField(body: unknown, field: string): unknown {
92    const isObject = typeof body === 'object' && body !== null
93    if (!isObject || !(field in body)) {
94      return undefined
95    }
96    const value: unknown = (body as Record<string, unknown>)[field]
97    return value
98  }
```

- **Was macht das?** Liest ein Feld aus einem unbekannten Body; fehlt es, kommt `undefined`.
- **Warum so?** Der Body kann alles Mögliche sein; erst nach der Prüfung wird er verwendet.

#### `server/src/routes/sessions.ts:100-112` · POST …/participants (Session)

```ts
100  // A participant joins a session. The body is `unknown`: we do not know what
101  // the client actually sent, so we check it step by step.
102  sessionsRouter.post(
103    '/sessions/:sessionId/participants',
104    (
105      req: Request<SessionParams>,
106      res: Response<ParticipantView | ErrorResponse>,
107    ) => {
108      const session = findSession(req.params.sessionId)
109      if (!session) {
110        res.status(404).json({ error: 'Session not found.' })
111        return
112      }
```

- **Was macht das?** Beitreten. Zuerst die Session suchen, sonst 404.
- **Warum so?** Gleicher Anfang wie in allen Routen.

#### `server/src/routes/sessions.ts:114-130` · POST …/participants (Name prüfen)

```ts
114      const body: unknown = req.body
115      const hasNameField =
116        typeof body === 'object' && body !== null && 'name' in body
117      if (!hasNameField) {
118        res.status(400).json({ error: 'The name is missing.' })
119        return
120      }
121      const rawName: unknown = body.name
122      if (typeof rawName !== 'string') {
123        res.status(400).json({ error: 'The name must be a string.' })
124        return
125      }
126      const name = rawName.trim()
127      if (name === '') {
128        res.status(400).json({ error: 'The name must not be empty.' })
129        return
130      }
```

- **Was macht das?** Gibt es das Feld `name`, ist es ein Text, und ist er ohne Leerzeichen am Rand nicht leer? Sonst 400 mit einer Meldung.
- **Warum so?** Der Server prüft jede Eingabe selbst; ein Request kann auch von requests.http oder curl kommen.

#### `server/src/routes/sessions.ts:132-148` · POST …/participants (idempotent)

```ts
132      // Joining is idempotent: if someone with this name already sits at the table,
133      // the client gets exactly that participant back (200) instead of a new one.
134      // This prevents duplicates when someone joins twice or reloads.
135      const existing = findParticipantByName(session, name)
136      if (existing) {
137        const existingView = toParticipantView(existing, session.revealed)
138        res.status(200).json(existingView)
139        return
140      }
141
142      // Mutating server state directly is fine here (push, splice, ...).
143      // React state, however, must NEVER be mutated; always create new copies there.
144      const participant = addParticipant(session, name)
145      const view = toParticipantView(participant, session.revealed)
146      res.status(201).json(view)
147    },
148  )
```

- **Was macht das?** Sitzt der Name schon am Tisch, kommt dieselbe Person mit 200 zurück. Sonst wird sie angelegt: 201.
- **Warum so?** Verhindert doppelte Plätze, wenn StrictMode zweimal beitritt oder jemand nach einem Reload wieder kommt.
- **Prüfungsfrage:** Was passiert, wenn Anna zweimal beitritt? *Antwort:* Beim zweiten Mal kommt derselbe Teilnehmer mit 200 statt 201 zurück; es gibt keine zweite Anna.

#### `server/src/routes/sessions.ts:150-167` · DELETE …/participants/:participantId

```ts
150  // A participant leaves a session.
151  sessionsRouter.delete(
152    '/sessions/:sessionId/participants/:participantId',
153    // On success (204) there is no body, so only the error type appears.
154    (req: Request<ParticipantParams>, res: Response<ErrorResponse>) => {
155      const session = findSession(req.params.sessionId)
156      if (!session) {
157        res.status(404).json({ error: 'Session not found.' })
158        return
159      }
160      const wasRemoved = removeParticipant(session, req.params.participantId)
161      if (!wasRemoved) {
162        res.status(404).json({ error: 'Participant not found.' })
163        return
164      }
165      res.status(204).end()
166    },
167  )
```

- **Was macht das?** Verlassen: Person entfernen, 204. Unbekannte Session oder Person: 404.
- **Warum so?** Der Client schickt das beim Klick auf «Verlassen».

#### `server/src/routes/sessions.ts:169-187` · PUT …/vote (suchen)

```ts
169  // Pick, change or retract a card. Body: { "vote": "5" } or { "vote": null }.
170  // PUT, because the client replaces the whole value of the "vote" resource.
171  // Sending the same card twice changes nothing (idempotent).
172  sessionsRouter.put(
173    '/sessions/:sessionId/participants/:participantId/vote',
174    (
175      req: Request<ParticipantParams>,
176      res: Response<ParticipantView | ErrorResponse>,
177    ) => {
178      const session = findSession(req.params.sessionId)
179      if (!session) {
180        res.status(404).json({ error: 'Session not found.' })
181        return
182      }
183      const participant = findParticipant(session, req.params.participantId)
184      if (!participant) {
185        res.status(404).json({ error: 'Participant not found.' })
186        return
187      }
```

- **Was macht das?** Abstimmen. Session und Person suchen, sonst 404.
- **Warum so?** PUT, weil der Client den Wert der Stimme vollständig setzt; dieselbe Karte zweimal ändert nichts.

#### `server/src/routes/sessions.ts:188-194` · PUT …/vote (schon aufgedeckt)

```ts
188      // 409 Conflict: the request is valid but does not fit the current state.
189      if (session.revealed) {
190        res
191          .status(409)
192          .json({ error: 'The cards are revealed. Start a new round.' })
193        return
194      }
```

- **Was macht das?** Ist die Runde aufgedeckt, kommt 409 Conflict.
- **Warum so?** Der Request ist gültig, passt aber nicht zum aktuellen Zustand.
- **Prüfungsfrage:** Wann kommt 409? *Antwort:* Wenn jemand abstimmt, obwohl die Karten schon aufgedeckt sind.

#### `server/src/routes/sessions.ts:196-211` · PUT …/vote (Karte prüfen)

```ts
196      const vote = readField(req.body, 'vote')
197      if (vote === null) {
198        participant.vote = null
199        const retractedView = toParticipantView(participant, session.revealed)
200        res.status(200).json(retractedView)
201        return
202      }
203      if (typeof vote !== 'string') {
204        res.status(400).json({ error: 'The card must be a string or null.' })
205        return
206      }
207      const cards = DECKS[session.deck]
208      if (!cards.includes(vote)) {
209        res.status(400).json({ error: 'This card is not in the deck.' })
210        return
211      }
```

- **Was macht das?** `null` nimmt die Stimme zurück (200). Kein Text oder nicht im Deck der Session: 400.
- **Warum so?** Nur Karten des aktuellen Decks sind erlaubt.

#### `server/src/routes/sessions.ts:213-217` · PUT …/vote (speichern)

```ts
213      participant.vote = vote
214      const view = toParticipantView(participant, session.revealed)
215      res.status(200).json(view)
216    },
217  )
```

- **Was macht das?** Stimme speichern und mit 200 und der `ParticipantView` antworten.
- **Warum so?** Die Antwort enthält die Stimme noch nicht (`vote: null`), weil die Runde verdeckt ist.

#### `server/src/routes/sessions.ts:219-233` · PUT …/revealed (prüfen)

```ts
219  // Reveal or start a new round. Body: { "revealed": true } or { "revealed": false }.
220  // false starts a new round: all votes are cleared.
221  sessionsRouter.put(
222    '/sessions/:sessionId/revealed',
223    (req: Request<SessionParams>, res: Response<SessionView | ErrorResponse>) => {
224      const session = findSession(req.params.sessionId)
225      if (!session) {
226        res.status(404).json({ error: 'Session not found.' })
227        return
228      }
229      const revealed = readField(req.body, 'revealed')
230      if (typeof revealed !== 'boolean') {
231        res.status(400).json({ error: 'revealed must be true or false.' })
232        return
233      }
```

- **Was macht das?** Session suchen (sonst 404); `revealed` muss ein Boolean sein (sonst 400).
- **Warum so?** Ein Wert «aufgedeckt ja/nein» statt zwei Aktionen; darum PUT.

#### `server/src/routes/sessions.ts:235-242` · PUT …/revealed (setzen)

```ts
235      session.revealed = revealed
236      if (!revealed) {
237        clearVotes(session)
238      }
239      const view = toSessionView(session)
240      res.status(200).json(view)
241    },
242  )
```

- **Was macht das?** `true` deckt auf, `false` startet eine neue Runde und löscht alle Stimmen. Antwort 200 mit der `SessionView`.
- **Warum so?** Nach dem Aufdecken schickt `toSessionView` alle Stimmen mit.

#### `server/src/routes/sessions.ts:244-259` · PUT …/deck (prüfen)

```ts
244  // Switch the deck. Body: { "deck": "tshirt" }.
245  // Old votes do not fit the new deck ('8' does not exist for T-shirts),
246  // so a switch always starts a new, hidden round.
247  sessionsRouter.put(
248    '/sessions/:sessionId/deck',
249    (req: Request<SessionParams>, res: Response<SessionView | ErrorResponse>) => {
250      const session = findSession(req.params.sessionId)
251      if (!session) {
252        res.status(404).json({ error: 'Session not found.' })
253        return
254      }
255      const deck = readField(req.body, 'deck')
256      if (!isDeckId(deck)) {
257        res.status(400).json({ error: 'Unknown deck.' })
258        return
259      }
```

- **Was macht das?** Session suchen (sonst 404); unbekanntes Deck: 400.
- **Warum so?** `isDeckId` aus decks.ts prüft den Wert aus dem Body.

#### `server/src/routes/sessions.ts:261-267` · PUT …/deck (setzen)

```ts
261      session.deck = deck
262      session.revealed = false
263      clearVotes(session)
264      const view = toSessionView(session)
265      res.status(200).json(view)
266    },
267  )
```

- **Was macht das?** Deck setzen, verdecken und alle Stimmen löschen; 200 mit der `SessionView`.
- **Warum so?** Alte Karten passen nicht zum neuen Deck («8» gibt es bei T-Shirts nicht).

---

## 6. Was würden wir verbessern?

Die Vorlage dürfen wir nicht ändern. Auf die Frage «Was würdet ihr verbessern?» kann man ehrlich
nennen:

- **Karteileichen:** Ein Feld `lastSeen` pro Teilnehmer und ein Timer, der stille Personen
  entfernt. Heute bleibt, wer den Tab schliesst, bis zum Löschen der Session am Tisch
  und hält ohne Stimme das Aufdecken auf.
- **Aufdecken prüfen:** Der Server nimmt `revealed: true` jederzeit an. Dass alle gewählt haben
  müssen, prüft nur unser Client.
- **Speicherung:** Die Daten liegen nur im Arbeitsspeicher; eine Datenbank würde einen Neustart
  überleben.
- **Anmeldung:** Jede Person darf aufdecken, das Deck wechseln und Sessions löschen.
- **Ungültiger Port:** `PORT=abc` ergibt `NaN`, und der Server bricht beim Start ab.
