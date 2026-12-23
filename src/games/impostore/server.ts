import type { GameFactory } from '@/server/engine';
import { pick, shuffle } from '@/lib/text';
import { ADULTI, TEMI } from './content';

const ROUNDS = 2;

const impostore: GameFactory = (ctx) => {
  const score: Record<string, number> = {};
  let n = 0;
  let phase: 'read' | 'talk' | 'vote' | 'guess' | 'show' = 'read';
  let theme = TEMI[0];
  let word = '';
  let options: string[] = [];
  let fake = '';
  let lastFake = '';
  let order: string[] = [];
  let turn = 0;
  let votes = new Map<string, string>();
  let caught = false;
  let saved = false;
  let seen = new Set<string>();

  const on = (id: string) => ctx.players.find((p) => p.id === id)!.connected;
  const next = () => {
    n++;
    if (n > ROUNDS || ctx.online().length < 3) return ctx.finish(score);
    theme = ctx.adult && n === 2 ? ctx.draw('impostore-18', ADULTI, 1)[0] : ctx.draw('impostore', TEMI, 1)[0];
    options = shuffle(theme.parole).slice(0, 8);
    word = pick(options);
    const pool = ctx.online().filter((p) => p.id !== lastFake);
    fake = lastFake = pick(pool).id;
    order = shuffle(ctx.online()).map((p) => p.id);
    votes = new Map();
    seen = new Set();
    caught = saved = false;
    phase = 'read';
    ctx.phase(20_000, () => talk(0));
  };
  const talk = (i: number) => {
    while (i < order.length && !on(order[i])) i++;
    if (i >= order.length) {
      phase = 'vote';
      return ctx.phase(60_000, tally);
    }
    phase = 'talk';
    turn = i;
    ctx.phase(20_000, () => talk(i + 1));
  };
  const tally = () => {
    const c: Record<string, number> = {};
    for (const v of votes.values()) c[v] = (c[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(c));
    const lead = Object.keys(c).filter((id) => c[id] === top);
    caught = lead.length === 1 && lead[0] === fake;
    if (caught && on(fake)) {
      phase = 'guess';
      ctx.phase(20_000, show);
    } else show();
  };
  const show = () => {
    phase = 'show';
    for (const [id, v] of votes) if (id !== fake && v === fake) score[id] = (score[id] || 0) + 3;
    if (!caught) score[fake] = (score[fake] || 0) + 5;
    else if (saved) score[fake] = (score[fake] || 0) + 3;
    ctx.phase(9000, next);
  };
  const check = () => {
    if (phase === 'read' && ctx.online().every((p) => seen.has(p.id))) talk(0);
    else if (phase === 'talk' && !on(order[turn])) talk(turn + 1);
    else if (phase === 'vote' && ctx.online().every((p) => votes.has(p.id))) tally();
    else if (phase === 'guess' && !on(fake)) show();
  };
  next();

  const base = () => ({
    n, total: ROUNDS, phase, theme: theme.tema, order, speaker: phase === 'talk' ? order[turn] : null, turn,
    done: phase === 'read' ? [...seen] : [...votes.keys()],
    ...(phase === 'guess' ? { fake } : {}),
    ...(phase === 'show' ? { fake, word, caught, saved, votes: [...votes] } : {}),
  });
  return {
    input(id, m) {
      if (m.t === 'seen' && phase === 'read') seen.add(id);
      else if (m.t === 'done' && phase === 'talk' && order[turn] === id) return talk(turn + 1);
      else if (m.t === 'vote' && phase === 'vote' && !votes.has(id) && m.id !== id && order.includes(m.id)) votes.set(id, m.id);
      else if (m.t === 'guess' && phase === 'guess' && id === fake && options.includes(m.w)) {
        saved = m.w === word;
        return show();
      } else return;
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({
      ...base(),
      role: id === fake ? 'fake' : 'in',
      secret: id === fake ? null : word,
      options: phase === 'guess' && id === fake ? options : null,
      mine: votes.get(id) ?? null,
      seen: seen.has(id),
    }),
  };
};
export default impostore;
