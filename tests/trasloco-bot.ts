import { CELL } from '@/games/trasloco/levels';
import { CW, type World } from '@/games/trasloco/sim';

/**
 * Giocatore finto, volutamente mediocre: va verso il prossimo interruttore o spinge il mobile,
 * e salta quando trova un ostacolo o quando la meta è più in alto. Serve a provare che i livelli si finiscono.
 */
export function drive(w: World) {
  const l = w.level;
  const c = w.cargo;
  // Prossimo ostacolo chiuso davanti al mobile, oppure nessuno.
  const next = l.switches.find((s) => !w.opened.has(s.id));
  for (const m of w.men) {
    if (Math.random() > 0.25) continue; // tempi di reazione umani
    let goal = c.x - CW / 2 - 10;
    let up = false;
    let push = true;
    if (next) {
      push = false;
      goal = next.x * CELL;
      up = m.y > next.row * CELL + 20;
      if (up) {
        // Mensola più bassa ancora sopra i piedi, tra le ultime prima dell'interruttore.
        const steps = l.ledges.filter(([x, row]) => row * CELL < m.y - 20 && row >= next.row && x * CELL > goal - 600).sort((a, b) => b[1] - a[1]);
        if (steps[0]) goal = (steps[0][0] + steps[0][2] / 2) * CELL;
      } else {
        // Una saracinesca bassa in mezzo si scavalca passando dalle mensole.
        const wall = l.gates.find(([x, top, id]) => top > 0 && !w.opened.has(id) && x * CELL > m.x && x * CELL < goal);
        if (wall && m.y > wall[1] * CELL + CELL) {
          const steps = l.ledges.filter(([x, row]) => row * CELL < m.y - 20 && x < wall[0] && x > wall[0] - 10).sort((a, b) => b[1] - a[1]);
          if (steps[0]) (goal = (steps[0][0] + steps[0][2] / 2) * CELL), (up = true);
        }
      }
    }
    const dx = goal - m.x;
    if (push) {
      const back = c.x - CW / 2 - 20;
      m.d = m.x <= back ? 1 : -1;
      if (m.x > c.x && m.y > c.y - 90) m.want = 0.12; // davanti al mobile: lo scavalca per tornare dietro
    } else m.d = Math.abs(dx) < 25 ? 0 : Math.sign(dx);
    const ahead = m.x + m.d * 60;
    const gap = m.ground && m.y >= 14 * CELL - 1 && !l.floor.some(([a, b]) => ahead > a * CELL && ahead < b * CELL) && !l.bridges.some(([x, bw, id]) => w.opened.has(id) && ahead > x * CELL && ahead < (x + bw) * CELL);
    const blocked = m.d !== 0 && Math.abs(m.vx) < 20 && !push;
    if (gap || m.y > 14 * CELL + 30 || (up && Math.abs(dx) < 140 && Math.random() < 0.5) || (blocked && Math.random() < 0.5)) m.want = 0.12;
  }
}
