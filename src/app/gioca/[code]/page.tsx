'use client';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { clientGames } from '@/games/_registry.client';
import { AVATARS } from '@/lib/avatars';
import { store, useRoom, useWakeLock } from '@/lib/net';
import { askMotion } from '@/lib/sensors';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS, TEAM_NAMES, type Command, type GameMeta, type PlayerInfo, type RoomState } from '@/lib/types';
import { Chip, Face, Note, Timer } from '@/ui/bits';

type Who = { name: string; avatar: string; token?: string };

export default function Page() {
  const code = String(useParams().code).toUpperCase();
  const key = `tavolata:${code}`;
  const [who, setWho] = useState<Who | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setWho(store.get(key));
    setLoaded(true);
  }, [key]);
  if (!loaded) return null;
  return who ? (
    <Seat code={code} who={who} save={(w) => (w ? store.set(key, w) : store.del(key), !w && setWho(null))} />
  ) : (
    <Join code={code} onJoin={(w) => (store.set('tavolata:me', w), setWho(w))} />
  );
}

function Join({ code, onJoin }: { code: string; onJoin(w: Who): void }) {
  const me = store.get('tavolata:me') as Who | null;
  const [name, setName] = useState(me?.name ?? '');
  const [avatar, setAvatar] = useState(me?.avatar ?? AVATARS[Math.floor(Math.random() * AVATARS.length)]);
  return (
    <main className="phone join">
      <h1 className="logo">Tavolata</h1>
      <form onSubmit={(e) => (e.preventDefault(), name.trim() && onJoin({ name: name.trim(), avatar }))}>
        <label htmlFor="n">Come ti chiami?</label>
        <input id="n" value={name} maxLength={14} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Il tuo nome" />
        <div className="avatars" role="radiogroup" aria-label="Avatar">
          {AVATARS.map((a) => (
            <button type="button" key={a} role="radio" aria-checked={a === avatar} className={a === avatar ? 'on' : ''} onClick={() => setAvatar(a)}>{a}</button>
          ))}
        </div>
        <button className="btn wide" disabled={!name.trim()}>Siediti al tavolo {code}</button>
      </form>
    </main>
  );
}

function Seat({ code, who, save }: { code: string; who: Who; save(w: Who | null): void }) {
  useWakeLock();
  const [id, setId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const token = useRef(who.token);
  const net = useRoom((s: Socket) => {
    s.emit('join', { code, name: who.name, avatar: who.avatar, token: token.current }, (r: any) => {
      if (r.error) return setError(r.error);
      token.current = r.token;
      setId(r.id);
      setError(null);
      save({ ...who, token: r.token });
    });
  });
  const { room, view, cmd } = net;
  const run = room?.status === 'play' ? room.run : 0;
  useEffect(() => { if (run) buzz(80); }, [run]);

  if (error || net.kicked)
    return (
      <main className="phone center">
        <Note icon="🚪" title={error ?? 'Non sei più al tavolo.'} />
        <button className="btn" onClick={() => save(null)}>Rientra</button>
        <a className="link" href="/">Cambia codice</a>
      </main>
    );
  const me = room?.players.find((p) => p.id === id);
  if (!room || !me) return <main className="phone center"><Note icon="🪑" title="Prendo posto…" /></main>;
  const game = room.gameId ? clientGames[room.gameId] : null;
  const boss = room.captain === me.id;
  const inGame = room.participants.includes(me.id);

  return (
    <main className={`phone st-${room.status}`}>
      <header className="me" style={room.settings.teams || game?.meta.teamsOnly ? { background: TEAM_COLORS[me.team] } : undefined}>
        <Chip p={me} />
        {room.status === 'play' && inGame && view?.run === room.run ? <Timer endsAt={view.endsAt} totalMs={view.totalMs} /> : <b>{me.score}</b>}
        {boss && room.status !== 'lobby' && <button className="quit" onClick={() => cmd({ c: 'stop' })}>Chiudi</button>}
      </header>

      {room.status === 'lobby' && <PhoneLobby room={room} me={me} boss={boss} cmd={cmd} leave={() => (net.leave(), save(null))} />}

      {room.status === 'intro' && game && <Intro key={room.run} meta={game.meta} me={me} ready={room.ready.includes(me.id)} boss={boss} cmd={cmd} />}

      {room.status === 'play' && game && (
        inGame
          ? view?.run === room.run && (
              <section className="pad">
                <game.Phone key={room.run} view={view.data} endsAt={view.endsAt} totalMs={view.totalMs} room={room} player={net.player} on={net.on} me={me} send={net.send} />
              </section>
            )
          : <section className="pad"><Note icon="🍿" title="Partita in corso">Entri dal prossimo gioco. Intanto goditi la TV.</Note></section>
      )}

      {room.status === 'results' && game && (
        <section className="pad">
          <Note icon={game.meta.icon} title={me.id in (room.result?.points ?? {}) ? `+${room.result!.points[me.id]} punti` : 'Partita finita'}>{place(room, me)}</Note>
          {boss && <button className="btn wide" onClick={() => cmd({ c: 'next' })}>{room.queueLeft ? 'Prossimo gioco' : room.autoAt ? 'Vai al podio' : 'Torna al tavolo'}</button>}
        </section>
      )}

      {room.status === 'final' && (
        <section className="pad">
          <Note icon="🏆" title={place(room, me)}>Hai chiuso la serata con {me.score} punti.</Note>
          {boss && <button className="btn wide" onClick={() => cmd({ c: 'next' })}>Torna al tavolo</button>}
        </section>
      )}

      {!net.online && <div className="toast">Connessione persa, riprovo…</div>}
      {net.toast && <div className="toast">{net.toast}</div>}
    </main>
  );
}

function place(room: RoomState, me: PlayerInfo) {
  const pos = 1 + room.players.filter((p) => p.score > me.score).length;
  return pos === 1 ? 'Sei in testa alla classifica!' : `Sei ${pos}° in classifica.`;
}

function Intro({ meta, me, ready, boss, cmd }: { meta: GameMeta; me: PlayerInfo; ready: boolean; boss: boolean; cmd(c: Command): void }) {
  const [warn, setWarn] = useState<string | null>(null);
  const go = async () => {
    // I permessi vanno chiesti dentro il tocco, altrimenti il browser li rifiuta.
    if (meta.needs?.includes('motion') && !(await askMotion())) setWarn('Senza sensori userai i tasti sullo schermo.');
    if (meta.needs?.includes('camera')) {
      try {
        (await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })).getTracks().forEach((t) => t.stop());
      } catch {
        setWarn('Senza fotocamera in diretta scatterai foto singole.');
      }
    }
    cmd({ c: 'ready' });
  };
  return (
    <section className="pad">
      <Note icon={meta.icon} title={meta.name} />
      <ul className="rules">{meta.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      {meta.teamsOnly && <p className="lead">Giochi con i <b>{TEAM_NAMES[me.team]}</b>.</p>}
      {warn && <p className="hint">{warn}</p>}
      <button className="btn wide" disabled={ready} onClick={go}>
        {ready ? 'Aspetta gli altri' : meta.needs ? 'Sono pronto, attiva ' + (meta.needs[0] === 'camera' ? 'la fotocamera' : 'i sensori') : 'Sono pronto'}
      </button>
      {boss && <button className="btn ghost wide" onClick={() => cmd({ c: 'go' })}>Inizia senza aspettare</button>}
    </section>
  );
}

function PhoneLobby({ room, me, boss, cmd, leave }: { room: RoomState; me: PlayerInfo; boss: boolean; cmd(c: Command): void; leave(): void }) {
  const n = room.players.filter((p) => p.connected).length;
  const captain = room.players.find((p) => p.id === room.captain);
  const games = Object.values(clientGames).map((g) => g.meta).filter((m) => room.settings.adult || !m.adultOnly)
    .sort((a, b) => Number(!!a.adultOnly) - Number(!!b.adultOnly) || a.minPlayers - b.minPlayers || a.name.localeCompare(b.name));
  return (
    <section className="pad scroll">
      {room.settings.teams && (
        <div className="teams-pick">
          {([0, 1] as const).map((t) => (
            <button key={t} className={me.team === t ? 'on' : ''} style={{ background: TEAM_COLORS[t] }} onClick={() => cmd({ c: 'team', team: t })}>
              {TEAM_NAMES[t]}
              <small>{room.players.filter((p) => p.team === t).map((p) => p.avatar).join(' ') || 'nessuno'}</small>
            </button>
          ))}
        </div>
      )}
      {boss ? (
        <>
          <p className="lead">Sei il capotavola 👑 Scegli tu a cosa si gioca.</p>
          <button className="btn wide" disabled={n < 2} onClick={() => cmd({ c: 'serata', n: 5 })}>Serata a sorpresa, 5 giochi</button>
          {n < 2 && <p className="hint">Aspetta almeno un altro giocatore.</p>}
          <div className="opts">
            <button className="btn ghost" onClick={() => cmd({ c: 'settings', teams: !room.settings.teams })}>{room.settings.teams ? 'A squadre' : 'Tutti contro tutti'}</button>
            {room.settings.teams && <button className="btn ghost" onClick={() => cmd({ c: 'shuffle' })}>Mescola squadre</button>}
            <button
              className={`btn ghost ${room.settings.adult ? 'hot' : ''}`}
              onClick={() => (room.settings.adult || confirm('Attivare i giochi piccanti? Solo se al tavolo siete tutti maggiorenni.')) && cmd({ c: 'settings', adult: !room.settings.adult })}
            >
              {room.settings.adult ? 'Modalità adulti attiva' : 'Modalità adulti spenta'}
            </button>
          </div>
          <div className="picklist">
            {games.map((m) => (
              <button key={m.id} className={m.adultOnly ? 'adult' : ''} disabled={n < m.minPlayers} onClick={() => cmd({ c: 'start', game: m.id })}>
                <span>{m.icon}</span>
                <strong>{m.name}<small>{m.tagline}</small></strong>
                <em>{m.crowd && n >= 6 ? `Ideale in ${n}` : `${m.minPlayers}+`}</em>
              </button>
            ))}
          </div>
        </>
      ) : (
        <Note icon={me.avatar} title={`Ci sei, ${me.name}!`}>{captain ? `${captain.name} sta scegliendo il gioco.` : 'Tra poco si comincia.'}</Note>
      )}
      <button className="link" onClick={leave}>Alzati dal tavolo</button>
    </section>
  );
}
