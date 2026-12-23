import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serverGames } from '@/games/_registry.server';
import { Room } from '@/server/room';
import { LEVELS } from '@/games/trasloco/levels';
import { World } from '@/games/trasloco/sim';
import { match } from '@/games/caccia-colore/color';
import { normalize } from '@/lib/text';
import { drive } from './trasloco-bot';

const SPEED = 60;
const rnd = (n: number) => Math.floor(Math.random() * n);

/** Tavolo finto: i telefoni sono funzioni che rispondono a quello che vedono. */
function table(n: number, adult: boolean, teams = false) {
  const views = new Map<string, any>();
  const tvViews: any[] = [];
  const events: string[] = [];
  let state: any;
  const room = new Room('TEST', {
    tv: (ev, d: any) => {
      if (ev === 'room') state = d;
      if (ev === 'view') tvViews.push(structuredClone(d.data));
      if (ev === 'ev') events.push(d.name);
    },
    player: (id, ev, d: any) => ev === 'view' && views.set(id, d.data),
  }, null, SPEED);
  const errors: unknown[] = [];
  room.onError = (e) => errors.push(e);
  const ids = Array.from({ length: n }, (_, i) => (room.join({ name: `G${i}` }) as any).id as string);
  room.command({ c: 'settings', adult, teams }, null);
  return { room, ids, views, tvViews, events, errors, state: () => state ?? room.state() };
}

/** Risposta plausibile per ogni gioco, letta dalla vista privata. */
const bots: Record<string, (v: any, id: string) => any> = {
  'quiz-lampo': (v) => v.right === null && v.mine === null && { a: rnd(4) },
  'mente-sporca': (v) => v.right === null && v.mine === null && { a: rnd(4) },
  'quanto-ci-vai': (v) => v.open && v.mine === null && { v: rnd(2000) },
  'tiro-fune': (v) => ({ t: 'tap', at: v.beats.find((b: number) => Math.abs(b - Date.now()) < 200) ?? Date.now() }),
  'corsa-pazza': () => (Math.random() < 0.2 ? { t: 'dash' } : { t: 'm', x: Math.random() * 2 - 1, y: Math.random() * 2 - 1 }),
  territorio: () => ({ t: 'm', x: Math.random() * 2 - 1, y: Math.random() * 2 - 1 }),
  disegna: (v, id) => v.artist === id ? (v.phase === 'pick' ? { t: 'pick', w: v.words[0] } : { t: 's', p: [rnd(1000), rnd(750), rnd(1000), rnd(750)], c: 1, w: 8, new: true }) : v.phase === 'draw' && !v.mine && { t: 'guess', text: 'gatto' },
  bugiardo: (v, id) => v.phase === 'write' ? !v.sent && { t: 'lie', text: 'bugia ' + id } : v.phase === 'vote' && v.mine === null && { t: 'vote', i: rnd(v.options.length) },
  impostore: (v, id) => v.phase === 'read' ? { t: 'seen' } : v.speaker === id ? { t: 'done' } : v.phase === 'vote' && v.mine === null ? { t: 'vote', id: v.order[rnd(v.order.length)] } : v.options && { t: 'guess', w: v.options[0] },
  'caccia-colore': (v) => v.phase === 'hunt' && { t: 'shot', rgb: [rnd(256), rnd(256), rnd(256)], img: null },
  bomba: (v) => v.task && { id: v.task.id, a: v.task.options?.[rnd(4)] },
  champagne: (v) => ({ v: v.phase === 'shake' ? 1 : 0.2 }),
  'sulla-fronte': (v, id) => v.who === id && (v.phase === 'ready' ? { t: 'go' } : { t: Math.random() < 0.7 ? 'ok' : 'pass', w: v.w }),
  'completa-frase': (v, id) => v.phase === 'write' ? !v.sent && { t: 'text', text: 'boh ' + id } : v.phase === 'vote' && v.mine === null && { t: 'vote', i: rnd(v.cards.length) },
  asta: (v, id) => v.phase === 'bid' && v.mine === null && { b: rnd(v.coins[id] + 1) },
  'versi-equivoci': (v, id) => v.actor === id ? { t: 'go' } : v.phase === 'act' && v.mine === null && { a: rnd(4) },
  trasloco: () => (Math.random() < 0.3 ? { t: 'j' } : { t: 'k', d: rnd(3) - 1 }),
  intesa: (v, id) => words(v, id, v.crew.includes(id)),
  mimo: (v, id) => words(v, id, v.star === id),
  'parole-vietate': (v, id) => words(v, id, v.star === id),
  'obbligo-verita': (v, id) =>
    v.phase === 'setup' ? v.captain === id && allDecks(v)
    : v.phase === 'round' ? v.captain === id && { t: 'end' }
    : v.phase === 'choose' ? v.star === id && { t: 'pick', v: Math.random() < 0.5 ? 'obbligo' : 'verita' }
    : v.phase === 'act' ? v.star !== id && { t: 'vote', v: Math.random() < 0.7 } : v.star === id && { t: 'next' },
};

/** Sceglie tutte le categorie, poi parte: così si pesca da più mazzi. */
function allDecks(v: any) {
  const d = v.decks.find((x: any) => !v.chosen.includes(x.id));
  return d ? { t: 'deck', id: d.id } : { t: 'go' };
}

/** Giochi di parole: il capotavola sceglie i mazzi, chi guida avanza, a fine giro si chiude. */
function words(v: any, id: string, drives: boolean) {
  if (v.phase === 'setup') return v.captain === id && allDecks(v);
  if (v.phase === 'round') return v.captain === id && { t: 'end' };
  if (v.phase === 'ready') return { t: 'go' };
  return drives && { t: ['ok', 'pass', 'swap'][rnd(3)], k: v.k, by: v.crew[0] };
}

const JUNK = [null, 0, 'x', [], {}, { t: 'x' }, { a: -1 }, { a: 1e9 }, { v: NaN }, { v: 'a' }, { t: 'vote', i: '__proto__' }, { t: 'pick', w: {} }, { b: -5 }, { t: 's', p: ['a', 1] }, { t: 'shot', rgb: [1, 2] }, { t: 'guess', text: {} }, { t: 'm', x: 'NaN' }];

async function until(cond: () => boolean, ms: number) {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 4));
  }
  return true;
}

for (const [id, g] of Object.entries(serverGames)) {
  for (const n of [g.meta.minPlayers, 7]) {
    test(`${id}: partita completa in ${n}`, async () => {
      assert.ok(bots[id], 'manca il bot di prova per questo gioco');
      const t = table(n, true, n === 7);
      assert.equal(t.room.command({ c: 'start', game: id }, null), null);
      assert.equal(t.room.state().status, 'intro');
      t.ids.forEach((p) => t.room.command({ c: 'ready' }, p));
      assert.equal(t.room.state().status, 'play');
      let k = 0;
      const drive = setInterval(() => {
        for (const p of t.ids) {
          const v = t.views.get(p);
          const m = v && bots[id](v, p);
          if (m) t.room.input(p, m);
        }
        t.room.input(t.ids[0], JUNK[k++ % JUNK.length] as any);
      }, 5);
      const done = await until(() => t.room.state().status !== 'play', 15_000);
      clearInterval(drive);
      assert.deepEqual(t.errors, []);
      assert.ok(done, 'la partita non finisce');
      const s = t.room.state();
      assert.equal(s.status, 'results');
      assert.ok(Object.values(s.result!.points).every((x) => Number.isInteger(x) && x >= 0 && x <= 1000), JSON.stringify(s.result));
      if (n === 7) assert.ok(s.result!.teamPoints);
      t.room.close();
    });
  }
  test(`${id}: nessuno risponde e qualcuno se ne va`, async () => {
    const t = table(g.meta.minPlayers + 2, true);
    t.room.command({ c: 'start', game: id }, null);
    t.room.command({ c: 'go' }, null);
    setTimeout(() => t.room.disconnect(t.ids[0]), 30);
    setTimeout(() => t.room.remove(t.ids[1]), 60);
    const done = await until(() => t.room.state().status !== 'play', g.meta.untimed ? 300 : 15_000);
    assert.deepEqual(t.errors, []);
    if (g.meta.untimed) {
      // Senza cronometro la partita aspetta: deve poterla chiudere il nuovo capotavola.
      assert.equal(t.room.state().status, 'play');
      t.room.input(t.room.captain!, { t: 'end' });
      assert.equal(t.room.state().status, 'results');
    } else assert.ok(done, 'la partita resta bloccata');
    t.room.close();
  });
}

test('i segreti non arrivano alla TV', async () => {
  const t = table(4, false);
  t.room.command({ c: 'start', game: 'impostore' }, null);
  t.room.command({ c: 'go' }, null);
  await until(() => t.views.size === 4 && t.tvViews.length > 0, 1000);
  const secret = [...t.views.values()].map((v) => v.secret).find(Boolean);
  const live = t.tvViews.filter((v) => v.phase !== 'show');
  assert.ok(secret && live.length);
  assert.ok(!live.some((v) => JSON.stringify(v).includes(`"${secret}"`)) && live.every((v) => !('role' in v)));
  t.room.close();
});

test('Intesa: chi indovina e la TV non vedono la parola', async () => {
  const t = table(3, false);
  t.room.command({ c: 'start', game: 'intesa' }, null);
  t.room.command({ c: 'go' }, null);
  t.room.input(t.ids[0], { t: 'go' });
  t.room.input(t.ids[0], { t: 'go' });
  await until(() => [...t.views.values()].some((v) => v.card), 1000);
  const star = t.tvViews.at(-1).star;
  assert.equal(t.views.get(star).card, null);
  assert.equal([...t.views.values()].filter((v) => v.card).length, 2);
  assert.ok(t.tvViews.every((v) => !v.card));
  assert.ok(!t.views.get(star).decks.some((d: any) => d.adult), 'mazzi per adulti senza modalità adulti');
  t.room.close();
});

for (const [i, l] of LEVELS.entries()) {
  test(`trasloco: "${l.name}" si finisce in 2, 6, 8 e 16`, () => {
    for (const n of [2, 6, 8, 16]) {
      const w = new World(i, Array.from({ length: n }, (_, k) => `p${k}`));
      let t = 0;
      for (; !w.done && t < 240; t += 1 / 60) {
        drive(w);
        w.step(1 / 60);
        assert.ok(w.men.every((m) => Number.isFinite(m.x) && Number.isFinite(m.y) && m.y > 0));
      }
      assert.ok(w.done, `in ${n} il livello non si finisce`);
    }
  });
}

test('Intesa in 8: suggeriscono in tre e il terzetto cambia', async () => {
  const t = table(8, false);
  t.room.command({ c: 'start', game: 'intesa' }, null);
  t.room.command({ c: 'go' }, null);
  t.room.input(t.ids[0], { t: 'go' });
  const trios = new Set<string>();
  for (let turn = 0; turn < 8; turn++) {
    t.room.input(t.ids[0], { t: 'go' });
    for (let k = 0; k < 5; k++) {
      await new Promise((r) => setTimeout(r, 5));
      const v = t.tvViews.at(-1);
      assert.equal(v.phase, 'play');
      assert.equal(v.crew.length, 3);
      assert.ok(!v.crew.includes(v.star));
      trios.add(v.crew.join());
      t.room.input(v.crew[0], { t: 'ok', k: t.views.get(v.crew[0]).k });
    }
  }
  assert.equal(trios.size, 8);
  t.room.close();
});

test('comandi: solo il capotavola, giochi per adulti protetti, minimo giocatori', () => {
  const t = table(2, false);
  assert.match(t.room.command({ c: 'start', game: 'quiz-lampo' }, t.ids[1])!, /capotavola/);
  assert.match(t.room.command({ c: 'start', game: 'mente-sporca' }, t.ids[0])!, /adulti/);
  assert.match(t.room.command({ c: 'start', game: 'impostore' }, t.ids[0])!, /3 in su/);
  assert.match(t.room.command({ c: 'start', game: '__proto__' }, t.ids[0])!, /sconosciuto/);
  t.room.disconnect(t.ids[0]);
  assert.equal(t.room.captain, t.ids[1]);
  t.room.close();
});

test('riconnessione: stesso posto, stessi punti, niente token in giro', () => {
  const t = table(1, false);
  const a = t.room.join({ name: 'G0' }) as any;
  assert.equal(t.room.state().players[1].name, 'G0 2');
  t.room.disconnect(a.id);
  assert.equal((t.room.join({ token: a.token }) as any).id, a.id);
  assert.equal(t.room.state().players.length, 2);
  assert.ok(!JSON.stringify(t.room.state()).includes(a.token));
});

test('serata a sorpresa arriva al podio', async () => {
  const t = table(3, false);
  t.room.command({ c: 'serata', n: 2 }, null);
  const drive = setInterval(() => {
    if (t.room.state().status === 'intro') t.room.command({ c: 'go' }, null);
    if (t.room.state().status === 'results') t.room.command({ c: 'next' }, null);
  }, 5);
  assert.ok(await until(() => t.room.state().status === 'final', 20_000));
  clearInterval(drive);
  t.room.close();
});

test('testo e colori', () => {
  assert.equal(normalize('L’Unicorno!'), 'unicorno');
  assert.equal(normalize(' Caffè  '), 'caffe');
  assert.equal(match([40, 175, 180], [40, 175, 180]), 100);
  assert.ok(match([40, 175, 180], [60, 170, 170]) > match([190, 25, 45], [60, 170, 170]) + 30);
});
