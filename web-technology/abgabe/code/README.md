# Scrum Poker

Gruppenarbeit im HWZ-Modul «Web Technology»: eine Planning-Poker-App. Mehrere Personen treten einer
Session bei, schätzen verdeckt mit Karten (Fibonacci oder T-Shirt-Grössen), decken gemeinsam auf und
sehen Durchschnitt und Konsens.

- **Client (`client/`):** React + TypeScript mit Vite, aufgebaut wie die Projektvorlage
  «scrum-poker-hwz» aus dem Kurs, mit den Helpern des Dozenten (`request.ts`, `useQuery`,
  `useMutation`, `Input`). Ansichtswechsel zwischen Startseite und Pokertisch über State, Name im
  Context und mit `useLocalStorage` gespeichert, Polling mit `useQuery`.
- **Server (`server/`):** die Server-Vorlage des Dozenten, unverändert (Node.js + Express +
  TypeScript, Daten nur im Arbeitsspeicher). Die API steht in `server/README.md`.

> **Ausführliche Dokumentation:** `DOKUMENTATION.pdf` in der Abgabe – Funktionsweise mit Screenshots, Architektur, Komponenten und State, REST-API, Datenfluss,
> Lade- und Fehlerzustände, Karteileichen, Durchschnitt bei T-Shirt-Grössen, Responsive Design,
> Inbetriebnahme und KI-Einsatz.

> **Vorbereitung aufs Fachgespräch:** [docs/FACHGESPRAECH.md](docs/FACHGESPRAECH.md) (auch als PDF
> und HTML) – Spickzettel: jede Datei in zwei, drei Sätzen und die 15 wahrscheinlichsten Fragen.

## Voraussetzungen

- **Node.js 24** (LTS, wie im Kurs). Der Server führt seine `.ts`-Dateien direkt mit Node aus.
- **pnpm 12** (z. B. `npm install -g pnpm@12`)

## Inbetriebnahme

Client und Server sind zwei eigene Projekte. Es braucht darum **zwei Terminals**, beide im
Projektordner starten.

1. Server (Terminal 1):
   ```bash
   cd server
   pnpm install
   pnpm dev
   ```
   Die API läuft auf <http://localhost:3000/api>, z. B. <http://localhost:3000/api/sessions>.
2. Client (Terminal 2):
   ```bash
   cd client
   pnpm install
   pnpm dev
   ```
3. Im Browser öffnen: <http://localhost:5173>. Der Client ruft nur relative URLs wie
   `/api/sessions` auf, der Vite-Dev-Server leitet sie per Proxy an Port 3000 weiter
   (`client/vite.config.ts`). **CORS ist nicht nötig.**

Weitere Befehle, jeweils im Ordner `client/` bzw. `server/`:

| Befehl              | `client/`                                    | `server/`                             |
| ------------------- | -------------------------------------------- | ------------------------------------- |
| `pnpm dev`          | Vite-Dev-Server mit Hot Reload (Port 5173)   | Server mit `node --watch` (Port 3000) |
| `pnpm build`        | Typprüfung (`tsc -b`) und Build nach `dist/` | –                                     |
| `pnpm typecheck`    | –                                            | Typprüfung (`tsc --noEmit`)           |
| `pnpm lint`         | Code mit oxlint prüfen                       | Code mit oxlint prüfen                |
| `pnpm format:check` | prüfen, ob alles formatiert ist              | prüfen, ob alles formatiert ist       |
| `pnpm start`        | –                                            | Server ohne Watch                     |

## Projektstruktur

```
scrum-poker/
├── README.md
├── docs/                       FACHGESPRAECH.md/.pdf/.html: Spickzettel fürs Fachgespräch
├── client/                     React-App, aufgebaut wie die Projektvorlage
│   ├── package.json            Scripts dev, build, lint, preview, format, format:check
│   ├── index.html              einzige HTML-Seite, lädt src/main.tsx
│   ├── vite.config.ts          Proxy /api → localhost:3000
│   └── src/
│       ├── main.tsx            StrictMode → UserProvider → App
│       ├── index.css           globale Styles (Box-Modell, Schrift, Buttons, Eingabefeld)
│       ├── api/request.ts      Helper des Dozenten: ein fetch für alle Requests
│       ├── hooks/              useQuery, useMutation (Helper), useLocalStorage
│       ├── context/            UserContext.ts (Context für den Namen)
│       ├── types/api.ts        Types der API (Helper, wie server/src/types.ts)
│       ├── logic/estimate.ts   Berechnung von Durchschnitt und Konsens
│       └── components/         App (Ansichtswechsel), HomePage, PokerTablePage, CardDeck,
│                               ParticipantSeat, DeckSwitcher, RoundResult, ErrorMessage, Input,
│                               UserProvider; jede Komponente mit eigener CSS-Datei
└── server/                     Server-Vorlage des Dozenten, unverändert (siehe server/README.md)
    ├── requests.http           Beispiel-Requests für alle Routen
    └── src/                    server.ts, routes/sessions.ts, store.ts, views.ts, decks.ts, types.ts
```
