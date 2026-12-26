/* Shokolad xonasi: xona rasmi, ustida jonli shokolad hovuzi (aks va to'lqinlar) va likopchada suzayotgan shokoladlar.
   Rasm (xona.webp) o'lchovi: ufq nuqtasi (.5, .51), xona 5 x 7.2 m, ko'z balandligi 1.33 m. */
import {build, T, V, coatMat, clamp, smooth} from "./shokolad.js";
import {shelves, UNIT} from "./javon.js";

const FOCAL = .866, VPX = .5, VPY = .51, EYE = 1.33, WALL = 7.2, HALF = 2.5;
const F = 4.1, RZ = 1.15, RX = 1.95, SMALL = .72, TOP = 3.6;
const lerp = (a, b, t) => a + (b - a) * t;

/* Fon rasmi: arkadagi shokolad sharsharasi sekin oqib turadi */
const BACK = {
  v: `varying vec2 vU; uniform vec4 uCrop; void main(){ vU = uCrop.xy + (position.xy*.5+.5)*vec2(1.,-1.)*uCrop.zw + vec2(0., uCrop.w); gl_Position = vec4(position.xy, 1., 1.); }`,
  f: `varying vec2 vU; uniform sampler2D uPhoto; uniform float uT;
  void main(){ vec2 u = vU; float k = clamp((u.y-.28)/.39, 0., 1.);
    float l = mix(.420, .443, k), r = mix(.584, .561, k), m = smoothstep(l, l+.018, u.x)*(1.-smoothstep(r-.018, r, u.x))*smoothstep(.3, .36, u.y)*(1.-smoothstep(.645, .668, u.y));
    float x = (u.x-l)/(r-l), s = sin(x*31.+sin(u.y*9.-uT*.9)*.7)*sin(u.y*13.-uT*3.1+x*7.) + .6*sin(x*57.+2.)*sin(u.y*21.-uT*4.3+x*11.);
    u.x += m*.0022*sin(u.y*34.-uT*3.4+x*5.);
    vec3 c = texture2D(uPhoto, vec2(u.x, 1.-min(u.y,.998))).rgb; c *= 1. + m*s*.11; gl_FragColor = vec4(c, 1.); }`
};
/* Hovuz: xona devorlari hisoblab aks ettiriladi, shokoladlar ikkinchi chizilishdan olinadi */
const POOL = {
  v: `varying vec3 vW; varying vec4 vC; void main(){ vW = (modelMatrix*vec4(position,1.)).xyz; vC = projectionMatrix*viewMatrix*vec4(vW,1.); gl_Position = vC; }`,
  f: `varying vec3 vW; varying vec4 vC; uniform sampler2D uPhoto, uMirror; uniform float uT; uniform vec3 uDish[7]; uniform float uWake[7]; uniform vec4 uDrop;
  vec2 wave(vec2 p){ vec2 g = vec2(0.); 
    g += vec2(.35,1.)*cos(dot(p,vec2(.35,1.))*7.+uT*1.1)*.010; g += vec2(-.6,.8)*cos(dot(p,vec2(-.6,.8))*12.-uT*1.5)*.007; g += vec2(.9,.45)*cos(dot(p,vec2(.9,.45))*19.+uT*1.9)*.0045;
    float d0 = length(p-vec2(0.,-7.2)); g += normalize(p-vec2(0.,-7.2)+1e-4)*cos(d0*15.-uT*5.)*.035*exp(-d0*.75);
    for(int i=0;i<7;i++){ vec2 q = p-uDish[i].xy; float d = length(q), r = uDish[i].z; if(d<r+1.6) g += q/max(d,.01)*cos((d-r)*19.-uT*6.)*(.006+uWake[i]*.075)*exp(-max(0.,d-r)*2.6); }
    return g; }
  vec3 room(vec3 p, vec3 d){ float tz = (-${WALL.toFixed(2)}-p.z)/min(d.z,-1e-3), tx = (sign(d.x)*${HALF.toFixed(2)}-p.x)/(abs(d.x)<1e-4?1e-4:d.x), t = min(tz, tx); vec3 q = p+d*t; float z = max(-q.z,.4);
    vec2 u = vec2(${VPX}+${FOCAL}*q.x/z, ${VPY}-${FOCAL}*(q.y-${EYE})/z); return texture2D(uPhoto, vec2(clamp(u.x,.004,.996), 1.-clamp(u.y,.004,.64))).rgb; }
  void main(){ vec2 g = wave(vW.xz); vec3 e = vec3(0.,${EYE},0.), d = normalize(vW-e); vec3 n = normalize(vec3(-g.x,1.,-g.y)); vec3 r = reflect(d,n); r.y = max(r.y,.02); r = normalize(r);
    vec2 s = vC.xy/vC.w*.5+.5; float far = length(vW-e); vec4 m = texture2D(uMirror, s+vec2(g.x*1.1, -abs(g.y)*.9)*(2.2/far)); m.rgb = pow(max(m.rgb,0.), vec3(1./2.2));
    vec3 w = room(vW+vec3(0.,.01,0.), r); float f = .07+.75*pow(1.-max(dot(-d,n),0.),3.2);
    vec3 base = mix(vec3(.17,.075,.04), vec3(.30,.145,.085), .5+.5*clamp(g.y*16.+g.x*9.,-1.,1.)*.55);
    vec3 c = base + w*vec3(.92,.80,.74)*f; c = mix(c, base*.8+m.rgb/max(m.a,.001)*(f+.12)*.95, m.a);
    for(int i=0;i<7;i++){ float q = length(vW.xz-uDish[i].xy)/max(uDish[i].z,.001); c *= 1.-.62*(1.-smoothstep(.62,1.22,q))*step(.01,uDish[i].z); }
    vec3 h = normalize(vec3(-.62,.5,-.62)); c += vec3(1.,.86,.72)*pow(max(dot(r,h),0.),90.)*.5;
    c *= mix(1., .62, smoothstep(-3.7, -1.9, vW.z));
    float a = smoothstep(0.,.10,vW.z+${WALL.toFixed(2)})*smoothstep(0.,.06,${HALF.toFixed(2)}-abs(vW.x)); gl_FragColor = vec4(c, a); }`
};

export async function room({canvas, photo, list, brands, onIndex, onTap, onShelf, onPack, onSide, still}) {
  const N = list.length;
  const gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: "high-performance"});
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.autoClear = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(.5 / FOCAL) * 180 / Math.PI, 1, .1, 30); cam.position.set(0, EYE, 0);
  const tex = await new T.TextureLoader().loadAsync(photo.src); tex.colorSpace = T.LinearSRGBColorSpace; tex.anisotropy = 4;

  /* Xona yorug'ligi */
  { const e = new T.Scene(), q = (c, k, w, h, p, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(...p); m.rotation.set(...r); e.add(m); };
    q("#d99a96", .8, 6, 5, [0, 0, -3.5], [0, 0, 0]); q("#d99a96", .5, 6, 5, [0, 0, 3.5], [0, 0, 0]); q("#e2a8a2", .8, 7, 5, [2.6, 0, 0], [0, Math.PI / 2, 0]); q("#d99a96", .55, 7, 5, [-2.6, 0, 0], [0, Math.PI / 2, 0]);
    q("#efe2d2", 1.05, 6, 7, [0, 2.4, 0], [Math.PI / 2, 0, 0]); q("#4a2114", .6, 6, 7, [0, -1.3, 0], [Math.PI / 2, 0, 0]);
    for (const z of [-2.2, -.4, 1.7]) q("#fff3df", 10, .95, 2.7, [-2.55, .5, z], [0, Math.PI / 2, 0]);
    q("#fff1da", 3.4, 2.2, .7, [1.4, 2.36, 1.8], [Math.PI / 2, 0, .3]); q("#ffe9d6", 4.5, .7, 1.8, [2.5, .7, 2], [0, Math.PI / 2, 0]);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(e, .015).texture; scene.environmentIntensity = .95; p.dispose(); }
  const sun = new T.DirectionalLight("#ffeed6", 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0005; sun.shadow.normalBias = .014;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -2.4, near: .5, far: 14}); sun.target.position.set(0, .4, -F - .7); sun.position.copy(sun.target.position).add(V(-4.2, 4.4, 3.4)); scene.add(sun, sun.target);

  const screen = new T.Scene(), back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({vertexShader: BACK.v, fragmentShader: BACK.f, depthTest: false, depthWrite: false, uniforms: {uPhoto: {value: tex}, uT: {value: 0}, uCrop: {value: new T.Vector4(0, 0, 1, 1)}}})); back.frustumCulled = false; screen.add(back);
  const mirror = new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 2});
  const pool = new T.Mesh(new T.PlaneGeometry(HALF * 2, WALL - 1, 1, 12).rotateX(-Math.PI / 2), new T.ShaderMaterial({vertexShader: POOL.v, fragmentShader: POOL.f, transparent: true, uniforms: {uPhoto: {value: tex}, uMirror: {value: mirror.texture}, uT: {value: 0}, uDish: {value: Array.from({length: 7}, () => V(0, 0, 0))}, uWake: {value: Array(7).fill(0)}, uDrop: {value: new T.Vector4()}}}));
  pool.position.z = -(WALL + 1) / 2; scene.add(pool);
  const PU = pool.material.uniforms;

  const track = new T.Group(); track.position.z = -(F + RZ); scene.add(track);
  /* Quyiladigan shokolad */
  const jetMat = coatMat({side: T.DoubleSide}), jetGeo = new T.CylinderGeometry(1, 1, 1, 28, 40, false).translate(0, .5, 0), jetPos = jetGeo.attributes.position.array.slice();
  const jet = new T.Mesh(jetGeo, jetMat); jet.visible = false; jet.castShadow = true; jet.frustumCulled = false; track.add(jet);

  /* Orqa devordagi javonlar */
  const wall = shelves(brands); scene.add(wall.root);

  const items = [];
  async function add(i) {
    const b = build(list[i].shape), it = {b, i, yaw: 0, vyaw: 0, cut: 0, cutTo: 0, bob: i * 1.7, tilt: 0, vt: 0, wake: 0, pour: null, dive: 0};
    it.spin = new T.Group(); it.spin.add(b.root); track.add(it.spin); items[i] = it; dress(it, true);
    gl.compile(scene, cam);
  }
  const lineOf = it => list[it.i].coats[list[it.i].c];
  function dress(it) { const k = lineOf(it); it.hex = k.hex; for (const m of it.b.coats) { m.userData.u.uOld.value.set(k.hex); m.userData.u.uLine.value = 9; } for (const m of it.b.draws) { m.userData.u.uOld.value.set(k.line); m.userData.u.uLine.value = 9; m.userData.u.uDraw.value = 9; } }
  /* Yangi rang: tepadan quyiladi */
  function paint(i) { const it = items[i]; if (!it) return; const k = lineOf(it); if (it.hex === k.hex && !it.pour) return;
    if (still) { dress(it); return wake(); }
    if (it.pour) { for (const m of it.b.coats) { const u = m.userData.u; if (it.pour.t > .75) u.uOld.value.copy(u.uNew.value); } }
    it.hex = k.hex; it.cutTo = 0; it.pour = {t: 0}; for (const m of it.b.coats) { m.userData.u.uNew.value.set(k.hex); m.userData.u.uLine.value = 9; } jetMat.userData.u.uOld.value.set(k.hex); jetMat.userData.u.uLine.value = 9; wake(); }
  function pouring(it, dt, now) {
    const p = it.pour; p.t += dt; const top = it.b.top, s = it.size, fall = clamp(p.t / .36, 0, 1), run = clamp((p.t - .34) / 1.15, 0, 1), end = clamp((p.t - 1.2) / .42, 0, 1);
    const y0 = lerp(TOP, top * s * .8, fall * fall), y1 = lerp(TOP + .2, top * s * .79, end * end), L = Math.max(.001, y1 - y0);
    jet.visible = end < 1 && !it.b.root.userData.gone; jet.position.set(it.spin.position.x, it.spin.position.y + y0, it.spin.position.z);
    const a = jetGeo.attributes.position; for (let i = 0; i < a.count; i++) { const y = jetPos[i * 3 + 1], h = y * L, tip = Math.min(1, (h + .012) / .1), tail = Math.min(1, (L - h + .015) / .16), foot = fall >= 1 ? .05 * Math.exp(-h * 13) : .025 * Math.exp(-h * 9), r = (.05 + .018 * Math.sin(h * 5 - now * .011) + foot) * (fall < 1 ? Math.sqrt(tip) : 1) * (end > 0 ? Math.sqrt(Math.max(0, tail)) : 1);
      a.setXYZ(i, jetPos[i * 3] * r + .014 * Math.sin(h * 3.2 - now * .007), h, jetPos[i * 3 + 2] * r); } a.needsUpdate = true; jetGeo.computeVertexNormals();
    const e = run * run * (3 - 2 * run), line = lerp(it.b.top + .16, -.25, e); for (const m of it.b.coats) m.userData.u.uLine.value = line;
    for (const m of it.b.draws) { const u = m.userData.u; if (p.t < .5) u.uDraw.value = lerp(.7, -.75, clamp((p.t - .1) / .35, 0, 1)); else { u.uOld.value.set(lineOf(it).line); u.uDraw.value = lerp(-.75, .75, smooth(1.5, 2.15, p.t)); } }
    it.b.puddle.scale.set(1 + .2 * smooth(.7, 1.3, p.t) * (1 - smooth(1.6, 2.6, p.t)), 1, 1 + .2 * smooth(.7, 1.3, p.t) * (1 - smooth(1.6, 2.6, p.t)));
    it.wake = Math.max(it.wake, run > 0 && end < 1 ? .32 : 0); if (p.t > 2.65) { it.pour = null; it.b.puddle.scale.set(1, 1, 1); dress(it); }
  }

  /* Holat */
  let W = 1, H = 1, S = 1, hor = 300, horTo = 300, big = 1.3, pos = 0, vel = 0, target = 0, zoom = 0, zoomTo = 0, drag = null, frame = 0, last = 0, shown = 0, clock = 0, on = false, slow = 0, side = -1, look = 0, lookTo = 0, unit = 0, box = null, room0 = null, dpr = Math.min(devicePixelRatio || 1, 2);
  const wrap = n => ((n % N) + N) % N;
  function fitGl() { gl.setPixelRatio(dpr); gl.setSize(W, H, false); mirror.setSize(Math.max(2, Math.round(W * dpr * .5)), Math.max(2, Math.round(H * dpr * .5))); }
  function size(panel, menu) {
    const w = canvas.clientWidth, h = canvas.clientHeight, wide = w > 820; if (w !== W || h !== H) { W = w; H = h; fitGl(); } S = Math.max(W, H);
    const floor = wide ? H * .76 : H - panel - 30, drop = FOCAL * EYE / (F - .1) * S;
    big = clamp(.86 * W * F / (FOCAL * S) / 1.4, .9, 1.42); if (wide) big = clamp((floor - menu - 40) * F / (FOCAL * S) / 1.25, .8, 1.3);
    /* baland shokolad menyu ostida qolib ketmasin */
    big = Math.min(big, Math.max(.7, (floor - menu - 4) * F / (FOCAL * S) / 1.17));
    horTo = clamp(floor - drop, H - S * (1 - VPY) - S * .3, VPY * S); if (!last) hor = horTo; frameUnit(floor, menu); wake();
  }
  /* Javonga yaqinlashish: kamera joyida turadi, kesim kattalashadi. Shunda rasm va 3D ustma-ust qoladi */
  const PPM = z => FOCAL * S / -z;
  function frameUnit(floor, menu) { box = {top: menu + 10, bottom: floor + 14}; }
  function view() {
    const x0 = (S - W) * VPX, y0 = VPY * S - hor, e = look * look * (3 - 2 * look), m = PPM(UNIT.z + UNIT.d), bw = box ? box.bottom - box.top : H, k1 = Math.min(bw / ((UNIT.h + .02) * m), W * .95 / (UNIT.w * m)), k = Math.pow(k1, e);
    const cx = VPX * S + unit * UNIT.x * m, cy = VPY * S - (UNIT.y + UNIT.h / 2 - EYE) * m, x1 = cx - W / 2 / k1, y1 = cy - (box ? (box.top + box.bottom) / 2 : H / 2) / k1, q = k1 > 1.001 ? (1 - 1 / k) / (1 - 1 / k1) : e;
    const x = lerp(x0, x1, q), y = lerp(y0, y1, q), w = W / k, h = H / k; cam.setViewOffset(S, S, x, y, w, h); back.material.uniforms.uCrop.value.set(x / S, y / S, w / S, h / S); room0 = {x, y, k};
  }
  /* ekran nuqtasi -> javon va o'rin */
  function hit(px, py) { const m = PPM(UNIT.z + .12), X = (px / room0.k + room0.x - VPX * S) / m, Y = EYE - (py / room0.k + room0.y - VPY * S) / m; for (const u of [0, 1]) { const lx = X - (u ? 1 : -1) * UNIT.x, ly = Y - UNIT.y; if (Math.abs(lx) < UNIT.w / 2 && ly > 0 && ly < UNIT.h) { const c = clamp(Math.round(lx / UNIT.col), -1, 1) + 1, r = UNIT.rows - 1 - clamp(Math.floor((ly - UNIT.foot) / UNIT.row), 0, UNIT.rows - 1); return {u, j: u * 12 + r * 3 + c}; } } return null; }
  function draw(now) {
    frame = 0; if (!on) return; const raw = now - (last || now - 16); if (!busyNow && !drag && raw < 30) { frame = requestAnimationFrame(draw); return; }
    const dt = clamp(raw / 1000, .001, .045); last = now; step1(dt, now); render();
    /* sekin telefonlarda aniqlikni pasaytirish */
    if (raw < 200 && busyNow) { slow += raw > 34 ? 1 : -.5; if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - .4); slow = 0; fitGl(); } if (slow < 0) slow = 0; }
    if (!still || busyNow || drag) frame = requestAnimationFrame(draw);
  }
  let busyNow = true;
  function step1(dt, now) {
    let busy = false; clock += dt;
    if (!drag) { const f = (target - pos) * 34 - vel * 11; vel += f * dt; pos += vel * dt; if (Math.abs(target - pos) < .0005 && Math.abs(vel) < .003) { pos = target; vel = 0; } else busy = true; }
    if (still) { pos = drag ? pos : target; vel = 0; zoom = zoomTo; hor = horTo; }
    const ease = k => 1 - Math.exp(-dt * k); zoom += (zoomTo - zoom) * ease(5.5); if (Math.abs(zoomTo - zoom) > .001) busy = true; else zoom = zoomTo; hor += (horTo - hor) * ease(6.5); if (Math.abs(horTo - hor) > .3) busy = true; else hor = horTo;
    look += (lookTo - look) * ease(4.6); if (Math.abs(lookTo - look) > .0008) busy = true; else look = lookTo; { const u = side < 0 ? unit : side ? 1 : -1; if (still) { look = lookTo; unit = u; } if (look < .02) unit = u; unit += (u - unit) * ease(6); if (Math.abs(u - unit) > .001) busy = true; else unit = u; }
    jet.visible = false; view();
    for (const p of wall.packs) { if (!p) continue; p.pop += (p.to - p.pop) * ease(p.to ? 8 : 10); if (still) p.pop = p.to; if (Math.abs(p.to - p.pop) > .002) busy = true; else p.pop = p.to; const e = p.pop; p.o.position.set(p.home.x * (1 - .12 * e), p.home.y + .02 * e, p.home.z + .2 * e); p.o.rotation.set(p.rx * (1 - e), .32 * Math.sin(e * Math.PI) - .14 * e, 0); p.o.scale.setScalar(1 + .2 * e); }
    for (const it of items) {
      if (!it) continue; let k = it.i - pos; k = ((k + N / 2) % N + N) % N - N / 2;
      const a = k / N * Math.PI * 2, near = Math.max(0, 1 - Math.abs(k)), nn = near * near * (3 - 2 * near), gone = Math.max(zoom * (1 - nn), Math.min(1, look * 1.25)), t = still ? 0 : clock + it.bob;
      it.size = lerp(SMALL, big, nn); const x = Math.sin(a) * RX, z = Math.cos(a) * RZ;
      it.vt += ((-vel * .05 * Math.cos(a) - it.tilt) * 40 - it.vt * 3.6) * dt; it.tilt += it.vt * dt; if (still) it.tilt = 0;
      const speed = Math.abs(vel) * .5 * (1 - gone); it.wake += (Math.min(1, speed) - it.wake) * ease(speed > it.wake ? 9 : 1.6);
      it.spin.position.set(x, -.012 + .012 * Math.sin(t * 1.3) - smooth(0, 1, gone) * 1.75, z); it.spin.rotation.set(.012 * Math.sin(t * .9), 0, it.tilt + .012 * Math.sin(t * 1.1 + 1)); it.spin.scale.setScalar(it.size); it.spin.visible = gone < .97;
      const free = zoom > .5 && near > .5; if (!(drag && drag.turn && free)) { it.vyaw *= Math.exp(-dt * 2.4); it.yaw += it.vyaw * dt; if (!free || it.cutTo) { it.yaw = Math.atan2(Math.sin(it.yaw), Math.cos(it.yaw)); it.yaw *= Math.exp(-dt * 6); } if (Math.abs(it.vyaw) > .01 || (!free && Math.abs(it.yaw) > .002)) busy = true; }
      it.b.root.rotation.y = it.yaw + Math.sin(a) * .5;
      if (!free && !it.pour) it.cutTo = 0; if (still) it.cut = it.cutTo; it.cut += (it.cutTo - it.cut) * ease(6); if (Math.abs(it.cutTo - it.cut) > .002) busy = true; else it.cut = it.cutTo;
      const c = it.cut, e = c * c * (3 - 2 * c); it.b.piece.scale.setScalar((it.b.piece.userData.k ??= it.b.piece.scale.x) * (1 - it.b.shrink * e));
      for (const h of it.b.halves) { const s = h.userData.side; h.userData.cap.visible = c > .004; h.position.x = s * it.b.gap * smooth(0, .75, c); h.rotation.y = s * it.b.open * smooth(.2, 1, c); h.rotation.z = -s * it.b.tilt * e; h.position.z = .12 * e; }
      if (it.pour) { pouring(it, dt, now); busy = true; }
      PU.uDish.value[it.i].set(x, z - F - RZ, it.spin.visible ? .72 * it.size * (1 - smooth(.05, .3, gone)) : 0); PU.uWake.value[it.i] = it.wake + gone * (1 - gone) * 1.2;
    }
    PU.uT.value = back.material.uniforms.uT.value = still ? 0 : clock;
    const n = wrap(Math.round(pos)); if (n !== shown) { shown = n; onIndex(n); } busyNow = busy;
  }
  function render() {
    pool.visible = false; track.scale.y = wall.root.scale.y = -1; gl.shadowMap.autoUpdate = gl.shadowMap.needsUpdate = false; gl.setRenderTarget(mirror); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, cam);
    pool.visible = true; track.scale.y = wall.root.scale.y = 1; gl.shadowMap.needsUpdate = busyNow || !!drag; gl.setRenderTarget(null); gl.clear(); gl.render(screen, cam); gl.render(scene, cam);
  }
  function wake() { busyNow = true; if (!frame && on && !document.hidden) { if (performance.now() - last > 200) last = last && performance.now() - 16; frame = requestAnimationFrame(draw); } }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
  const go = n => { let d = wrap(n) - wrap(target); if (d > N / 2) d -= N; if (d < -N / 2) d += N; target += d; wake(); };
  const step = d => { target = Math.round(target) + d; wake(); };
  const hero = () => items[wrap(Math.round(pos))];

  /* Kichik rasm: savat uchun */
  const cache = {}, mini = new T.PerspectiveCamera(24, 1, .1, 20); mini.position.set(0, 1.55, 3.9); mini.lookAt(0, .44, 0);
  function snap(key, node) { const sc = new T.Scene(), l = new T.DirectionalLight("#ffeed6", 2.3); l.position.set(-4, 5, 4); sc.environment = scene.environment; sc.add(l, node); gl.setPixelRatio(1); gl.setSize(192, 192, false); gl.setRenderTarget(null); gl.setClearColor(0, 0); gl.clear(); gl.render(sc, mini);
    const cv = document.createElement("canvas"); cv.width = cv.height = 192; cv.getContext("2d").drawImage(canvas, 0, 0); return cache[key] = cv.toDataURL("image/png"); }
  function packThumb(j) { const key = "b" + j; if (cache[key]) return cache[key]; const p = wall.packs[j]; if (!p) return ""; const g = new T.Group(), par = p.o.parent, keep = [p.o.position.clone(), p.o.rotation.clone(), p.o.scale.clone()]; g.add(p.o); p.o.position.set(0, 0, 0); p.o.rotation.set(0, -.3, 0); p.o.scale.setScalar(1); g.scale.setScalar(3.9); g.position.y = -.08; snap(key, g);
    par.add(p.o); p.o.position.copy(keep[0]); p.o.rotation.copy(keep[1]); p.o.scale.copy(keep[2]); fitGl(); if (on) render(); return cache[key]; }
  function thumb(i, c) {
    const key = i + "-" + c; if (cache[key]) return cache[key]; const it = items[i]; if (!it) return "";
    const old = list[i].c, keep = it.pour, r = it.b.root, par = r.parent, y = r.rotation.y; r.rotation.y = -.25; list[i].c = c; dress(it);
    const cuts = it.b.halves.map(h => [h.position.clone(), h.rotation.clone(), h.userData.cap.visible]); for (const h of it.b.halves) { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.userData.cap.visible = false; }
    snap(key, r);
    it.b.halves.forEach((h, q) => { h.position.copy(cuts[q][0]); h.rotation.copy(cuts[q][1]); h.userData.cap.visible = cuts[q][2]; });
    par.add(r); r.rotation.y = y; list[i].c = old; it.pour = null; it.b.puddle.scale.set(1, 1, 1); dress(it); fitGl(); if (on) render(); return cache[key];
  }

  /* Barmoq: surish yoki aylantirish */
  const el = canvas, wide = () => Math.min(W, 620) * .72;
  el.addEventListener("pointerdown", e => { if (e.button) return; el.setPointerCapture(e.pointerId); const it = hero(); drag = {x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp, v: 0, turn: zoomTo > 0, shelf: side >= 0, it, from: pos}; if (it) it.vyaw = 0; vel = 0; wake(); });
  el.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t); drag.x = e.clientX; drag.t = e.timeStamp; drag.v = lerp(drag.v, dx / dt, .5);
    if (drag.shelf) return; if (drag.turn) { if (drag.it && !drag.it.cutTo) { drag.it.yaw += dx * .0095; drag.it.vyaw = drag.v * 9.5; } } else { pos -= dx / wide(); vel = -drag.v * 1000 / wide(); } });
  /* old shokolad javonni to'sib turgan joy */
  const heroAt = (x, y) => { const m = PPM(-F) * big; return Math.abs(x - W / 2) < .5 * m && y > hor + (EYE - 1.12 * big) * PPM(-F); };
  const end = e => { if (!drag) return; const d = drag, moved = Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0); drag = null; if (e.timeStamp - d.t > 90) { vel = 0; if (d.it) d.it.vyaw = 0; }
    const b = el.getBoundingClientRect(), at = moved < 9 && e.type === "pointerup" ? hit(e.clientX - b.left, e.clientY - b.top) : null;
    if (d.shelf) { const dx = e.clientX - d.x0; if (at && at.u === side) onPack(at.j); else if (Math.abs(dx) > 45) onSide(dx < 0 ? 1 : 0); return wake(); }
    if (!d.turn) { const c = Math.round(d.from); target = clamp(Math.round(pos + vel * .16), c - 2, c + 2); vel = clamp(vel, -7, 7); } if (moved < 7 && e.type === "pointerup") { if (!d.turn && at && !heroAt(e.clientX - b.left, e.clientY - b.top)) onShelf(at.u); else onTap(); } wake(); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  let acc = 0, quiet = 0; el.addEventListener("wheel", e => { e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (e.timeStamp < quiet || side >= 0) return; acc += d; if (Math.abs(acc) > 40) { if (zoomTo) { hero().vyaw += Math.sign(acc) * 2; wake(); } else step(Math.sign(acc)); acc = 0; quiet = e.timeStamp + 380; } }, {passive: false});

  /* yozuvli tugmalar uchun: javon tepasining ekrandagi joyi */
  const spots = () => { const m = PPM(UNIT.z + UNIT.d); return [-1, 1].map(s => ({x: W / 2 + s * UNIT.x * m, y: horTo - (UNIT.y + UNIT.h - EYE) * m, y1: horTo - (UNIT.y - EYE) * m})); };
  return {spots, packThumb, shelf(u) { side = u; lookTo = u < 0 ? 0 : 1; if (u < 0) for (const p of wall.packs) if (p) p.to = 0; wake(); }, choose(j) { wall.packs.forEach((p, i) => { if (p) p.to = i === j ? 1 : 0; }); wake(); }, add, paint, size, go, step, thumb, open() { on = true; wake(); }, detail(v) { zoomTo = v ? 1 : 0; target = Math.round(target); wake(); }, turn(a) { const it = hero(); if (it) { it.yaw = a; it.vyaw = 0; wake(); } }, cut(v) { const it = hero(); if (it && !it.pour) { it.cutTo = v ? 1 : 0; it.vyaw = 0; } wake(); return !!it?.cutTo; }, set start(n) { pos = target = n; shown = n; },
    /* tekshirish uchun: vaqtni qo'lda yurgizish */
    test(sec) { on = false; cancelAnimationFrame(frame); frame = 0; let t = last || 1000; for (let i = 0; i < Math.max(1, sec * 60); i++) { t += 16.6; step1(1 / 60, t); } last = t; render(); return gl.info.render.triangles; }};
}
