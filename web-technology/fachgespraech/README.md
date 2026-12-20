# Fachgespräch Web Technology – Lernmaterial

Am **8. Dezember 2026** wird jedes Gruppenmitglied einzeln zu beliebigen Stellen im Code befragt
(Folie 01/5). Dieser Ordner hilft, jede Codezeile zu verstehen und in eigenen Worten zu erklären.
Der kurze Einstieg ist der [Spickzettel](../abgabe/code/docs/FACHGESPRAECH.md) (jede Datei in zwei, drei Sätzen,
15 Fragen, Demo).

Seit dem 6. Dezember 2026 ist der Server die **unveränderte Vorlage des Dozenten**, und der Client
benutzt seine Helper (`request.ts`, `useQuery`, `useMutation`, `Input`). Das Material ist darauf
angepasst und gekürzt.

Alle Teile gibt es als Markdown, PDF und HTML (die HTML-Datei ist offline lesbar). Der Ordner kommt
**nicht ins Code-ZIP**. Zusammen mit der Abgabe steht er öffentlich im Repo `gotazlib/abgaben`
unter `web-technology/fachgespraech/`.

## Die Teile

| Teil | Datei | Inhalt |
| --- | --- | --- |
| 00 | [00-ordnerstruktur.md](00-ordnerstruktur.md) ([PDF](00-ordnerstruktur.pdf), [HTML](00-ordnerstruktur.html)) | Welche Datei wo liegt und wozu |
| 01 | [01-client-zeile-fuer-zeile.md](01-client-zeile-fuer-zeile.md) ([PDF](01-client-zeile-fuer-zeile.pdf), [HTML](01-client-zeile-fuer-zeile.html)) | jede Datei unter `client/src` Block für Block, CSS als Übersicht |
| 02 | [02-server-zeile-fuer-zeile.md](02-server-zeile-fuer-zeile.md) ([PDF](02-server-zeile-fuer-zeile.pdf), [HTML](02-server-zeile-fuer-zeile.html)) | die Server-Vorlage Block für Block, REST und Ablauf eines Requests |
| 03 | [03-fragenkatalog.md](03-fragenkatalog.md) ([PDF](03-fragenkatalog.pdf), [HTML](03-fragenkatalog.html)) | 40 Fragen mit kurzen Musterantworten |

Verweise wie `server/src/store.ts:5` sind Datei und Zeile ab dem Projektordner; «09/30» heisst
Foliensatz 09, Folie 30.

## Lernreihenfolge bis zum 8. Dezember

1. **Spickzettel** lesen und die App in zwei Browserfenstern einmal durchspielen.
2. **Teil 00** (Ordnerstruktur): Wo liegt was?
3. **Teil 01** und **Teil 02** mit dem Code daneben. Zuerst `PokerTablePage.tsx` und
   `routes/sessions.ts`, weil dort fast alle Fragen hinführen.
4. **Teil 03** zu zweit als Quiz.
5. **Demo** nach dem Spickzettel mit Stoppuhr proben.

