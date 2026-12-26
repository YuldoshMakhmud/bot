/* Xona sahnasi: rasm ustida shaffof 3D qatlam. Temir yo'lakda velosipedlar aylanib yuradi.
   Rasm (xona.webp) o'lchovi: ufq nuqtasi (.502, .540), orqa devor 6.9 m, shift 4.2 m, ko'z balandligi 1.38 m. */
import {build, T, V, rod, bend} from "./velosiped.js";

const FOCAL = .866, VPX = .502, VPY = .54, EYE = 1.38, WALL = 6.9, CEIL = 4.2;
const RX = 1.86, RZ = 1.3, RAIL = 3.02, RISE = .92;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export async function room({canvas, photo, list, brand, onIndex, onTap, still}) {
  const N = list.length;
  const gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: "high-performance"});
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.08;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(.5 / FOCAL) * 180 / Math.PI, 1, .1, 30);
  cam.position.set(0, EYE, 0);

  /* Xona yorug'ligi aks etishi uchun soddalashtirilgan xona */
  { const e = new T.Scene(), q = (c, k, w, h, p, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(...p); m.rotation.set(...r); e.add(m); };
    q("#a3a98c", .8, 6, 5, [0, 0, -3.5], [0, 0, 0]); q("#8f957b", .5, 6, 5, [0, 0, 3.5], [0, 0, 0]); q("#a3a98c", .75, 7, 5, [2.6, 0, 0], [0, Math.PI / 2, 0]); q("#a3a98c", .6, 7, 5, [-2.6, 0, 0], [0, Math.PI / 2, 0]);
    q("#efe9e0", 1.25, 6, 7, [0, 2.4, 0], [Math.PI / 2, 0, 0]); q("#d9cdbd", .8, 6, 7, [0, -1.7, 0], [Math.PI / 2, 0, 0]);
    for (const z of [-2.2, -.4, 1.6]) q("#fff6e2", 9, 1.05, 3.1, [-2.55, .35, z], [0, Math.PI / 2, 0]);
    q("#fff1da", 2.2, 1.6, 2.6, [1.6, -1.66, .4], [Math.PI / 2, 0, .5]);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(e, .02).texture; scene.environmentIntensity = .82; p.dispose(); }
  const sun = new T.DirectionalLight("#fff0d8", 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sun.shadow.intensity = .85;
  Object.assign(sun.shadow.camera, {left: -3.4, right: 3.4, top: 3.6, bottom: -3.2, near: .5, far: 16}); scene.add(sun, sun.target);
  const catcher = new T.ShadowMaterial({color: "#4a4436", opacity: .34});
  const floor = new T.Mesh(new T.PlaneGeometry(4.86, 7).rotateX(-Math.PI / 2), catcher); floor.position.set(0, 0, -WALL / 2 + .05);
  const wall = new T.Mesh(new T.PlaneGeometry(4.86, CEIL), catcher.clone()); wall.material.opacity = .2; wall.position.set(0, CEIL / 2, -WALL);
  const side = new T.Mesh(new T.PlaneGeometry(WALL, CEIL).rotateY(-Math.PI / 2), wall.material); side.position.set(2.43, CEIL / 2, -WALL / 2);
  for (const m of [floor, wall, side]) { m.receiveShadow = true; scene.add(m); }
  /* Pol ustidagi yumshoq soya */
  const blob = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(58,50,38,.5)"); g.addColorStop(.5, "rgba(58,50,38,.2)"); g.addColorStop(1, "rgba(58,50,38,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();

  /* Yo'lak */
  const track = new T.Group(); scene.add(track);
  const railAt = a => V(Math.sin(a) * RX, RAIL + RISE * (1 - Math.cos(a)) / 2, Math.cos(a) * RZ);
  const metal = new T.MeshStandardMaterial({color: "#33403a", roughness: .4, metalness: .35}), wire = new T.MeshStandardMaterial({color: "#4b524d", roughness: .35, metalness: .8}), brass = new T.MeshStandardMaterial({color: "#c79a4b", roughness: .28, metalness: 1});
  { const pts = Array.from({length: 40}, (_, i) => railAt(i / 40 * Math.PI * 2)), up = pts.map(p => p.clone().add(V(0, .062, 0)));
    const g = [bend(pts, .013, 160, 8, true), bend(up, .009, 160, 8, true)];
    for (let i = 0; i < 40; i++) g.push(rod(pts[i], up[i], .004, .004, 6));
    for (let i = 0; i < 6; i++) { const p = railAt((i + .5) / 6 * Math.PI * 2); g.push(rod(V(p.x, p.y + .06, p.z), V(p.x, CEIL, p.z), .0065, .0065, 8)); }
    const m = new T.Mesh(T.mergeGeometries(g), metal); m.castShadow = true; track.add(m); }

  /* Velosipedlar */
  const items = [];
  async function add(i) {
    const b = build(list[i].shape, brand), it = {b, i, color: new T.Color(), to: new T.Color(), pivot: new T.Group(), spin: new T.Group(), hanger: new T.Group(), sway: 0, vs: 0, yaw: 0, vyaw: 0};
    b.root.position.x = -b.mid; it.spin.add(b.root); it.pivot.add(it.spin); it.pivot.add(it.hanger); track.add(it.pivot);
    /* Kiyim ilgichiga o'xshash osma: aravacha, sim, uchburchak */
    const [h1, h2] = b.hang.map(p => V(p.x - b.mid, p.y)), apex = V(0, Math.max(h1.y, h2.y) + .27);
    const g = [rod(apex, h1, .0045, .0045, 8), rod(apex, h2, .0045, .0045, 8)], br = [new T.TorusGeometry(.022, .006, 8, 24).translate(0, apex.y + .016, 0)];
    for (const h of [h1, h2]) br.push(bend([V(h.x, h.y + .03, 0), V(h.x, h.y + .012, .026), V(h.x, h.y - .012, .02), V(h.x, h.y - .018, 0), V(h.x, h.y - .012, -.02), V(h.x, h.y + .012, -.026)], .0055, 24, 6, true));
    const a = new T.Mesh(T.mergeGeometries(g), wire), c = new T.Mesh(T.mergeGeometries(br), brass); a.castShadow = c.castShadow = true; it.spin.add(a, c);
    it.cable = new T.Mesh(new T.CylinderGeometry(.0055, .0055, 1, 8).translate(0, .5, 0), wire); it.cable.castShadow = true;
    it.trolley = new T.Mesh(T.mergeGeometries([new T.BoxGeometry(.1, .034, .03).translate(0, -.03, 0), new T.TorusGeometry(.016, .006, 8, 20).translate(-.03, .006, 0), new T.TorusGeometry(.016, .006, 8, 20).translate(.03, .006, 0)]), brass);
    it.hanger.add(it.cable, it.trolley); it.apex = apex.y;
    it.blob = new T.Mesh(new T.PlaneGeometry(1.9, .75).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false})); track.add(it.blob);
    items[i] = it; paint(i, true);
  }
  function paint(i, now) { const it = items[i]; if (!it) return; it.to.set(list[i].colors[list[i].c].hex); if (now) { it.color.copy(it.to); it.b.paint.color.copy(it.to); mark(it); } wake(); }
  const mark = it => { const c = it.to, l = c.r * .3 + c.g * .59 + c.b * .11; it.b.decal.color.set(l > .42 ? "#1d2a22" : "#ffffff"); };

  /* Holat */
  let W = 1, H = 1, S = 1, off = 0, F = 3.6, lift = .8, liftTo = .8, bottom = 0, dip = 0;
  let pos = 0, vel = 0, target = 0, zoom = 0, zoomTo = 0, drag = null, frame = 0, last = 0, shown = 0;
  const wrap = n => ((n % N) + N) % N;
  function size(panel, menu) {
    W = canvas.clientWidth; H = canvas.clientHeight; const wide = W > 820;
    S = Math.max(W, H); off = clamp(wide ? S * .665 - H * .78 : S - H, 0, S - H);
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false);
    const x = (S - W) * (W < S ? VPX : 0);
    cam.setViewOffset(S, S, x - (VPX - .5) * S, off - (VPY - .5) * S, W, H);
    photo.style.cssText = `width:${S}px;height:${S}px;transform:translate(${-x}px,${-off}px)`;
    F = clamp(1.8 * FOCAL * S / (.93 * W), 3.15, 4.1);
    track.position.z = -(F + RZ); sun.target.position.set(.3, 1, -F - .9); sun.position.copy(sun.target.position).add(V(-4.6, 4.6, 2.9));
    bottom = wide ? H * .8 : H - panel - 34;
    const y = EYE - (bottom + off - VPY * S) * F / (FOCAL * S);
    dip = wide ? 0 : Math.min(0, EYE + (VPY * S - off - menu - 16) * F / (FOCAL * S) - RAIL - .07);
    liftTo = clamp(y, .3, 1.75); if (!last) lift = liftTo; wake();
  }
  function draw(now) {
    frame = 0; const dt = clamp((now - (last || now - 16)) / 1000, .001, .04); last = now; let busy = false;
    if (!drag) { const f = (target - pos) * 46 - vel * 12.5; vel += f * dt; pos += vel * dt; if (Math.abs(target - pos) < .0004 && Math.abs(vel) < .002) { pos = target; vel = 0; } else busy = true; }
    if (still) { pos = target; vel = 0; zoom = zoomTo; lift = liftTo; }
    zoom += (zoomTo - zoom) * (1 - Math.exp(-dt * 7)); if (Math.abs(zoomTo - zoom) > .001) busy = true; else zoom = zoomTo;
    lift += (liftTo - lift) * (1 - Math.exp(-dt * 7)); if (Math.abs(liftTo - lift) > .0008) busy = true; else lift = liftTo;
    for (const it of items) {
      if (!it) continue;
      let k = it.i - pos; k = ((k + N / 2) % N + N) % N - N / 2;
      const a = k / N * Math.PI * 2, near = Math.max(0, 1 - Math.abs(k)), p = railAt(a), away = zoom * (1 - near);
      /* tebranish: tezlikka qarshi, prujina */
      const push = -vel * .085 * Math.cos(a); it.vs += ((push - it.sway) * 42 - it.vs * 3.4) * dt; it.sway += it.vs * dt;
      if (still) it.sway = 0; if (Math.abs(it.sway) + Math.abs(it.vs) > .0012) busy = true; else it.sway = it.vs = 0;
      const free = zoom > .5 && near > .5;
      if (!(drag && drag.turn && free)) { it.vyaw *= Math.exp(-dt * 2.6); it.yaw += it.vyaw * dt; if (!free) { it.yaw = Math.atan2(Math.sin(it.yaw), Math.cos(it.yaw)); it.yaw *= Math.exp(-dt * 7); } if (Math.abs(it.vyaw) > .01 || (!free && Math.abs(it.yaw) > .002)) busy = true; }
      /* old tomondagi past, orqadagilar baland turadi */
      const bikeY = lift + RISE * (1 - Math.cos(a)) / 2 * 1.25 + away * 2.6, railY = p.y + dip + away * 2.6;
      it.pivot.position.set(p.x, railY, p.z); it.pivot.rotation.z = it.sway;
      it.spin.position.y = bikeY - railY; it.spin.rotation.y = -Math.sin(a) * 1.02 + it.yaw + .16 * (1 - zoom) * near;
      const top = bikeY - railY + it.apex + .035, len = Math.max(.02, -.045 - top);
      it.cable.position.y = top; it.cable.scale.y = len; it.trolley.rotation.y = -a;
      const roll = -pos * 2.05 / it.b.r; it.b.wheels[0].rotation.z = roll; it.b.wheels[1].rotation.z = roll; it.b.crank.rotation.z = -.42 + roll * .4;
      it.pivot.visible = away < .97; it.blob.visible = away < .6;
      it.blob.position.set(p.x + .06, .012, p.z); it.blob.rotation.y = it.spin.rotation.y; it.blob.material.opacity = clamp(1.15 - bikeY * .55, .12, 1) * (1 - away);
      if (!it.color.equals(it.to)) { it.color.lerp(it.to, 1 - Math.exp(-dt * 9)); if (still || Math.abs(it.color.r - it.to.r) + Math.abs(it.color.g - it.to.g) + Math.abs(it.color.b - it.to.b) < .004) it.color.copy(it.to); it.b.paint.color.copy(it.color); mark(it); busy = true; }
    }
    track.children[0].position.y = dip + zoom * 2.2; track.children[0].visible = zoom < .97;
    track.position.z = -(F + RZ) - zoom * .42; floor.material.opacity = lerp(.34, .07, zoom);
    gl.render(scene, cam);
    const n = wrap(Math.round(pos)); if (n !== shown) { shown = n; onIndex(n); }
    if (busy || drag) wake(); else last = performance.now();
  }
  function wake() { if (!frame) { if (performance.now() - last > 200) last = last && performance.now() - 16; frame = requestAnimationFrame(draw); } }
  const go = n => { let d = wrap(n) - wrap(target); if (d > N / 2) d -= N; if (d < -N / 2) d += N; target += d; wake(); };
  const step = d => { target = Math.round(target) + d; wake(); };

  /* Barmoq: surish yoki aylantirish */
  const el = canvas;
  el.addEventListener("pointerdown", e => { if (e.button) return; el.setPointerCapture(e.pointerId); const it = items[wrap(Math.round(pos))]; drag = {x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp, v: 0, turn: zoomTo > 0, it, from: pos}; if (it) it.vyaw = 0; vel = 0; wake(); });
  el.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t); drag.x = e.clientX; drag.t = e.timeStamp; drag.v = lerp(drag.v, dx / dt, .5);
    if (drag.turn) { if (drag.it) { drag.it.yaw += dx * .0095; drag.it.vyaw = drag.v * 9.5; } } else { const d = -dx / (Math.min(W, 620) * .72); pos += d; vel = -drag.v * 1000 / (Math.min(W, 620) * .72); } });
  const end = e => { if (!drag) return; const d = drag, moved = Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0); drag = null;
    if (e.timeStamp - d.t > 90) { vel = 0; if (d.it) d.it.vyaw = 0; }
    if (!d.turn) { const c = Math.round(d.from); target = clamp(Math.round(pos + vel * .16), c - 2, c + 2); vel = clamp(vel, -7, 7); }
    if (moved < 7 && e.type === "pointerup") onTap(); wake(); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  let acc = 0, quiet = 0; el.addEventListener("wheel", e => { e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (e.timeStamp < quiet) return; acc += d; if (Math.abs(acc) > 40) { if (zoomTo) { const it = items[wrap(Math.round(pos))]; it.vyaw += Math.sign(acc) * 2; wake(); } else step(Math.sign(acc)); acc = 0; quiet = e.timeStamp + 380; } }, {passive: false});

  return {add, paint, size, go, step, render: () => { wake(); }, detail(on) { zoomTo = on ? 1 : 0; target = Math.round(target); wake(); }, turn(a) { const it = items[wrap(Math.round(pos))]; if (it) { it.yaw = a; it.vyaw = 0; wake(); } }, set start(n) { pos = target = n; shown = n; }};
}
