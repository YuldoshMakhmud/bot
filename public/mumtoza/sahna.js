/* Mumtoza: bitta doimiy 3D sahna. Marvarid = teri, ro'mol = rasmdagi ipak, idishlar = parvarish.
   Holatlar (s): 0 bosh ekran, 1..6 konsultatsiya bosqichlari, 7 teri muammosini tanlash.
   Har buyumning har holatdagi joyi POSE da; varaqlanganda bir holatdan ikkinchisiga silliq o'tadi. */
import * as T from "./three.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const step = (a, b, x) => ease(clamp((x - a) / (b - a)));
const TAU = Math.PI * 2, LAST = 7, FLY = 4.2;   /* FLY: kirish uchishi, soniya */

/* [x, y, z, o'lcham, burilish x, y, z] */
const P = (x, y, z, k, rx = 0, ry = 0, rz = 0) => [x, y, z, k, rx, ry, rz];
const POSE = {
  pearl: [P(0, .22, 0, .66), P(0, 0, 0, .86, .1, .9), P(.95, 1.5, -1.4, .001, .4, 1.6), P(0, 1.6, -1, .001, .4, 2.2), P(-.8, .62, .2, .1, .4, 3), P(0, -.46, 0, .66, .2, 4), P(0, 0, 0, .56, .1, 5), P(0, .06, 0, .84, 0, TAU)],
  lens: [P(1.5, 1, 1.2, 0, 0, 0, -.5), P(0, 0, 1.15, .8, 0, 0, -.6), P(-1.4, .8, 1.2, 0, 0, 0, .6), 0, 0, 0, 0, 0],
  tube: [P(-1.4, -1.6, -.4, 0), P(-1.4, -1.6, -.4, 0), P(-1.5, -1.3, -.6, 0, 0, .5, .3), P(-.72, .1, -.1, .9, .05, .45, .1), P(-.81, -.62, 0, .9, 0, .3), P(-1.7, -.7, -.3, 0, 0, .2, .4), 0, 0],
  toner: [P(-.5, -1.8, -.4, 0), P(-.5, -1.8, -.4, 0), P(-.8, -1.6, -.6, 0, 0, 0, .2), P(-.22, -.46, .35, .84, .02, 0, -.06), P(-.27, -.62, 0, .9), P(-1.3, -1.4, -.3, 0, 0, 0, .4), 0, 0],
  serum: [P(.4, -1.8, -.2, 0), P(.3, -1.6, 0, 0), P(0, -.6, 0, 1.12), P(.27, .16, .25, .92, .03, 0, .07), P(.28, -.62, 0, .9), P(0, .3, 0, 1.0), P(0, 1.5, 0, 0), 0],
  cream: [P(1.4, -1.6, -.4, 0), P(1.4, -1.6, -.4, 0), P(1.5, -1.3, -.6, 0, 0, 0, -.3), P(.72, -.5, .1, .92, .3, 0, -.12), P(.81, -.62, 0, .9), P(1.6, -1, -.3, 0, .2, 0, -.4), 0, 0],
};
for (const k in POSE) POSE[k].forEach((p, i) => { if (!p) POSE[k][i] = POSE[k][i - 1]; });
/* Tanlanmay qolgan idishlar: faqat 3-holatda ko'rinadi */
const REST = [[-1.02, -.55, -1.1, .72, .1], [-.42, .1, -1.5, .7, -.12], [1.1, .52, -1, .74, .14], [.78, .98, -1.4, .56, .1]];

/* Ro'molning uchta yo'li: marvaridni o'raydi, orqadan oqib o'tadi, tagiga to'shaladi.
   Har nuqta: x, y, z, yarim kenglik; keyin mato qaragan tomon. */
const PATHS = [
  [[-.35, .3, -.74, .1], [-.1, .86, -.66, .2], [.5, .92, -.5, .28], [.9, .42, -.1, .33], [.62, -.12, .56, .35], [-.06, -.3, .8, .33], [-.68, -.34, .38, .3], [-.7, -.6, -.34, .3], [-.05, -.84, -.42, .4], [.8, -.98, -.1, .5], [1.7, -1.2, .2, .6], [3, -1.5, 0, .7]],
  [[-6.4, 5.2, -3, .6], [-4.6, 3.6, -2.8, .56], [-3.1, 2.1, -2.5, .52], [-2, 1.02, -2.2, .46], [-1.1, .3, -2, .4], [-.3, -.05, -1.9, .36], [.5, -.2, -1.9, .36], [1.2, -.12, -2, .42], [2, .2, -2.2, .5], [3, .66, -2.4, .56], [4, 1.2, -2.6, .6], [6, 1.9, -2.8, .6]],
  [[-8, -3.4, -1.4, .6], [-5.4, -2.6, -1.2, .6], [-3.4, -1.75, -1, .6], [-2, -1.14, -.8, .6], [-1.2, -.98, -.5, .6], [-.5, -1.06, -.1, .56], [.15, -1.08, 0, .56], [.8, -.98, -.2, .6], [1.5, -.74, -.6, .64], [2.3, -.4, -1.1, .66], [3.4, 0, -1.6, .66], [5.4, .6, -2.2, .66]],
];
const FACE = [null, [0, .25, 1], [0, .8, .62]];
const SILK_W = [[1, 0, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, .35, .65], [0, 1, 0], [0, 0, 1]];

/* ---------- Teri: marvarid ustidagi tekstura ---------- */
const SKIN_HEAD = `
varying vec3 vSkin;
uniform float uDry, uOil, uSpot, uPig, uRed, uLensOn, uWave; uniform vec3 uLens; uniform vec3 uDots[12];
float h31(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
vec3 h33(vec3 p){ return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.55+vn(p*2.1+3.)*.3+vn(p*4.3+7.)*.15; }
vec2 cells(vec3 x){ vec3 i=floor(x), f=fract(x); float a=9., b=9.;
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int k=-1;k<=1;k++){ vec3 g=vec3(k,y,z); vec3 r=g+h33(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;} else if(d<b) b=d; }
  return sqrt(vec2(a,b)); }
float dots(vec3 p){ float s=0.; for(int i=0;i<12;i++){ float r=.075+.045*fract(float(i)*.618); float d=distance(p,uDots[i])/r; s=max(s, exp(-d*d*2.2)); } return s; }
float skinMask(){ return mix(1., smoothstep(uLens.z, uLens.z*.985, distance(gl_FragCoord.xy, uLens.xy)), uLensOn); }
float skinH(vec3 p){ float h=0.;
  if(uDry>.01){ vec2 c=cells(p*9.+fbm(p*3.)*1.6); float e=c.y-c.x; float q=smoothstep(.34,.62,fbm(p*2.6+5.)); h += uDry*(q*.0034*smoothstep(.0,.3,e)+(.3+q)*.0065*fbm(p*22.)); }
  if(uOil>.01){ vec2 c=cells(p*5.2+2.); float b=max(0.,1.-c.x*c.x*9.); h += uOil*.022*b*b*(3.-2.*b); }
  if(uSpot>.01) h += uSpot*.013*dots(p);
  if(uWave>.0){ float a=acos(clamp(p.y,-1.,1.)), w=uWave*2.6; h += .011*sin((a-w)*20.)*exp(-pow((a-w)*3.4,2.))*(1.-uWave); }
  return h; }
`;
function pearlMaterial(u) {
  const m = new T.MeshPhysicalMaterial({ color: 0xf7f1ed, roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, iridescence: 1, iridescenceIOR: 1.45, iridescenceThicknessMinimum: 260, iridescenceThicknessMaximum: 260, sheen: .5, sheenColor: new T.Color(0xffd9cf), sheenRoughness: .5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSkin;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSkin = normalize(position);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\n" + SKIN_HEAD)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 sp = normalize(vSkin); float sm = skinMask(); float any = uDry+uOil+uSpot+uPig+uRed;
        float dry = 0., oil = 0.;
        { float f = 1.-abs(dot(normalize(vNormal), normalize(vViewPosition)));   /* marvarid tovlanishi */
          vec3 tone = mix(vec3(1.,.955,.93), vec3(1.,.86,.86), smoothstep(.12,.45,f)); tone = mix(tone, vec3(.83,.92,1.), smoothstep(.42,.72,f)); tone = mix(tone, vec3(.99,.97,.93), smoothstep(.75,.97,f));
          diffuseColor.rgb *= tone; }
        if(any*sm > .01){
          float n = fbm(sp*3.2+1.7);
          vec3 c = diffuseColor.rgb;
          c = mix(c, vec3(.93,.72,.64), min(1.,uDry+uOil+uSpot+uPig+uRed)*.28);
          c = mix(c, vec3(.90,.42,.38), uRed*(.18+.62*smoothstep(.36,.66,n)));
          if(uPig>.01){ float g = smoothstep(.53,.62,fbm(sp*5.+9.))+.8*smoothstep(.60,.66,fbm(sp*9.+4.)); c = mix(c, vec3(.55,.33,.22), uPig*.62*min(g,1.)); }
          if(uSpot>.01){ float d = dots(sp); c = mix(c, vec3(.86,.30,.30), uSpot*.66*smoothstep(.02,.85,d)); }
          if(uDry>.01){ float e = cells(sp*9.+fbm(sp*3.)*1.6).y-cells(sp*9.+fbm(sp*3.)*1.6).x; dry = uDry; c = mix(c, vec3(1.,.96,.92), uDry*.75*smoothstep(.42,.66,fbm(sp*5.+2.))); c = mix(c, vec3(.74,.50,.43), uDry*.22*(1.-smoothstep(.0,.2,e))*smoothstep(.34,.62,fbm(sp*2.6+5.))); }
          c = mix(c, c*vec3(1.02,.97,.84), uOil*.7); oil = uOil;
          diffuseColor.rgb = mix(diffuseColor.rgb, c, sm);
        }`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, .62, dry*sm*.9); roughnessFactor = mix(roughnessFactor, .10, oil*sm);`)
      .replace("#include <clearcoat_normal_fragment_maps>", `#include <clearcoat_normal_fragment_maps>
        if((any*sm > .01) || uWave > 0.){
          const float e = .006; float h0 = skinH(sp);
          vec3 g = vec3(skinH(sp+vec3(e,0,0))-h0, skinH(sp+vec3(0,e,0))-h0, skinH(sp+vec3(0,0,e))-h0)/e;
          g -= sp*dot(g,sp); vec3 nn = normalize(sp - g*1.5*max(sm, step(any,.01)));
          normal = normalize(normalMatrix3 * nn); clearcoatNormal = normal;
        }`)
      .replace("varying vec3 vSkin;", "varying vec3 vSkin; varying mat3 normalMatrix3;")
      .replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
        material.clearcoat *= 1. - dry*sm*.85; material.iridescence *= 1. - clamp(any,0.,1.)*sm*.8;`);
    s.vertexShader = s.vertexShader.replace("varying vec3 vSkin;", "varying vec3 vSkin; varying mat3 normalMatrix3;").replace("vSkin = normalize(position);", "vSkin = normalize(position); normalMatrix3 = normalMatrix;");
  };
  return m;
}

/* ---------- Ro'mol ---------- */
function silk(material) {
  const NF = 13, FOLD = Array.from({ length: NF }, (_, k) => { const a = k * 1.7; return [-1.02 + k / (NF - 1) * 2.04, .2 + .1 * Math.sin(a), 4.2 + 2.2 * Math.sin(a * 2.3), a * 1.9, .2 + .1 * Math.sin(a * 3.1), 7 + 3 * Math.cos(a), .62 + .42 * Math.sin(a * 1.3 + 1), 7 + 3.5 * Math.sin(a * 2.9)]; }), fc = new Float32Array(NF), fw = new Float32Array(NF), fa = new Float32Array(NF);
  const NU = 160, NV = 56, n = (NU + 1) * (NV + 1);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const idx = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry();
  for (const [k, a] of [["position", pos], ["normal", nor], ["color", col]]) { const at = new T.Float32BufferAttribute(a, 3); at.array = a; at.usage = T.DynamicDrawUsage; g.setAttribute(k, at); }
  g.setIndex(idx);
  /* Har yo'l bo'yicha markaz, ko'ndalang va normal vektorlarni bir marta hisoblaymiz */
  const frames = PATHS.map((pts, k) => {
    const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), false, "centripetal");
    const out = new Float32Array((NU + 1) * 10), q = new T.Vector3(), t = new T.Vector3(), f = new T.Vector3(), s = new T.Vector3(), tail = new T.Vector3(.1, .55, .85).normalize();
    for (let i = 0; i <= NU; i++) {
      const u = i / NU; c.getPoint(u, q); c.getTangent(u, t);
      if (FACE[k]) f.set(...FACE[k]).normalize(); else f.set(q.x, q.y - .22, q.z).normalize().lerp(tail, step(.62, .85, u)).normalize();
      s.crossVectors(t, f).normalize(); f.crossVectors(s, t).normalize();
      const w = u * (pts.length - 1), a = Math.min(pts.length - 2, w | 0);
      out.set([q.x, q.y, q.z, s.x, s.y, s.z, f.x, f.y, f.z, lerp(pts[a][3], pts[a + 1][3], ease(w - a))], i * 10);
    }
    return out;
  });
  /* Uchish: ro'mol pts nuqtalaridan o'tib, oxirida o'ralgan holatiga (0-yo'l) kelib tushadi.
     Yo'l oxiridan boshiga qarab bir xil oraliqda bo'laklanadi: har bo'lakda markaz, ko'ndalang va normal. */
  const DS = .05, len0 = new Float32Array(NU + 1); let road = null;
  for (let i = 1; i <= NU; i++) { const f = frames[0], a = i * 10, b = a - 10; len0[i] = len0[i - 1] + Math.hypot(f[a] - f[b], f[a + 1] - f[b + 1], f[a + 2] - f[b + 2]); }
  function chart(pts) {
    const L0 = len0[NU], tail = PATHS[0].at(-1), c = new T.CatmullRomCurve3([tail, ...pts.toReversed()].map(p => new T.Vector3(p[0], p[1], p[2])), false, "centripetal");
    c.arcLengthDivisions = 600; const L1 = c.getLength(), n = Math.ceil((L0 + L1) / DS), d = new Float32Array((n + 1) * 9), q = new T.Vector3(), t = new T.Vector3(), f = new T.Vector3(), s = new T.Vector3(), old = new T.Vector3(), want = new T.Vector3();
    let k = 0, turn = 0;
    for (let i = 0; i <= n; i++) {
      const x = i * DS;
      if (x < L0) {
        while (k < NU - 1 && len0[k + 1] < x) k++;
        const m = (x - len0[k]) / (len0[k + 1] - len0[k]), a = k * 10, F = frames[0], g = j => lerp(F[a + j], F[a + 10 + j], m);
        q.set(g(0), g(1), g(2)); s.set(g(3), g(4), g(5)).normalize(); f.set(g(6), g(7), g(8)).normalize();
      } else {
        c.getPointAt(Math.min(1, (x - L0) / L1), q); t.subVectors(q, old).normalize();
        f.addScaledVector(t, -f.dot(t)).normalize(); s.crossVectors(t, f);
        /* matoning yuzi sekin-asta kameraga buriladi */
        want.set(.1, .3, 1); const wf = want.dot(f), ws = want.dot(s), goal = Math.atan2(ws, wf) + .55 * Math.sin(x * .9), step1 = clamp(Math.atan2(Math.sin(goal), Math.cos(goal)) * .16, -.05, .05) * Math.hypot(wf, ws);
        turn = lerp(turn, step1, .2); f.multiplyScalar(Math.cos(turn)).addScaledVector(s, Math.sin(turn)).normalize(); s.crossVectors(t, f).normalize();
      }
      d.set([q.x, q.y, q.z, s.x, s.y, s.z, f.x, f.y, f.z], i * 9); old.copy(q);
    }
    road = { d, n, total: n * DS };
  }
  const mesh = new T.Mesh(g, material); mesh.chart = chart; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const b = new Float32Array(10), hi = new T.Color(0xf4f6fa), lo = new T.Color(0xb4bfd0);
  mesh.update = (w, t, wind, fly = 1) => {
    let o = 0; const air = 1 - step(.8, 1, fly), away = road && fly < 1 ? road.total * Math.pow(1 - fly, 1.75) : 0, stretch = lerp(.56, 1, step(.5, .95, fly));
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      for (let k = 0; k < 10; k++) { const m = i * 10 + k; b[k] = frames[0][m] * w[0] + frames[1][m] * w[1] + frames[2][m] * w[2]; }
      let flap = 0;
      if (away || air) {
        /* uchayotgan bo'lak: yo'lning oxiridan qancha uzoqligi */
        const x = (away + len0[i] * stretch) / DS, e = Math.min(road.n - 1, x | 0), m = Math.min(1, x - e), over = Math.max(0, x - road.n) * DS, k0 = 1 - step(.93, 1, fly);
        for (let k = 0; k < 9; k++) { const a = road.d[e * 9 + k], z = road.d[e * 9 + 9 + k]; b[k] = lerp(b[k], lerp(a, z, m) + (k < 3 ? (z - a) / DS * over : 0), k0); }
        b[9] = lerp(b[9], .4 * (.3 + .7 * Math.sqrt(step(0, .2, u))) * (.55 + .45 * Math.sqrt(step(0, .16, 1 - u))), air);
        flap = air * (Math.sin(u * 9 - t * 9) * .19 + Math.sin(u * 19 - t * 14 + 1) * .06) * (.35 + u);
        const side = air * Math.sin(u * 6 - t * 6.5) * .1; for (let k = 0; k < 3; k++) b[k] += b[3 + k] * side;
      }
      const tight = w[0] * (1 - step(.55, .95, u)), amp = lerp(.13, .065, tight), sway = (1 - tight) * (.05 + wind * .16);
      const slow = Math.sin(u * 5.2 - t * .5) * sway, slow2 = Math.sin(u * 8.6 - t * .73 + 1.3) * sway * .6;
      /* Burmalar: har biri o'z yo'lidan yuradi, kengayib-torayib bir-biriga qo'shiladi */
      for (let k = 0; k < NF; k++) { const q = FOLD[k]; fc[k] = q[0] + q[1] * Math.sin(u * q[2] + q[3] + t * .06); fw[k] = 1 / (q[4] * (1 + .4 * Math.sin(u * q[5] + k))); fa[k] = q[6] * (.45 + .55 * Math.sin(u * q[7] + q[3] * 2 - t * .13)); }
      for (let j = 0; j <= NV; j++) {
        const v = j / NV * 2 - 1; let d = -.32;
        for (let k = 0; k < NF; k++) { let x = (v - fc[k]) * fw[k]; x = 1 - x * x; if (x > 0) d += x * x * fa[k]; }
        const wd = b[9] * (1 + .1 * Math.sin(u * 7 + v * 2 - t * .4)), h = d * amp * (1 + b[9]) + slow + slow2 * v + flap * (1 + .35 * v) - (1 - tight) * .1 * v * v * b[9];
        for (let k = 0; k < 3; k++) pos[o + k] = b[k] + b[3 + k] * v * wd + b[6 + k] * h;
        const s = clamp(.42 + d * .62);
        col[o] = lerp(lo.r, hi.r, s); col[o + 1] = lerp(lo.g, hi.g, s); col[o + 2] = lerp(lo.b, hi.b, s);
        o += 3;
      }
    }
    const W = (NV + 1) * 3;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const c = i * W + j * 3, a = i ? c - W : c, z = i < NU ? c + W : c, l = j ? c - 3 : c, r = j < NV ? c + 3 : c;
      const ux = pos[z] - pos[a], uy = pos[z + 1] - pos[a + 1], uz = pos[z + 2] - pos[a + 2], vx = pos[r] - pos[l], vy = pos[r + 1] - pos[l + 1], vz = pos[r + 2] - pos[l + 2];
      const x = vy * uz - vz * uy, y = vz * ux - vx * uz, q = vx * uy - vy * ux, m = 1 / (Math.hypot(x, y, q) || 1);
      nor[c] = x * m; nor[c + 1] = y * m; nor[c + 2] = q * m;
    }
    for (const k of ["position", "normal", "color"]) g.attributes[k].needsUpdate = true;
  };
  return mesh;
}

/* ---------- Idishlar (tagi y=0 da) ---------- */
function products(M) {
  const lathe = (pts, m, seg = 64) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), m); o.castShadow = true; return o; };
  /* Burchaklari yumaloq silindr kesimi */
  const can = (r, h, c = .03, y = 0) => { const p = [[0, y]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([r - c + Math.sin(a) * c, y + c - Math.cos(a) * c]); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([r - c + Math.cos(a) * c, y + h - c + Math.sin(a) * c]); } p.push([0, y + h]); return p; };
  const group = (...o) => { const g = new T.Group(); g.add(...o); return g; };

  /* Yuvish vositasi: tubik, tepasi yassi */
  const tubeGeo = new T.CylinderGeometry(1, 1, 1, 64, 24, false), q = tubeGeo.attributes.position;
  for (let i = 0; i < q.count; i++) { const y = q.getY(i) + .5, f = ease(y); q.setXYZ(i, q.getX(i) * lerp(.165, .2, f), .13 + y * .68, q.getZ(i) * lerp(.165, .012, f)); }
  tubeGeo.computeVertexNormals();
  const body = new T.Mesh(tubeGeo, M.white); body.castShadow = true;
  const tube = group(lathe(can(.15, .15), M.ink), body);

  const toner = group(lathe(can(.155, .7, .045), M.blue), lathe(can(.105, .2, .02, .715), M.white));

  /* Zardob: shisha, ichida suyuqlik, pipetka alohida ko'tariladi */
  const glass = lathe([[0, .0], [.17, .0], [.2, .03], [.2, .4], [.185, .45], [.1, .49], [.085, .5], [.085, .57]], M.glass); glass.renderOrder = 2;
  const liquid = lathe(can(.172, .3, .03, .025), M.serum);
  const drop = group(lathe(can(.105, .13, .015, 0), M.white), lathe([[0, .33], [.03, .325], [.05, .3], [.055, .25], [.05, .16], [.06, .13], [0, .13]], M.ink), lathe([[0, -.42], [.012, -.41], [.018, -.36], [.028, -.32], [.028, 0], [0, 0]], M.pipe));
  drop.position.y = .56;
  const serum = group(liquid, glass, drop);
  Object.assign(serum, { glass, liquid, drop });

  const lid = lathe(can(.245, .13, .025, .2), M.white), cream = group(lathe(can(.235, .215, .05), M.blue), lid);

  const pump = () => { const n = new T.Mesh(new T.CylinderGeometry(.022, .022, .2, 20), M.quiet); n.rotation.z = Math.PI / 2; n.position.set(-.09, .87, 0); return group(lathe(can(.17, .6, .05), M.quiet), lathe(can(.07, .1, .01, .6), M.quiet), lathe(can(.02, .16, .005, .7), M.quiet), lathe(can(.06, .05, .015, .845), M.quiet), n); };
  const plain = (r, h, r2, h2) => group(lathe(can(r, h, .04), M.quiet), lathe(can(r2, h2, .02, h + .01), M.quiet));
  return { tube, toner, serum, cream, rest: [pump(), plain(.12, .5, .08, .22), plain(.24, .22, .25, .12), plain(.15, .62, .11, .16)] };
}

/* Yumshoq studiya yorug'ligi: aks ettirish uchun */
function studio(renderer) {
  const s = new T.Scene(), box = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const dome = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x8e99a8, side: T.DoubleSide })); s.add(dome);
  box(0xffffff, 7, 6, 4, -3.5, 6, 5); box(0xeaf2ff, 5, 1.6, 9, 7.5, 1, 2.5); box(0xffffff, 3, 9, 3, 0, 9, -3);
  box(0xffc9ba, 1.6, 8, 5, -7, -3, 2); box(0x3a3935, 1, 14, 5, 0, -8, 0); box(0x4a4d55, 1, 4, 10, -9, 2, -3);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .035).texture; g.dispose(); return t;
}

export function sahna(canvas, opt = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 40), stage = new T.Group(); scene.add(stage);
  scene.environment = studio(renderer); scene.environmentIntensity = .95;
  const sun = new T.DirectionalLight(0xfff6ee, 1.7); sun.position.set(-2.6, 4.2, 4.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -2.4, near: 1, far: 12 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 6; stage.add(sun, sun.target);

  const phys = o => new T.MeshPhysicalMaterial(o);
  const M = {
    white: phys({ color: 0xf1f2f4, roughness: .38, clearcoat: .5, clearcoatRoughness: .3 }), blue: phys({ color: 0xb9c9de, roughness: .3, clearcoat: .8, clearcoatRoughness: .18 }),
    ink: phys({ color: 0x2b2a26, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }), quiet: phys({ color: 0xd3dae3, roughness: .75, transparent: true }),
    glass: phys({ color: 0xdfe9f6, roughness: .06, transparent: true, opacity: .32, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), pipe: phys({ color: 0xeaf1fa, roughness: .08, transparent: true, opacity: .55 }),
    serum: phys({ color: 0xf0c9b4, roughness: .12, clearcoat: 1, transparent: true, opacity: .92 }), silk: phys({ color: 0xffffff, vertexColors: true, roughness: .55, specularIntensity: .55, sheen: .5, sheenColor: new T.Color(0xe6edf8), sheenRoughness: .4, side: T.DoubleSide }),
    lens: phys({ color: 0xffffff, roughness: .02, transparent: true, opacity: .1, clearcoat: 1, depthWrite: false }), bead: phys({ color: 0xffffff, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 }),
  };

  const u = Object.fromEntries(["uDry", "uOil", "uSpot", "uPig", "uRed", "uLensOn", "uWave"].map(k => [k, { value: 0 }]));
  u.uLens = { value: new T.Vector3(0, 0, 1) };
  /* Toshmalar joyi: old tomonda tarqoq */
  u.uDots = { value: Array.from({ length: 12 }, (_, i) => { const a = i * 2.39996, r = .16 + .74 * Math.sqrt((i + .5) / 12); return new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(Math.max(.05, 1 - r * r))).normalize(); }) };
  const pearl = new T.Mesh(new T.SphereGeometry(1, 96, 72), pearlMaterial(u)); pearl.castShadow = pearl.receiveShadow = true;
  const cloth = silk(M.silk);
  const prod = products(M);
  const ring = new T.Mesh(new T.TorusGeometry(.5, .022, 20, 90), M.ink), pane = new T.Mesh(new T.CircleGeometry(.49, 64), M.lens), grip = new T.Mesh(new T.CylinderGeometry(.03, .036, .72, 24), M.ink); grip.position.y = -.87;
  const lens = new T.Group(); lens.add(ring, pane, grip); ring.castShadow = grip.castShadow = true;
  const beads = new T.InstancedMesh(new T.SphereGeometry(1, 28, 20), M.bead, 44); beads.castShadow = true; beads.frustumCulled = false;
  const tear = new T.Mesh(new T.LatheGeometry(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI; return new T.Vector2(Math.sin(a) * (1 - .55 * step(.45, 1, i / 20)), -Math.cos(a) * (i > 10 ? 1.7 : 1)); }), 32), M.serum);
  const items = { pearl, lens, tube: prod.tube, toner: prod.toner, serum: prod.serum, cream: prod.cream };
  stage.add(cloth, beads, tear, ...Object.values(items), ...prod.rest);

  /* Tag soyalari va tartib raqamlari */
  const soft = document.createElement("canvas"); soft.width = soft.height = 128; { const c = soft.getContext("2d"), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(43,48,60,.62)"); g.addColorStop(.45, "rgba(43,48,60,.26)"); g.addColorStop(1, "rgba(43,48,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const softTex = new T.CanvasTexture(soft), foot = ["tube", "toner", "serum", "cream"].map(k => { const m = new T.Mesh(new T.PlaneGeometry(.62, .42), new T.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; stage.add(m); return [k, m]; });
  const nums = ["1", "2", "3", "4"].map(n => { const c = document.createElement("canvas"); c.width = c.height = 128; const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); s.draw = () => { const x = c.getContext("2d"); x.clearRect(0, 0, 128, 128); x.font = "300 84px 'Gothic A1', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#2b2a26"; x.fillText(n, 64, 68); s.material.map.needsUpdate = true; }; s.material.map.colorSpace = T.SRGBColorSpace; s.draw(); s.scale.setScalar(.3); stage.add(s); return s; });
  document.fonts?.load("300 84px 'Gothic A1'", "1234").then(() => { nums.forEach(s => s.draw()); ask(); }).catch(() => {});

  const want = { dry: 0, oil: 0, spot: 0, pig: 0, red: 0 }, have = { ...want };
  const st = { fly: 1, s: 0, goal: 0, t: 0, wind: 0, px: 0, py: 0, gx: 0, gy: 0, spin: 0, spinV: 0, w: 1, h: 1, wide: false, room: [420, 500, 400] };
  const m4 = new T.Matrix4(), v3 = new T.Vector3(), qt = new T.Quaternion(), sc = new T.Vector3(), c1 = new T.Color(), mist = new T.Color(0xaebfd6), ink = new T.Color(0x2b2a26), blush = new T.Color(0xe79a8c), shell = new T.Color(0xf6ebe5);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    st.w = w; st.h = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, st.dpr || 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; st.wide = w >= 900; cam.updateProjectionMatrix(); ask();
  }

  /* Holat s uchun butun sahnani joylashtiradi */
  function place(dt) {
    const s = st.s, t = st.t, i = Math.min(LAST - 1, Math.floor(s)), f = ease(clamp((s - i - .18) / .64)), at = k => clamp(1 - Math.abs(s - k) * 1.7), near = k => ease(at(k));
    /* Kamera: telefonda sahna ekranning tepa yarmida, kompyuterda o'ngda */
    const dist = 10, H = 2 * dist * Math.tan(13 * Math.PI / 180), W = H * cam.aspect;
    /* Telefonda sahna matn ustidagi bo'sh joyga sig'adi: room = [bosh ekran, bosqichlar, savol] matnining tepasi, px */
    const last = clamp(s - 6), home = clamp(1 - s), fit = (top, units) => { const free = Math.max(120, top - 60); return [Math.min(1.3, W / 2.3, free / st.h * H / units), H * (.5 - (60 + free / 2) / st.h)]; };
    const [a0, a1, a2] = [fit(st.room[0], 2.25), fit(st.room[1], 2.12), fit(st.room[2], 2)], mix = q => a1[q] + (a0[q] - a1[q]) * home + (a2[q] - a1[q]) * last;
    const k = st.wide ? Math.min(1.36, W / 5.4) : mix(0);
    stage.scale.setScalar(k);
    stage.position.set(st.wide ? W * lerp(.2, .175, home) : 0, st.wide ? H * .05 * home : mix(1) - H * .014 * home, 0);
    cam.position.set(st.px * .5, 1.15 + st.py * .3, dist); cam.lookAt(0, 0, 0);

    for (const n in items) {
      const a = POSE[n][i], b = POSE[n][i + 1], o = items[n], L = j => lerp(a[j], b[j], f);
      const fl = n === "pearl" || n === "lens" ? 0 : .02 * (1 - near(4));
      o.position.set(L(0), L(1) + Math.sin(t * .8 + a[0] * 5 + n.length) * fl, L(2)); o.scale.setScalar(Math.max(.001, L(3))); o.rotation.set(L(4), L(5), L(6));
      o.visible = o.scale.x > .01;
    }
    /* Kirish: marvarid uzoqdan aylanib uchib keladi, ro'mol uni kelib o'raydi */
    if (st.fly < 1) { const c = clamp((st.fly - .34) / .44), e = 1 - Math.pow(1 - c, 3), over = Math.sin(c * Math.PI) * .1 * c; pearl.position.set(lerp(1.5, pearl.position.x, e), pearl.position.y + (1 - e) * 2.4, -(1 - e) * 16); pearl.scale.multiplyScalar(c ? Math.min(1, c * 5) * (1 + over) : .001); pearl.rotation.y -= (1 - e) * 7; pearl.visible = c > 0; }
    /* Marvarid sekin aylanadi, barmoq bilan ham aylantirsa bo'ladi */
    pearl.rotation.y += st.spin + Math.sin(t * .25) * .12; pearl.rotation.x += st.py * .12;
    pearl.position.y += Math.sin(t * .7) * .018 * (1 - near(5));

    /* 1: lupa marvarid ustida yuradi va terini ko'rsatadi */
    const l1 = near(1), lx = Math.sin(t * .55) * .34, ly = Math.sin(t * .83 + .6) * .24;
    lens.position.x += lx * l1; lens.position.y += ly * l1;
    stage.updateMatrixWorld(true); cam.updateMatrixWorld();
    v3.setFromMatrixPosition(lens.matrixWorld); const vw = v3.clone().project(cam), d = v3.distanceTo(cam.position), pr = renderer.getPixelRatio();
    u.uLens.value.set((vw.x * .5 + .5) * st.w * pr, (vw.y * .5 + .5) * st.h * pr, .49 * lens.scale.x * k / (2 * d * Math.tan(13 * Math.PI / 180)) * st.h * pr);
    const pick = near(7), l6 = near(6), heal = l6 * (1 - step(0, 1, cycle(6)));
    u.uLensOn.value = s < 1.9 ? 1 : 0;
    for (const n in want) have[n] += (want[n] - have[n]) * (opt.still ? 1 : 1 - Math.exp(-dt * 4));
    const lz = s < 1.9 ? clamp(l1 * 2) : 0;
    u.uDry.value = lz * .55 + pick * have.dry; u.uSpot.value = lz * .8 + pick * have.spot + heal * .35; u.uPig.value = lz * .7 + pick * have.pig; u.uRed.value = lz * .35 + pick * have.red + heal * .7; u.uOil.value = pick * have.oil;

    /* 2: zardob idishi qismlarga ajraladi, tarkibi yonida saralanadi */
    const l2 = near(2), S = prod.serum, l5 = near(5);
    S.drop.position.y = .56 + l2 * .42 + l5 * .0; S.liquid.position.y = l2 * .1; S.glass.position.y = l5 * 2; S.glass.visible = l5 < .4; S.liquid.visible = S.glass.visible;
    S.position.y += l2 * -.06;

    /* 3: mos kelmaganlari orqada, xira */
    const l3 = near(3); M.quiet.opacity = l3 * .75;
    prod.rest.forEach((o, j) => { const r = REST[j]; o.visible = l3 > .02; o.position.set(r[0], r[1] - .3 + Math.sin(t * .6 + j * 2) * .03 - (1 - l3) * .5, r[2]); o.scale.setScalar(r[3] * (.7 + .3 * l3)); o.rotation.z = r[4]; });

    /* 4: tartib bilan bir qatorda, marvarid biridan ikkinchisiga sakraydi */
    const l4 = near(4);
    foot.forEach(([n, m], j) => { const o = items[n]; m.position.set(o.position.x, -.615, o.position.z + .02); m.material.opacity = l4; m.visible = l4 > .02; nums[j].position.set(o.position.x, -.86, .1); nums[j].material.opacity = l4; nums[j].visible = l4 > .02; });
    if (l4 > .02) { const c = (t * .62) % 5, j = Math.min(3, c | 0), g = c > 4 ? 1 : ease(clamp((c - j - .45) / .55)), top = [.34, .4, .36, .02], x = [-.81, -.27, .28, .81], n = Math.min(3, j + 1); const hx = c > 4 ? lerp(.81, -.81, ease(c - 4)) : lerp(x[j], x[n], g), hy = c > 4 ? lerp(top[3], top[0], ease(c - 4)) + Math.sin((c - 4) * Math.PI) * .55 : lerp(top[j], top[n], g) + Math.sin(g * Math.PI) * .2; pearl.position.lerp(v3.set(hx, hy + .02, .1), l4); }

    /* 5: tomchi tushadi, marvarid yuzida to'lqin yuradi */
    const c5 = cycle(5), fall = clamp((c5 - .2) / .22), tip = S.position.y + (S.drop.position.y - .42) * S.scale.y, touch = pearl.position.y + pearl.scale.y;
    tear.visible = l5 > .5 && c5 < .43; tear.position.set(0, c5 < .2 ? tip - .035 : lerp(tip - .035, touch + .02, fall * fall), 0); tear.scale.setScalar(.042 * (c5 < .2 ? ease(c5 / .2) : 1));
    u.uWave.value = l5 > .5 ? clamp((c5 - .42) / .5) % 1 : 0;

    /* Munchoqlar: 2-holatda tarkib, 6-holatda kuzatuv kunlari */
    const day = cycle(6) * 15;
    for (let j = 0; j < 44; j++) {
      let r = 0; v3.set(0, 0, 0); c1.copy(mist);
      if (j < 30) {
        const bad = j % 5 === 0, side = bad ? -1 : 1, n = bad ? j / 5 : j - 1 - Math.floor(j / 5), out = step(.25, .8, clamp((s - 1.55) / .7));
        /* avval idish atrofida aralash, keyin ikki tomonga ajraladi */
        const a = j * 2.39996 + t * .16, y = (j / 30 - .5) * 1.5, rr = .5 + .16 * Math.sin(j * 4.1);
        const gx = side * (bad ? .78 + (n % 2) * .15 : .56 + (n % 4) * .145), gy = bad ? .16 - Math.floor(n / 2) * .17 : .46 - Math.floor(n / 4) * .16;
        v3.set(lerp(Math.cos(a) * rr, gx, out), lerp(y, gy + Math.sin(t + j) * .008, out), lerp(Math.sin(a) * rr, .1, out)); r = l2 * (.044 + .014 * Math.sin(j * 7.7));
        if (bad) c1.copy(ink); else if (j % 3 === 1) c1.copy(shell); else c1.copy(mist);
      } else {
        const n = j - 30, a = -Math.PI / 2 + n / 14 * TAU, on = clamp(day - n);
        v3.set(Math.cos(a) * .98, Math.sin(a) * .3 + .0, -Math.sin(a) * .0 + (Math.sin(a) < 0 ? .75 : -.75) * Math.abs(Math.sin(a))); v3.y = Math.sin(a) * .34 - .02;
        r = l6 * (.05 + .022 * ease(on) * (1 + .35 * Math.sin(clamp(on) * Math.PI))); c1.copy(blush).lerp(shell, ease(on)); if (on <= 0) c1.lerp(mist, .55);
      }
      m4.compose(v3, qt, sc.setScalar(r > .006 ? r : 0)); beads.setMatrixAt(j, m4); beads.setColorAt(j, c1);
    }
    beads.instanceMatrix.needsUpdate = true; if (beads.instanceColor) beads.instanceColor.needsUpdate = true; beads.visible = l2 + l6 > .01;

    cloth.update(SILK_W[i].map((x, j) => lerp(x, SILK_W[i + 1][j], f)), t, st.wind, st.fly);
  }
  /* Takrorlanadigan harakatlar vaqti, 0..1 */
  const cycle = k => opt.still ? { 5: .33, 6: .62 }[k] : k === 5 ? (st.t * .34) % 1 : Math.min(1, ((st.t * .13) % 1.25));

  let raf = 0, then = 0, live = true, slow = 0;
  function frame(now) {
    raf = 0; const dt = clamp((now - then) / 1000, 0, .05); then = now;
    if (!opt.still) st.t += dt;
    if (st.fly < 1) st.fly = Math.min(1, st.fly + dt / FLY * (st.goal > .03 ? 5 : 1));
    if (st.soft) { st.soft = false; resize(); }
    const e = 1 - Math.exp(-dt * 6), ds = (st.goal - st.s) * (opt.still ? 1 : e); st.s += ds;
    st.wind += (clamp(Math.abs(ds) * 14) - st.wind) * e; st.px += (st.gx - st.px) * e * .6; st.py += (st.gy - st.py) * e * .6; st.spin += st.spinV; st.spinV *= .94;
    place(dt); renderer.render(scene, cam);
    /* Sekin telefonda o'tkirlikni pasaytiramiz */
    if (dt > .034) { if (++slow > 40 && (st.dpr || 2) > 1) { st.dpr = Math.max(1, Math.min(devicePixelRatio || 1, st.dpr || 2) - .5); slow = 0; st.soft = true; } } else if (slow) slow--;
    if (live && !opt.still) ask();
  }
  /* Ro'mol yo'li ekranga nisbatan yozilgan: [x, y] ekran chetlari -1..1, z kameraga yaqinligi */
  const ROUTE = [[-3.4, 1.9, -1], [-1.5, 1.1, -.6], [-.5, .55, .8], [.35, .08, 1.7], [.92, .3, 0], [.62, .74, -3], [-.1, .5, -4.6], [-.68, .12, -3], [-.88, -.34, .2], [-.3, -.46, 3], [.6, -.24, 2.6], [1.3, -.3, 1]];
  function takeoff() {
    place(0); const k = stage.scale.x, tan = Math.tan(13 * Math.PI / 180), pts = ROUTE.map(([x, y, z]) => { const h = (10 - z * k) * tan; return [(x * h * cam.aspect - stage.position.x) / k, (y * h - stage.position.y) / k, z]; });
    const e = Math.max(3.8, pts.at(-1)[0] + .7); pts.push([e, -.75, .5], [e - .1, -1.75, .1]);
    cloth.chart(pts); st.fly = 0; ask();
  }
  function ask() { if (!raf && live) raf = requestAnimationFrame(frame); }
  addEventListener("resize", resize); resize(); then = performance.now();

  return {
    go(s) { st.goal = clamp(s, 0, LAST); if (opt.still) ask(); },
    jump(s) { st.goal = st.s = clamp(s, 0, LAST); ask(); },
    room(...r) { st.room = r; ask(); },
    skin(o) { Object.assign(want, o); ask(); },
    look(x, y) { st.gx = x; st.gy = y; }, turn(d) { st.spinV = clamp(d, -.12, .12); if (opt.still) { st.spin += d; ask(); } },
    run(on) { if (on === live) return; live = on; if (on) { then = performance.now(); ask(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    fly() { if (!opt.still) takeoff(); },
    /* Bosh ekrandagi marvaridning ekrandagi joyi, px */
    hero() { const s = st.s, f = st.fly; st.s = 0; st.fly = 1; place(0); const c = pearl.getWorldPosition(new T.Vector3()).project(cam), r = pearl.scale.x * stage.scale.x / (20 * Math.tan(13 * Math.PI / 180)) * st.h; st.s = s; st.fly = f; return { x: (c.x * .5 + .5) * st.w, y: (.5 - c.y * .5) * st.h, r }; },
    clock(t) { st.t = t; },
  };
}
