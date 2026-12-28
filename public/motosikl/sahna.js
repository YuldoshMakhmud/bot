/* Motosikl zali: hammasi 3D. Oldinda tanlangan motosikl, qolganlari doira bo'ylab orqada turadi.
   Har motosiklning ikki nusxasi bor: nom.glb (yaqindan) va nom-uzoq.glb (orqada turganda, yengil). */
import * as T from "./three.js";

const R = 2.95, WALL = 11.6, SIDE = 5.6, CEIL = 3.7;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), V = (x, y, z) => new T.Vector3(x, y, z);
const smooth = t => t * t * (3 - 2 * t);
/* Doiradagi joyiga qarab burilish: oldingisi yonboshi bilan, qolganlari yuzi bilan turadi */
const TURN = [[-Math.PI, -1.57], [-1.57, -1.12], [-.785, -1.3], [0, -.4], [.785, -1.95], [1.57, -2.1], [Math.PI, -1.57]];
const turnAt = a => { for (let i = 1; i < TURN.length; i++) if (a <= TURN[i][0]) { const [x, p] = TURN[i - 1], [y, q] = TURN[i]; return lerp(p, q, smooth((a - x) / (y - x))); } return -1.57; };

function canvas(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; }
function texture(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
const noise = (g, w, h, n, a, dark, light) => { for (let i = 0; i < n; i++) { const r = 4 + Math.random() ** 3 * 90, x = Math.random() * w, y = Math.random() * h, q = g.createRadialGradient(x, y, 0, x, y, r), c = Math.random() < .5 ? dark : light; q.addColorStop(0, `rgba(${c},${a * Math.random()})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } };

/* Olti burchakli chiroqlar panjarasi */
function hexes(cx, cz, nx, nz, r, y) {
  const seen = new Set(), out = [];
  for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) {
    const x = cx + i * r * 1.5, z = cz + (j + (i & 1 ? .5 : 0)) * r * Math.sqrt(3);
    for (let k = 0; k < 6; k++) { const p = a => [x + Math.cos(a) * r, z + Math.sin(a) * r], a = p(k * Math.PI / 3), b = p((k + 1) * Math.PI / 3), key = Math.round((a[0] + b[0]) * 50) + "," + Math.round((a[1] + b[1]) * 50); if (!seen.has(key)) { seen.add(key); out.push([V(a[0], y, a[1]), V(b[0], y, b[1])]); } }
  }
  return out;
}
const tube = (a, b, w) => { const d = b.clone().sub(a), l = d.length() - w * 1.6; return new T.BoxGeometry(l, w * .7, w).rotateY(-Math.atan2(d.z, d.x)).translate((a.x + b.x) / 2, a.y, (a.z + b.z) / 2); };

export async function hall({canvas: el, list, shop, font, onIndex, onTap, still}) {
  const N = list.length;
  const gl = new T.WebGLRenderer({canvas: el, antialias: true, powerPreference: "high-performance"});
  gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(), low = new T.PerspectiveCamera();
  cam.matrixAutoUpdate = low.matrixAutoUpdate = true; scene.background = new T.Color("#0c0d0e");

  /* ---------- Zal ---------- */
  const accent = new T.Color(list[0].paint[list[0].c].hex), accentTo = accent.clone();
  const zc = -3.4 - R, back = -WALL;
  const lampMat = new T.MeshBasicMaterial({color: "#ffffff"});
  const grid = hexes(0, zc, 4, 4, .92, CEIL - .06).filter(([a, b]) => Math.max(Math.abs(a.x), Math.abs(b.x)) < SIDE - .2 && Math.min(a.z, b.z) > back + .5);
  const lamps = new T.Mesh(T.mergeGeometries(grid.map(([a, b]) => tube(a, b, .045))), lampMat); scene.add(lamps);
  const wallTex = canvas(1024, 512, (g, w, h) => { g.fillStyle = "#8d9294"; g.fillRect(0, 0, w, h); noise(g, w, h, 260, .1, "50,54,56", "214,218,218"); g.fillStyle = "rgba(20,22,24,.35)"; for (const x of [0, 341, 682]) g.fillRect(x, 0, 2.5, h); g.fillRect(0, 262, w, 2); g.fillStyle = "rgba(25,27,29,.5)"; for (const x of [0, 341, 682]) for (const y of [40, 226, 300, 472]) for (const d of [34, 307]) { g.beginPath(); g.arc(x + d, y, 3.4, 0, 7); g.fill(); } });
  const wallMat = r => new T.MeshStandardMaterial({map: texture(wallTex, r), color: "#c4c8ca", roughness: .82});
  const plane = (w, h, m, p, ry = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(...p); q.rotation.y = ry; scene.add(q); return q; };
  plane(SIDE * 2, CEIL, wallMat([2.2, .8]), [0, CEIL / 2, back]); plane(WALL + 2, CEIL, wallMat([2.6, .8]), [-SIDE, CEIL / 2, -WALL / 2 + 1], Math.PI / 2); plane(WALL + 2, CEIL, wallMat([2.6, .8]), [SIDE, CEIL / 2, -WALL / 2 + 1], -Math.PI / 2);
  { const c = new T.Mesh(new T.PlaneGeometry(SIDE * 2, WALL + 2).rotateX(Math.PI / 2), new T.MeshStandardMaterial({color: "#141618", roughness: .95})); c.position.set(0, CEIL, -WALL / 2 + 1); scene.add(c); }
  /* Rangli chiziq: tanlangan bo'yoq rangida */
  const bandMat = new T.MeshStandardMaterial({color: accent, roughness: .5});
  plane(SIDE * 2, .3, bandMat, [0, .95, back + .012]); plane(WALL + 2, .3, bandMat, [-SIDE + .012, .95, -WALL / 2 + 1], Math.PI / 2); plane(WALL + 2, .3, bandMat, [SIDE - .012, .95, -WALL / 2 + 1], -Math.PI / 2);

  /* Devordagi do'kon nomi */
  const signC = canvas(2048, 512, (g, w, h) => { let s = 380; const set = () => g.font = `800 ${s}px ${font}`; set(); const tw = g.measureText(shop).width; if (tw > 1880) { s *= 1880 / tw; set(); } g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#fff"; g.shadowBlur = 60; g.fillStyle = "rgba(255,255,255,.22)"; g.fillText(shop, w / 2, h / 2 + s * .04); g.shadowBlur = 0; g.fillStyle = "#fff"; g.fillText(shop, w / 2, h / 2 + s * .04); });
  const signMat = new T.MeshBasicMaterial({map: texture(signC), transparent: true, depthWrite: false}), sign = plane(5.4, 1.35, signMat, [0, 2.42, back + .06]);

  /* Jihozlar: shinalar, asbob javoni, eshik */
  { const rub = new T.MeshStandardMaterial({color: "#17181a", roughness: .8}), steel = new T.MeshStandardMaterial({color: "#71777b", roughness: .4, metalness: .8}), g = [], s = [], b = [];
    const stack = (x, z, n) => { for (let i = 0; i < n; i++) g.push(new T.TorusGeometry(.235, .078, 12, 40).rotateX(Math.PI / 2).translate(x + (i % 2) * .02, .08 + i * .152, z)); };
    stack(-4.9, -10.6, 6); stack(-4.25, -10.9, 4); stack(4.9, -9.2, 5); stack(-5.05, -7.4, 3);
    for (const y of [.5, 1.35, 1.95]) { s.push(new T.BoxGeometry(2.1, .04, .44).translate(4.1, y, -11.2)); if (y > 1) for (let i = 0; i < 6; i++) g.push(new T.TorusGeometry(.2, .07, 10, 32).rotateY(Math.PI / 2).translate(3.28 + i * .32, y + .29, -11.2)); }
    for (const x of [3.07, 5.13]) for (const z of [-11.4, -11]) s.push(new T.BoxGeometry(.045, 2.4, .045).translate(x, 1.2, z));
    b.push(new T.BoxGeometry(1.15, .95, .5).translate(-3.05, .6, -11.2)); for (let i = 0; i < 5; i++) s.push(new T.BoxGeometry(1, .02, .03).translate(-3.05, .26 + i * .185, -10.94));
    for (const [q, m] of [[g, rub], [s, steel], [b, bandMat]]) scene.add(new T.Mesh(T.mergeGeometries(q.map(x => x.toNonIndexed())), m)); }

  /* Bo'yoqda aks etadigan muhit: shu zalning soddasi */
  { const e = new T.Scene(), q = (c, k, w, h, p, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(...p); m.rotation.set(...r); e.add(m); };
    const P = Math.PI / 2, y = .7;
    q("#8d9294", .62, 12, 3.7, [0, 1.85 - y, -8], [0, 0, 0]); q("#8d9294", .5, 12, 3.7, [0, 1.85 - y, 5], [0, 0, 0]); q("#8d9294", .55, 13, 3.7, [-5.6, 1.85 - y, -1.5], [0, P, 0]); q("#8d9294", .55, 13, 3.7, [5.6, 1.85 - y, -1.5], [0, P, 0]);
    q("#3a3d40", .5, 12, 13, [0, -y, -1.5], [P, 0, 0]); q("#141618", .6, 12, 13, [0, 3.7 - y, -1.5], [P, 0, 0]);
    q("#ffffff", 3.2, 4.5, 1.1, [0, 2.3 - y, 4.9], [0, 0, 0]);
    /* olti burchaklar bo'yoqda mayda to'r bo'lib qolmasligi uchun aksda uzun chiroqlar ishlatiladi */
    for (const [x, w, k] of [[-3.9, .34, 9], [-1.95, .16, 13], [0, .5, 8], [1.95, .16, 13], [3.9, .34, 9]]) q("#ffffff", k, w, 8.5, [x, 3.55 - y, -.8], [P, 0, 0]);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(e, .008, .1, 60, {size: 512}).texture; p.dispose(); }
  const sun = new T.DirectionalLight("#ffffff", 1.7), hemi = new T.HemisphereLight("#ffffff", "#40444a", .75);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, {left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: .5, far: 9}); scene.add(sun, sun.target, hemi);

  /* ---------- Silliq pol: xonaning xira aksi ---------- */
  const mirror = new T.WebGLRenderTarget(256, 256, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter});
  const uni = {uMirror: {value: mirror.texture}, uSize: {value: new T.Vector2(1, 1)}, uWet: {value: 1}};
  const floorTex = canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#6c7174"; g.fillRect(0, 0, w, h); noise(g, w, h, 420, .13, "24,26,28", "170,176,178"); g.strokeStyle = "rgba(18,20,22,.55)"; g.lineWidth = 2.5; g.strokeRect(0, 0, w, h); });
  const floorMat = new T.MeshStandardMaterial({map: texture(floorTex, [3.6, 4.4]), color: "#8e9396", roughness: .55, metalness: 0, envMapIntensity: .25});
  floorMat.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uMirror; uniform vec2 uSize; uniform float uWet;")
      .replace("#include <opaque_fragment>", `
      vec2 mv = gl_FragCoord.xy / uSize; mv.y = 1. - mv.y; vec3 mc = vec3(0.); float far = clamp((vViewPosition.z - 3.) / 7., 0., 1.);
      for (int i = 0; i < 7; i++) { float f = float(i) / 6. - .5; mc += textureLod(uMirror, mv + vec2(f * .006, f * .022), 1.6 + abs(f) * 1.5).rgb; }
      mc /= 7.; float fres = mix(.16, .62, pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.2));
      outgoingLight = outgoingLight * (1. - fres * .45) + mc * fres * uWet * (.75 + .5 * diffuseColor.g);
      #include <opaque_fragment>`); };
  const floor = new T.Mesh(new T.PlaneGeometry(SIDE * 2, WALL + 2).rotateX(-Math.PI / 2), floorMat); floor.position.set(0, 0, -WALL / 2 + 1); floor.receiveShadow = true; scene.add(floor);

  /* Doira: bo'limlar, raqamlar */
  const track = new T.Group(); scene.add(track);
  const ringTex = texture(canvas(2048, 2048, (g, w) => { const c = w / 2, k = c / (R + 1.5); g.translate(c, c); g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(0, 0, (R - 1.32) * k, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, (R + 1.42) * k, 0, 7); g.stroke();
    for (let i = 0; i < N; i++) { g.save(); g.rotate(-(i + .5) / N * Math.PI * 2); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-2, (R - 1.32) * k, 4, .5 * k); g.fillRect(-2, (R + .92) * k, 4, .5 * k); g.restore(); } }));
  const ring = new T.Mesh(new T.PlaneGeometry(2 * (R + 1.5), 2 * (R + 1.5)).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: ringTex, transparent: true, depthWrite: false, opacity: .8})); ring.position.y = .004; track.add(ring);
  const spotMat = new T.MeshBasicMaterial({color: accent, transparent: true, opacity: .95, depthWrite: false}), spot = new T.Mesh(new T.RingGeometry(1.29, 1.325, 96).rotateX(-Math.PI / 2), spotMat); spot.position.set(0, .006, R); track.add(spot);
  const blob = texture(canvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, "rgba(0,0,0,.9)"); q.addColorStop(.45, "rgba(0,0,0,.55)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }));

  /* ---------- Faralar ---------- */
  const halo = texture(canvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.12, "rgba(255,255,255,.75)"); q.addColorStop(.35, "rgba(255,255,255,.16)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }));
  const ray = () => new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {uOn: {value: 0}},
    vertexShader: "varying vec3 n, v; varying float d; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; d = uv.y; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform float uOn; varying vec3 n, v; varying float d; void main() { float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(1., .94, .82) * pow(e, 2.2) * pow(1. - d, 1.8) * uOn, 1.); }"});
  const add = (map, color, op) => ({map, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false});
  const beam = new T.SpotLight("#fff3da", 0, 14, .42, .7, 1.2); scene.add(beam, beam.target);
  const glowL = new T.PointLight("#e8eeff", 0, 9, 1.3); glowL.position.set(0, 2.4, back + 1.5); scene.add(glowL);

  /* ---------- Motosikllar ---------- */
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder), items = [];
  function dress(root, it) {
    root.traverse(o => { if (!o.isMesh) return; const n = o.material.name; o.castShadow = true;
      if (n === "PAINT") o.material = it.paint; else if (n === "RIM") o.material = it.rim; else { o.material.envMapIntensity = 1.05; if (o.material.transparent) { o.castShadow = false; o.material.depthWrite = false; o.material.side = T.DoubleSide; o.renderOrder = 3; } if (o.material.map) o.material.map.anisotropy = 4; } });
    return root;
  }
  const url = (i, far) => new URL(`./${list[i].id}${far ? "-uzoq" : ""}.glb`, import.meta.url).href;
  async function load(i) {
    const p = list[i], it = {i, pivot: new T.Group(), body: new T.Group(), yaw: 0, vyaw: 0, paint: new T.MeshPhysicalMaterial({roughness: .3, metalness: .25, clearcoat: 1, clearcoatRoughness: .03, side: T.DoubleSide}), rim: new T.MeshStandardMaterial({roughness: .32, metalness: .35, side: T.DoubleSide}), pTo: new T.Color(), rTo: new T.Color()};
    it.far = dress((await loader.loadAsync(url(i, true))).scene, it); it.body.add(it.far); it.pivot.add(it.body);
    it.shade = new T.Mesh(new T.PlaneGeometry(2.5, .95).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false, opacity: .8})); it.shade.position.y = .01; it.pivot.add(it.shade);
    /* fara, orqa chiroq va nur */
    it.glow = new T.Group(); it.body.add(it.glow);
    for (const [x, y, z, s] of p.lamp) { const h = new T.Sprite(new T.SpriteMaterial(add(halo, "#fff4dc", 1))); h.position.set(x + .06, y, z); h.scale.setScalar(s); it.glow.add(h);
      const L = 3.4, c = new T.Mesh(new T.CylinderGeometry(.62, .05, L, 40, 1, true).translate(0, L / 2, 0).rotateZ(-Math.PI / 2 - .1).translate(x + .05, y, z), ray()); c.renderOrder = 5; it.glow.add(c); }
    { const [x, y] = p.tail, h = new T.Sprite(new T.SpriteMaterial(add(halo, "#ff1408", .95))); h.position.set(x, y, 0); h.scale.setScalar(.55); it.glow.add(h); }
    it.glow.visible = false; track.add(it.pivot); items[i] = it; paint(i, true);
  }
  async function detail(i) { const it = items[i]; if (!it || it.near || it.busy) return; it.busy = true; try { const g = dress((await loader.loadAsync(url(i))).scene, it); g.visible = false; it.body.add(g); await gl.compileAsync?.(scene, cam).catch(() => {}); it.near = g; wake(); } catch (e) { console.warn(e); } it.busy = false; }
  function paint(i, now) { const it = items[i]; if (!it) return; const p = list[i]; it.pTo.set(p.paint[p.c].hex); if (p.rims) it.rTo.set(p.rims[p.r].hex); if (now) { it.paint.color.copy(it.pTo); it.rim.color.copy(it.rTo); } wake(); }

  /* Yonida turgan odam: bo'yni solishtirish uchun */
  const manTex = texture(canvas(256, 640, (g, w, h) => { g.fillStyle = "#fff"; const c = w / 2, u = h / 100, P = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(c + x * u, y * u) : g.moveTo(c + x * u, y * u)); g.closePath(); g.lineJoin = "round"; g.lineWidth = 3.4 * u; g.strokeStyle = "#fff"; g.stroke(); g.fill(); };
    g.beginPath(); g.ellipse(c, 6.6 * u, 4.4 * u, 6 * u, 0, 0, 7); g.fill(); g.fillRect(c - 2.1 * u, 11 * u, 4.2 * u, 6 * u);
    P([[-3, 18], [3, 18], [9.4, 20.4], [7.4, 31], [6.4, 41], [7.4, 51], [-7.4, 51], [-6.4, 41], [-7.4, 31], [-9.4, 20.4]]);
    for (const k of [-1, 1]) { P([[k * 10.4, 21], [k * 13, 36], [k * 14.2, 50], [k * 13.4, 50], [k * 11, 37]]); P([[k * 7.2, 51], [k * 1.9, 52], [k * 2.8, 74], [k * 3.4, 95], [k * 5.4, 95], [k * 6.6, 74]]); P([[k * 3.2, 96.6], [k * 7.6, 96.6], [k * 7.6, 98], [k * 3.2, 98]]); } }));
  const man = new T.Mesh(new T.PlaneGeometry(.4, 1).translate(0, .5, 0), new T.MeshBasicMaterial({map: manTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false})); man.renderOrder = 9; man.material.depthTest = false; man.visible = false; scene.add(man);
  let square = false, side = 0, manTo = 0, manH = 1.7;

  /* ---------- Holat ---------- */
  let dpr = Math.min(devicePixelRatio || 1, 2), slow = 0, W = 1, H = 1, F = 3.4, px = 170, ground = 500, eye = 1.6, groundTo = 500, eyeTo = 1.6;
  let pos = 0, vel = 0, target = 0, zoom = 0, zoomTo = 0, tilt = 0, scale = 1, lit = 1, litTo = 1, rev = 0, drag = null, frame = 0, last = 0, shown = 0, shadowKey = "", ready = false;
  const wrap = n => ((n % N) + N) % N, front = () => items[wrap(Math.round(pos))];
  function size(panel, menu) {
    const w = el.clientWidth, h = el.clientHeight, wide = w > 820; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; pixels(); }
    groundTo = wide ? H * .74 : H - panel - 56; const room = groundTo - menu;
    px = Math.min(W / 2.38, room / (wide ? 1.85 : 1.62), 460); F = wide ? 4 : 3.5;
    eyeTo = wide ? 1.28 : clamp((room - 78) / px, 1.05, 1.72);
    if (!ready) { ground = groundTo; eye = eyeTo; ready = true; } wake();
  }
  function pixels() { gl.setPixelRatio(dpr); gl.setSize(W, H, false); mirror.setSize(Math.round(W * dpr / 2), Math.round(H * dpr / 2)); uni.uSize.value.set(Math.floor(W * dpr), Math.floor(H * dpr)); }
  function lens(c, flip) { const f = px * scale * F, n = .1, far = 40, hor = ground - eyeNow * px * scale; /* ufq chizig'i */
    let t = hor * n / f, b = -(H - hor) * n / f; if (flip) [t, b] = [-b, -t]; const x = W / 2 * n / f; c.projectionMatrix.makePerspective(-x, x, t, b, n, far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  let eyeNow = 1.6;
  function draw(now) {
    frame = 0; if (!ready) return; const dt = clamp((now - (last || now - 16)) / 1000, .001, .04); last = now; let busy = rev > 0;
    /* sekin telefonda aniqlik biroz pasayadi, harakat silliq qoladi */
    if (dt > .034) { if (++slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; pixels(); } } else slow = Math.max(0, slow - 1);
    const ease = (v, to, k, eps) => { if (still) return to; const r = v + (to - v) * (1 - Math.exp(-dt * k)); if (Math.abs(to - r) < eps) return to; busy = true; return r; };
    if (!drag || drag.turn) { if (still) { pos = target; vel = 0; } const f = (target - pos) * 40 - vel * 12; vel += f * dt; pos += vel * dt; if (Math.abs(target - pos) < .0005 && Math.abs(vel) < .003) { pos = target; vel = 0; } else busy = true; }
    zoom = ease(zoom, zoomTo, 6, .001); lit = ease(lit, litTo, 5, .003); ground = ease(ground, groundTo, 7, .3); eye = ease(eye, eyeTo, 7, .002);
    if (!zoomTo) { tilt = ease(tilt, 0, 6, .002); scale = ease(scale, 1, 6, .002); }
    eyeNow = clamp(eye + tilt, .25, 2.7);
    track.position.z = -(F + R); ring.rotation.y = -pos / N * Math.PI * 2;
    const f = front();
    if (f) accentTo.copy(f.pTo); if (!accent.equals(accentTo)) { accent.lerp(accentTo, still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(accent.r - accentTo.r) + Math.abs(accent.g - accentTo.g) + Math.abs(accent.b - accentTo.b) < .004) accent.copy(accentTo); else busy = true; bandMat.color.copy(accent); spotMat.color.copy(accent).lerp(new T.Color("#ffffff"), .15); }
    if (square && f && Math.abs(f.yaw) < .003) square = false; side = ease(side, manTo, 6, .002); let key = "";
    for (const it of items) {
      if (!it) continue;
      let k = it.i - pos; k = ((k + N / 2) % N + N) % N - N / 2;
      const a = k / N * Math.PI * 2, near = Math.max(0, 1 - Math.abs(k)), out = R + zoom * (1 - near) * .75;
      const free = zoomTo && near > .5 && !square;
      if (!(drag && drag.turn && free)) { it.vyaw *= Math.exp(-dt * 2.4); it.yaw += it.vyaw * dt; if (!free) { it.yaw = Math.atan2(Math.sin(it.yaw), Math.cos(it.yaw)); it.yaw *= Math.exp(-dt * 6); if (Math.abs(it.yaw) < .002) it.yaw = 0; } if (Math.abs(it.vyaw) > .01 || (!free && it.yaw)) busy = true; else it.vyaw = 0; }
      it.pivot.position.set(Math.sin(a) * out - near * .07, 0, Math.cos(a) * out - near * (list[it.i].back || 0)); it.pivot.rotation.y = turnAt(a) * (1 - near * side) + it.yaw - (1 - lit) * near * .62 * (list[it.i].lamp.length ? 1 : 0);
      const shake = it === f && rev ? rev * .0022 : 0; it.body.position.set(0, shake * Math.random(), shake * (Math.random() - .5)); it.body.rotation.x = shake * (Math.random() - .5) * 1.6;
      const full = it.near && near > .45; if (it.near) it.near.visible = full; it.far.visible = !full;
      const on = (1 - lit) * smooth(near) + (rev ? .55 * lit * near : 0); it.glow.visible = on > .02; if (it.glow.visible) for (const s of it.glow.children) { if (s.isSprite) s.material.opacity = on * (1 + rev * .1); else s.material.uniforms.uOn.value = .5 * on * (1 - lit * .9); }
      for (const [c, to] of [[it.paint.color, it.pTo], [it.rim.color, it.rTo]]) if (!c.equals(to)) { c.lerp(to, still ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(c.r - to.r) + Math.abs(c.g - to.g) + Math.abs(c.b - to.b) < .004) c.copy(to); else busy = true; }
      key += it.pivot.rotation.y.toFixed(3) + it.pivot.position.x.toFixed(3) + full;
    }
    /* yorug'lik */
    scene.environmentIntensity = lerp(.17, .9, lit); sun.intensity = 2.2 * lit; hemi.intensity = lerp(.06, .8, lit); bandMat.emissive.copy(accent); bandMat.emissiveIntensity = (1 - lit) * (1.1 - .85 * (accent.r * .3 + accent.g * .59 + accent.b * .11)); glowL.intensity = 8 * (1 - lit); lampMat.color.setScalar(lerp(.015, 1.9, lit)); signMat.color.setScalar(lerp(1.25, 1.05, lit)); uni.uWet.value = lerp(1.35, 1, lit); ring.material.opacity = lerp(.12, .8, lit); spotMat.opacity = lerp(.25, .95, lit);
    sun.position.set(-.6, 5.6, track.position.z + .8); sun.target.position.set(0, 0, track.position.z);
    if (f && list[f.i].lamp.length) { const [x, y] = list[f.i].lamp[0], r = f.pivot.rotation.y; const p = f.pivot.localToWorld(V(x + .1, y, 0)), d = V(Math.cos(r), -.4, -Math.sin(r)); f.pivot.updateWorldMatrix(true, false); beam.position.copy(p); beam.target.position.copy(p).addScaledVector(d, 4); beam.intensity = 130 * (1 - lit); } else beam.intensity = 0;
    man.material.opacity = ease(man.material.opacity, manTo * .72, 8, .01); man.visible = man.material.opacity > .01; if (man.visible) { man.scale.set(manH, manH, 1); man.position.set(-.3, .005, -F); }
    if (key !== shadowKey) { shadowKey = key; gl.shadowMap.needsUpdate = true; }
    /* aks, keyin asosiy kadr */
    cam.position.set(0, eyeNow, 0); low.position.set(0, -eyeNow, 0); lens(cam); lens(low, true);
    floor.visible = ring.visible = spot.visible = false; for (const it of items) if (it) it.shade.visible = false; const mv = man.visible; man.visible = false;
    gl.setRenderTarget(mirror); gl.render(scene, low); gl.setRenderTarget(null);
    floor.visible = ring.visible = spot.visible = true; for (const it of items) if (it) it.shade.visible = true; man.visible = mv;
    gl.render(scene, cam);
    const n = wrap(Math.round(pos)); if (n !== shown) { shown = n; onIndex(n); } if (!busy && !drag) want();
    if (busy || drag) wake(); else last = performance.now();
  }
  let wanted = -1; function want() { const n = wrap(Math.round(target)); if (wanted === n) return; wanted = n; detail(n).then(() => detail(wrap(n + 1))).then(() => detail(wrap(n - 1))); }
  function wake() { if (!frame && ready) { if (performance.now() - last > 200) last = performance.now() - 16; frame = requestAnimationFrame(draw); } }
  const go = n => { let d = wrap(n) - wrap(target); if (d > N / 2) d -= N; if (d < -N / 2) d += N; target += d; wake(); };

  /* ---------- Barmoq ---------- */
  const fingers = new Map(); let pinch = 0;
  const span = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  el.addEventListener("pointerdown", e => { if (e.button) return; el.setPointerCapture(e.pointerId); fingers.set(e.pointerId, {x: e.clientX, y: e.clientY}); if (fingers.size === 2) { pinch = span() / scale; drag = null; return; } if (fingers.size > 2) return; const it = front(); drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, v: 0, turn: zoomTo > 0, it, from: pos}; if (it) it.vyaw = 0; vel = 0; wake(); });
  el.addEventListener("pointermove", e => { const p = fingers.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } if (fingers.size === 2 && zoomTo) { scale = clamp(span() / pinch, .8, 2.4); wake(); return; } if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(1, e.timeStamp - drag.t); drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; drag.v = lerp(drag.v, dx / dt, .5);
    if (drag.turn) { if (drag.it) { drag.it.yaw += dx * .0092; drag.it.vyaw = drag.v * 9.2; } tilt = clamp(tilt + dy * .005, .3 - eye, 1); } else { const k = Math.min(W, 620) * .78; pos -= dx / k; vel = -drag.v * 1000 / k; } });
  const end = e => { fingers.delete(e.pointerId); if (!drag) return; const d = drag, moved = Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0); drag = null;
    if (e.timeStamp - d.t > 90) { vel = 0; if (d.it) d.it.vyaw = 0; }
    if (!d.turn) { const c = Math.round(d.from); target = clamp(Math.round(pos + vel * .17), c - 2, c + 2); vel = clamp(vel, -6, 6); }
    if (moved < 7 && e.type === "pointerup") onTap(); wake(); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  let acc = 0, quiet = 0; el.addEventListener("wheel", e => { e.preventDefault(); if (zoomTo) { scale = clamp(scale * Math.exp(-e.deltaY * .0012), .8, 2.4); if (front()) front().yaw += e.deltaX * .004; return wake(); } const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (e.timeStamp < quiet) return; acc += d; if (Math.abs(acc) > 40) { target = Math.round(target) + Math.sign(acc); wake(); acc = 0; quiet = e.timeStamp + 380; } }, {passive: false});

  return {load, paint, size, go, detail, wake, step: d => { target = Math.round(target) + d; wake(); }, near(on) { zoomTo = on ? 1 : 0; target = Math.round(target); if (!on) manTo = 0; wake(); }, turn(a) { const it = front(); if (it) { it.vyaw = a; wake(); } }, lights(on) { litTo = on ? 1 : 0; wake(); }, rev(v) { rev = v; wake(); }, man(h) { if (h && !manTo && front()) front().vyaw = 0, front().yaw = Math.atan2(Math.sin(front().yaw), Math.cos(front().yaw)), square = true; manTo = h ? 1 : 0; if (h) manH = h; wake(); }, frame(o = {}) { if (o.pos !== undefined) pos = target = o.pos; if (o.yaw !== undefined) front().yaw = o.yaw; if (o.lit !== undefined) lit = litTo = o.lit; for (const it of items) { it.paint.color.copy(it.pTo); it.rim.color.copy(it.rTo); } cancelAnimationFrame(frame); draw(performance.now()); }};
}
