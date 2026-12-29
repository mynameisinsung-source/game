import { ITEMS, RECIPES } from '../data/items.js';
export class Inventory {
  constructor(size = 36) { this.slots = Array(size).fill(null); this.sel = 0; this.equip = { body: null, trinket: null }; }
  get held() { return this.slots[this.sel]; }
  get item() { return this.held && ITEMS[this.held.k]; }
  count(k) { let n = 0; for (const s of this.slots) if (s?.k === k) n += s.n; return n; }
  add(k, n = 1) { // 남은 개수를 돌려준다
    const max = ITEMS[k].max;
    for (const s of this.slots) if (n && s?.k === k && s.n < max) { const m = Math.min(n, max - s.n); s.n += m; n -= m; }
    for (let i = 0; i < this.slots.length && n > 0; i++) if (!this.slots[i]) { const m = Math.min(n, max); this.slots[i] = { k, n: m }; n -= m; }
    return n;
  }
  remove(k, n = 1) { if (this.count(k) < n) return false; for (let i = this.slots.length - 1; i >= 0 && n > 0; i--) { const s = this.slots[i]; if (s?.k !== k) continue; const m = Math.min(n, s.n); s.n -= m; n -= m; if (!s.n) this.slots[i] = null; } return true; }
  take(i, n = 1) { const s = this.slots[i]; if (!s) return 0; const m = Math.min(n, s.n); s.n -= m; if (!s.n) this.slots[i] = null; return m; }
  swap(a, b) { const x = this.slots[a], y = this.slots[b]; if (x && y && x.k === y.k && a !== b) { const m = Math.min(x.n, ITEMS[x.k].max - y.n); y.n += m; x.n -= m; if (!x.n) this.slots[a] = null; } else { this.slots[a] = y; this.slots[b] = x; } }
  can(r, times = 1) { return Object.entries(r.need).every(([k, n]) => this.count(k) >= n * times); }
  craft(r) { if (!this.can(r)) return false; const back = JSON.stringify(this.slots); for (const k in r.need) this.remove(k, r.need[k]); if (this.add(r.out, r.n)) { this.slots = JSON.parse(back); return false; } return true; }
}
export { RECIPES };
