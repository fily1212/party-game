'use client';
import { Note } from '@/ui/bits';

export interface DeckInfo { id: string; name: string; icon: string; adult: boolean }

/** Scelta delle categorie sul telefono del capotavola. */
export function Setup({ decks, chosen, boss, again, send, captain }: {
  decks: DeckInfo[]; chosen: string[]; boss: boolean; again: boolean; captain: string; send(m: Record<string, unknown>): void;
}) {
  if (!boss) return <Note icon="🗂️" title={again ? 'Giro finito' : 'Si scelgono le categorie'}>{again ? `${captain} decide se farne un altro.` : `Consiglia bene ${captain}.`}</Note>;
  return (
    <>
      <h2 className="ask">{again ? 'Un altro giro?' : 'Quali categorie?'}</h2>
      <div className="decks">
        {decks.map((d) => (
          <button key={d.id} aria-pressed={chosen.includes(d.id)} className={`${chosen.includes(d.id) ? 'on' : ''} ${d.adult ? 'adult' : ''}`} onClick={() => send({ t: 'deck', id: d.id })}>
            <span>{d.icon}</span>{d.name}
          </button>
        ))}
      </div>
      <button className="btn wide" onClick={() => send({ t: 'go' })}>{again ? 'Altro giro' : 'Si comincia'}</button>
      {again && <button className="btn ghost wide" onClick={() => send({ t: 'end' })}>Basta così, vai ai punti</button>}
    </>
  );
}

/** Le stesse categorie, in TV. */
export const DeckRow = ({ decks, chosen }: { decks: DeckInfo[]; chosen: string[] }) => (
  <div className="chips">
    {decks.map((d) => <span key={d.id} className={`chip word ${chosen.includes(d.id) ? 'now' : 'dim'}`}><span>{d.icon} {d.name}</span></span>)}
  </div>
);
