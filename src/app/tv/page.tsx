'use client';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { clientGames } from '@/games/_registry.client';
import { store, useRoom, useWakeLock } from '@/lib/net';
import { sfx, unlockAudio } from '@/lib/sfx';
import { TEAM_COLORS, TEAM_NAMES, type Command, type RoomState } from '@/lib/types';
import { Chip, Face, Timer } from '@/ui/bits';
import { Podium, RoundTable, TeamBar } from '@/ui/Results';

const KEY = 'tavolata:tv';

export default function Tv() {
  useWakeLock();
  const [error, setError] = useState<string | null>(null);
  const net = useRoom((s) => {
    s.emit('tv', store.get(KEY) ?? {}, (r: any) => {
      if (r.error) return setError(r.error);
      setError(null);
      store.set(KEY, { code: r.code, token: r.token });
    });
  });
  const { room, view, cmd } = net;

  useEffect(() => {
    document.documentElement.classList.add('is-tv');
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    unlockAudio();
    return () => {
      document.documentElement.classList.remove('is-tv');
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const count = room?.players.length ?? 0;
  const status = room?.status;
  useEffect(() => { if (count) sfx.pop(); }, [count]);
  useEffect(() => {
    if (status === 'results') sfx.good();
    if (status === 'final') sfx.win();
  }, [status]);

  if (error) return <main className="tv center"><h1>{error}</h1></main>;
  if (!room) return <main className="tv center"><h1 className="logo">Tavolata</h1></main>;
  const game = room.gameId ? clientGames[room.gameId] : null;
  const base = room.joinBase ?? window.location.origin;
  const url = `${base}/gioca/${room.code}`;

  return (
    <main className={`tv st-${room.status}`}>
      {room.status === 'lobby' && <Lobby room={room} url={url} cmd={cmd} />}

      {room.status === 'intro' && game && (
        <div className="intro">
          <div className="intro-card card">
            <span>{game.meta.icon}</span>
            <strong>{game.meta.name}</strong>
          </div>
          <div className="intro-text">
            <h1>{game.meta.tagline}</h1>
            <ul>{game.meta.rules.map((r) => <li key={r}>{r}</li>)}</ul>
            <div className="chips">
              {room.players.filter((p) => p.connected).map((p) => (
                <Chip key={p.id} p={p} dim={!room.ready.includes(p.id)}>{room.ready.includes(p.id) && '✓'}</Chip>
              ))}
            </div>
            <p className="hint">Toccate “Sono pronto” sul telefono. <button className="btn small" onClick={() => cmd({ c: 'go' })}>Inizia subito</button></p>
          </div>
        </div>
      )}

      {room.status === 'play' && game && (
        <>
          <header className="bar">
            <span className="bar-game">{game.meta.icon} {game.meta.name}</span>
            {view?.run === room.run && <Timer endsAt={view.endsAt} totalMs={view.totalMs} loud />}
            <span className="bar-code">{room.code}</span>
            <button className="quit" onClick={() => cmd({ c: 'stop' })}>Chiudi</button>
          </header>
          <section className="stage">
            {view?.run === room.run && (
              <game.Tv key={room.run} view={view.data} endsAt={view.endsAt} totalMs={view.totalMs} room={room} player={net.player} on={net.on} />
            )}
          </section>
        </>
      )}

      {room.status === 'results' && game && (
        <div className="results">
          <h1>{game.meta.icon} {game.meta.name}</h1>
          {room.result?.note && <p className="lead">{room.result.note}</p>}
          {room.settings.teams && <TeamBar scores={room.teamScores} big />}
          <RoundTable room={room} />
          <p className="hint">
            {room.queueLeft > 0 ? `Ancora ${room.queueLeft} ${room.queueLeft === 1 ? 'gioco' : 'giochi'}. ` : ''}
            <button className="btn small" onClick={() => cmd({ c: 'next' })}>{room.queueLeft ? 'Prossimo gioco' : room.autoAt ? 'Vai al podio' : 'Torna al tavolo'}</button>
          </p>
        </div>
      )}

      {room.status === 'final' && (
        <div className="results">
          <h1>Fine della serata</h1>
          {room.settings.teams && <TeamBar scores={room.teamScores} big />}
          <Podium room={room} />
          <p className="hint"><button className="btn small" onClick={() => cmd({ c: 'next' })}>Torna al tavolo</button></p>
        </div>
      )}

      {!net.online && <div className="toast">Connessione persa, riprovo…</div>}
      {net.toast && <div className="toast">{net.toast}</div>}
    </main>
  );
}

/** Su uno schermo piccolo il QR è scomodo: si manda il link, o si gioca dallo stesso telefono. */
function Invite({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Tavolata', text: 'Siediti al tavolo!', url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  };
  return (
    <div className="invite">
      <button className="btn" onClick={share}>{copied ? 'Link copiato' : 'Manda il link'}</button>
      <a className="btn ghost" href={url} target="_blank" rel="noreferrer">Gioca da qui</a>
    </div>
  );
}

function Lobby({ room, url, cmd }: { room: RoomState; url: string; cmd(c: Command): void }) {
  const n = room.players.filter((p) => p.connected).length;
  const games = Object.values(clientGames).map((g) => g.meta).filter((m) => room.settings.adult || !m.adultOnly)
    .sort((a, b) => Number(!!a.adultOnly) - Number(!!b.adultOnly) || a.minPlayers - b.minPlayers || a.name.localeCompare(b.name));
  return (
    <div className="lobby">
      <aside>
        <h1 className="logo">Tavolata</h1>
        <div className="card qr">
          <QRCodeSVG value={url} size={512} level="M" bgColor="#fbf3df" fgColor="#1c1a17" />
          <strong>{room.code}</strong>
        </div>
        <p>Inquadra con la fotocamera, oppure vai su <b>{url.replace(/^https?:\/\//, '').replace(/\/gioca.*/, '')}</b> e scrivi il codice.</p>
        <Invite url={url} />
      </aside>
      <div className="lobby-main">
        <div className={`seats ${room.players.length > 8 ? 'dense' : ''}`}>
          {room.players.length === 0 && <p className="lead">Il tavolo è vuoto. Appena entra qualcuno compare qui.</p>}
          {room.players.map((p) => (
            <div key={p.id} className={`seat ${p.connected ? '' : 'off'}`}>
              <Face p={p} size={1.5} />
              <span>{p.name}{room.captain === p.id && ' 👑'}</span>
              {room.settings.teams && <em style={{ background: TEAM_COLORS[p.team] }}>{TEAM_NAMES[p.team]}</em>}
              {p.score > 0 && <b>{p.score}</b>}
              <button aria-label={`Togli ${p.name}`} onClick={() => cmd({ c: 'kick', id: p.id })}>×</button>
            </div>
          ))}
        </div>
        <div className="opts">
          <button className="btn" disabled={n < 2} onClick={() => cmd({ c: 'serata', n: 5 })}>Serata a sorpresa, 5 giochi</button>
          <button className="btn ghost" onClick={() => cmd({ c: 'settings', teams: !room.settings.teams })}>{room.settings.teams ? 'A squadre' : 'Tutti contro tutti'}</button>
          {room.settings.teams && <button className="btn ghost" onClick={() => cmd({ c: 'shuffle' })}>Mescola squadre</button>}
          <button className={`btn ghost ${room.settings.adult ? 'hot' : ''}`} onClick={() => cmd({ c: 'settings', adult: !room.settings.adult })}>
            {room.settings.adult ? 'Modalità adulti attiva' : 'Modalità adulti spenta'}
          </button>
          {room.players.some((p) => p.score > 0) && <button className="btn ghost" onClick={() => cmd({ c: 'reset' })}>Azzera punti</button>}
        </div>
        <div className="deck">
          {games.map((m) => (
            <button key={m.id} className={`card tile ${m.adultOnly ? 'adult' : ''}`} disabled={n < m.minPlayers} onClick={() => cmd({ c: 'start', game: m.id })}>
              <span>{m.icon}</span>
              <strong>{m.name}</strong>
              {m.crowd && n >= 6 ? <small className="best">Ideale in {n}</small> : <small>{m.teamsOnly ? 'A squadre, da ' : 'Da '}{m.minPlayers}</small>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
