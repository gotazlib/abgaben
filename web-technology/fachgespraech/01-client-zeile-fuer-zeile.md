# Teil 01 – Der Client Zeile für Zeile

Dieser Teil erklärt jede Zeile von `client/index.html` und jeder `.ts`/`.tsx`-Datei in
`client/src/`, in Blöcken von höchstens etwa zwölf Zeilen. Zu jedem Block gibt es **Was macht
das?** und **Warum so?**, oft einen Folienbezug (z. B. «09/30» = Foliensatz 9, Folie 30) und bei
den wichtigsten Stellen eine **typische Prüfungsfrage** mit Antwort. Die CSS-Dateien sind am
Schluss in einer Übersicht erklärt.

Der Code in den grauen Kästen wird vom Skript `docs/fachgespraech/tools/client_zeilen.py` aus
den echten Dateien eingelesen; die Zeilennummern stimmen darum genau.

**Helper des Dozenten:** `api/request.ts`, `hooks/useQuery.ts`, `hooks/useMutation.ts`,
`components/Input.tsx` und `types/api.ts` stammen unverändert aus den Helpern zur Vorlage. Darum
sind ihre Kommentare englisch. Wir müssen sie trotzdem erklären können.

**Inhalt**

1. [Überblick](#1-überblick)
2. [Einstieg: index.html und main.tsx](#2-einstieg-indexhtml-und-maintsx)
3. [Name: Context und useLocalStorage](#3-name-context-und-uselocalstorage)
4. [App: Ansichtswechsel mit State](#4-app-ansichtswechsel-mit-state)
5. [Helper: Types, request, useQuery, useMutation, Input](#5-helper-types-request-usequery-usemutation-input)
6. [Startseite](#6-startseite)
7. [Pokertisch](#7-pokertisch)
8. [Kleine Komponenten am Tisch](#8-kleine-komponenten-am-tisch)
9. [CSS](#9-css)
10. [Übersicht: alle erklärten Dateien](#10-übersicht-alle-erklärten-dateien)

---

## 1. Überblick

```mermaid
flowchart TD
  main["main.tsx<br/>StrictMode"] --> UP["UserProvider<br/>Context: name (useLocalStorage)"]
  UP --> App["App<br/>State: activeSessionId"]
  App -->|"null"| Home["HomePage<br/>useQuery (Liste), useMutation"]
  App -->|"sonst"| PTP["PokerTablePage<br/>Join-Effekt, useQuery (Tisch),<br/>useMutation, myVote"]
  Home --> Input
  PTP --> DS["DeckSwitcher"]
  PTP --> PS["ParticipantSeat"]
  PTP --> RR["RoundResult"]
  PTP --> CD["CardDeck"]
  RR -->|"ruft auf"| EST["logic/estimate.ts<br/>calculateEstimate"]
```

**Begriffe, die überall vorkommen**

- **State** (`useState`): Daten einer Komponente, die sich ändern. Ein neuer Wert löst ein neues
  Rendering aus (08/22, 08/24).
- **Props**: Werte, die eine Komponente von ihrem Parent bekommt; nur lesen (08/16).
- **Callback / Lifting State Up**: Der State liegt im gemeinsamen Parent; Kinder bekommen ihn
  über Props und melden Klicks über eine Funktion in den Props zurück (08/25–27).
- **`useEffect`**: Code nach dem Rendering, z. B. Laden vom Server. Die zurückgegebene Funktion
  ist das **Cleanup**, es läuft beim Verlassen (Unmount) (09/11–15).
- **Polling**: in festen Abständen beim Server nachfragen, mit `setInterval` im Effekt und
  `clearInterval` im Cleanup (09/29–30).
- **StrictMode**: In der Entwicklung startet React jeden Effekt zweimal (Effekt, Cleanup, Effekt),
  damit fehlende Cleanups auffallen (09/3, 08/24).
- **Abgeleiteter Wert**: wird bei jedem Rendering aus State berechnet statt gespeichert (08/28).

---

## 2. Einstieg: index.html und main.tsx

### `client/index.html` (Vorlage)

**Zeilen 1–6** · `client/index.html:1-6`

```html
 1  <!doctype html>
 2  <html lang="de">
 3    <head>
 4      <meta charset="UTF-8" />
 5      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
 6      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

**Was macht das?** HTML-Grundgerüst: Doctype, Sprache Deutsch, Zeichensatz, Favicon und das Viewport-Meta-Tag.

**Warum so?** Ohne Viewport-Tag würde ein Handy die Seite wie einen breiten Desktop darstellen, und die
Media Queries würden nicht greifen.

**Folien** 04/6 (Grundgerüst), 05/7 (Media Queries)

**Zeilen 7–13** · `client/index.html:7-13`

```html
 7      <title>Scrum Poker</title>
 8    </head>
 9    <body>
10      <div id="root"></div>
11      <script type="module" src="/src/main.tsx"></script>
12    </body>
13  </html>
```

**Was macht das?** Titel im Browser-Tab, das leere `<div id="root">` und das Script `/src/main.tsx`.

**Warum so?** React füllt das leere `div` mit der ganzen App. Vite übersetzt `main.tsx` beim Laden.

**Folien** 09/3

### `client/src/main.tsx`

**Zeilen 1–7** · `client/src/main.tsx:1-7`

```tsx
 1  // Startpunkt der React-App (aus der Projektvorlage): hängt die App in das <div id="root">
 2  // von index.html. index.css zuerst, damit die Styles der Komponenten danach gewinnen.
 3  import './index.css'
 4  import { StrictMode } from 'react'
 5  import { createRoot } from 'react-dom/client'
 6  import { App } from './components/App.tsx'
 7  import { UserProvider } from './components/UserProvider.tsx'
```

**Was macht das?** Kommentar und Imports: zuerst die globalen Styles, dann `StrictMode`, `createRoot`, `App`
und `UserProvider`.

**Warum so?** `index.css` steht zuerst, damit die CSS-Dateien der Komponenten danach geladen werden und
bei gleich starken Regeln gewinnen.

**Folien** 07/10 (Named Imports)

**Zeilen 8–19** · `client/src/main.tsx:8-19`

```tsx
 8
 9  // StrictMode führt Effekte in der Entwicklung absichtlich zweimal aus. So fällt
10  // sofort auf, wenn ein useEffect kein korrektes Cleanup hat.
11  // Der UserProvider liegt um die App, damit jede Komponente den Namen lesen kann.
12  // Das ! sagt TypeScript: Das <div id="root"> gibt es sicher (es steht in index.html).
13  createRoot(document.getElementById('root')!).render(
14    <StrictMode>
15      <UserProvider>
16        <App />
17      </UserProvider>
18    </StrictMode>,
19  )
```

**Was macht das?** Hängt die App in `<div id="root">`. Aussen `StrictMode`, darin der `UserProvider`, darin
die `App`. Das `!` sagt TypeScript, dass es das Element sicher gibt.

**Warum so?** Der `UserProvider` muss um die `App` liegen, damit jede Komponente den Namen lesen kann.

**Folien** 09/3

> **Typische Prüfungsfrage:** «Was macht StrictMode, und warum lassen wir es drin?» **Antwort:** In der Entwicklung startet React jeden Effekt zweimal (Effekt, Cleanup, Effekt). So
> fällt sofort auf, wenn ein Cleanup fehlt. Unser Beitreten ist darauf ausgelegt (Kapitel 7).

---

## 3. Name: Context und useLocalStorage

### `client/src/context/UserContext.ts`

**Zeilen 1–9** · `client/src/context/UserContext.ts:1-9`

```ts
 1  // Context für den Namen des Benutzers. Der UserProvider (UserProvider.tsx) füllt ihn,
 2  // HomePage und PokerTablePage lesen den Namen mit useContext(UserContext).
 3
 4  import { createContext } from 'react'
 5
 6  type UserContextValue = {
 7    name: string
 8    setName: (name: string) => void
 9  }
```

**Was macht das?** Type `UserContextValue`: der Name und eine Funktion `setName`, um ihn zu ändern.

**Warum so?** Startseite und Pokertisch brauchen den Namen. Statt ihn durch alle Komponenten als Props
zu reichen, liegt er in einem Context.

**Folien** Context ist nicht in den Folien; der Leistungsnachweis verlangt den Namen auf beiden Seiten.

**Zeilen 10–15** · `client/src/context/UserContext.ts:10-15`

```ts
10
11  // Der Startwert gilt nur ohne UserProvider darüber (kommt in der App nicht vor)
12  export const UserContext = createContext<UserContextValue>({
13    name: '',
14    setName: () => {},
15  })
```

**Was macht das?** Erstellt den Context mit `createContext` und einem Startwert.

**Warum so?** Der Startwert gilt nur, wenn kein `UserProvider` darüber liegt; in der App kommt das nicht
vor. Das Generic `<UserContextValue>` sagt TypeScript, was im Context steht.

**Folien** 07/16 (Generics); `createContext` nicht in den Folien

### `client/src/hooks/useLocalStorage.ts`

**Zeilen 1–10** · `client/src/hooks/useLocalStorage.ts:1-10`

```ts
 1  // Custom Hook wie in der Hooks-Übung: ein Text-State, der bei jeder Änderung im
 2  // localStorage gespeichert und beim Laden der Seite von dort gelesen wird.
 3  // Benutzt von UserProvider.tsx für den Namen.
 4
 5  import { useState } from 'react'
 6
 7  type ReturnValue = {
 8    value: string
 9    setValue: (value: string) => void
10  }
```

**Was macht das?** Kommentar, Import von `useState` und der Rückgabe-Type: Wert und Setter.

**Warum so?** Ein Custom Hook ist eine Funktion, die mit `use` beginnt und selbst Hooks benutzt.

**Folien** 09/32 (Übung `useLocalStorage`)

**Zeilen 11–20** · `client/src/hooks/useLocalStorage.ts:11-20`

```ts
11
12  export function useLocalStorage(key: string): ReturnValue {
13    // Die Funktion in useState läuft nur beim ersten Render: localStorage wird nur einmal gelesen
14    const [value, setStateValue] = useState(() => {
15      const savedValue = localStorage.getItem(key)
16      if (savedValue === null) {
17        return ''
18      }
19      return savedValue
20    })
```

**Was macht das?** State mit **Lazy Initial Value**: Die Funktion in `useState` liest beim ersten Rendering den
gespeicherten Wert aus dem `localStorage`, sonst einen leeren Text.

**Warum so?** `localStorage` wird so nur einmal gelesen, nicht bei jedem Rendering.

**Folien** 09/8

**Zeilen 21–29** · `client/src/hooks/useLocalStorage.ts:21-29`

```ts
21
22    // Jede Änderung sofort speichern, damit der Wert auch nach einem Reload noch da ist
23    function setValue(newValue: string) {
24      setStateValue(newValue)
25      localStorage.setItem(key, newValue)
26    }
27
28    return { value, setValue }
29  }
```

**Was macht das?** `setValue` setzt den State und speichert gleichzeitig im `localStorage`. Zurück kommt ein
Objekt mit Wert und Setter.

**Warum so?** So ist der Name nach einem Reload noch da (Pflicht §3.2).

**Folien** 09/32, 09/36

> **Typische Prüfungsfrage:** «Wo wird der Name gespeichert, und was passiert nach einem Reload?» **Antwort:** Im `localStorage` des Browsers unter `scrum-poker:name`. Nach einem Reload liest
> `useState(() => …)` ihn wieder aus; man ist auf der Startseite, und das Namensfeld ist ausgefüllt.

### `client/src/components/UserProvider.tsx`

**Zeilen 1–11** · `client/src/components/UserProvider.tsx:1-11`

```tsx
 1  // Stellt den Namen für die ganze App bereit. main.tsx legt den UserProvider um die App.
 2  // Der Name wird im localStorage gespeichert und ist nach einem Reload wieder da.
 3
 4  import type { ReactNode } from 'react'
 5  import { useLocalStorage } from '../hooks/useLocalStorage.ts'
 6  import { UserContext } from '../context/UserContext.ts'
 7
 8  type Props = {
 9    children: ReactNode
10  }
11
```

**Was macht das?** Imports und Props: Der Provider bekommt `children`, also alles, was er umschliesst.

**Warum so?** `children: ReactNode` erlaubt beliebigen JSX-Inhalt zwischen den Tags.

**Folien** 08/17

**Zeilen 12–23** · `client/src/components/UserProvider.tsx:12-23`

```tsx
12  export function UserProvider({ children }: Props) {
13    const nameStorage = useLocalStorage('scrum-poker:name')
14
15    // Seit React 19 ist der Context selbst der Provider (kein <UserContext.Provider> mehr nötig)
16    return (
17      <UserContext
18        value={{ name: nameStorage.value, setName: nameStorage.setValue }}
19      >
20        {children}
21      </UserContext>
22    )
23  }
```

**Was macht das?** Holt den Namen mit `useLocalStorage('scrum-poker:name')` und gibt ihn mit dem Setter über
`<UserContext value={…}>` an alle Kinder weiter.

**Warum so?** Seit React 19 ist der Context selbst der Provider. Wer `useContext(UserContext)` aufruft,
bekommt `name` und `setName`.

> **Typische Prüfungsfrage:** «Wie kommt der Name von der Eingabe auf der Startseite in den localStorage?» **Antwort:** `HomePage` ruft beim Tippen `setName` aus dem Context auf. Das ist `setValue` aus
> `useLocalStorage`: Es setzt den State und speichert im `localStorage`.

---

## 4. App: Ansichtswechsel mit State

### `client/src/components/App.tsx`

**Zeilen 1–8** · `client/src/components/App.tsx:1-8`

```tsx
 1  // Wurzelkomponente (wie in der Projektvorlage): Kopfzeile und darunter entweder die
 2  // Startseite oder der Pokertisch. Benutzt von main.tsx.
 3
 4  import { useState } from 'react'
 5  import { HomePage } from './HomePage.tsx'
 6  import { PokerTablePage } from './PokerTablePage.tsx'
 7  import './App.css'
 8
```

**Was macht das?** Kommentar und Imports der beiden Seiten und der CSS-Datei.

**Warum so?** Jede Komponente hat ihre eigene CSS-Datei.

**Folien** 08/19

**Zeilen 9–20** · `client/src/components/App.tsx:9-20`

```tsx
 9  export function App() {
10    // Ansichtswechsel mit State: null = Startseite, sonst die ID der Session am Tisch
11    const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
12
13    function leaveSession() {
14      setActiveSessionId(null)
15    }
16
17    let page = <HomePage onJoin={setActiveSessionId} />
18    if (activeSessionId !== null) {
19      page = <PokerTablePage sessionId={activeSessionId} onLeave={leaveSession} />
20    }
```

**Was macht das?** State `activeSessionId`: `null` heisst Startseite, sonst die ID der Session am Tisch. Je
nachdem rendert `App` `HomePage` oder `PokerTablePage`. `HomePage` bekommt den Setter als
`onJoin`, der Tisch `leaveSession` als `onLeave`.

**Warum so?** So verlangt es der Leistungsnachweis: Ansichtswechsel über State, kein Router. Die
Session-ID kommt per Props zum Tisch.

**Folien** 09/36, 07/6, 08/25

> **Typische Prüfungsfrage:** «Wie wechselt die App von der Startseite zum Pokertisch?» **Antwort:** `HomePage` ruft `onJoin(id)` auf, das ist `setActiveSessionId`. Der State ändert sich,
> `App` rendert neu und zeigt jetzt `PokerTablePage` mit `sessionId`. «Verlassen» setzt den State
> zurück auf `null`.

**Zeilen 21–31** · `client/src/components/App.tsx:21-31`

```tsx
21
22    return (
23      <>
24        <header className="app-header">
25          <div className="app-logo"></div>
26          <p className="app-title">Scrum Poker</p>
27        </header>
28        <main className="layout">{page}</main>
29      </>
30    )
31  }
```

**Was macht das?** Kopfzeile und darunter im `<main>` die aktuelle Seite. `<>…</>` ist ein Fragment.

**Warum so?** Ein Fragment fasst mehrere Elemente zusammen, ohne ein zusätzliches `div` zu erzeugen.

**Folien** 08/38

---

## 5. Helper: Types, request, useQuery, useMutation, Input

Diese Dateien stammen unverändert aus den Helpern des Dozenten.

### `client/src/types/api.ts` (Helper)

**Zeilen 1–8** · `client/src/types/api.ts:1-8`

```ts
 1  // How the server sends the data (see the server README, API overview).
 2
 3  export type DeckId = 'fibonacci' | 'tshirt'
 4
 5  export type SessionSummary = {
 6    id: string
 7    participantCount: number
 8  }
```

**Was macht das?** `DeckId` ist ein Union-Type aus zwei Texten. `SessionSummary` ist ein Eintrag der Liste
auf der Startseite.

**Warum so?** Die Types passen genau zu `server/src/types.ts`, aber mit `type` statt `interface`.

**Folien** 06/22 (`type`), 06/14 (Union)

**Zeilen 9–16** · `client/src/types/api.ts:9-16`

```ts
 9
10  export type ParticipantView = {
11    id: string
12    name: string
13    hasVoted: boolean
14    // Always null before reveal, even for your own card.
15    vote: string | null
16  }
```

**Was macht das?** `ParticipantView`: eine Person am Tisch. `hasVoted` sagt, ob sie gewählt hat; `vote` ist vor
dem Aufdecken immer `null`, auch bei der eigenen Person.

**Warum so?** Der Server verrät die Karten erst nach dem Aufdecken.

**Zeilen 17–23** · `client/src/types/api.ts:17-23`

```ts
17
18  export type SessionView = {
19    id: string
20    deck: DeckId
21    revealed: boolean
22    participants: ParticipantView[]
23  }
```

**Was macht das?** `SessionView`: der ganze Tisch mit Deck, «aufgedeckt» und allen Personen.

**Warum so?** Diese Form schickt der Server bei `GET /api/sessions/:id` und mehreren `PUT`.

### `client/src/api/request.ts` (Helper)

**Zeilen 1–9** · `client/src/api/request.ts:1-9`

```ts
 1  // One single place for all server requests.
 2  // request() never throws. It always returns a result object:
 3  //   success: { data: ..., error: null }
 4  //   failure: { data: null, error: 'Message for the user' }
 5
 6  export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
 7
 8  export type Result<T> = { data: T; error: null } | { data: null; error: string }
 9
```

**Was macht das?** Erklärung und zwei Types: die erlaubten HTTP-Methoden und das Ergebnis `Result<T>`:
entweder Daten und kein Fehler oder keine Daten und eine Fehlermeldung.

**Warum so?** `request()` wirft nie. Wer es aufruft, prüft nur `result.error`.

**Folien** 07/16 (Generics); 02/10–11 (HTTP-Methoden)

**Zeilen 10–20** · `client/src/api/request.ts:10-20`

```ts
10  export async function request<T>(
11    method: Method,
12    url: string,
13    body?: unknown,
14  ): Promise<Result<T>> {
15    const options: RequestInit = { method }
16    if (body !== undefined) {
17      options.headers = { 'Content-Type': 'application/json' }
18      options.body = JSON.stringify(body)
19    }
20
```

**Was macht das?** Die Funktion bekommt Methode, Adresse und optional einen Body. Gibt es einen Body, wird er
mit `JSON.stringify` zu Text und der Header `Content-Type: application/json` gesetzt.

**Warum so?** Der Server liest JSON nur mit diesem Header.

**Folien** 09/22

**Zeilen 21–28** · `client/src/api/request.ts:21-28`

```ts
21    let response: Response
22    try {
23      response = await fetch(url, options)
24    } catch {
25      // fetch only throws when no response arrives at all (e.g. no network).
26      return { data: null, error: 'Server not reachable.' }
27    }
28
```

**Was macht das?** `fetch` schickt den Request. Wirft es, kam gar keine Antwort (kein Netz): Ergebnis
«Server not reachable.».

**Warum so?** `fetch` wirft nur, wenn keine Antwort ankommt, nicht bei 404 oder 500.

**Folien** 09/17 (`try`/`catch`), 09/22

**Zeilen 29–41** · `client/src/api/request.ts:29-41`

```ts
29    if (!response.ok) {
30      const message = await readErrorMessage(response)
31      return { data: null, error: message }
32    }
33
34    // 204 No Content: success, but without a body (e.g. DELETE).
35    if (response.status === 204) {
36      return { data: undefined as T, error: null }
37    }
38
39    const data = (await response.json()) as T
40    return { data, error: null }
41  }
```

**Was macht das?** Bei Status ausserhalb 200–299 liest `readErrorMessage` die Meldung. Bei 204 gibt es keinen
Body. Sonst wird die JSON-Antwort gelesen und als Daten zurückgegeben.

**Warum so?** `response.ok` prüfen wie in den Folien; `as T` sagt TypeScript, welchen Type die Antwort
hat (Type Assertion, nicht in den Folien).

**Folien** 09/23

> **Typische Prüfungsfrage:** «Was passiert in der App, wenn der Server gestoppt ist?» **Antwort:** Der Vite-Proxy antwortet mit 502. `request()` gibt `{ data: null, error: 'Server not
> reachable (status 502).' }` zurück, wirft aber nicht. Die Komponente zeigt die Meldung, das
> Polling läuft weiter, und sobald der Server wieder läuft, verschwindet sie.

**Zeilen 42–54** · `client/src/api/request.ts:42-54`

```ts
42
43  // Our server sends errors as { "error": "..." }.
44  // If the server is not running at all, the Vite proxy answers without a JSON body.
45  async function readErrorMessage(response: Response): Promise<string> {
46    const fallback = `Server not reachable (status ${response.status}).`
47    try {
48      const body: unknown = await response.json()
49      const hasError =
50        typeof body === 'object' && body !== null && 'error' in body
51      if (hasError && typeof body.error === 'string') {
52        return body.error
53      }
54      return fallback
```

**Was macht das?** Liest aus einer Fehlerantwort das Feld `error`. Der Body ist `unknown` und wird Schritt für
Schritt geprüft.

**Warum so?** Der Server schickt Fehler als `{ "error": "…" }`; der Proxy schickt bei 502 kein JSON.

**Folien** `unknown` und `in` nicht in den Folien

**Zeilen 55–58** · `client/src/api/request.ts:55-58`

```ts
55    } catch {
56      return fallback
57    }
58  }
```

**Was macht das?** Ist die Antwort gar kein JSON, kommt die allgemeine Meldung mit dem Statuscode.

**Warum so?** So gibt es immer eine Meldung für die Anzeige.

### `client/src/hooks/useQuery.ts` (Helper)

**Zeilen 1–8** · `client/src/hooks/useQuery.ts:1-8`

```ts
 1  import { useEffect, useState } from 'react'
 2  import { request } from '../api/request.ts'
 3
 4  type Options = {
 5    // Optional: reload every pollMs milliseconds (polling).
 6    pollMs?: number
 7  }
 8
```

**Was macht das?** Imports und ein Type für die Optionen: `pollMs` ist optional (`?`).

**Warum so?** Ohne `pollMs` lädt der Hook nur einmal, mit `pollMs` regelmässig.

**Folien** 07/14 (optionale Properties)

**Zeilen 9–20** · `client/src/hooks/useQuery.ts:9-20`

```ts
 9  // Loads data with GET as soon as the component mounts (and when url changes).
10  // - isLoading is true only until the first response, so polling does not flicker.
11  // - On an error the last data stays, error holds the message.
12  // - Polling keeps running after an error, so the app recovers.
13  export function useQuery<T>(url: string, options: Options = {}) {
14    const [data, setData] = useState<T | null>(null)
15    const [error, setError] = useState<string | null>(null)
16    const [isLoading, setIsLoading] = useState(true)
17    // Every increment restarts the effect and loads immediately (see refetch).
18    const [reloadCount, setReloadCount] = useState(0)
19    const pollMs = options.pollMs
20
```

**Was macht das?** Vier States: Daten, Fehler, «lädt» und ein Zähler `reloadCount` für `refetch`.

**Warum so?** `isLoading` ist nur bis zur ersten Antwort `true`, so flackert die Anzeige beim Polling nicht.

**Folien** 08/22, 07/16 (`useState<T | null>`)

**Zeilen 21–24** · `client/src/hooks/useQuery.ts:21-24`

```ts
21    useEffect(() => {
22      // Old responses may still arrive after the cleanup. We ignore them.
23      let ignore = false
24
```

**Was macht das?** Der Effekt beginnt mit dem `ignore`-Flag.

**Warum so?** Antworten, die nach dem Cleanup ankommen, werden ignoriert.

**Zeilen 25–37** · `client/src/hooks/useQuery.ts:25-37`

```ts
25      async function load() {
26        const result = await request<T>('GET', url)
27        if (ignore) {
28          return
29        }
30        setIsLoading(false)
31        setError(result.error)
32        if (result.error !== null) {
33          return
34        }
35        setData(result.data)
36      }
37
```

**Was macht das?** `load` holt die Daten mit `request('GET', url)`. Ist `ignore` gesetzt, passiert nichts.
Sonst: `isLoading` aus, Fehler setzen und bei Erfolg die Daten.

**Warum so?** Bei einem Fehler bleiben die alten Daten stehen, nur `error` ändert sich.

**Folien** 09/23–24 (innere `async`-Funktion im Effekt)

**Zeilen 38–50** · `client/src/hooks/useQuery.ts:38-50`

```ts
38      load()
39
40      if (pollMs === undefined) {
41        return () => {
42          ignore = true
43        }
44      }
45      const intervalId = setInterval(load, pollMs)
46      return () => {
47        ignore = true
48        clearInterval(intervalId)
49      }
50    }, [url, pollMs, reloadCount])
```

**Was macht das?** Sofort einmal laden. Mit `pollMs` zusätzlich `setInterval`; das Cleanup setzt `ignore` und
stoppt den Timer mit `clearInterval`. Dependencies: `url`, `pollMs`, `reloadCount`.

**Warum so?** Ohne Cleanup liefe das Polling nach dem Verlassen weiter (Memory Leak).

**Folien** 09/29–30, 09/15

> **Typische Prüfungsfrage:** «Wie funktioniert das Polling, und wie wird es gestoppt?» **Antwort:** Im `useEffect` startet `setInterval(load, pollMs)`. Wenn die Komponente verschwindet,
> läuft das Cleanup: `clearInterval` stoppt den Timer, und `ignore = true` verwirft späte Antworten.

**Zeilen 51–58** · `client/src/hooks/useQuery.ts:51-58`

```ts
51
52    // Reload immediately, e.g. right after a change (vote, reveal).
53    function refetch() {
54      setReloadCount((count) => count + 1)
55    }
56
57    return { data, error, isLoading, refetch }
58  }
```

**Was macht das?** `refetch` erhöht `reloadCount`. Weil der Zähler eine Dependency ist, läuft der Effekt neu
und lädt sofort. Zurück kommen Daten, Fehler, «lädt» und `refetch`.

**Warum so?** Nach einer eigenen Aktion soll der Tisch sofort neu laden, nicht erst beim nächsten Poll.

**Folien** 09/7 (Setter mit Funktion)

> **Typische Prüfungsfrage:** «Wozu ist `refetch` da?» **Antwort:** Nach einem Klick (Karte, Aufdecken) lädt der Tisch sofort neu. `refetch` erhöht
> `reloadCount`, das startet den Effekt neu: altes Intervall weg, sofort laden, neues Intervall.

### `client/src/hooks/useMutation.ts` (Helper)

**Zeilen 1–13** · `client/src/hooks/useMutation.ts:1-13`

```ts
 1  import { useState } from 'react'
 2  import { request } from '../api/request.ts'
 3  import type { Method } from '../api/request.ts'
 4
 5  // For changes on click: POST, PUT, DELETE.
 6  // The URL is passed when sending, so one hook covers many entries
 7  // (e.g. deleting any session in the list).
 8  //
 9  //   const join = useMutation<ParticipantView>('POST')
10  //   const result = await join.send(`/api/sessions/${id}/participants`, { name })
11  //   if (result.error !== null) { return }
12  //   result.data.id  // data is guaranteed here
13  export function useMutation<T = void>(method: Method) {
```

**Was macht das?** Imports und Kommentar mit Beispiel. Der Hook bekommt nur die Methode; die Adresse kommt
erst beim Senden.

**Warum so?** So reicht ein Hook für viele Einträge, z. B. «Löschen» bei jeder Session der Liste.

**Zeilen 14–27** · `client/src/hooks/useMutation.ts:14-27`

```ts
14    const [isLoading, setIsLoading] = useState(false)
15    const [error, setError] = useState<string | null>(null)
16
17    async function send(url: string, body?: unknown) {
18      setIsLoading(true)
19      setError(null)
20      const result = await request<T>(method, url, body)
21      setIsLoading(false)
22      setError(result.error)
23      return result
24    }
25
26    return { send, isLoading, error }
27  }
```

**Was macht das?** States `isLoading` und `error`. `send` setzt «lädt», ruft `request()` auf, setzt danach
«lädt» und Fehler zurück und gibt das Ergebnis zurück.

**Warum so?** Die Komponente sperrt Buttons mit `isLoading`, zeigt `error` an und liest bei Erfolg
`result.data`.

> **Typische Prüfungsfrage:** «Was ist der Unterschied zwischen useQuery und useMutation?» **Antwort:** `useQuery` lädt mit GET, sobald die Komponente erscheint (optional mit Polling).
> `useMutation` schickt POST, PUT oder DELETE erst, wenn man `send` aufruft, z. B. bei einem Klick.

### `client/src/components/Input.tsx` (Helper)

**Zeilen 1–7** · `client/src/components/Input.tsx:1-7`

```tsx
 1  type Props = {
 2    value: string
 3    onChange: (value: string) => void
 4    placeholder?: string
 5  }
 6
 7  // Hides the change event: the parent component gets the text directly.
```

**Was macht das?** Props: aktueller Text, Funktion für Änderungen und optional ein Platzhalter.

**Warum so?** Der Parent bekommt den Text direkt, nicht das ganze Event.

**Folien** 08/15, 07/14

**Zeilen 8–17** · `client/src/components/Input.tsx:8-17`

```tsx
 8  export function Input(props: Props) {
 9    return (
10      <input
11        className="input"
12        value={props.value}
13        placeholder={props.placeholder}
14        onChange={(event) => props.onChange(event.target.value)}
15      />
16    )
17  }
```

**Was macht das?** Ein «controlled input»: `value` kommt aus den Props, bei jeder Eingabe ruft `onChange` die
Funktion des Parents mit `event.target.value` auf.

**Warum so?** Der Text liegt im State des Parents (bei uns im Context), das Feld zeigt immer diesen Wert.

**Folien** 08/41, 09/9

### `client/src/components/ErrorMessage.tsx`

**Zeilen 1–7** · `client/src/components/ErrorMessage.tsx:1-7`

```tsx
 1  // Rote Fehlermeldung. Benutzt von HomePage und PokerTablePage.
 2  import './ErrorMessage.css'
 3
 4  type Props = {
 5    message: string
 6  }
 7
```

**Was macht das?** Import der CSS-Datei und Props mit dem Text der Meldung.

**Warum so?** Fehlermeldungen sehen überall gleich aus.

**Folien** 08/37 (Komponente `ErrorMessage`)

**Zeilen 8–15** · `client/src/components/ErrorMessage.tsx:8-15`

```tsx
 8  export function ErrorMessage({ message }: Props) {
 9    // role="alert": Screenreader lesen die Meldung vor, sobald sie erscheint
10    return (
11      <p className="error-message" role="alert">
12        {message}
13      </p>
14    )
15  }
```

**Was macht das?** Rendert die Meldung als roten Absatz mit `role="alert"`.

**Warum so?** Screenreader lesen eine Meldung mit `role="alert"` sofort vor (ARIA, nicht in den Folien).

---

## 6. Startseite

### `client/src/components/HomePage.tsx`

**Zeilen 1–11** · `client/src/components/HomePage.tsx:1-11`

```tsx
  1  // Startseite: Namen eingeben, neue Session erstellen, offene Sessions anzeigen,
  2  // beitreten oder löschen. Die Liste wird alle 3 Sekunden neu geladen (Polling).
  3  import { useContext } from 'react'
  4  import type { SessionSummary, SessionView } from '../types/api.ts'
  5  import { useQuery } from '../hooks/useQuery.ts'
  6  import { useMutation } from '../hooks/useMutation.ts'
  7  import { UserContext } from '../context/UserContext.ts'
  8  import { ErrorMessage } from './ErrorMessage.tsx'
  9  import { Input } from './Input.tsx'
 10  import './HomePage.css'
 11
```

**Was macht das?** Kommentar und Imports: `useContext`, die Types, die beiden Helper-Hooks, der Context, zwei
Komponenten und die CSS-Datei.

**Warum so?** `import type` für Dinge, die nur TypeScript braucht.

**Folien** 07/12 (`import type`), 08/19

**Zeilen 12–16** · `client/src/components/HomePage.tsx:12-16`

```tsx
 12  type Props = {
 13    // Wechselt zum Pokertisch dieser Session (setzt den State in App)
 14    onJoin: (sessionId: string) => void
 15  }
 16
```

**Was macht das?** Props: nur `onJoin`, ein Callback mit der Session-ID.

**Warum so?** Die Startseite wechselt nicht selbst die Ansicht, sondern meldet es `App` (Callback nach
oben).

**Folien** 08/25, 09/36

**Zeilen 17–25** · `client/src/components/HomePage.tsx:17-25`

```tsx
 17  export function HomePage({ onJoin }: Props) {
 18    const { name, setName } = useContext(UserContext)
 19    // Nur Leerzeichen zählen nicht als Name (der Server prüft das auch)
 20    const isNameValid = name.trim() !== ''
 21
 22    const sessions = useQuery<SessionSummary[]>('/api/sessions', { pollMs: 3000 })
 23    const create = useMutation<SessionView>('POST')
 24    const remove = useMutation('DELETE')
 25
```

**Was macht das?** Name aus dem Context lesen und prüfen, ob er mehr als Leerzeichen enthält. Dann die Liste
mit `useQuery` alle 3 Sekunden laden und zwei `useMutation` für Erstellen und Löschen.

**Warum so?** `isNameValid` ist ein abgeleiteter Wert und wird nicht gespeichert. Das Polling zeigt
neue Sessions der anderen ohne Reload.

**Folien** 08/28 (ableiten statt speichern), 09/30 (Polling)

> **Typische Prüfungsfrage:** «Wie kommt die Liste der offenen Sessions auf die Seite?» **Antwort:** `useQuery('/api/sessions', { pollMs: 3000 })` lädt sie sofort und danach alle 3 Sekunden
> mit GET. `sessions.data` enthält die Liste, `sessions.error` eine Fehlermeldung.

**Zeilen 26–33** · `client/src/components/HomePage.tsx:26-33`

```tsx
 26    async function handleCreate() {
 27      const result = await create.send('/api/sessions')
 28      if (result.error !== null) {
 29        return
 30      }
 31      onJoin(result.data.id)
 32    }
 33
```

**Was macht das?** «Neue Session erstellen»: `POST /api/sessions`. Bei Erfolg kommt die neue `SessionView`
zurück, und `onJoin` wechselt mit ihrer ID zum Tisch.

**Warum so?** Die ID vergibt der Server. Bei einem Fehler zeigt `create.error` die Meldung (siehe unten).

**Folien** 02/10 (POST), 09/17 (`async`/`await`)

**Zeilen 34–42** · `client/src/components/HomePage.tsx:34-42`

```tsx
 34    async function handleDelete(session: SessionSummary) {
 35      let question = `Session ${session.id} wirklich löschen?`
 36      // Sind noch Personen am Tisch, warnt die Rückfrage davor
 37      if (session.participantCount === 1) {
 38        question = '1 Person ist noch am Tisch. Trotzdem löschen?'
 39      } else if (session.participantCount > 1) {
 40        question = `${session.participantCount} Personen sind noch am Tisch. Trotzdem löschen?`
 41      }
 42      if (!window.confirm(question)) {
```

**Was macht das?** «Löschen» beginnt mit der Frage. Sitzen noch Personen am Tisch, steht darin, wie viele es
sind, sonst nur «wirklich löschen?».

**Warum so?** Löschen ist jederzeit erlaubt, auch mit Personen am Tisch (so verlangt es die Aufgabe). Die
Warnung schützt vor einem Versehen.

**Folien** 06/8–9 (Template-String)

**Zeilen 43–49** · `client/src/components/HomePage.tsx:43-49`

```tsx
 43        return
 44      }
 45      await remove.send(`/api/sessions/${session.id}`)
 46      // Liste sofort neu laden statt auf den nächsten Poll zu warten
 47      sessions.refetch()
 48    }
 49
```

**Was macht das?** Nachfragen, dann `DELETE /api/sessions/:id` und die Liste sofort neu laden.

**Warum so?** `window.confirm` ist eine eingebaute Browser-Funktion (nicht in den Folien). Bei «Abbrechen»
passiert nichts. `refetch` zeigt das Ergebnis ohne Warten auf den Poll.

**Folien** 02/11 (DELETE)

**Zeilen 50–60** · `client/src/components/HomePage.tsx:50-60`

```tsx
 50    return (
 51      <div className="home-page">
 52        <h1>Gemeinsam schätzen</h1>
 53
 54        <div className="home-page__columns">
 55          <section className="home-page__card home-page__card--start">
 56            <h2>Loslegen</h2>
 57            <label className="home-page__label">
 58              Dein Name
 59              <Input value={name} onChange={setName} placeholder="z. B. Anna" />
 60            </label>
```

**Was macht das?** Überschrift, zwei Spalten, links die Karte «Loslegen» mit dem Namensfeld `Input`.

**Warum so?** Das `label` umschliesst das Feld; so gehört der Text «Dein Name» zum Feld (Klick darauf
setzt den Cursor ins Feld). `onChange={setName}` schreibt direkt in den Context.

**Folien** 04/7 (`input`), 08/41

**Zeilen 61–71** · `client/src/components/HomePage.tsx:61-71`

```tsx
 61            {!isNameValid && (
 62              <p className="home-page__hint">Bitte gib deinen Namen ein.</p>
 63            )}
 64            <button
 65              type="button"
 66              className="button"
 67              disabled={!isNameValid || create.isLoading}
 68              onClick={handleCreate}
 69            >
 70              {create.isLoading ? 'Wird erstellt …' : 'Neue Session erstellen'}
 71            </button>
```

**Was macht das?** Hinweis, solange kein Name da ist, und der Button «Neue Session erstellen». Er ist gesperrt
ohne Namen oder während der Request läuft und zeigt dann «Wird erstellt …».

**Warum so?** Sichtbarer Ladezustand und kein doppeltes Erstellen durch Doppelklick.

**Folien** 08/7 (`&&`), 07/15 (Ternary), 04/9 (`disabled`)

**Zeilen 72–78** · `client/src/components/HomePage.tsx:72-78`

```tsx
 72            {create.error !== null && (
 73              <ErrorMessage
 74                message={`Session konnte nicht erstellt werden: ${create.error}`}
 75              />
 76            )}
 77          </section>
 78
```

**Was macht das?** Ist das Erstellen fehlgeschlagen, erscheint eine rote Meldung mit dem Grund.

**Warum so?** Nie eine leere Seite oder ein stiller Fehler.

**Folien** 08/37

**Zeilen 79–86** · `client/src/components/HomePage.tsx:79-86`

```tsx
 79          <section className="home-page__card">
 80            <h2>Offene Sessions</h2>
 81            {sessions.isLoading && <p>Sessions werden geladen …</p>}
 82            {sessions.error !== null && (
 83              <ErrorMessage
 84                message={`${sessions.error} Neuer Versuch läuft automatisch.`}
 85              />
 86            )}
```

**Was macht das?** Rechte Karte «Offene Sessions»: Ladeanzeige beim ersten Laden und die Fehlermeldung der
Liste mit dem Hinweis, dass es automatisch weiter versucht wird.

**Warum so?** Bei einem Fehler bleibt die alte Liste sichtbar, weil `useQuery` die alten Daten behält.

**Folien** 08/37 (Conditional Rendering)

**Zeilen 87–92** · `client/src/components/HomePage.tsx:87-92`

```tsx
 87            {remove.error !== null && (
 88              <ErrorMessage message={`Löschen fehlgeschlagen: ${remove.error}`} />
 89            )}
 90            {sessions.data !== null && sessions.data.length === 0 && (
 91              <p className="home-page__hint">Noch keine offenen Sessions.</p>
 92            )}
```

**Was macht das?** Fehlermeldung beim Löschen und «Noch keine offenen Sessions» bei leerer Liste.

**Warum so?** Jeder Zustand der Liste hat eine eigene Anzeige, nie eine leere Fläche.

**Zeilen 93–104** · `client/src/components/HomePage.tsx:93-104`

```tsx
 93            {sessions.data !== null && (
 94              <ul className="home-page__sessions">
 95                {sessions.data.map((session) => (
 96                  <li key={session.id} className="session-item">
 97                    <span className="session-item__title">
 98                      Session {session.id}
 99                    </span>
100                    <span className="session-item__meta">
101                      {session.participantCount === 1
102                        ? '1 Person'
103                        : `${session.participantCount} Personen`}
104                    </span>
```

**Was macht das?** Die Liste mit `map`: pro Session ein `<li>` mit `key`, Titel und Anzahl Personen («1 Person»
oder «n Personen»).

**Warum so?** `key` braucht React, um Einträge zwischen zwei Renderings wiederzuerkennen.

**Folien** 08/30–31 (`map` mit `key`)

> **Typische Prüfungsfrage:** «Wozu braucht es das key-Attribut?» **Antwort:** React erkennt damit, welcher Listeneintrag welcher ist, wenn sich die Liste ändert. Wir
> nehmen die eindeutige Session-ID; ohne `key` gibt es eine Warnung in der Konsole.

**Zeilen 105–113** · `client/src/components/HomePage.tsx:105-113`

```tsx
105                    <div className="session-item__actions">
106                      <button
107                        type="button"
108                        className="button"
109                        disabled={!isNameValid || create.isLoading}
110                        onClick={() => onJoin(session.id)}
111                      >
112                        Beitreten
113                      </button>
```

**Was macht das?** Button «Beitreten»: ruft `onJoin` mit der ID der Session auf. Gesperrt ohne Namen
und solange eine Session erstellt wird.

**Warum so?** Der Name ist der Schlüssel beim Beitreten, ohne ihn lehnt der Server ab. Während des
Erstellens käme sonst der Wechsel an den neuen Tisch dazwischen.

**Folien** 08/40 (`onClick`), 08/25

**Zeilen 114–123** · `client/src/components/HomePage.tsx:114-123`

```tsx
114                      <button
115                        type="button"
116                        className="button button--danger"
117                        disabled={remove.isLoading}
118                        onClick={() => handleDelete(session)}
119                      >
120                        Löschen
121                      </button>
122                    </div>
123                  </li>
```

**Was macht das?** Button «Löschen» (rot), gesperrt während ein Löschen läuft.

**Warum so?** Die Arrow Function `() => handleDelete(session)` gibt die Session des Eintrags mit.

**Folien** 06/28–29 (Arrow Functions)

**Zeilen 124–131** · `client/src/components/HomePage.tsx:124-131`

```tsx
124                ))}
125              </ul>
126            )}
127          </section>
128        </div>
129      </div>
130    )
131  }
```

**Was macht das?** Schliessende Tags der Liste, der Karten und der Seite.

**Warum so?** JSX muss genau ein äusseres Element zurückgeben.

**Folien** 08/20

---

## 7. Pokertisch

### `client/src/components/PokerTablePage.tsx`

Die wichtigste Datei. Sie macht vier Dinge: beitreten (Effekt), den Tisch
laden (Polling mit `useQuery`), Aktionen und das Verlassen schicken (`useMutation`) und den Tisch anzeigen.

**Zeilen 1–9** · `client/src/components/PokerTablePage.tsx:1-9`

```tsx
  1  // Der Pokertisch einer Session. Benutzt von App.tsx, sobald eine Session aktiv ist.
  2  // Tritt beim Öffnen bei, lädt den Tisch alle 2 Sekunden neu (Polling) und schickt die
  3  // Aktionen (Karte, Aufdecken, Neue Runde, Deck, Verlassen).
  4  import { useContext, useEffect, useState } from 'react'
  5  import type { DeckId, ParticipantView, SessionView } from '../types/api.ts'
  6  import { request } from '../api/request.ts'
  7  import { useQuery } from '../hooks/useQuery.ts'
  8  import { useMutation } from '../hooks/useMutation.ts'
  9  import { UserContext } from '../context/UserContext.ts'
```

**Was macht das?** Kommentar und Imports der Hooks, Types und Helper.

**Warum so?** `request` brauchen wir direkt, weil das Beitreten in einem Effekt passiert, nicht auf
Klick.

**Folien** 07/12

**Zeilen 10–16** · `client/src/components/PokerTablePage.tsx:10-16`

```tsx
 10  import { CardDeck } from './CardDeck.tsx'
 11  import { DeckSwitcher } from './DeckSwitcher.tsx'
 12  import { ErrorMessage } from './ErrorMessage.tsx'
 13  import { ParticipantSeat } from './ParticipantSeat.tsx'
 14  import { RoundResult } from './RoundResult.tsx'
 15  import './PokerTablePage.css'
 16
```

**Was macht das?** Imports der Kind-Komponenten und der CSS-Datei.

**Warum so?** Der Tisch ist in kleine Komponenten aufgeteilt (Platz, Karten, Deck, Ergebnis).

**Folien** 09/37 (Komponenten unterteilen)

**Zeilen 17–22** · `client/src/components/PokerTablePage.tsx:17-22`

```tsx
 17  type Props = {
 18    sessionId: string
 19    // Zurück zur Startseite (setzt den State in App zurück)
 20    onLeave: () => void
 21  }
 22
```

**Was macht das?** Props: die `sessionId` und `onLeave` für den Weg zurück.

**Warum so?** Die Session-ID kommt per Props von `App` (Pflicht §3.1).

**Folien** 09/36

**Zeilen 23–35** · `client/src/components/PokerTablePage.tsx:23-35`

```tsx
 23  export function PokerTablePage({ sessionId, onLeave }: Props) {
 24    const { name } = useContext(UserContext)
 25    const url = `/api/sessions/${sessionId}`
 26
 27    const [participantId, setParticipantId] = useState<string | null>(null)
 28    const [joinError, setJoinError] = useState<string | null>(null)
 29    // Der Server schickt die eigene Karte erst nach dem Aufdecken. Darum merken wir sie hier.
 30    const [myVote, setMyVote] = useState<string | null>(null)
 31
 32    const session = useQuery<SessionView>(url, { pollMs: 2000 })
 33    const change = useMutation('PUT')
 34    const leave = useMutation('DELETE')
 35
```

**Was macht das?** Name aus dem Context, die Adresse der Session und drei States: eigene `participantId`,
Fehler beim Beitreten und `myVote`. Dann `useQuery` lädt den Tisch alle 2 Sekunden,
`useMutation('PUT')` schickt die Aktionen, `useMutation('DELETE')` das Verlassen.

**Warum so?** `myVote` braucht es, weil der Server die eigene Karte vor dem Aufdecken nicht mitschickt.

**Folien** 08/22, 09/30

**Zeilen 36–41** · `client/src/components/PokerTablePage.tsx:36-41`

```tsx
 36    // Beitreten beim Öffnen (Mount). Verlassen wird beim Klick auf den Button (handleLeave).
 37    // StrictMode startet den Effekt in der Entwicklung zweimal. Beitreten ist auf dem Server
 38    // idempotent (gleicher Name = gleicher Platz), darum sitzen wir trotzdem nur einmal am Tisch.
 39    useEffect(() => {
 40      let ignore = false
 41
```

**Was macht das?** Beginn des Join-Effekts mit dem `ignore`-Flag.

**Warum so?** Die Variable gehört zu genau einem Durchlauf des Effekts.

**Folien** 09/13 (Effekt beim Mount)

**Zeilen 42–49** · `client/src/components/PokerTablePage.tsx:42-49`

```tsx
 42      async function join() {
 43        const joinUrl = `${url}/participants`
 44        const result = await request<ParticipantView>('POST', joinUrl, { name })
 45        // Antwort des ersten (aufgeräumten) Durchlaufs ignorieren:
 46        // Der zweite Durchlauf hat denselben Platz bekommen.
 47        if (ignore) {
 48          return
 49        }
```

**Was macht das?** `join` schickt `POST /api/sessions/:id/participants` mit dem Namen. Ist `ignore` schon
gesetzt, wird die Antwort verworfen.

**Warum so?** Im StrictMode läuft der Effekt zweimal. Beide Requests bekommen denselben Platz (der Server
ist über den Namen idempotent: 201 beim ersten, 200 beim zweiten Mal).

**Folien** 09/3, 09/24 (innere `async`-Funktion)

> **Typische Prüfungsfrage:** «Warum sitzt man trotz StrictMode nur einmal am Tisch?» **Antwort:** StrictMode startet den Effekt zweimal, beide schicken `POST …/participants` mit demselben
> Namen. Der Server gibt beim zweiten Mal denselben Teilnehmer zurück (200 statt 201). Die erste
> Antwort wird wegen `ignore` verworfen.

**Zeilen 50–56** · `client/src/components/PokerTablePage.tsx:50-56`

```tsx
 50        if (result.error !== null) {
 51          setJoinError(result.error)
 52          return
 53        }
 54        setParticipantId(result.data.id)
 55      }
 56
```

**Was macht das?** Bei einem Fehler die Meldung speichern, sonst die eigene ID im State merken.

**Warum so?** Mit der ID finden wir den eigenen Platz, stimmen ab und melden uns wieder ab.

**Zeilen 57–63** · `client/src/components/PokerTablePage.tsx:57-63`

```tsx
 57      join()
 58
 59      return () => {
 60        ignore = true
 61      }
 62    }, [url, name])
 63
```

**Was macht das?** `join()` aufrufen. Das Cleanup setzt nur `ignore`. Dependencies: `url` und `name`.

**Warum so?** Eine Antwort, die nach dem Schliessen ankommt, soll keinen State mehr setzen.

**Folien** 09/15 (Cleanup)

**Zeilen 64–73** · `client/src/components/PokerTablePage.tsx:64-73`

```tsx
 64    // Ohne Platz am Tisch oder ohne geladenen Tisch: Fehlermeldung mit Weg zurück.
 65    // «Session not found.» gilt auch mit geladenem Tisch: Die Session wurde gelöscht
 66    // oder der Server neu gestartet.
 67    let fatalError = joinError
 68    if (session.data === null && session.error !== null) {
 69      fatalError = session.error
 70    }
 71    if (session.error === 'Session not found.') {
 72      fatalError = session.error
 73    }
```

**Was macht das?** Bestimmt einen Fehler, der die ganze Seite betrifft: Beitreten gescheitert, der Tisch konnte
noch nie geladen werden, oder die Session gibt es nicht mehr («Session not found.»). Den Text
schickt der Server (`server/src/routes/sessions.ts`).

**Warum so?** Ein Tisch ohne Session ist nutzlos, auch wenn wir noch alte Daten haben. Bei anderen Fehlern
zeigen wir den alten Tisch mit Meldung weiter.

> **Typische Prüfungsfrage:** «Was passiert, wenn jemand die Session löscht, während ich am Tisch sitze?» **Antwort:** Der nächste Poll bekommt 404 «Session not found.». Statt des Tisches sehe ich die Meldung
> und den Button «Zurück zur Übersicht». Der Name bleibt.

**Zeilen 74–85** · `client/src/components/PokerTablePage.tsx:74-85`

```tsx
 74    if (fatalError !== null) {
 75      return (
 76        <section>
 77          <h1>Session {sessionId}</h1>
 78          <ErrorMessage message={fatalError} />
 79          <button type="button" className="button" onClick={onLeave}>
 80            Zurück zur Übersicht
 81          </button>
 82        </section>
 83      )
 84    }
 85
```

**Was macht das?** In diesem Fall: Überschrift, Meldung und «Zurück zur Übersicht».

**Warum so?** Früher `return` statt einer leeren Seite; der Button ruft `onLeave` auf.

**Folien** 08/7 (früher `return`), 08/37

**Zeilen 86–94** · `client/src/components/PokerTablePage.tsx:86-94`

```tsx
 86    if (participantId === null || session.data === null) {
 87      return (
 88        <section>
 89          <h1>Session {sessionId}</h1>
 90          <p>Tisch wird geladen …</p>
 91        </section>
 92      )
 93    }
 94
```

**Was macht das?** Solange die eigene ID oder der Tisch fehlen: «Tisch wird geladen …».

**Warum so?** Sichtbarer Ladezustand.

**Zeilen 95–105** · `client/src/components/PokerTablePage.tsx:95-105`

```tsx
 95    const { deck, revealed, participants } = session.data
 96    // Der eigene Platz am Tisch
 97    const me = participants.find(
 98      (participant) => participant.id === participantId,
 99    )
100    // Eigene Karte nur markieren, solange der Server für uns «hat gewählt» meldet.
101    // Startet jemand eine neue Runde oder wechselt das Deck, verschwindet die Markierung.
102    let selectedCard: string | null = null
103    if (me !== undefined && me.hasVoted) {
104      selectedCard = myVote
105    }
```

**Was macht das?** Daten aus dem Tisch holen (Destructuring), den eigenen Platz mit `find` suchen. Die eigene
Karte gilt nur als gewählt, solange der Server für uns `hasVoted` meldet.

**Warum so?** Startet jemand eine neue Runde oder wechselt das Deck, meldet der Server `hasVoted: false`,
und die Markierung verschwindet, obwohl `myVote` noch die alte Karte enthält.

**Folien** 07/19 (Destructuring), 06/16 (`find`, `filter`), 08/28

> **Typische Prüfungsfrage:** «Woher weiss der Client, welche Karte man selbst gewählt hat?» **Antwort:** Aus `myVote`, das nach einem erfolgreichen `PUT …/vote` gesetzt wird, denn der Server
> schickt die Stimme vor dem Aufdecken nicht. Markiert wird sie nur, wenn der Server für uns
> `hasVoted: true` meldet.

**Zeilen 106–110** · `client/src/components/PokerTablePage.tsx:106-110`

```tsx
106    // Wie viele haben schon gewählt? Aufdecken geht erst, wenn es alle sind.
107    const voteCount = participants.filter(
108      (participant) => participant.hasVoted,
109    ).length
110
```

**Was macht das?** `voteCount` zählt mit `filter`, wie viele schon eine Karte gewählt haben.

**Warum so?** Daraus entsteht «x von y haben gewählt», und «Karten aufdecken» ist gesperrt, solange
`voteCount` kleiner ist als die Anzahl Personen am Tisch. Die Zahl wird bei jedem Rendern neu berechnet, nicht als State gespeichert.

**Folien** 06/16 (`filter`)

**Zeilen 111–116** · `client/src/components/PokerTablePage.tsx:111-116`

```tsx
111    async function handleCardClick(card: string) {
112      // Ein zweiter Klick auf die gewählte Karte nimmt sie zurück (null)
113      let vote: string | null = card
114      if (card === selectedCard) {
115        vote = null
116      }
```

**Was macht das?** Klick auf eine Karte: Ist es schon die gewählte Karte, wird `null` geschickt (Karte
zurücknehmen).

**Warum so?** Der Server kennt `{ "vote": null }` zum Zurücknehmen.

**Zeilen 117–126** · `client/src/components/PokerTablePage.tsx:117-126`

```tsx
117      const result = await change.send(
118        `${url}/participants/${participantId}/vote`,
119        { vote },
120      )
121      if (result.error === null) {
122        setMyVote(vote)
123      }
124      session.refetch()
125    }
126
```

**Was macht das?** `PUT …/participants/:id/vote` mit `{ vote }`. Bei Erfolg `myVote` setzen, danach den Tisch
sofort neu laden.

**Warum so?** Die Antwort enthält die Karte nicht (verdeckt), darum merken wir sie selbst.

**Folien** 02/11 (PUT)

**Zeilen 127–137** · `client/src/components/PokerTablePage.tsx:127-137`

```tsx
127    // true = aufdecken, false = neue Runde (der Server löscht dann alle Stimmen)
128    async function sendRevealed(value: boolean) {
129      await change.send(`${url}/revealed`, { revealed: value })
130      session.refetch()
131    }
132
133    async function handleDeckChange(newDeck: DeckId) {
134      await change.send(`${url}/deck`, { deck: newDeck })
135      session.refetch()
136    }
137
```

**Was macht das?** `sendRevealed(true)` deckt auf, `sendRevealed(false)` startet eine neue Runde; `handleDeckChange`
wechselt das Deck. Danach jeweils `refetch`.

**Warum so?** Alle drei sind `PUT`, weil der Client einen Wert vollständig setzt.

**Folien** 02/11 (PUT)

**Zeilen 138–147** · `client/src/components/PokerTablePage.tsx:138-147`

```tsx
138    // Zuerst auf dem Server abmelden, dann zurück zur Startseite.
139    // Klappt das Abmelden nicht, bleiben wir hier und zeigen den Fehler.
140    async function handleLeave() {
141      const result = await leave.send(`${url}/participants/${participantId}`)
142      if (result.error !== null) {
143        return
144      }
145      onLeave()
146    }
147
```

**Was macht das?** `handleLeave` schickt `DELETE …/participants/:id`. Nur bei Erfolg ruft es `onLeave()` auf, und
`App` zeigt die Startseite.

**Warum so?** Im Cleanup liefe der Request erst, wenn die Seite schon weg ist; einen Fehler sähe niemand.

**Folien** 02/11 (DELETE), 08/40

> **Typische Prüfungsfrage:** «Wann wird man vom Tisch abgemeldet?» **Antwort:** Beim Klick auf «Verlassen». Der Server entfernt die Person, danach setzt `App` die
> Session-ID auf `null`. Bei einem Reload oder geschlossenen Tab wird nichts geschickt, dann bleibt
> der Platz (Karteileiche); mit demselben Namen bekommt man ihn zurück.

**Zeilen 148–157** · `client/src/components/PokerTablePage.tsx:148-157`

```tsx
148    return (
149      <section className="poker-table-page">
150        <h1>Session {sessionId}</h1>
151
152        <div className="poker-table-page__toolbar">
153          <DeckSwitcher
154            deck={deck}
155            disabled={change.isLoading}
156            onChange={handleDeckChange}
157          />
```

**Was macht das?** Beginn der Anzeige: Überschrift und Werkzeugleiste mit dem `DeckSwitcher`.

**Warum so?** Der `DeckSwitcher` bekommt das Deck und einen Callback; der State bleibt hier (Lifting State
Up).

**Folien** 08/25–27

**Zeilen 158–167** · `client/src/components/PokerTablePage.tsx:158-167`

```tsx
158          <button
159            type="button"
160            className="button button--secondary"
161            disabled={leave.isLoading}
162            onClick={handleLeave}
163          >
164            {leave.isLoading ? 'Wird verlassen …' : 'Verlassen'}
165          </button>
166        </div>
167
```

**Was macht das?** Button «Verlassen»: ruft `handleLeave` auf. Während des Requests ist er gesperrt und zeigt
«Wird verlassen …».

**Warum so?** Sichtbarer Ladezustand, und niemand klickt zweimal.

**Zeilen 168–180** · `client/src/components/PokerTablePage.tsx:168-180`

```tsx
168        {session.error !== null && (
169          <ErrorMessage message={`${session.error} Neuer Versuch läuft …`} />
170        )}
171        {change.error !== null && <ErrorMessage message={change.error} />}
172        {leave.error !== null && (
173          <div>
174            <ErrorMessage message={`Verlassen fehlgeschlagen: ${leave.error}`} />
175            <button type="button" className="button" onClick={onLeave}>
176              Trotzdem zur Übersicht
177            </button>
178          </div>
179        )}
180
```

**Was macht das?** Fehler beim Polling, bei einer Aktion oder beim Verlassen erscheinen über dem Tisch. Scheitert
das Verlassen, gibt es dazu den Button «Trotzdem zur Übersicht».

**Warum so?** Der Tisch bleibt sichtbar und bedienbar, das Polling versucht es weiter. Ist der Server weg,
kommt man trotzdem zur Startseite.

**Folien** 08/7 (`&&`)

**Zeilen 181–190** · `client/src/components/PokerTablePage.tsx:181-190`

```tsx
181        <ul className="poker-table-page__seats">
182          {participants.map((participant) => (
183            <ParticipantSeat
184              key={participant.id}
185              participant={participant}
186              isOwn={participant.id === participantId}
187            />
188          ))}
189        </ul>
190
```

**Was macht das?** Die Plätze mit `map`, pro Person ein `ParticipantSeat` mit `key` und `isOwn`.

**Warum so?** `isOwn` vergleicht die ID, damit der eigene Platz markiert wird.

**Folien** 08/30–31

**Zeilen 191–198** · `client/src/components/PokerTablePage.tsx:191-198`

```tsx
191        <div className="poker-table-page__felt">
192          {revealed ? (
193            <RoundResult participants={participants} deck={deck} />
194          ) : (
195            <p>
196              {voteCount} von {participants.length} haben gewählt
197            </p>
198          )}
```

**Was macht das?** Mitte des Tisches: aufgedeckt → `RoundResult`, sonst «x von y haben gewählt».

**Warum so?** Ternary in JSX; beides wird aus den Daten berechnet.

**Folien** 07/15, 08/37

**Zeilen 199–209** · `client/src/components/PokerTablePage.tsx:199-209`

```tsx
199          <div className="poker-table-page__controls">
200            {!revealed && (
201              <button
202                type="button"
203                className="button"
204                disabled={voteCount < participants.length || change.isLoading}
205                onClick={() => sendRevealed(true)}
206              >
207                Karten aufdecken
208              </button>
209            )}
```

**Was macht das?** «Karten aufdecken», nur vor dem Aufdecken sichtbar und gesperrt, solange nicht alle gewählt
haben oder eine Aktion läuft.

**Warum so?** So sieht niemand Karten, bevor alle geschätzt haben. Der Server prüft das nicht und deckt
nie selbst auf.

**Folien** 04/9 (`disabled`), 08/40

**Zeilen 210–220** · `client/src/components/PokerTablePage.tsx:210-220`

```tsx
210            <button
211              type="button"
212              className="button button--secondary"
213              disabled={change.isLoading}
214              onClick={() => sendRevealed(false)}
215            >
216              Neue Runde
217            </button>
218          </div>
219        </div>
220
```

**Was macht das?** «Neue Runde», immer sichtbar.

**Warum so?** Schickt `revealed: false`; der Server löscht dann alle Stimmen.

**Zeilen 221–229** · `client/src/components/PokerTablePage.tsx:221-229`

```tsx
221        <CardDeck
222          deck={deck}
223          selected={selectedCard}
224          disabled={revealed || change.isLoading}
225          onCardClick={handleCardClick}
226        />
227      </section>
228    )
229  }
```

**Was macht das?** Die eigenen Karten: Deck, markierte Karte, gesperrt nach dem Aufdecken oder während einer
Aktion, und der Callback für den Klick.

**Warum so?** `CardDeck` hat keinen eigenen State; alles kommt per Props.

**Folien** 08/25

---

## 8. Kleine Komponenten am Tisch

Alle vier haben keinen eigenen State. Sie bekommen Daten über Props und melden Klicks über
Callbacks an `PokerTablePage` (Lifting State Up, 08/25–27).

### `client/src/components/ParticipantSeat.tsx`

**Zeilen 1–11** · `client/src/components/ParticipantSeat.tsx:1-11`

```tsx
 1  // Ein Platz am Tisch: kleine Karte und Name. Benutzt von PokerTablePage.
 2  // Vor dem Aufdecken sieht man nur, OB jemand gewählt hat (Rückseite), nicht WAS:
 3  // Der Server schickt die Stimmen erst nach dem Aufdecken mit.
 4  import type { ParticipantView } from '../types/api.ts'
 5  import './ParticipantSeat.css'
 6
 7  type Props = {
 8    participant: ParticipantView
 9    isOwn: boolean
10  }
11
```

**Was macht das?** Kommentar, Imports und Props: die Person und ob es der eigene Platz ist.

**Warum so?** Der Platz zeigt nur an, er ändert nichts.

**Folien** 08/15

**Zeilen 12–20** · `client/src/components/ParticipantSeat.tsx:12-20`

```tsx
12  export function ParticipantSeat({ participant, isOwn }: Props) {
13    let cardClass = 'seat__card seat__card--empty'
14    if (participant.hasVoted) {
15      cardClass = 'seat__card seat__card--covered'
16    }
17    if (participant.vote !== null) {
18      cardClass = 'seat__card seat__card--revealed'
19    }
20
```

**Was macht das?** Wählt die CSS-Klasse der kleinen Karte: leer, verdeckt (hat gewählt) oder aufgedeckt (Wert
vorhanden).

**Warum so?** Vor dem Aufdecken ist `vote` immer `null`, also bleibt die Karte verdeckt. Nach dem
Aufdecken schickt der Server die Werte mit.

**Folien** 08/36 (Conditional Styling)

**Zeilen 21–30** · `client/src/components/ParticipantSeat.tsx:21-30`

```tsx
21    return (
22      <li className={isOwn ? 'seat seat--own' : 'seat'}>
23        <div className={cardClass}>{participant.vote}</div>
24        <span className="seat__name">
25          {participant.name}
26          {isOwn && <span className="seat__badge">Du</span>}
27        </span>
28      </li>
29    )
30  }
```

**Was macht das?** Rendert den Platz: Karte mit Wert (oder leer), Name und beim eigenen Platz das Abzeichen «Du».

**Warum so?** `{participant.vote}` zeigt bei `null` nichts an.

**Folien** 08/18, 08/7 (`&&`)

### `client/src/components/CardDeck.tsx`

**Zeilen 1–11** · `client/src/components/CardDeck.tsx:1-11`

```tsx
 1  // Die eigenen Handkarten unten am Tisch. Benutzt von PokerTablePage.
 2  // Welche Karte markiert ist, bestimmt PokerTablePage (Props).
 3  import type { DeckId } from '../types/api.ts'
 4  import './CardDeck.css'
 5
 6  // Gleiche Karten wie auf dem Server (server/src/decks.ts). Andere Karten lehnt er mit 400 ab.
 7  const CARDS: Record<DeckId, string[]> = {
 8    fibonacci: ['0', '1', '2', '3', '5', '8', '13', '21', '?'],
 9    tshirt: ['XS', 'S', 'M', 'L', 'XL'],
10  }
11
```

**Was macht das?** Kartenlisten der beiden Decks als Objekt `CARDS`, gleich wie im Server in `decks.ts`.

**Warum so?** Der Client muss die Karten kennen, um sie anzuzeigen. Andere Karten lehnt der Server mit
400 ab. `Record` ist nicht in den Folien (Objekt mit festen Schlüsseln).

**Zeilen 12–19** · `client/src/components/CardDeck.tsx:12-19`

```tsx
12  type Props = {
13    deck: DeckId
14    // Eigene Karte, null = keine markiert
15    selected: string | null
16    disabled: boolean
17    onCardClick: (card: string) => void
18  }
19
```

**Was macht das?** Props: Deck, markierte Karte (oder `null`), gesperrt und Callback für den Klick.

**Warum so?** Welche Karte markiert ist, entscheidet `PokerTablePage`.

**Folien** 08/15, 06/14

**Zeilen 20–25** · `client/src/components/CardDeck.tsx:20-25`

```tsx
20  export function CardDeck({ deck, selected, disabled, onCardClick }: Props) {
21    return (
22      <section className="card-deck">
23        <h2 className="card-deck__title">Deine Karten</h2>
24        <div className="card-deck__cards">
25          {CARDS[deck].map((card) => (
```

**Was macht das?** Rahmen mit Überschrift und `map` über die Karten des aktuellen Decks.

**Warum so?** `CARDS[deck]` holt die Liste zum Deck des Servers.

**Folien** 08/30

**Zeilen 26–36** · `client/src/components/CardDeck.tsx:26-36`

```tsx
26            <button
27              key={card}
28              type="button"
29              className={
30                card === selected
31                  ? 'playing-card playing-card--selected'
32                  : 'playing-card'
33              }
34              disabled={disabled}
35              onClick={() => onCardClick(card)}
36            >
```

**Was macht das?** Pro Karte ein echter `<button>` mit `key`. Die markierte Karte bekommt eine zusätzliche Klasse.

**Warum so?** Echte Buttons gehen auch mit der Tastatur. Die Klasse schiebt die Karte nach oben.

**Folien** 08/36 (Conditional Styling)

**Zeilen 37–43** · `client/src/components/CardDeck.tsx:37-43`

```tsx
37              {card}
38            </button>
39          ))}
40        </div>
41      </section>
42    )
43  }
```

**Was macht das?** Gesperrt-Zustand, Klick meldet die Karte nach oben, der Text ist der Kartenwert.

**Warum so?** `() => onCardClick(card)` gibt mit, welche Karte geklickt wurde.

**Folien** 08/40, 08/25

### `client/src/components/DeckSwitcher.tsx`

**Zeilen 1–11** · `client/src/components/DeckSwitcher.tsx:1-11`

```tsx
 1  // Wahl des Decks (Fibonacci oder T-Shirt). Benutzt von PokerTablePage.
 2  // Das Deck gilt für alle am Tisch; ein Wechsel startet auf dem Server eine neue Runde.
 3  import type { DeckId } from '../types/api.ts'
 4  import './DeckSwitcher.css'
 5
 6  type Props = {
 7    deck: DeckId
 8    disabled: boolean
 9    onChange: (deck: DeckId) => void
10  }
11
```

**Was macht das?** Kommentar, Imports und Props: aktuelles Deck, gesperrt und Callback.

**Warum so?** Das Deck ist Server-State und gilt für alle am Tisch.

**Zeilen 12–20** · `client/src/components/DeckSwitcher.tsx:12-20`

```tsx
12  export function DeckSwitcher({ deck, disabled, onChange }: Props) {
13    // Klick auf das aktive Deck schickt keinen Request
14    function choose(newDeck: DeckId) {
15      if (newDeck === deck) {
16        return
17      }
18      onChange(newDeck)
19    }
20
```

**Was macht das?** `choose` ruft `onChange` nur auf, wenn ein anderes Deck gewählt wurde.

**Warum so?** Ein Klick auf das aktive Deck schickt keinen Request. Sonst würde der Server eine neue
Runde starten und alle Stimmen löschen.

**Folien** 08/7 (früher `return`)

**Zeilen 21–31** · `client/src/components/DeckSwitcher.tsx:21-31`

```tsx
21    return (
22      <div className="deck-switcher">
23        <span className="deck-switcher__label">Deck</span>
24        <button
25          type="button"
26          className={deck === 'fibonacci' ? 'button' : 'button button--secondary'}
27          disabled={disabled}
28          onClick={() => choose('fibonacci')}
29        >
30          Fibonacci
31        </button>
```

**Was macht das?** Beschriftung und Button «Fibonacci». Das aktive Deck ist ein gefüllter Button, das andere
ein weisser (`button--secondary`).

**Warum so?** Man sieht sofort, welches Deck gilt.

**Folien** 08/36

**Zeilen 32–39** · `client/src/components/DeckSwitcher.tsx:32-39`

```tsx
32        <button
33          type="button"
34          className={deck === 'tshirt' ? 'button' : 'button button--secondary'}
35          disabled={disabled}
36          onClick={() => choose('tshirt')}
37        >
38          T-Shirt
39        </button>
```

**Was macht das?** Button «T-Shirt», gleich aufgebaut.

**Warum so?** Zwei Buttons sind einfacher als ein Auswahlfeld.

**Zeilen 40–45** · `client/src/components/DeckSwitcher.tsx:40-45`

```tsx
40        <p className="deck-switcher__hint">
41          Ein Wechsel startet für alle eine neue Runde.
42        </p>
43      </div>
44    )
45  }
```

**Was macht das?** Hinweis, dass ein Wechsel für alle eine neue Runde startet.

**Warum so?** Der Server löscht beim Wechsel alle Stimmen, weil sie nicht zum neuen Deck passen.

### `client/src/logic/estimate.ts`

Hier steht die Berechnung des Ergebnisses, getrennt von der Anzeige. Es sind reine Funktionen:
kein React, kein State, gleiche Eingabe ergibt immer dasselbe Resultat.

**Zeilen 1–4** · `client/src/logic/estimate.ts:1-4`

```ts
  1  // Berechnet das Ergebnis einer Runde aus den Stimmen: Durchschnitt, Konsens, Hinweistext.
  2  // Nur reine Funktionen (kein React, kein State). Benutzt von RoundResult.tsx.
  3  import type { DeckId, ParticipantView } from '../types/api.ts'
  4
```

**Was macht das?** Kommentar und Import der Types.

**Warum so?** Rechnen und Anzeigen sind getrennt: Hilfsfunktionen in einer eigenen Datei, mit `export`
und `import` verbunden.

**Folien** 07/8 (Module), 07/26 (Hilfsfunktionen in eigene Dateien)

**Zeilen 5–13** · `client/src/logic/estimate.ts:5-13`

```ts
  5  // T-Shirt-Grössen haben keinen Zahlenwert. Für den Durchschnitt bekommt jede Grösse eine Zahl.
  6  const TSHIRT_SIZES = [
  7    { size: 'XS', value: 1 },
  8    { size: 'S', value: 2 },
  9    { size: 'M', value: 3 },
 10    { size: 'L', value: 5 },
 11    { size: 'XL', value: 8 },
 12  ]
 13
```

**Was macht das?** Jede T-Shirt-Grösse bekommt eine Zahl: XS=1, S=2, M=3, L=5, XL=8.

**Warum so?** Grössen haben keinen Zahlenwert. Die Werte wachsen wie bei Fibonacci, weil grosse Aufgaben
unsicherer sind.

**Zeilen 14–22** · `client/src/logic/estimate.ts:14-22`

```ts
 14  // Zahlenwert einer Karte, oder null für Karten ohne Zahl ("?")
 15  function toNumber(card: string, deck: DeckId): number | null {
 16    if (deck === 'tshirt') {
 17      const tshirt = TSHIRT_SIZES.find((t) => t.size === card)
 18      if (tshirt === undefined) {
 19        return null
 20      }
 21      return tshirt.value
 22    }
```

**Was macht das?** `toNumber` für T-Shirts: die Grösse mit `find` suchen und ihre Zahl zurückgeben.

**Warum so?** `find` gibt `undefined`, wenn nichts passt; dann `null`.

**Folien** 06/16 (`find`)

**Zeilen 23–28** · `client/src/logic/estimate.ts:23-28`

```ts
 23    if (card === '?') {
 24      return null
 25    }
 26    return Number(card)
 27  }
 28
```

**Was macht das?** Für Fibonacci: «?» ergibt `null`, jede andere Karte wird mit `Number(card)` zur Zahl.

**Warum so?** «?» ist die einzige Karte ohne Zahl und zählt nicht zum Durchschnitt.

**Folien** 06/10 (`Number`)

**Zeilen 29–36** · `client/src/logic/estimate.ts:29-36`

```ts
 29  // Abstand zwischen zwei Zahlen, immer positiv (z. B. 3 und 4.5 -> 1.5)
 30  function distance(a: number, b: number): number {
 31    if (a > b) {
 32      return a - b
 33    }
 34    return b - a
 35  }
 36
```

**Was macht das?** `distance` gibt den Abstand zwischen zwei Zahlen zurück, immer positiv: die grössere minus
die kleinere.

**Warum so?** `closestSize` vergleicht Abstände. `Math.abs` wäre kürzer, steht aber nicht in den
Folien; mit `if` und Minus kann man es in einem Satz erklären.

**Folien** 06/28–30 (`function`, Rückgabetyp), 06/35 (`if`)

**Zeilen 37–48** · `client/src/logic/estimate.ts:37-48`

```ts
 37  // Die Grösse, deren Zahl am nächsten beim Durchschnitt liegt. Bei Gleichstand
 38  // (z. B. 4 zwischen M=3 und L=5) gewinnt die grössere: Aufrunden ist beim Schätzen sicherer.
 39  function closestSize(average: number): string {
 40    let best = TSHIRT_SIZES[0]
 41    for (const tshirt of TSHIRT_SIZES) {
 42      if (distance(tshirt.value, average) <= distance(best.value, average)) {
 43        best = tshirt
 44      }
 45    }
 46    return best.size
 47  }
 48
```

**Was macht das?** `closestSize` sucht die Grösse, deren Zahl am nächsten beim Durchschnitt liegt. Wegen `<=`
gewinnt bei gleichem Abstand die später geprüfte, also grössere Grösse.

**Warum so?** Bei Gleichstand aufrunden ist beim Schätzen vorsichtiger.

**Folien** 06/15 (`for … of`)

> **Typische Prüfungsfrage:** «Wie berechnet ihr den Durchschnitt bei T-Shirt-Grössen?» **Antwort:** Jede Grösse hat eine Zahl (1, 2, 3, 5, 8). Wir rechnen den Durchschnitt und zeigen die
> Grösse mit der nächsten Zahl. Bei Gleichstand, z. B. 4 zwischen M=3 und L=5, nehmen wir wegen
> `<=` die grössere, also L.

**Zeilen 49–59** · `client/src/logic/estimate.ts:49-59`

```ts
 49  type Estimate = {
 50    // Alle abgegebenen Karten
 51    votes: string[]
 52    // Nur die Karten mit Zahlenwert (ohne "?")
 53    numbers: number[]
 54    consensus: boolean
 55    averageText: string
 56    // Leer, wenn es nichts zu erklären gibt
 57    tshirtNote: string
 58  }
 59
```

**Was macht das?** Der Type des Resultats: alle Karten, nur die Zahlen, Konsens, Durchschnitt als Text und der
Satz zum Nachrechnen.

**Warum so?** Eine Funktion gibt nur einen Wert zurück. Mit einem Objekt bekommt `RoundResult` alles auf
einmal.

**Zeilen 60–65** · `client/src/logic/estimate.ts:60-65`

```ts
 60  export function calculateEstimate(
 61    participants: ParticipantView[],
 62    deck: DeckId,
 63  ): Estimate {
 64    const votes: string[] = []
 65    const numbers: number[] = []
```

**Was macht das?** `calculateEstimate` bekommt die Personen (nach dem Aufdecken mit Karten) und das Deck. Sie
ist die einzige Funktion mit `export`.

**Warum so?** Die anderen Funktionen braucht nur diese Datei.

**Folien** 07/9–10 (`export`)

**Zeilen 66–75** · `client/src/logic/estimate.ts:66-75`

```ts
 66    for (const participant of participants) {
 67      if (participant.vote !== null) {
 68        votes.push(participant.vote)
 69        const value = toNumber(participant.vote, deck)
 70        if (value !== null) {
 71          numbers.push(value)
 72        }
 73      }
 74    }
 75
```

**Was macht das?** Sammelt in einer Schleife alle Stimmen in `votes` und alle Zahlenwerte in `numbers`.

**Warum so?** Für die Anzahl Stimmen zählt jede Karte, für den Durchschnitt nur Karten mit Zahl. Es sind
neue Arrays; die Props werden nicht verändert.

**Folien** 06/15

> **Typische Prüfungsfrage:** «Warum eine Schleife und nicht `filter`, `map` und `reduce`?» **Antwort:** Wir lesen die Stimmen einmal durch und sammeln Stimmen und Zahlen gleichzeitig. So kann
> man Zeile für Zeile folgen.

**Zeilen 76–83** · `client/src/logic/estimate.ts:76-83`

```ts
 76    // Konsens: mindestens zwei Personen, alle haben gewählt, und alle Stimmen sind gleich
 77    let consensus = votes.length >= 2 && votes.length === participants.length
 78    for (const vote of votes) {
 79      if (vote !== votes[0]) {
 80        consensus = false
 81      }
 82    }
 83
```

**Was macht das?** Konsens: mindestens zwei Stimmen, gleich viele Stimmen wie Personen am Tisch, und alle sind
gleich wie die erste.

**Warum so?** Die Meldung heisst «Alle haben X gewählt». Fehlt eine Stimme, wäre das falsch.

**Zeilen 84–93** · `client/src/logic/estimate.ts:84-93`

```ts
 84    // Durchschnitt auf eine Nachkommastelle, z. B. 4.333 -> 4.3. Ohne Zahl: Strich.
 85    let averageText = '–'
 86    let tshirtNote = ''
 87    if (numbers.length > 0) {
 88      let sum = 0
 89      for (const value of numbers) {
 90        sum = sum + value
 91      }
 92      const average = Math.round((sum / numbers.length) * 10) / 10
 93      averageText = average.toString()
```

**Was macht das?** Ohne Zahlen bleibt der Durchschnitt «–». Sonst Summe bilden, teilen, auf eine Nachkommastelle
runden und in Text umwandeln.

**Warum so?** Nicht durch 0 teilen, wenn alle «?» gewählt haben. `Math.round(x * 10) / 10` macht aus
4.333 die Zahl 4.3.

**Folien** 09/8 (`Math.round`), 06/10 (`toString`)

**Zeilen 94–100** · `client/src/logic/estimate.ts:94-100`

```ts
 94      if (deck === 'tshirt') {
 95        averageText = closestSize(average)
 96        // Erklärung zum Nachrechnen (gleiche Zahlen wie in TSHIRT_SIZES oben)
 97        tshirtNote = `Grössen als Zahlen: XS=1, S=2, M=3, L=5, XL=8. Durchschnitt ${average} ergibt ${averageText}.`
 98      }
 99    }
100
```

**Was macht das?** Bei T-Shirts die nächste Grösse als Text und ein Satz zum Nachrechnen, z. B. «Durchschnitt 4
ergibt L».

**Warum so?** Den Satz gibt es nur bei T-Shirts; sonst bleibt `tshirtNote` leer. `${…}` setzt die Werte
in den Text ein.

**Folien** 06/8–9 (Template-String)

**Zeilen 101–102** · `client/src/logic/estimate.ts:101-102`

```ts
101    return { votes, numbers, consensus, averageText, tshirtNote }
102  }
```

**Was macht das?** Gibt alle Resultate als ein Objekt zurück.

**Warum so?** `{ votes, numbers }` ist die Kurzform von `{ votes: votes, numbers: numbers }`.

### `client/src/components/RoundResult.tsx`

**Zeilen 1–7** · `client/src/components/RoundResult.tsx:1-7`

```tsx
 1  // Ergebnis nach dem Aufdecken: Konsens, Durchschnitt und Anzahl Stimmen. Benutzt von
 2  // PokerTablePage. Zeigt nur an, gerechnet wird in logic/estimate.ts. Das passiert bei jedem
 3  // Rendern neu (kein eigener State), der Server liefert nur die Karten.
 4  import type { DeckId, ParticipantView } from '../types/api.ts'
 5  import { calculateEstimate } from '../logic/estimate.ts'
 6  import './RoundResult.css'
 7
```

**Was macht das?** Kommentar und Imports, darunter `calculateEstimate` aus `logic/estimate.ts`.

**Warum so?** Die Komponente zeigt nur an; gerechnet wird in der eigenen Datei.

**Folien** 07/8

**Zeilen 8–12** · `client/src/components/RoundResult.tsx:8-12`

```tsx
 8  type Props = {
 9    participants: ParticipantView[]
10    deck: DeckId
11  }
12
```

**Was macht das?** Props: die Personen (nach dem Aufdecken mit Karten) und das Deck.

**Warum so?** Mehr braucht die Berechnung nicht.

**Zeilen 13–16** · `client/src/components/RoundResult.tsx:13-16`

```tsx
13  export function RoundResult({ participants, deck }: Props) {
14    const { votes, numbers, consensus, averageText, tshirtNote } =
15      calculateEstimate(participants, deck)
16
```

**Was macht das?** Ruft `calculateEstimate` auf und nimmt die Werte mit Destructuring aus dem Objekt.

**Warum so?** Das Ergebnis wird bei jedem Rendern berechnet, nicht als State gespeichert. So kann es nie
veraltet sein.

**Folien** 08/28

> **Typische Prüfungsfrage:** «Warum ist der Durchschnitt kein State?» **Antwort:** Er lässt sich jederzeit aus den Stimmen berechnen. Als State müssten wir ihn bei jeder
> Änderung selbst nachführen.

**Zeilen 17–23** · `client/src/components/RoundResult.tsx:17-23`

```tsx
17    return (
18      <div className="round-result">
19        {consensus && (
20          <p className="round-result__consensus">
21            Konsens! Alle haben {votes[0]} gewählt.
22          </p>
23        )}
```

**Was macht das?** Bei Konsens eine hervorgehobene Meldung.

**Warum so?** Das Team sieht sofort, dass es sich einig ist.

**Folien** 08/7 (`&&`)

**Zeilen 24–33** · `client/src/components/RoundResult.tsx:24-33`

```tsx
24        <div className="round-result__figures">
25          <div className="round-result__figure">
26            <span className="round-result__label">Durchschnitt</span>
27            <span className="round-result__average">{averageText}</span>
28          </div>
29          <div className="round-result__figure">
30            <span className="round-result__label">Stimmen</span>
31            <span className="round-result__count">{votes.length}</span>
32          </div>
33        </div>
```

**Was macht das?** Durchschnitt und Anzahl Stimmen, je mit Beschriftung und Wert.

**Warum so?** Zwei gleich aufgebaute Blöcke nebeneinander; die Anordnung macht das CSS mit Flexbox.

**Zeilen 34–40** · `client/src/components/RoundResult.tsx:34-40`

```tsx
34        {tshirtNote !== '' && <p className="round-result__note">{tshirtNote}</p>}
35        {votes.length > numbers.length && (
36          <p className="round-result__note">«?» zählt nicht zum Durchschnitt.</p>
37        )}
38      </div>
39    )
40  }
```

**Was macht das?** Bei T-Shirts der Satz zum Nachrechnen (nur wenn `tshirtNote` nicht leer ist); gab es «?»,
ein Hinweis, dass es nicht zählt.

**Warum so?** Man soll das Ergebnis nachvollziehen können.

---

## 9. CSS

Die CSS-Dateien erklären wir nicht Zeile für Zeile. Wichtig sind diese Regeln:

- **Eine CSS-Datei pro Komponente** (08/19): `HomePage.tsx` importiert `HomePage.css` usw. Die
  Klassen beginnen mit dem Namen der Komponente, z. B. `poker-table-page__felt`.
- **Mobile First** mit einem Breakpoint: Die Grundregeln gelten fürs Handy, `@media (min-width:
  768px)` ergänzt die Regeln ab Tablet-Breite (05/7). Die Folien zeigen `max-width`; `min-width`
  hält die Handy-Regeln einfach.
- **Box-Modell:** `client/src/index.css:13-18` setzt `box-sizing: border-box` für alle Elemente
  (aus der Vorlage). Dann enthält `width` auch Padding und Rahmen, und nichts läuft über (04/19).

| Datei | Was sie macht |
| --- | --- |
| `client/src/index.css` | Global: Box-Modell, Schrift, Überschriften, Fokusrahmen, Buttons (`.button`, `.button--secondary`, `.button--danger`), Eingabefeld `.input` |
| `client/src/components/App.css` | Kopfzeile, Inhalt max. 1040 px breit und zentriert, ab 768 px mehr Rand |
| `client/src/components/HomePage.css` | Startseite: auf dem Handy eine Spalte, ab 768 px zwei Spalten mit **CSS Grid** |
| `client/src/components/PokerTablePage.css` | Tisch mit **Flexbox**: Plätze auf dem Handy untereinander, ab 768 px nebeneinander; blauer, ab 768 px ovaler Tisch |
| `client/src/components/ParticipantSeat.css` | Platz: Karte leer, verdeckt oder aufgedeckt; eigener Platz mit farbigem Rahmen |
| `client/src/components/CardDeck.css` | Handkarten, die umbrechen; gewählte Karte rutscht nach oben |
| `client/src/components/DeckSwitcher.css` | Deck-Buttons in einer Reihe, Hinweis darunter |
| `client/src/components/RoundResult.css` | Ergebnis in der Tischmitte, Konsens gelb hervorgehoben |
| `client/src/components/ErrorMessage.css` | Rote Fehlermeldung |

**Die wichtigsten Stellen**

- Grid der Startseite: `client/src/components/HomePage.css:10-13` (eine Spalte) und
  `client/src/components/HomePage.css:92-95` (`grid-template-columns: 2fr 3fr` ab 768 px): Die
  rechte Spalte ist anderthalbmal so breit wie die linke (05/18–21).
- Flexbox am Tisch: `client/src/components/PokerTablePage.css:23-29` (Plätze untereinander mit
  `flex-direction: column`) und `client/src/components/PokerTablePage.css:83-100` (ab 768 px
  `flex-direction: row` mit `flex-wrap`, Tisch mit `border-radius: 999px` als Oval) (04/24–35).
- Gewählte Karte: `client/src/components/CardDeck.css:45-50` schiebt sie mit `position:
  relative` und `top: -8px` nach oben (04/22).
- Verdeckte Karten: `client/src/components/ParticipantSeat.css:31-46` (drei Klassen `--empty`,
  `--covered`, `--revealed`). Der Wert der anderen steht vor dem Aufdecken nicht einmal im HTML.

---

## 10. Übersicht: alle erklärten Dateien

Jede Zeile dieser Dateien steht oben in genau einem Block. Das Skript bricht ab, wenn eine Zeile
fehlt oder doppelt erklärt ist, und `--check` meldet, sobald sich der Code geändert hat.

| Datei | Zeilen | Blöcke |
| --- | ---: | ---: |
| `client/index.html` | 13 | 2 |
| `client/src/main.tsx` | 19 | 2 |
| `client/src/context/UserContext.ts` | 15 | 2 |
| `client/src/hooks/useLocalStorage.ts` | 29 | 3 |
| `client/src/components/UserProvider.tsx` | 23 | 2 |
| `client/src/components/App.tsx` | 31 | 3 |
| `client/src/types/api.ts` | 23 | 3 |
| `client/src/api/request.ts` | 58 | 6 |
| `client/src/hooks/useQuery.ts` | 58 | 6 |
| `client/src/hooks/useMutation.ts` | 27 | 2 |
| `client/src/components/Input.tsx` | 17 | 2 |
| `client/src/components/ErrorMessage.tsx` | 15 | 2 |
| `client/src/components/HomePage.tsx` | 131 | 15 |
| `client/src/components/PokerTablePage.tsx` | 229 | 25 |
| `client/src/components/ParticipantSeat.tsx` | 30 | 3 |
| `client/src/components/CardDeck.tsx` | 43 | 5 |
| `client/src/components/DeckSwitcher.tsx` | 45 | 5 |
| `client/src/logic/estimate.ts` | 102 | 13 |
| `client/src/components/RoundResult.tsx` | 40 | 6 |
| **Summe** | **948** | **107** |

**Zum Üben:** Eine zufällige Zeile aus einer Datei wählen, im Editor öffnen und ohne Nachlesen
erklären: Was macht sie, warum steht sie da? Erst dann vergleichen.
