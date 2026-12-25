import { mode } from './lang.js';
import * as THREE from '../../vendor/three.module.min.js';
// Everything that shows the way: arrows flowing along the ground, a ring and a bouncing arrow at the target, and the round map.
export class Guide {
  constructor(scene) {
    const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); }, arrow = (w, s, h, t, b) => [[0, t], [w, h], [s, h], [s, b], [-s, b], [-s, h], [-w, h]];
    const mat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide });
    this.group = new THREE.Group(); this.group.visible = false; this.length = 0; this.arrows = Array.from({ length: 16 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(shape(arrow(1.75, .74, .2, 2.4, -1.8)), mat('#ffffff')), b = new THREE.Mesh(shape(arrow(1.26, .5, .42, 2, -1.58)), mat('#1c5fe0')); g.rotation.order = 'YXZ'; a.position.y = .1; b.position.y = .13; a.renderOrder = 2; b.renderOrder = 3; g.add(a, b); this.group.add(g); return g; });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.55, 40).rotateX(-Math.PI / 2), mat('#1c5fe0', .95)); this.disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40).rotateX(-Math.PI / 2), mat('#8fb6ff', .35));
    this.drop = new THREE.Mesh(new THREE.ConeGeometry(1, 1.9, 4).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: '#1c5fe0', emissive: '#1c5fe0', emissiveIntensity: .8 })); this.group.add(this.ring, this.disc, this.drop); scene.add(this.group);
    this.map = document.getElementById('map'); this.ctx = this.map.getContext('2d');
  }
  draft(plan) { // the building seen from above, drawn once
    const c = this.sheet = document.createElement('canvas'), b = this.b = plan.bounds; c.width = (b.x1 - b.x0) * 2; c.height = (b.z1 - b.z0) * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(-b.x0, -b.z0);
    const tone = { har: '#d9cba9', cheil: '#e3d7bb', nashim: '#ecdfc2', yisrael: '#f3e8cf', kohanim: '#fbf3df', south: '#fbf3df', between: '#fbf3df', heichal: '#fbf3df', out: '#cbbc99', city: '#c9c4b8' }; for (const z of [...plan.zones].reverse()) { g.fillStyle = tone[z.id] || '#ddd'; g.fillRect(z.x0, z.z0, z.x1 - z.x0, z.z1 - z.z0); }
    for (const s of plan.solid) { if (s.y1 > 500 || s.over) continue; g.fillStyle = s.round ? '#b39f78' : s.y1 - s.y0 > 90 ? '#fff' : '#8a7550'; g.fillRect(s.x0, s.z0, Math.max(1, s.x1 - s.x0), Math.max(1, s.z1 - s.z0)); }
  }
  update(t, me, yaw, face, route, phys, still) {
    const on = route.length > 0; this.group.visible = on; const path = on ? [{ x: me.x, z: me.z }, ...route] : [], end = path[path.length - 1]; this.length = 0; for (let i = 1; i < path.length; i++) this.length += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
    if (on) {
      let i = 0, along = 4 + (still ? 0 : (t * 6) % 6.5), walked = 0; const floor = (x, z) => phys.under(x, z, me.y + 3) ?? phys.floor(x, z, 1e5) ?? me.y;
      for (const [n, a] of this.arrows.entries()) { a.visible = false; const want = along + n * 6.5; while (i < path.length - 1) { const p = path[i], q = path[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z); if (walked + l >= want) { const k = (want - walked) / l, x = p.x + (q.x - p.x) * k, z = p.z + (q.z - p.z) * k, y = floor(x, z), dx = (q.x - p.x) / l, dz = (q.z - p.z) / l, y1 = floor(x + dx * 1.7, z + dz * 1.7), y0 = floor(x - dx * 1.7, z - dz * 1.7); const up = y1 - y0; a.position.set(x, Math.max(y, (y0 + y1) / 2) + (up ? .35 : 0), z); a.rotation.set(Math.atan2(up, 3.4), Math.atan2(-dx, -dz), 0); a.visible = true; const o = Math.min(1, (want - 2) / 4) * (1 - n / 17); a.children[0].material.opacity = o * .85; a.children[1].material.opacity = o; break; } walked += l; i++; } }
      const y = Math.max(floor(end.x, end.z), floor(end.x + 2, end.z), floor(end.x - 2, end.z)) + .12, s = end.hw ? 1.6 : 1; for (const m of [this.ring, this.disc]) { m.position.set(end.x, y, end.z); m.scale.setScalar(s * (still ? 1 : 1 + Math.sin(t * 3) * .05)); } this.drop.position.set(end.x, y + 6.6 + (still ? 0 : Math.sin(t * 3.4) * .5), end.z); this.drop.rotation.y = t * 1.4; const far = Math.min(1, Math.max(.3, Math.hypot(end.x - me.x, end.z - me.z) / 16)); this.drop.scale.setScalar(far); this.drop.position.y -= (1 - far) * 1.6;
    }
    const c = this.map, n = c.clientWidth * Math.min(2, devicePixelRatio) | 0; if (!n) return; if (c.width !== n) c.width = c.height = n; const g = this.ctx, k = n / 190; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b9ab88'; g.fillRect(0, 0, n, n); g.translate(n / 2, n * .6); g.rotate(yaw); g.scale(k, k); g.translate(-me.x, -me.z);
    g.drawImage(this.sheet, this.b.x0, this.b.z0, this.b.x1 - this.b.x0, this.b.z1 - this.b.z0);
    if (on) { g.lineJoin = g.lineCap = 'round'; for (const [w, col] of [[7, '#fff'], [4.4, '#1c5fe0']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); path.forEach((p, j) => j ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z)); g.stroke(); } }
    const v = (x, z) => { const m = g.getTransform(), p = m.transformPoint(new DOMPoint(x, z)); return [p.x, p.y]; }, dot = on && v(end.x, end.z), north = v(me.x, me.z - 400); g.setTransform(1, 0, 0, 1, 0, 0);
    const rim = ([x, y], r) => { const dx = x - n / 2, dy = y - n / 2, l = Math.hypot(dx, dy), m = Math.min(1, r / l); return [n / 2 + dx * m, n / 2 + dy * m]; };
    if (dot) { const [x, y] = rim(dot, n * .44); g.fillStyle = '#c4242b'; g.strokeStyle = '#fff'; g.lineWidth = n / 60; g.beginPath(); g.arc(x, y, n * .045, 0, 7); g.fill(); g.stroke(); }
    { const [x, y] = rim(north, n * .43); g.fillStyle = '#1d2433'; g.font = `700 ${n * .1}px Assistant, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mode() === 'he' ? 'צ' : 'N', x, y); }
    g.translate(n / 2, n * .6); g.rotate(yaw - face); g.scale(n / 190, n / 190); g.fillStyle = '#1d2433'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.stroke(); g.fill();
  }
}
