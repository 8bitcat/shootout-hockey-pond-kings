// Köra Berta: ismaskinen spolar isen mellan matcherna. Fingret visar vägen, och varje ruta man kör över blir blank.
import { V, T, kamera, skugga, stro } from './varld.js';
import { bygg, slang } from './form.js';
import { berta } from './hus.js';
import { IS, SPOLA } from './balans.js';
import { $ } from './ui.js';
import { ikon } from './ikoner.js';
import { t } from './ord.js';
import { spela } from './ljud.js';
import { kann } from './mobil.js';

const R = 1.4, FART = 8.2;
export class SpolaVy {
  constructor(uppl) {
    this.U = uppl; this.g = new T.Group(); V.scen.add(this.g); this.b = berta(); this.g.add(this.b); this.x = 0; this.z = 15; this.r = Math.PI; this.mx = 0; this.mz = -1; this.kvar = SPOLA.sek; this.tid = 0; this.ren = 0; this.rutor = []; V.hemma = false;
    const h = IS.horn; for (let x = -IS.b + 1; x < IS.b; x += R) for (let z = -IS.l + 1; z < IS.l; z += R) { const hx = Math.abs(x) - (IS.b - h), hz = Math.abs(z) - (IS.l - h); if ((hx > 0 && hz > 0 && Math.hypot(hx, hz) > h - 0.4) || (Math.abs(Math.abs(z) - IS.mal - 0.5) < 1.6 && Math.abs(x) < 2.6)) continue; this.rutor.push({ x, z, kvar: 1 }); }
    const m = this.im = new T.InstancedMesh(bygg((b) => { b.lada(R * 0.98, 0.05, R * 0.98, 'snon', 0, 0.02, 0, 0, 0, 0, 0.02); b.kula(0.22, 'snob', 0.2, 0.05, -0.2, 1.4, 0.4, 1, 0); }).geo(), new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.78 }), this.rutor.length); m.frustumCulled = false; m.receiveShadow = true; this.M = new T.Matrix4(); this.rutor.forEach((_, i) => this.satt(i, 1)); this.g.add(m);
    this.h = $('#spelyta'); this.h.innerHTML = `<button class="lapp paus" data-k="paus" aria-label="${t('paus')}">${ikon('paus', 22)}<small>${t('paus')}</small></button><div class="straffrad"><b>${t('spola')}</b><span class="spolrad"><i class="stapel"><u id="spDel"></u></i><strong id="spTid"></strong></span></div><p class="straffrad2 pa" id="spTips">${t('spolaTips')}</p>`; this.steg(0); kamera(0, 27, 34, 0, 0, 8, { direkt: true, fov: 46 });
  }
  satt(i, s) { const q = this.rutor[i]; this.M.makeScale(s, s, s).setPosition(q.x, 0, q.z); this.im.setMatrixAt(i, this.M); this.im.instanceMatrix.needsUpdate = true; }
  ner(x, y, id) { this.id = id; this.sx = x; this.sy = y; }
  ror(x, y, id) { if (id !== this.id) return; const dx = x - this.sx, dy = y - this.sy, d = Math.hypot(dx, dy); if (d < 8) return; this.mx = dx / d; this.mz = dy / d; this.gick = 1; $('#spTips')?.classList.remove('pa'); if (d > 60) { this.sx = x - dx / d * 60; this.sy = y - dy / d * 60; } }
  upp() { this.id = null; }
  steg(dt) {
    if (this.klar) return; this.tid += dt; if (this.gick) this.kvar -= dt; let d = (Math.atan2(this.mx, this.mz) - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += Math.max(-3.6 * dt, Math.min(3.6 * dt, d));
    if (this.gick) { this.x += Math.sin(this.r) * FART * dt; this.z += Math.cos(this.r) * FART * dt; const bx = IS.b - 1.5, bz = IS.l - 1.9; if (Math.abs(this.x) > bx) { this.x = Math.sign(this.x) * bx; } if (Math.abs(this.z) > bz) this.z = Math.sign(this.z) * bz; const mz = Math.abs(this.z) - IS.mal; if (mz > -1.6 && mz < 2.6 && Math.abs(this.x) < 3) { if (mz < 0) this.z = Math.sign(this.z) * (IS.mal - 1.6); else this.x = Math.sign(this.x || 1) * 3; } }
    this.b.position.set(this.x, 0, this.z); this.b.rotation.set(0, this.r, Math.sin(this.tid * 22) * 0.01); let nya = 0;
    this.rutor.forEach((q, i) => { if (q.kvar === 1 && Math.hypot(q.x - this.x, q.z - this.z) < 1.75) { q.kvar = 0.99; this.ren++; nya++; } if (q.kvar < 1 && q.kvar > 0) { q.kvar = Math.max(0, q.kvar - dt * 5); this.satt(i, q.kvar); } });
    if (nya) { stro(this.x, 0.2, this.z, 3, { farger: ['snoe', '#bfe6f5'], kraft: 2.4, upp: 2, bred: 2 }); if (this.tid - (this.lj || 0) > 0.16) { this.lj = this.tid; spela('spola', 0.35); } } const del = this.ren / this.rutor.length, e = $('#spDel'); if (e) { e.style.width = del * 100 + '%'; $('#spTid').textContent = Math.max(0, Math.ceil(this.kvar)); }
    const lz = Math.max(-8, Math.min(10, this.z * 0.75 - 2)); kamera(this.x * 0.35, 30, lz + 24, this.x * 0.35, 0, lz, { fart: 3, fov: 46 }); skugga(0, Math.round(lz), 22); if (del >= 0.995 || this.kvar <= 0) { this.klar = true; kann('MEDIUM'); spela('jubel'); this.U.klar(Math.min(1, del / 0.92)); }
  }
  bort() { slang(this.g); this.h.innerHTML = ''; }
}
