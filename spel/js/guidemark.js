// Ljuset runt det guiden pekar på: mörk skärm med ett hål, en hand och en bubbla på andra sidan av målet.
import { $ } from './ui.js';
import { ikon } from './ikoner.js';
let sist = '';
export function spelMark(e, text = '', starkt = false) {
  const h = $('#guide'); if (!e) { if (sist) { h.classList.remove('pa'); document.body.classList.remove('guidad'); sist = ''; } return; }
  const r = e.getBoundingClientRect(), p = 7, x = r.left - p, y = r.top - p, w = r.width + p * 2, b = r.height + p * 2, n = [Math.round(x), Math.round(y), Math.round(w), Math.round(b), text, starkt].join(); if (n === sist) return; const ny = !sist; sist = n; document.body.classList.add('guidad');
  if (ny || !h.firstElementChild) h.innerHTML = `<div class="hal"></div><div class="gbubbla"></div><div class="ghand">${ikon('hand', 58)}</div>`; const [hal, bub, hand] = h.children; hal.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${b}px`; hal.classList.toggle('starkt', starkt); bub.textContent = text;
  const under = r.top < innerHeight * 0.5; bub.style.top = under ? `${Math.min(innerHeight - 150, r.bottom + 78)}px` : 'auto'; bub.style.bottom = under ? 'auto' : `${innerHeight - r.top + 78}px`; hand.classList.toggle('upp', !under); hand.style.left = `${Math.max(8, Math.min(innerWidth - 66, r.left + r.width / 2 - 24))}px`; hand.style.top = under ? `${r.bottom + 4}px` : `${r.top - 64}px`; h.classList.add('pa');
}
