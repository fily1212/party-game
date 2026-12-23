# Scrivere un mini-gioco

Una cartella in `src/games/<id>/` con quattro file:

| File | Gira su | Contiene |
|---|---|---|
| `meta.ts` | ovunque | nome, icona, regole, giocatori minimi, permessi |
| `server.ts` | server | le regole: è l'unica fonte di verità |
| `Tv.tsx` | TV | quello che vedono tutti |
| `Phone.tsx` | telefono | il controller |

`content.ts` è facoltativo e raccoglie domande e parole.

## Il giro dei dati

1. Il telefono chiama `send({ t: 'tap' })`.
2. Il server riceve `input(playerId, msg)`, controlla e aggiorna lo stato.
3. `ctx.push()` richiama `tv()` e `player(id)` e ne manda il risultato agli schermi, dove arriva come `view`.

**I segreti stanno solo in `player(id)`.** Quello che esce da `tv()` si può leggere dal browser della TV anche se non lo disegni.

**`msg` arriva dalla rete**: può contenere qualsiasi cosa. Controlla tipo e limiti prima di usarlo (`num` e `clean` in `src/lib/text.ts` aiutano).

## `ctx` in breve

| | |
|---|---|
| `ctx.players`, `ctx.online()` | partecipanti; solo quelli collegati |
| `ctx.teams`, `ctx.adult` | modalità della stanza |
| `ctx.phase(ms, fine)` | fase con conto alla rovescia visibile; una nuova fase annulla la precedente |
| `ctx.after(ms, fn)`, `ctx.every(ms, fn)` | timer, spenti da soli a fine partita. Non usare `setTimeout` |
| `ctx.captain()` | chi comanda adesso |
| `ctx.push()`, `ctx.pushTv()` | rimanda lo stato a tutti, o solo alla TV (giochi in tempo reale) |
| `ctx.emitTv(nome, dati)`, `ctx.emitPlayer(id, nome, dati)` | eventi istantanei: suoni, vibrazioni. Si ascoltano con `on(nome, cb)` |
| `ctx.draw(chiave, elenco, n)` | pesca senza ripetere ciò che è già uscito nella stanza |
| `ctx.finish(punti, nota)` | fine: punti grezzi per giocatore, li mette in scala il motore |

Se il gioco aspetta che tutti rispondano, implementa anche `presence()`: scatta quando qualcuno cade, così la partita non resta appesa.

Un gioco senza cronometro deve avere `untimed: true` in `meta.ts` e un modo per finire in mano al capotavola.

## Pezzi pronti

- `src/ui/bits.tsx`: `Choices`, `TextEntry`, `Joystick`, `Note`, `Chip`, `Waiting`, `Timer`
- `src/lib/sensors.ts`: `useShake`, `useTilt`, con valore di ritorno `false` finché il sensore non risponde (mostra un'alternativa a tasti)
- `src/games/_shared/quiz.ts`: un quiz completo, basta passargli le domande
- `src/games/_shared/parole.ts`: generatore di parole a turni con categorie, basta passargli i mazzi
- `src/games/_shared/arena.ts`: campo con movimento a levetta

## Prova

Aggiungi una riga in `bots` dentro `tests/games.test.ts`: dice come risponde un giocatore finto. `npm test` gioca partite intere, manda messaggi rotti e scollega gente a metà.
