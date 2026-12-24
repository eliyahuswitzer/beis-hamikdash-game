// Mouse look like a shooter (click to capture the mouse, click again or Esc to let go), with dragging where capture is refused,
// and two thumbs on a touch screen. The wheel, + and -, or a pinch bring the view closer or further. Everything becomes {f, s, run}, a yaw, a pitch, and `press` for the action.
export class Controls {
  constructor(dom, on) {
    Object.assign(this, { keys: new Set(), jump: false, low: false, yaw: 0, pitch: -.12, stick: null, look: null, on: false, btn: false, dom, zoom: 8.4, pinch: null }); // zoom: how many amos behind the player the view stands
    const name = e => e.code.startsWith('Shift') ? 'Shift' : e.code, used = /^(Key[WASDEC]|Arrow|Shift|Space|Equal|Minus|NumpadAdd|NumpadSubtract)/;
    this.zoomBy = f => { if (f > 1 && on.out()) return; this.zoom = f > 1 && this.zoom < 2 ? 2.6 : Math.min(36, Math.max(1.9, this.zoom * f)); };
    dom.addEventListener('wheel', e => { if (!this.on) return; e.preventDefault(); this.zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 24 : 1))) * (e.ctrlKey ? .012 : .0022))); }, { passive: false });
    addEventListener('keydown', e => { if (!this.on || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyV' && !e.repeat) on.view(); if (e.code === 'KeyP' && !e.repeat) on.prefs(); if (e.code === 'KeyF' && !e.repeat) on.more(); if (e.code === 'Space' && !e.repeat) this.jump = true; if (e.code === 'KeyC' && !e.repeat) this.low = !this.low; if (/^Bracket(Left|Right)$/.test(e.code)) on.speed(e.code === 'BracketRight' ? 1 : -1); if (used.test(e.code)) { this.keys.add(name(e)); e.preventDefault(); } });
    addEventListener('keyup', e => this.keys.delete(name(e))); addEventListener('blur', () => this.keys.clear());
    const turn = (dx, dy, k) => { this.yaw -= dx * k; this.pitch = Math.max(-1.1, Math.min(1.2, this.pitch - dy * k)); };
    dom.addEventListener('pointerdown', e => {
      if (!this.on) return; if (e.pointerType === 'mouse') { if (document.pointerLockElement === dom) { document.exitPointerLock(); return; } if (e.button === 0) this.capture(); }
      try { dom.setPointerCapture(e.pointerId); } catch {}
      const p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, at: e.timeStamp }, k = this.stick;
      if (e.pointerType === 'touch' && !this.pinch && (this.look || (k && e.timeStamp - k.at < 220 && Math.hypot(k.dx, k.dy) < .25 && (k.x > innerWidth * .5) === (p.x > innerWidth * .5)))) { const a = this.look || k; if (a === k) { this.stick = null; this.draw(); } this.look = null; this.pinch = { a, b: p }; return; } // two fingers together are a pinch
      if (e.pointerType === 'touch' && e.clientX < innerWidth * .45 && !this.stick) { this.stick = p; this.draw(); } else this.look = p; });
    dom.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && document.pointerLockElement === dom) return; const n = this.pinch; if (n) { const q = [n.a, n.b].find(o => o.id === e.pointerId); if (q) { const d = () => Math.hypot(n.a.x - n.b.x, n.a.y - n.b.y), was = d(); q.x = e.clientX; q.y = e.clientY; this.zoomBy(was / Math.max(20, d())); return; } } const k = this.stick, l = this.look; if (k?.id === e.pointerId) { k.dx = Math.max(-1, Math.min(1, (e.clientX - k.x) / 55)); k.dy = Math.max(-1, Math.min(1, (e.clientY - k.y) / 55)); this.draw(); } else if (l?.id === e.pointerId) { turn(e.clientX - l.x, e.clientY - l.y, e.pointerType === 'touch' ? .0062 : .0042); l.x = e.clientX; l.y = e.clientY; } });
    addEventListener('mousemove', e => { if (this.on && document.pointerLockElement === dom && Math.abs(e.movementX) < 400) turn(e.movementX, e.movementY, .0024); });
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === dom && !this.on) document.exitPointerLock(); }); // a panel opened before the mouse was taken
    const up = e => { if (this.pinch && [this.pinch.a.id, this.pinch.b.id].includes(e.pointerId)) this.pinch = null; if (this.stick?.id === e.pointerId) { this.stick = null; this.draw(); } if (this.look?.id === e.pointerId) this.look = null; }; dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
  }
  capture() { if (matchMedia('(pointer:coarse)').matches) return; try { const p = this.dom.requestPointerLock?.(); p?.catch?.(() => {}); } catch {} }
  enable(v) { this.on = v; if (!v) { this.keys.clear(); this.btn = this.jump = false; this.stick = this.look = this.pinch = null; this.draw(); if (document.pointerLockElement) document.exitPointerLock(); } }
  get press() { return this.on && (this.btn || this.keys.has('KeyE')); }
  draw() { const s = document.getElementById('stick'), k = this.stick; s.hidden = !k; if (k) { s.style.left = k.x + 'px'; s.style.top = k.y + 'px'; s.firstElementChild.style.transform = `translate(${k.dx * 34}px,${k.dy * 34}px)`; } }
  read(dt) { const k = this.keys, h = (...a) => a.some(x => k.has(x)) ? 1 : 0, z = h('Minus', 'NumpadSubtract') - h('Equal', 'NumpadAdd'); if (z) this.zoomBy(Math.exp(z * dt * 1.6)); let f = h('KeyW', 'ArrowUp') - h('KeyS', 'ArrowDown'), s = h('KeyD') - h('KeyA'); this.yaw += (h('ArrowLeft') - h('ArrowRight')) * dt * 1.9; let run = k.has('Shift'); if (this.stick) { f = -this.stick.dy; s = this.stick.dx; run = Math.hypot(f, s) > .93; } const l = Math.hypot(f, s); return l > 1 ? { f: f / l, s: s / l, run } : { f, s, run }; }
}
