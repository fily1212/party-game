'use client';
import { TEAM_COLORS, TEAM_NAMES, type RoomState } from '@/lib/types';
import { Chip, Face } from './bits';

export function TeamBar({ scores, big }: { scores: [number, number]; big?: boolean }) {
  return (
    <div className={`teambar ${big ? 'big' : ''}`}>
      {[0, 1].map((t) => (
        <div key={t} style={{ background: TEAM_COLORS[t] }}>
          <span>{TEAM_NAMES[t]}</span>
          <b>{scores[t]}</b>
        </div>
      ))}
    </div>
  );
}

export function RoundTable({ room }: { room: RoomState }) {
  const pts = room.result?.points ?? {};
  const rows = room.players.filter((p) => p.id in pts).sort((a, b) => pts[b.id] - pts[a.id]);
  return (
    <ol className={`table ${rows.length > 8 ? 'two' : ''}`}>
      {rows.map((p, i) => (
        <li key={p.id} className={pts[p.id] > 0 && pts[p.id] === pts[rows[0].id] ? 'first' : ''}>
          <span className="pos">{1 + rows.findIndex((r) => pts[r.id] === pts[p.id])}</span>
          <Chip p={p} />
          <span className="gain">+{pts[p.id]}</span>
          <span className="tot">{p.score}</span>
        </li>
      ))}
    </ol>
  );
}

export function Podium({ room }: { room: RoomState }) {
  const top = [...room.players].sort((a, b) => b.score - a.score);
  const order = [top[1], top[0], top[2]];
  return (
    <div className="podium-wrap">
      <div className="podium">
        {order.map((p, i) =>
          p ? (
            <div key={p.id} className={`step s${[2, 1, 3][i]}`}>
              <Face p={p} size={2.6} />
              <strong>{p.name}</strong>
              <div><b>{[2, 1, 3][i]}</b><span>{p.score} punti</span></div>
            </div>
          ) : <div key={i} className="step" />,
        )}
      </div>
      {top.length > 3 && <div className="chips">{top.slice(3).map((p) => <Chip key={p.id} p={p}><b>{p.score}</b></Chip>)}</div>}
    </div>
  );
}
