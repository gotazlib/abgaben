# Teil 00 – Ordnerstruktur und Konfiguration

Dieser Teil zeigt, welche Datei wo liegt und wozu sie da ist, woher sie stammt (Vorlage des
Dozenten oder von uns) und was bei `pnpm dev` passiert. Die Code-Ausschnitte liest das Skript
`docs/fachgespraech/tools/client_zeilen.py` aus den echten Dateien, die Zeilennummern stimmen darum.

**Inhalt**

1. [Das Wichtigste in drei Sätzen](#1-das-wichtigste-in-drei-sätzen)
2. [Der Verzeichnisbaum](#2-der-verzeichnisbaum)
3. [Jede Datei erklärt](#3-jede-datei-erklärt)
4. [Konfiguration kurz erklärt](#4-konfiguration-kurz-erklärt)
5. [Was passiert bei pnpm install, dev, lint?](#5-was-passiert-bei-pnpm-install-dev-lint)

---

## 1. Das Wichtigste in drei Sätzen

1. Im Projektordner liegen **zwei eigene Projekte**: `client/` (React-App mit Vite) und `server/`
   (Express-API). Jedes hat ein eigenes `package.json` (Folie 03/10), darum braucht es zum
   Entwickeln **zwei Terminals**.
2. `server/` ist die **Server-Vorlage des Dozenten, unverändert**. `client/` ist die
   **Projektvorlage «scrum-poker-hwz»** (Folie 07/4), ergänzt um unseren Code in `src/` und um die
   **Helper des Dozenten** (`request.ts`, `useQuery.ts`, `useMutation.ts`, `Input.tsx`, `api.ts`).
3. Der Browser öffnet `http://localhost:5173` (Vite). Anfragen an `/api/…` leitet Vite per
   **Proxy** an `http://localhost:3000` weiter (Express). Der Browser spricht nur mit einer
   Adresse, darum braucht es kein CORS.

---

## 2. Der Verzeichnisbaum

So liegt der Projektordner im Git. Nicht im Baum sind Ordner, die beim Arbeiten entstehen und
ignoriert werden: `node_modules/` (`pnpm install`), `client/dist/` (`pnpm build`) und das
Abgabe-ZIP. Die Ordner mit Doku-Werkzeugen sind zusammengefasst.

```text
scrum-poker/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── request.ts
│   │   ├── components/
│   │   │   ├── App.css
│   │   │   ├── App.tsx
│   │   │   ├── CardDeck.css
│   │   │   ├── CardDeck.tsx
│   │   │   ├── DeckSwitcher.css
│   │   │   ├── DeckSwitcher.tsx
│   │   │   ├── ErrorMessage.css
│   │   │   ├── ErrorMessage.tsx
│   │   │   ├── HomePage.css
│   │   │   ├── HomePage.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── ParticipantSeat.css
│   │   │   ├── ParticipantSeat.tsx
│   │   │   ├── PokerTablePage.css
│   │   │   ├── PokerTablePage.tsx
│   │   │   ├── RoundResult.css
│   │   │   ├── RoundResult.tsx
│   │   │   └── UserProvider.tsx
│   │   ├── context/
│   │   │   └── UserContext.ts
│   │   ├── hooks/
│   │   │   ├── useLocalStorage.ts
│   │   │   ├── useMutation.ts
│   │   │   └── useQuery.ts
│   │   ├── logic/
│   │   │   └── estimate.ts
│   │   ├── types/
│   │   │   └── api.ts
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── .prettierignore
│   ├── .prettierrc
│   ├── index.html
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── deploy/   (Inhalt zusammengefasst)
├── docs/   (Inhalt zusammengefasst)
├── scripts/   (Inhalt zusammengefasst)
├── server/
│   ├── .vscode/
│   │   └── extensions.json
│   ├── src/
│   │   ├── routes/
│   │   │   └── sessions.ts
│   │   ├── decks.ts
│   │   ├── server.ts
│   │   ├── store.ts
│   │   ├── types.ts
│   │   └── views.ts
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── .prettierignore
│   ├── .prettierrc
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── README.md
│   ├── requests.http
│   └── tsconfig.json
├── .gitattributes
├── .gitignore
├── DOKUMENTATION.docx
├── DOKUMENTATION.html
├── DOKUMENTATION.md
├── DOKUMENTATION.pdf
└── README.md
```

Neben `scrum-poker/` liegen im privaten Repo noch `../kursmaterial/` (Folien und Vorlagen des
Dozenten) und `../abnahme-e2e/` (private Browser-Tests). Beide gehören nicht zur Abgabe.

---

## 3. Jede Datei erklärt

«Vorlage» = vom Dozenten übernommen, «Helper» = Helper-Dateien des Dozenten, «wir» = von uns
geschrieben.

### 3.1 Projektordner

| Pfad | Wozu? | Herkunft |
| --- | --- | --- |
| `README.md` | Kurzanleitung: was die App ist, Start mit zwei Terminals, Befehle | wir |
| `.gitignore` | Was nicht ins Git gehört: `node_modules/`, `dist/`, das Abgabe-ZIP | wir |
| `.gitattributes` | `git archive` lässt damit `deploy/` aus dem Abgabe-ZIP weg | wir |
| `DOKUMENTATION.md` | Projektdokumentation (Quelle) | wir |
| `DOKUMENTATION.pdf`, `DOKUMENTATION.html`, `DOKUMENTATION.docx` | Dieselbe Doku als PDF, HTML und Word, erzeugt aus der `.md` | wir (erzeugt) |
| `docs/` | Spickzettel fürs Fachgespräch, Screenshots, interne Checklisten, dieses Lernmaterial | wir |
| `scripts/` | Doku bauen (PDF, HTML, Word), Abgabe-ZIP, Prüfung der `Datei:Zeile`-Verweise | wir |
| `deploy/` | Betrieb auf einem Linux-Server (nicht in der Abgabe) | wir |

### 3.2 `client/` – die React-App

| Pfad | Wozu? | Herkunft |
| --- | --- | --- |
| `client/` | Die Oberfläche im Browser | Vorlage |
| `client/package.json` | Name, Scripts (`dev`, `build`, `lint`, `format`), Abhängigkeiten | Vorlage (nur `name` geändert) |
| `client/pnpm-lock.yaml` | Genaue Versionen aller Pakete, damit alle dasselbe installieren | Vorlage |
| `client/index.html` | Die eine HTML-Seite mit `<div id="root">`, in die React rendert | Vorlage |
| `client/vite.config.ts` | Vite mit React-Plugin und Proxy `/api` → Port 3000 | Vorlage |
| `client/tsconfig.json` | Verweist auf die beiden anderen tsconfig-Dateien | Vorlage |
| `client/tsconfig.app.json` | TypeScript-Regeln für `src/` (Browser-Code) | Vorlage |
| `client/tsconfig.node.json` | TypeScript-Regeln für `vite.config.ts` (läuft in Node) | Vorlage |
| `client/.oxlintrc.json` | Regeln für `pnpm lint`, u. a. die Hook-Regeln von React | Vorlage |
| `client/.prettierrc` | Prettier: ohne Strichpunkte, einfache Anführungszeichen | Vorlage |
| `client/.prettierignore` | Was Prettier nicht formatiert | Vorlage |
| `client/.gitignore` | Was im Client nicht ins Git gehört | Vorlage |
| `client/public/` | Dateien, die Vite unverändert ausliefert | Vorlage |
| `client/public/favicon.svg` | Symbol im Browser-Tab (zwei Karten) | wir |
| `client/src/` | Unser Code (siehe Teil 01) | wir + Helper |
| `client/src/main.tsx` | Startpunkt: `StrictMode`, `UserProvider`, `App` | Vorlage, von uns ergänzt |
| `client/src/index.css` | Globale Styles: Box-Modell, Schrift, Buttons, Eingabefeld | Vorlage, von uns ergänzt |
| `client/src/api/` | Ordner für den Server-Zugriff | Helper |
| `client/src/api/request.ts` | Eine Funktion `request()` für alle Requests, wirft nie | Helper |
| `client/src/hooks/` | Eigene Hooks | Vorlage (Ordner) |
| `client/src/hooks/useQuery.ts` | Laden mit GET, optional Polling, `refetch()` | Helper |
| `client/src/hooks/useMutation.ts` | Ändern auf Klick (POST, PUT, DELETE) | Helper |
| `client/src/hooks/useLocalStorage.ts` | Text-State, der im `localStorage` gespeichert wird | wir (Hooks-Übung 09/32) |
| `client/src/context/` | Ordner für den Context | wir |
| `client/src/context/UserContext.ts` | Context für den Namen | wir |
| `client/src/types/` | Types | Vorlage (Ordner) |
| `client/src/types/api.ts` | Types der Server-Antworten (`SessionView` usw.) | Helper |
| `client/src/logic/` | Ordner für reine Berechnungen ohne React | wir |
| `client/src/logic/estimate.ts` | Berechnet Durchschnitt und Konsens aus den Stimmen | wir |
| `client/src/components/` | Alle Komponenten, jede mit eigener CSS-Datei | wir + Helper |
| `client/src/components/App.tsx` | Wurzel: Kopfzeile, Ansichtswechsel Startseite ↔ Tisch | Vorlage, von uns ergänzt |
| `client/src/components/App.css` | Kopfzeile und Seitenrand | Vorlage, von uns ergänzt |
| `client/src/components/UserProvider.tsx` | Stellt den Namen über den Context bereit | wir |
| `client/src/components/HomePage.tsx` | Startseite: Name, Session erstellen, Liste, Löschen | wir |
| `client/src/components/HomePage.css` | Layout der Startseite (Grid) | wir |
| `client/src/components/Input.tsx` | Eingabefeld, gibt den Text direkt weiter | Helper |
| `client/src/components/PokerTablePage.tsx` | Pokertisch: Beitreten, Polling, Aktionen | wir |
| `client/src/components/PokerTablePage.css` | Layout des Tisches (Flexbox, ovaler Tisch) | wir |
| `client/src/components/ParticipantSeat.tsx` | Ein Platz am Tisch | wir |
| `client/src/components/ParticipantSeat.css` | Platz mit kleiner Karte | wir |
| `client/src/components/CardDeck.tsx` | Die eigenen Handkarten | wir |
| `client/src/components/CardDeck.css` | Handkarten, gewählte Karte | wir |
| `client/src/components/DeckSwitcher.tsx` | Buttons Fibonacci / T-Shirt | wir |
| `client/src/components/DeckSwitcher.css` | Anordnung der Deck-Buttons | wir |
| `client/src/components/RoundResult.tsx` | Zeigt das Ergebnis an: Durchschnitt, Konsens | wir |
| `client/src/components/RoundResult.css` | Ergebnis in der Tischmitte | wir |
| `client/src/components/ErrorMessage.tsx` | Rote Fehlermeldung | wir |
| `client/src/components/ErrorMessage.css` | Farben der Fehlermeldung | wir |

### 3.3 `server/` – die Server-Vorlage (unverändert)

Im Fachgespräch erklären wir, welche Routen der Client aufruft (Teil 02). Den Server haben wir
**nicht verändert**.

| Pfad | Wozu? |
| --- | --- |
| `server/` | Die Express-API, läuft auf Port 3000 |
| `server/README.md` | Anleitung der Vorlage mit der API-Tabelle |
| `server/package.json` | Scripts `dev` (`node --watch src/server.ts`), `start`, `typecheck`, `lint`, `format` |
| `server/pnpm-lock.yaml` | Genaue Paketversionen |
| `server/tsconfig.json` | TypeScript-Regeln (Node führt `.ts` direkt aus, kein Build) |
| `server/.oxlintrc.json` | Lint-Regeln |
| `server/.prettierrc` | Prettier-Einstellungen wie im Client |
| `server/.prettierignore` | Was Prettier nicht formatiert |
| `server/.gitignore` | Was im Server nicht ins Git gehört |
| `server/.vscode/` | Einstellungen für VS Code |
| `server/.vscode/extensions.json` | Empfohlene Erweiterungen (Oxc, Prettier, REST Client) |
| `server/requests.http` | Beispiel-Requests für alle Routen (VS Code «REST Client») |
| `server/src/` | Code des Servers |
| `server/src/server.ts` | Startet Express, JSON-Parser, 404- und Fehler-Handler |
| `server/src/types.ts` | Types der gespeicherten Daten und der Antworten |
| `server/src/decks.ts` | Kartenlisten der Decks und `isDeckId` |
| `server/src/store.ts` | Speicher (`Map`) und kleine Helfer |
| `server/src/views.ts` | Macht aus gespeicherten Daten Antworten und verdeckt die Stimmen |
| `server/src/routes/` | Ordner der Routen |
| `server/src/routes/sessions.ts` | Alle Routen unter `/api/sessions` |

---

## 4. Konfiguration kurz erklärt

**Scripts des Clients** (`pnpm <name>` führt sie aus):

`client/package.json:10-17`

```json
10    "scripts": {
11      "dev": "vite",
12      "build": "tsc -b && vite build",
13      "lint": "oxlint",
14      "preview": "vite preview",
15      "format": "prettier --write .",
16      "format:check": "prettier --check ."
17    },
```

`dev` startet den Vite-Dev-Server mit Hot Reload. `build` prüft zuerst die Types (`tsc -b`) und
baut dann nach `dist/`. `lint` ist oxlint, `format`/`format:check` ist Prettier. Abhängigkeiten
sind nur `react` und `react-dom`; alles andere sind Werkzeuge (`devDependencies`). Es gibt keine
zusätzlichen Libraries (Folie 09/37).

**Proxy in Vite:**

`client/vite.config.ts:5-14`

```ts
 5  export default defineConfig({
 6    plugins: [react()],
 7    server: {
 8      // Leitet alle Requests auf /api an das Backend weiter (Express, Port 3000).
 9      // Im Client daher immer relativ fetchen: fetch('/api/sessions')
10      proxy: {
11        '/api': 'http://localhost:3000',
12      },
13    },
14  })
```

Alles, was mit `/api` beginnt, schickt Vite an den Express-Server auf Port 3000 weiter. Darum ruft
der Client nur relative Adressen wie `/api/sessions` auf. Der Port ist hier fest: Der Server muss
auf 3000 laufen.

**TypeScript:** `client/tsconfig.app.json` gilt für `src/`. TypeScript 6 prüft standardmässig
streng (`strict`). `noUnusedLocals` meldet unbenutzte Variablen, `allowImportingTsExtensions`
erlaubt Imports mit Endung `.tsx`, `noEmit` heisst: `tsc` prüft nur, das Übersetzen macht Vite.

**Lint-Regeln (oxlint):**

`client/.oxlintrc.json:1-9`

```json
1  {
2    "$schema": "./node_modules/oxlint/configuration_schema.json",
3    "plugins": ["react", "typescript", "oxc"],
4    "rules": {
5      "react/rules-of-hooks": "error",
6      "react/exhaustive-deps": "warn",
7      "react/only-export-components": ["warn", { "allowConstantExport": true }]
8    }
9  }
```

`rules-of-hooks` verbietet Hooks in `if` oder Schleifen, `exhaustive-deps` warnt, wenn im
`useEffect` eine Dependency fehlt (Folie 09/11–12: «Linter-Hinweise nicht ignorieren»).

---

## 5. Was passiert bei pnpm install, dev, lint?

| Befehl | Was passiert |
| --- | --- |
| `pnpm install` | lädt die Pakete aus `pnpm-lock.yaml` nach `node_modules/` (pro Projekt einmal) |
| `pnpm dev` in `server/` | `node --watch src/server.ts`: Node führt TypeScript direkt aus und startet bei jeder Änderung neu. Alle Sessions sind danach weg (nur im Arbeitsspeicher). |
| `pnpm dev` in `client/` | Vite startet auf Port 5173, übersetzt `.tsx` beim Laden und lädt bei Änderungen nach (Hot Reload) |
| `pnpm lint` | oxlint prüft den Code und meldet nichts, wenn alles in Ordnung ist |
| `pnpm format:check` | Prettier prüft, ob alles einheitlich formatiert ist |
| `pnpm build` (Client) / `pnpm typecheck` (Server) | Typprüfung mit `tsc` |

**Weg eines Requests:** `HomePage` ruft `useQuery('/api/sessions')` auf → `request()` macht
`fetch('/api/sessions')` → der Browser schickt das an `localhost:5173` → der Vite-Proxy leitet es
an `localhost:3000/api/sessions` weiter → Express findet die Route in `routes/sessions.ts` → die
Antwort (JSON) geht denselben Weg zurück. Läuft der Server nicht, antwortet der Proxy mit 502, und
die App zeigt «Server not reachable (status 502).».
