# Tavolata

Party game da salotto: la TV (o il PC) mostra il gioco, i telefoni fanno da controller. Si entra inquadrando un QR code, senza installare nulla. Da 2 a 16 giocatori, singoli o a squadre, 28 mini-giochi.

## Avvio

```bash
cp .env.example .env      # imposta PUBLIC_URL, l'indirizzo HTTPS che finirà nel QR code
docker compose up -d --build
```

Apri `https://il-tuo-dominio/tv` sullo schermo grande e inquadra il QR.

**Il server ha già un reverse proxy.** L'app ascolta su `127.0.0.1:3000`. Con Caddy installato sulla macchina bastano due righe (i WebSocket passano da soli):

```
gioco.example.it {
	reverse_proxy 127.0.0.1:3000
}
```

Se anche Caddy gira in Docker, `127.0.0.1` non è raggiungibile dal suo container: collega i due container alla stessa rete e usa `reverse_proxy app:3000`.

**Il server usa caddy-docker-proxy.** Se Caddy legge le label dei container sulla rete Docker esterna `caddy`, nel file `.env` imposta `DOMAIN`, `PUBLIC_URL` e `COMPOSE_FILE=compose.yaml:compose.caddy.yaml`, poi `docker compose up -d --build`. Non serve toccare il Caddyfile e l'app non pubblica porte sull'host.

**Il server non ha un reverse proxy.** Imposta `DOMAIN` nel file `.env`, punta il DNS al server e usa il Caddy incluso, che ottiene da solo il certificato:

```bash
docker compose --profile https up -d --build
```

**Prova in rete locale.** Nel file `.env` metti `BIND=0.0.0.0` e lascia vuoto `PUBLIC_URL`, poi apri sulla TV `http://IP-DEL-PC:3000/tv` (non `localhost`: il QR riporta l'indirizzo con cui hai aperto la pagina).

> Senza HTTPS i browser bloccano fotocamera in diretta, sensori e schermo sempre acceso. I giochi restano giocabili: *Caccia al colore* e *Selfie a tema* passano alla foto singola, gli altri ai tasti sullo schermo.

## Come si gioca

- Il primo che entra è il **capotavola** 👑: sceglie i giochi dal telefono. Si può scegliere anche dalla TV.
- **Serata a sorpresa** mette in fila 5 giochi a caso adatti a chi c'è, con podio finale.
- **Giochi senza tempo** (Intesa, Parole vietate, Mimo, Obbligo o verità): il capotavola sceglie le categorie e decide quando smettere. Per questo non entrano nella serata a sorpresa.
- **A squadre**: i punti di ogni gioco diventano la media della squadra, così squadre dispari restano alla pari.
- **Modalità adulti**: spenta all'inizio. Aggiunge due giochi, le categorie NSFW nei giochi di parole e contenuti piccanti agli altri.
- Se un telefono si blocca o ricarica la pagina, riprende posto e punti.
- Ogni gioco assegna da 0 a 1000 punti, in proporzione al migliore.

| Gioco | Da | Usa |
|---|---|---|
| Asta al buio | 2 | |
| Bomba a orologeria | 2 | movimento |
| Bugiardo ★ | 2 | |
| Caccia al colore | 2 | fotocamera |
| Champagne! (squadre) ★ | 2 | movimento |
| Conquista il territorio ★ | 2 | levetta |
| Corsa pazza | 2 | levetta |
| Disegna e indovina | 2 | |
| Intesa, senza tempo ★ | 2 | |
| Mimo, senza tempo | 2 | |
| Obbligo o verità, senza tempo | 2 | |
| Parole vietate, senza tempo ★ | 2 | |
| Quanto ci vai vicino? | 2 | |
| Quiz lampo | 2 | |
| Nomi, cose, città ★ | 2 | |
| Riflessi | 2 | |
| Sequenza | 2 | |
| Sumo ★ | 2 | levetta |
| Tombola ★ | 2 | |
| Tiro alla fune (squadre) ★ | 2 | |
| Trasloco elastico, cooperativo ★ | 2 | |
| Chi di voi? ★ | 3 | |
| Completa la frase ★ | 3 | |
| Selfie a tema ★ | 3 | fotocamera |
| L'impostore ★ | 3 | |
| Sulla fronte (squadre) ★ | 4 | movimento |
| Mente sporca, 18+ | 2 | |
| Versi equivoci, 18+ | 2 | |

★ Dà il meglio in 6-8: quando siete in tanti la lobby lo segnala.

I livelli di *Trasloco elastico* sono descritti in `src/games/trasloco/levels.ts`. Dopo una modifica, `npm test` li fa giocare a una squadra di bot e avvisa se non si possono finire.

## Aggiungere un gioco

```bash
npm run new-game -- mio-gioco "Mio gioco"
npm run dev
```

Crea una cartella in `src/games/` con un gioco minimo già funzionante. Il registro si rigenera da solo: non c'è altro da toccare. Dettagli in [docs/nuovo-gioco.md](docs/nuovo-gioco.md).

Per cambiare solo domande, parole e frasi basta il file `content.ts` del gioco.

## Sviluppo

Serve Node 22.

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm test            # partite simulate su tutti i giochi, circa tre minuti
```

- `src/server/index.ts`: server HTTP unico, Next.js più Socket.IO
- `src/server/room.ts`: stanza, turni, punteggi, riconnessioni
- `src/server/engine.ts`: contratto tra motore e giochi
- `src/games/`: un gioco per cartella (quelle che iniziano con `_` sono codice condiviso)
- `src/app/tv`, `src/app/gioca`: schermo grande e telefono

Le stanze stanno in memoria: un riavvio le chiude, e l'app va eseguita in un solo container. Non si salva nessun dato; le foto di *Caccia al colore* e *Selfie a tema* spariscono al turno successivo.
