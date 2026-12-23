import { CELL, FLOOR, LEVELS, type Level } from './levels';

export const PW = 44;
export const PH = 50;
export const CW = 130;
export const CH = 100;
/** Lunghezza a riposo dell'elastico tra due vicini. */
export const REST = 95;

const GRAVITY = 2200;
const RUN = 310;
const JUMP = 870;

export interface Man {
  id: string;
  x: number; // centro
  y: number; // piedi
  vx: number;
  vy: number;
  d: number; // -1, 0, 1
  want: number; // salto richiesto, secondi residui
  coyote: number;
  ground: boolean;
  dx: number;
  dy: number;
  on: Man | 'cargo' | null;
  coins: number;
  push: number;
  falls: number;
  sling: number;
  /** Secondi passati a penzolare sotto il pavimento. */
  hung: number;
}
interface Rect { x: number; y: number; w: number; h: number }

const FLOOR_Y = FLOOR * CELL;

/** Mondo a passi fissi, senza timer: il gioco lo fa avanzare, i test lo giocano a tutta velocità. */
export class World {
  readonly level: Level;
  men: Man[] = [];
  cargo: { x: number; y: number; vy: number };
  opened = new Set<string>();
  coins: Set<number>;
  pushing = 0;
  done = false;
  events: { name: 'coin' | 'open' | 'fall' | 'goal'; id?: string }[] = [];
  private solids: Rect[] = [];
  private heading = 1;

  constructor(readonly index: number, ids: string[], prev?: Man[]) {
    this.level = LEVELS[index];
    this.cargo = { x: this.level.cargo.x * CELL, y: FLOOR_Y, vy: 0 };
    this.coins = new Set(this.level.coins.map((_, i) => i));
    ids.forEach((id, i) => {
      const old = prev?.find((m) => m.id === id);
      this.men.push({
        id, x: 60 + (i * 300) / Math.max(1, ids.length - 1), y: FLOOR_Y, vx: 0, vy: 0, d: 0, want: 0, coyote: 0, ground: true, dx: 0, dy: 0, on: null,
        coins: old?.coins ?? 0, push: old?.push ?? 0, falls: old?.falls ?? 0, sling: 0, hung: 0,
      });
    });
    this.rebuild();
  }

  /** Persone che devono spingere insieme, e persone richieste da una pedana. */
  need() {
    return Math.max(1, Math.min(6, Math.ceil(this.men.length * this.level.cargo.effort)));
  }
  plate(id: string) {
    const s = this.level.switches.find((x) => x.id === id)!;
    const here = this.men.filter((m) => m.ground && Math.abs(m.x - s.x * CELL) < 105 && Math.abs(m.y - s.row * CELL) < 160).length;
    return { here, need: Math.max(1, Math.floor(this.men.length * (s.share ?? 1))) };
  }

  private rebuild() {
    const l = this.level;
    this.solids = [
      ...l.floor.map(([a, b]) => ({ x: a * CELL, y: FLOOR_Y, w: (b - a) * CELL, h: 400 })),
      ...l.gates.filter((g) => !this.opened.has(g[2])).map(([x, top]) => ({ x: x * CELL, y: top === 0 ? -2000 : top * CELL, w: 30, h: top === 0 ? FLOOR_Y + 2000 : FLOOR_Y - top * CELL })),
      ...l.bridges.filter((b) => this.opened.has(b[2])).map(([x, w]) => ({ x: x * CELL, y: FLOOR_Y, w: w * CELL, h: 24 })),
      { x: -100, y: -2000, w: 100, h: 3000 },
      { x: l.w * CELL, y: -2000, w: 100, h: 3000 },
    ];
  }

  remove(id: string) {
    this.men = this.men.filter((m) => m.id !== id);
    this.men.forEach((m) => (m.on = null));
  }

  step(dt: number) {
    const { men, cargo } = this;
    if (this.done) return;

    // Elastici tra vicini di fila.
    for (let i = 0; i + 1 < men.length; i++) {
      const [a, b] = [men[i], men[i + 1]];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d <= REST) continue;
      const [nx, ny] = [dx / d, dy / d];
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      const f = Math.max(0, Math.min(6000, (d - REST) * 14 + rel * 3)) * dt;
      a.vx += nx * f;
      a.vy += ny * f;
      b.vx -= nx * f;
      b.vy -= ny * f;
    }

    // Spinta: conta chi è attaccato al mobile e ci cammina contro.
    const side = (dir: number) =>
      men.filter((m) => m.d === dir && m.y > cargo.y - CH + 8 && m.y - PH < cargo.y - 4 && Math.abs(cargo.x - dir * (CW / 2 + PW / 2) - m.x) < 7);
    const right = side(1);
    const left = side(-1);
    const dir = right.length >= left.length ? 1 : -1;
    const team = dir > 0 ? right : left;
    const net = Math.abs(right.length - left.length);
    this.pushing = team.length;
    let cdx = 0;
    if (net >= this.need()) {
      cdx = this.moveCargo(dir * 150 * dt);
      if (cdx) {
        this.heading = dir;
        for (const m of team) m.push += dt;
      }
    } else if (cargo.vy === 0) {
      // In bilico su una buca chi spinge non ha dove stare: il mobile scivola da solo
      // sull'altro bordo e lascia dietro di sé lo spazio per atterrare.
      const back = [12, -80].map((k) => cargo.x - this.heading * (CW / 2 - k));
      const front = cargo.x + this.heading * (CW / 2);
      const holds = (x: number) => this.solids.some((q) => q.y === cargo.y && x >= q.x && x <= q.x + q.w);
      if (!back.every(holds) && holds(front)) cdx = this.moveCargo(this.heading * 190 * dt);
    }
    cargo.vy = Math.min(1200, cargo.vy + GRAVITY * dt);
    let cy = cargo.y + cargo.vy * dt;
    for (const s of this.solids)
      if (cargo.x + CW / 2 > s.x && cargo.x - CW / 2 < s.x + s.w && cargo.y <= s.y + 1 && cy >= s.y) {
        cy = s.y;
        cargo.vy = 0;
      }
    cargo.y = cy;
    if (cargo.y > 1300) {
      // Mobile nel vuoto: torna indietro di qualche passo.
      const gap = this.level.floor.find(([, b], i, all) => cargo.x < (all[i + 1]?.[0] ?? 999) * CELL && cargo.x > (b - 2) * CELL);
      cargo.x = Math.max(this.level.cargo.x * CELL, ((gap?.[1] ?? 12) - 6) * CELL);
      cargo.y = FLOOR_Y - 200;
      cargo.vy = 0;
      this.events.push({ name: 'fall' });
    }

    for (const m of men) {
      if (m.on) {
        const o = m.on === 'cargo' ? { dx: cdx, dy: 0 } : m.on;
        this.moveX(m, o.dx);
        if (o.dy < 0) m.y += o.dy;
      }
    }
    for (const m of men) {
      const [x0, y0] = [m.x, m.y];
      const target = m.d * RUN;
      // Chi sta fermo fa un po' da zavorra, chi corre riesce a trascinarlo.
      const acc = (m.ground ? (m.d ? 3600 : 1700) : m.d ? 2300 : 300) * dt;
      m.vx += Math.max(-acc, Math.min(acc, target - m.vx));
      m.vy += GRAVITY * dt;
      m.want = Math.max(0, m.want - dt);
      m.sling = Math.max(0, m.sling - dt);
      m.coyote = m.ground ? 0.1 : Math.max(0, m.coyote - dt);
      if (m.want > 0) {
        if (m.coyote > 0) {
          m.vy = -JUMP;
          m.want = m.coyote = 0;
          m.on = null;
        } else if (m.sling === 0 && this.hanging(m)) {
          m.vy = -JUMP * 1.1;
          m.want = 0;
          m.sling = 0.7;
        }
      }
      m.vx = Math.max(-1200, Math.min(1200, m.vx));
      m.vy = Math.max(-1300, Math.min(1300, m.vy));
      this.moveX(m, m.vx * dt);
      this.moveY(m, m.vy * dt);
      if (m.y < 60) (m.y = 60), (m.vy = Math.max(0, m.vy));
      m.dx = m.x - x0;
      m.dy = m.y - y0;
      // In tanti appesi alla stessa buca ci si zavorra a vicenda: dopo un po' si viene ripescati.
      m.hung = m.y > FLOOR_Y + 10 ? m.hung + dt : 0;
      if (m.y > 1150 || m.hung > 4) this.rescue(m);
      for (const i of this.coins) {
        const [cx, cyy] = this.level.coins[i];
        if (Math.abs(cx * CELL - m.x) < 45 && Math.abs(cyy * CELL - (m.y - PH / 2)) < 50) {
          this.coins.delete(i);
          m.coins++;
          this.events.push({ name: 'coin', id: m.id });
        }
      }
    }

    for (const s of this.level.switches) {
      if (this.opened.has(s.id)) continue;
      const hit = s.kind === 'leva'
        ? men.some((m) => Math.abs(m.x - s.x * CELL) < 40 && Math.abs(m.y - s.row * CELL) < 45)
        : men.length > 0 && this.plate(s.id).here >= this.plate(s.id).need;
      if (hit) {
        this.opened.add(s.id);
        this.rebuild();
        this.events.push({ name: 'open' });
      }
    }
    if (cargo.x >= this.level.goal * CELL && cargo.vy === 0) {
      this.done = true;
      this.events.push({ name: 'goal' });
    }
  }

  /** `a` poggia su `b`, anche attraverso altri: evita torri che si reggono da sole. */
  private restsOn(a: Man, b: Man): boolean {
    for (let o = a.on, i = 0; o && o !== 'cargo' && i < 20; o = o.on, i++) if (o === b) return true;
    return false;
  }

  /** Penzola: è più in basso di un vicino ben piantato a terra e l'elastico è teso. */
  private hanging(m: Man) {
    const i = this.men.indexOf(m);
    return [this.men[i - 1], this.men[i + 1]].some((o) => o && o.ground && o.y < m.y - 40 && Math.hypot(o.x - m.x, o.y - m.y) > REST * 1.25);
  }

  /** Chi cade ricompare sopra il compagno a terra più vicino in fila. */
  private rescue(m: Man) {
    const i = this.men.indexOf(m);
    const safe = this.men.filter((o) => o !== m && o.ground && o.y <= FLOOR_Y).sort((a, b) => Math.abs(this.men.indexOf(a) - i) - Math.abs(this.men.indexOf(b) - i))[0];
    m.x = safe ? safe.x : Math.max(60, this.cargo.x - 120);
    m.y = (safe ? safe.y : FLOOR_Y) - 90;
    m.vx = m.vy = 0;
    m.on = null;
    m.hung = 0;
    m.falls++;
    this.events.push({ name: 'fall', id: m.id });
  }

  private moveCargo(dx: number): number {
    const c = this.cargo;
    let x = c.x + dx;
    for (const s of this.solids)
      if (c.y > s.y + 2 && c.y - CH < s.y + s.h && x + CW / 2 > s.x && x - CW / 2 < s.x + s.w) x = dx > 0 ? s.x - CW / 2 : s.x + s.w + CW / 2;
    const moved = x - c.x;
    c.x = x;
    // Chi sta davanti viene spostato, o sollevato se è contro un muro.
    for (const m of this.men)
      if (m.y > c.y - CH + 4 && m.y - PH < c.y && Math.abs(m.x - c.x) < (CW + PW) / 2 - 0.5) {
        const to = c.x + Math.sign(m.x - c.x || dx) * ((CW + PW) / 2);
        this.moveX(m, to - m.x, true);
        if (Math.abs(m.x - c.x) < (CW + PW) / 2 - 1) m.y = c.y - CH;
      }
    return moved;
  }

  private moveX(m: Man, dx: number, ghost = false) {
    if (!dx) return;
    let x = m.x + dx;
    const c = this.cargo;
    const boxes = ghost ? this.solids : [...this.solids, { x: c.x - CW / 2, y: c.y - CH, w: CW, h: CH }];
    for (const s of boxes) {
      if (m.y <= s.y + 2 || m.y - PH >= s.y + s.h) continue;
      if (x + PW / 2 <= s.x || x - PW / 2 >= s.x + s.w) continue;
      // Già dentro in partenza: lo lascia uscire invece di bloccarlo.
      if (m.x + PW / 2 > s.x + 1 && m.x - PW / 2 < s.x + s.w - 1) continue;
      x = dx > 0 ? s.x - PW / 2 : s.x + s.w + PW / 2;
      m.vx = 0;
    }
    m.x = x;
  }

  private moveY(m: Man, dy: number) {
    const y0 = m.y;
    let y = y0 + dy;
    const over = (x: number, w: number, slack = 0) => m.x + PW / 2 - slack > x && m.x - PW / 2 + slack < x + w;
    let on: Man['on'] | false = false;
    const land = (top: number, what: Man['on'], tol = 3) => {
      if (dy >= 0 && y0 <= top + tol && y >= top) {
        y = top;
        on = what;
      }
    };
    for (const s of this.solids) {
      if (!over(s.x, s.w)) continue;
      if (dy < 0 && y0 - PH >= s.y + s.h - 3 && y - PH < s.y + s.h) {
        y = s.y + s.h + PH;
        m.vy = 0;
      } else land(s.y, null);
    }
    for (const [x, row, w] of this.level.ledges) if (over(x * CELL, w * CELL)) land(row * CELL, null);
    if (over(this.cargo.x - CW / 2, CW)) land(this.cargo.y - CH, 'cargo', 6);
    // Le teste dei compagni reggono: così si arriva più in alto.
    for (const o of this.men) if (o !== m && o.ground && !this.restsOn(o, m) && over(o.x - PW / 2, PW, 10)) land(o.y - PH, o, 6);
    m.ground = on !== false;
    m.on = on || null;
    if (m.ground) m.vy = 0;
    m.y = y;
  }
}
