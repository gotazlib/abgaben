# Aufgabe und Bewertung

Leistungsnachweis im Fach **Web Technology** an der HWZ Hochschule für Wirtschaft Zürich
(Dozent Tobias Büchel, Studiengang BWI-A24). Diese Seite fasst Anforderungen und
Bewertungskriterien **in eigenen Worten** zusammen, damit sich die Arbeit daran prüfen lässt.
Massgeblich ist allein das Original auf Moodle.

Zur Arbeit selbst: [Übersicht Web Technology](README.md).

## 1 Auftrag

Eine kollaborative Scrum-Poker-App (Planning Poker) als Full-Stack-Webapplikation mit React und
TypeScript. Gruppenarbeit zu dritt, nach Absprache auch zu zweit. Die Arbeit zählt 100 % der
Modulnote, alle Mitglieder erhalten dieselbe Note.

## 2 Funktionale Anforderungen

| Nr. | Thema | Anforderung |
| --- | --- | --- |
| F1 | Ansichten | Mindestens zwei Ansichten, Home und Pokertisch; der Wechsel läuft über State. |
| F2 | Namenseingabe | Eingabefeld auf der Home-Seite, mit dem gespeicherten Namen vorbelegt. Der Name ist jederzeit änderbar, auch nach der Rückkehr vom Tisch, und wird sofort gespeichert. |
| F3 | Validierung | Leere Namen oder reine Leerzeichen werden sichtbar gemeldet. Ohne gültigen Namen ist weder Erstellen noch Beitreten möglich. |
| F4 | Session erstellen | Ein Button erstellt die Session über das Backend, die ID kommt vom Server. Danach öffnet sich direkt der Pokertisch. |
| F5 | Session-Übersicht | Offene Sessions mit ID und Teilnehmerzahl. Die Liste wird nachgeladen (Polling oder beim Betreten der Seite), ein Klick tritt bei. |
| F6 | Session nicht mehr vorhanden | Beitreten zu einer gelöschten Session zeigt einen sichtbaren Fehler, keinen Absturz und keinen leeren Tisch. |
| F7 | Session löschen | Jederzeit möglich, auch mit Teilnehmenden. Betroffene Clients stürzen nicht ab, sondern zeigen eine Meldung und/oder kehren zur Home-Seite zurück. |
| F8 | Beitreten | Der Client meldet sich mit dem Namen am Server an und erscheint bei allen anderen. Wer mit demselben Namen erneut beitritt, erhält den bisherigen Platz zurück. |
| F9 | Verlassen | Ein Leave-Button entfernt die Person auf dem Server und führt zur Home-Seite. Entfernen beim Unmount ist nicht verlangt. |
| F10 | Teilnehmerzahl | Die Zahl in der Übersicht stimmt und sinkt beim Verlassen wieder. |
| F11 | Pokertisch | Übersichtliche Ansicht aller verbundenen Teilnehmenden. |
| F12 | Karten-Decks | Mindestens zwei Skalen (empfohlen Fibonacci und T-Shirt-Grössen). Alle dürfen umschalten; das aktive Deck liegt auf dem Server und gilt für alle. |
| F13 | Verdeckte Wahl | Eine gewählte Karte wird den anderen angezeigt, bleibt aber verdeckt. |
| F14 | Aufdecken und Reset | Alle Karten werden für alle gleichzeitig aufgedeckt, per Befehl oder automatisch nach der letzten Stimme. Danach lässt sich die Runde zurücksetzen. |
| F15 | Ergebnis | Beim Aufdecken erscheint der Durchschnitt. Einigkeit wird besonders hervorgehoben. Für nicht numerische Skalen wählt die Gruppe eine eigene Lösung und begründet sie in der Dokumentation. |
| F16 | Persistenz | Der Name übersteht einen Reload der Seite. |
| F17 | Lade- und Fehlerzustände | Jede Server-Anfrage hat einen sichtbaren Ladezustand und einen behandelten Fehlerfall (Server nicht erreichbar, unbekannte Session, ungültige Eingabe). Nie ein weisser Bildschirm oder eine JavaScript-Exception. |

## 3 Technische Anforderungen

| Nr. | Thema | Anforderung |
| --- | --- | --- |
| T1 | Tooling | Vite, Node und pnpm. |
| T2 | HTML und CSS | Semantisches HTML, responsiver Pokertisch mit Flexbox/Grid, Box-Modell korrekt angewendet. |
| T3 | TypeScript | Eigene Typen für Teilnehmende, Karten, Decks und Session-Zustand; `any` vermeiden. |
| T4 | Komponenten | Modulare TSX-Komponenten, Datenfluss über Props, Listen mit stabilen Keys. |
| T5 | State | `useState`, Event-Handling, bedingtes Rendering, Lifting State Up. Keine direkte Mutation; Werte ableiten statt doppelt halten. |
| T6 | Backend | Der Express-Server mit allen Routen wird vom Dozenten **fertig bereitgestellt**. Eigene Routen sind nicht verlangt; die Gruppe muss Methoden, Routen und Status-Codes erklären können. |
| T7 | Kommunikation | `fetch` mit `async/await`; die Helfer `request`, `useQuery` und `useMutation` des Dozenten sind erlaubt. Polling mit Cleanup oder WebSockets. |
| T8 | Ansichtswechsel (Pflicht) | Die aktive Session-ID liegt als State an geeigneter Stelle, etwa in `App`. Erstellen und Beitreten setzen sie, Leave und Fehlerfälle setzen sie zurück. Der Pokertisch erhält sie über Props und unmountet beim Wechsel. |
| T9 | Browser-Storage (Pflicht) | Der Name liegt in `localStorage` oder `sessionStorage` und wird beim Start eingelesen. |
| T10 | Context (optional) | Name in einem React Context; der Provider umschliesst die App und übernimmt den Storage. Home und Pokertisch lesen den Wert von dort. |
| T11 | React Router (optional) | Routen für Home, Session und NotFound, Session-ID als Route-Parameter, programmatische Navigation, teilbarer Link. |

T10 und T11 geben bei korrekter Umsetzung Pluspunkte, die fehlende Punkte ausgleichen können. Für
die Bestnote sind sie nicht nötig, eine falsche Umsetzung kann zu Abzug führen.

## 4 Abgabe

- Vollständiger Quellcode von Client und Server als ZIP oder Link auf ein Git-Repo, ohne `node_modules`
- Dokumentation als PDF oder Markdown mit:
  - Funktionsweise und Komponentenstruktur
  - verwendeten API-Routen (Methode, Pfad, Status-Codes)
  - Umgang mit Lade- und Fehlerzuständen
  - Anleitung zur lokalen Inbetriebnahme von Server und Client
  - KI-Deklaration: eingesetzte Werkzeuge, Zweck, von Hand geschriebene Teile

KI-Werkzeuge sind erlaubt, müssen aber deklariert werden. Wer den eigenen Code nicht erklären kann
oder den Einsatz verschweigt, erhält die Note 1.0.

## 5 Bewertungskriterien

Das Original nennt acht Kriterien, aber **keine Punktzahl und keine Gewichtung je Kriterium**.

| Nr. | Kriterium | Was beurteilt wird (sinngemäss) |
| --- | --- | --- |
| 1 | Technologieeinsatz | React und TypeScript richtig eingesetzt, mit Komponenten, Props und State; HTML und CSS sinnvoll verwendet |
| 2 | Architektur und Struktur | sinnvolle Komponenten, nachvollziehbare Projektstruktur, Ansichten sauber getrennt |
| 3 | Codequalität und Patterns | verständliche Namen, einheitlicher Stil, keine unnötigen Duplikate, gut lesbar und wartbar, keine Fehler oder relevanten Warnungen in der Konsole |
| 4 | State-Handling | State sinnvoll strukturiert und am richtigen Ort, keine direkte Mutation, Ansichtswechsel über State; gelungene optionale Erweiterungen zählen positiv |
| 5 | API-Integration | REST-API korrekt und effizient genutzt, Lade- und Fehlerfälle behandelt, Polling aufgeräumt |
| 6 | TypeScript-Nutzung | sinnvolle Typen, Typsicherheit genutzt, `any` möglichst vermieden |
| 7 | Funktionalität und Stabilität | Funktionen arbeiten korrekt und stabil; Sonderfälle wie unbekannte Session, Reload und leere Eingabe behandelt |
| 8 | Responsive Design und UI | auf verschiedenen Bildschirmgrössen nutzbar, Layout und Bedienung nachvollziehbar, Box-Modell korrekt |

## 6 Fachgespräch

Die Gruppe zeigt die laufende App in höchstens 3 Minuten. Danach wird jedes Mitglied rund
4 Minuten einzeln zu beliebigen Stellen im Code befragt, auch zu Teilen, die es nicht selbst
geschrieben hat. Dauer: 15 Minuten zu dritt, 10 Minuten zu zweit.

---

*Eigene Zusammenfassung nach: HWZ, Leistungsnachweis Web Technology (Scrum Poker App), Dozent
Tobias Büchel.*
