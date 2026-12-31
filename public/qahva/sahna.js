// Bosh sahna: ta'm almashganda yangi sharbat ekranni bosib o'tadi. WebGL2, kutubxonasiz.
// SAHNA: har ta'mning ranglari, so'zi va atrofida uchadigan narsalari.
// n: rasm, x: markazdan (1 = ekran cheti), y: stakan bo'yicha (0 tepasi, 1 tagi), s: o'lcham, r: burilish, z: yaqinlik, b: xiralik
export const SAHNA = {
  qahva: { soz: 'QAHVA', bg: ['#a4572a', '#6b3216', '#431b0a'], suyuq: ['#7a3c1c', '#3a1607', '#f4dcc0'], harf: ['#d08a55', '#8d4a24', '#4c200d'], n: [
    { n: 'don', x: -.74, y: .1, s: .5, r: -.3, z: 1.2 }, { n: 'don', x: .76, y: .06, s: .56, r: .9, z: 1.3 }, { n: 'gilos', x: -.6, y: .37, s: .4, r: .1, z: 1 },
    { n: 'don2', x: .78, y: .42, s: .4, r: .3, z: 1 }, { n: 'barg', x: -.86, y: .6, s: .34, r: -.4, z: 1.1 }, { n: 'barg', x: .7, y: .9, s: .36, r: .5, z: 1.4 },
    { n: 'don2', x: -.66, y: .93, s: .3, r: 1.2, z: .8, b: 1.6 }, { n: 'barg', x: 1.02, y: -.2, s: .8, r: 1.6, z: 2.2, b: 3.4 }] },
  apelsin: { soz: 'APELSIN', bg: ['#ff8a2b', '#ff661a', '#e84408'], suyuq: ['#ff7a14', '#c93a00', '#ffdc8a'], harf: ['#ffd9a0', '#ffa04d', '#d64a0a'], n: [
    { n: 'apelsin', x: -.74, y: .1, s: .56, r: -.2, z: 1.3 }, { n: 'yarim', x: .76, y: .08, s: .54, r: .3, z: 1.2 }, { n: 'don', x: -.36, y: -.03, s: .2, r: .6, z: .7 },
    { n: 'barg', x: -.62, y: .37, s: .36, r: .1, z: 1 }, { n: 'bolak', x: .8, y: .42, s: .46, r: -.5, z: 1.1 }, { n: 'postloq', x: -.8, y: .88, s: .36, r: .4, z: 1.3 },
    { n: 'barg', x: .72, y: .9, s: .32, r: 1.9, z: 1 }, { n: 'yarim', x: -1.02, y: .56, s: .5, r: 1, z: 2, b: 3 }, { n: 'barg', x: 1.02, y: -.2, s: .8, r: .2, z: 2.2, b: 3.4 }] },
  mango: { soz: 'MANGO', bg: ['#ffd84a', '#ffc01e', '#f39a00'], suyuq: ['#ffbe12', '#cf7a00', '#fff3b4'], harf: ['#fff1b0', '#ffd453', '#d98a00'], n: [
    { n: 'mango', x: -.74, y: .1, s: .58, r: -.2, z: 1.3 }, { n: 'kub', x: .76, y: .07, s: .56, r: .4, z: 1.2 }, { n: 'don', x: .36, y: -.05, s: .2, r: .9, z: .7 },
    { n: 'kubik', x: -.64, y: .39, s: .34, r: .3, z: 1 }, { n: 'tilim', x: .8, y: .42, s: .44, r: .5, z: 1.1 }, { n: 'barg', x: -.8, y: .88, s: .36, r: 1.1, z: 1.3 },
    { n: 'kubik', x: .74, y: .9, s: .3, r: -.6, z: 1 }, { n: 'barg', x: 1.02, y: -.2, s: .8, r: -.5, z: 2.2, b: 3.4 }] },
  qulupnay: { soz: 'QULUPNAY', bg: ['#ffa3bb', '#ff7d9f', '#ee5580'], suyuq: ['#ef3a68', '#a30c38', '#ffd3df'], harf: ['#ffdfe7', '#ffb0c4', '#d9476f'], n: [
    { n: 'qulupnay', x: -.74, y: .1, s: .5, r: -.3, z: 1.3 }, { n: 'qyarim', x: .76, y: .08, s: .52, r: .4, z: 1.2 }, { n: 'don', x: -.34, y: -.04, s: .19, r: .2, z: .7 },
    { n: 'qbarg', x: -.64, y: .38, s: .34, r: -.2, z: 1 }, { n: 'qkichik', x: .8, y: .42, s: .38, r: .3, z: 1.1 }, { n: 'qyarim', x: -.8, y: .88, s: .34, r: .9, z: 1.3 },
    { n: 'qbarg', x: .74, y: .9, s: .34, r: 1, z: 1 }, { n: 'qbarg', x: 1.02, y: -.2, s: .8, r: 2, z: 2.2, b: 3.4 }] },
}
const IDS = Object.keys(SAHNA)
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const back = x => { x = cl(x); const c = 1.4; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2 }

const VS = `#version 300 es
in vec2 a;uniform vec4 R;uniform vec4 Q;uniform vec2 rot;out vec2 uv;out vec2 px;uniform vec4 U;
void main(){vec2 l=(a-.5)*Q.zw;px=Q.xy+vec2(l.x*rot.x-l.y*rot.y,l.x*rot.y+l.y*rot.x);uv=mix(U.xy,U.zw,a);gl_Position=vec4(px.x/R.x*2.-1.,1.-px.y/R.y*2.,0,1);}`
const F_SPR = `#version 300 es
precision mediump float;in vec2 uv;in vec2 px;uniform sampler2D T;uniform vec4 M;out vec4 o;
void main(){vec4 c=texture(T,uv,M.y);c*=M.x;if(M.z>0.)c*=smoothstep(M.z-.06,M.z+.06,uv.y);o=c;}`
const F_BG = `#version 300 es
precision highp float;in vec2 px;uniform vec4 R;uniform vec3 c0,c1,c2;uniform vec4 G;out vec4 o;
void main(){vec2 p=(px-G.xy)/G.z;float d=length(p*vec2(.9,.75));vec3 c=mix(c0,c1,smoothstep(0.,.75,d));c=mix(c,c2,smoothstep(.7,1.9,d));
float s=p.x*.8+p.y*.6;c+=.05*smoothstep(.12,0.,abs(s-.75-.1*sin(p.y*2.+G.w)))+.035*smoothstep(.3,0.,abs(s+.95+.1*sin(p.x*3.)));o=vec4(c,1);}`
// Suyuqlik: d = chegaradan masofa. d<0 eski tomon, 0..w qalin quyuq chet, undan keyin yangi tomon.
const F_MIX = `#version 300 es
precision highp float;in vec2 px;out vec4 o;
uniform vec4 R;uniform sampler2D A,B;uniform vec4 W1,W2;uniform vec2 N1;uniform vec3 L1,D1,K1,L2,D2,K2,bo;uniform float T,mode;uniform vec4 IM;
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float fld(vec2 p,vec2 n,vec4 W,float dr){float u=dot(p,n),v=dot(p,vec2(-n.y,n.x)),s=v/R.z*6.+W.w;
 float wv=W.z*(.5*sin(s+T*.6)+.32*sin(s*1.9-T*.8+1.7)+.18*sin(s*3.3+T*.5));
 float d=W.x+wv+dr*(pow(.5+.5*sin(s*2.1+sin(s*.7)*1.6),7.)+.6*pow(.5+.5*sin(s*3.7+2.),9.))-u;
 for(int i=0;i<6;i++){float f=float(i);float h=fract(sin(f*12.9+W.w)*437.5),g=fract(h*57.3);
  float L=mix(-.2,1.2,fract(f*.618+h*.2))*(abs(n.x)>.5?R.y:R.x);if(abs(n.x)>.5)L*=n.x;else L*=-n.y;
  vec2 q=vec2(u-W.x-W.y*(1.+2.4*g+.5*sin(T*2.+f)),v-L);d=smx(d,W.y*(.3+.4*h)*(1.-dot(q*vec2(.8,1.),q*vec2(.8,1.))/pow(W.y*(.36+.5*h),2.)),W.y*1.2);}
 return d;}
float hgt(float d,float w){float x=clamp(d/w,0.,1.);return sqrt(max(1.-(1.-x)*(1.-x),0.))*mix(1.,.0,smoothstep(w*.75,w*2.3,d));}
vec3 nor(vec2 p,vec2 n,vec4 W,float dr,float d,out float h){float e=2.;h=hgt(d,W.y);
 return normalize(vec3(-(hgt(fld(p+vec2(e,0),n,W,dr),W.y)-h),-(hgt(fld(p+vec2(0,e),n,W,dr),W.y)-h),e/W.y*.95));}
vec3 liq(vec3 N,float d,vec4 W,float v,vec3 L,vec3 D,vec3 K){float df=clamp(dot(N,normalize(vec3(-.45,-.75,.75))),0.,1.);
 vec3 c=mix(D,L,smoothstep(.05,.72,df));c=mix(c,K,.22*smoothstep(.75,1.,df));
 float st=smoothstep(.38,.0,abs(d/W.y-1.18-.28*sin(v/R.z*9.+W.w)))*smoothstep(-.35,.5,sin(v/R.z*7.+W.w*1.7+T*.3));c=mix(c,K,st*.75);
 c+=vec3(1.,.97,.9)*(pow(max(dot(N,normalize(vec3(-.3,-.62,.95))),0.),70.)*.85+pow(max(dot(N,normalize(vec3(.5,-.3,1.))),0.),40.)*.12);return c;}
vec4 sA(vec2 p){return texture(A,vec2(p.x/R.x,1.-p.y/R.y));}vec4 sB(vec2 p){return texture(B,vec2(p.x/R.x,1.-p.y/R.y));}
vec4 one(vec2 p){if(N1.x==0.&&N1.y==0.)return sA(p);
 float d=fld(p,N1,W1,abs(N1.y)*W1.y*1.5);if(d<-W1.y)return bo.x<0.?sA(p):vec4(bo,1);
 vec4 a=bo.x<0.?sA(p+N1*W1.y*.25*smoothstep(-W1.y,0.,d)):vec4(bo,1);a.rgb*=1.-.38*smoothstep(-W1.y*.7,0.,d);if(d<-1.)return a;
 if(d>W1.y*5.)return sB(p);float h;vec3 N=nor(p,N1,W1,abs(N1.y)*W1.y*1.5,d,h);vec4 b=sB(p-N.xy*W1.y*.9*step(d,W1.y*4.)+N1*W1.y*.9*smoothstep(W1.y*4.,W1.y,d));
 float m=1.-smoothstep(W1.y*1.15,W1.y*2.3,d+W1.y*.3*sin(dot(p,vec2(-N1.y,N1.x))/R.z*14.));
 vec3 c=mix(b.rgb,liq(N,d,W1,dot(p,vec2(-N1.y,N1.x)),L1,D1,K1),m);return mix(a,vec4(c,1),smoothstep(-1.,1.,d));}
void main(){
 if(mode>1.5){vec2 n=vec2(0,-1);float d=fld(px,n,W2,0.);float sh=.3*smoothstep(-W2.y*.7,0.,d);if(d<-1.){o=vec4(0,0,0,sh);return;}
  float h;vec3 N=nor(px,n,W2,0.,d,h);vec2 q=(px-N.xy*W2.y*.6-IM.xy)/IM.zw;vec4 b=texture(A,q);b.rgb=mix(b.rgb,vec3(.353,.145,.063),.75);float m=1.-smoothstep(W2.y*1.1,W2.y*2.1,d);
  float al=1.-smoothstep(W2.y*4.,W2.y*4.6,d);if(q.y<.002)m=1.;vec3 c=mix(b.rgb,liq(N,d,W2,px.x,L2,D2,K2),m);o=mix(vec4(0,0,0,sh),vec4(c,1)*al,smoothstep(-1.,1.,d));return;}
 if(mode<.5){o=one(px);return;}
 vec2 n=vec2(0,1);float dr=W2.y*1.7;float d=fld(px,n,W2,dr);if(d>W2.y*4.){o=one(px);return;}
 float sh=.28*smoothstep(-W2.y*.8,0.,d);if(d<-1.){o=vec4(0,0,0,sh);return;}
 float h;vec3 N=nor(px,n,W2,dr,d,h);vec4 b=one(px-N.xy*W2.y*.8);float m=1.-smoothstep(W2.y*1.1,W2.y*2.4,d);
 o=mix(vec4(0,0,0,sh),vec4(mix(b.rgb,liq(N,d,W2,px.x,L2,D2,K2),m),1),smoothstep(-1.,1.,d));}`

function dvigatel(cv) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null
  const prog = fs => {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p)
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type] }
    return { use() { gl.useProgram(p) }, set(o) { for (const k in o) { const q = u[k]; if (!q) continue; const v = o[k]; q[1] === gl.FLOAT ? gl.uniform1f(q[0], v) : q[1] === gl.SAMPLER_2D ? gl.uniform1i(q[0], v) : gl[`uniform${v.length}fv`](q[0], v) } } }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const tex = src => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return { t, w: src.width, h: src.height } }
  const bind = (t, i = 0) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) }
  return { gl, prog, tex, bind, draw: () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
}
const FULL = (W, H) => ({ Q: [W / 2, H / 2, W, H], rot: [1, 0], U: [0, 0, 1, 1] })
export const rasm = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src })

// Qalin 3D harflar bitta rasmga chiziladi, sahnada har biri alohida qimirlaydi
function sozRasm(sc) {
  const f = 260, c = document.createElement('canvas'), x = c.getContext('2d'), font = `${f}px Anton, Impact, sans-serif`; x.font = font
  const P = 26, ws = [...sc.soz].map(h => x.measureText(h).width), cap = x.measureText('H').actualBoundingBoxAscent
  c.width = Math.ceil(ws.reduce((a, b) => a + b + P * 2, 0)); c.height = Math.ceil(cap + P * 2); x.font = font; const L = []; let X = 0
  ;[...sc.soz].forEach((h, i) => {
    const bx = X + P, by = P + cap; for (let k = 13; k > 0; k--) { x.fillStyle = sc.harf[2]; x.globalAlpha = k > 11 ? .35 : 1; x.fillText(h, bx + k * .9, by + k * .55) } x.globalAlpha = 1
    const g = x.createLinearGradient(0, P, 0, by); g.addColorStop(0, sc.harf[0]); g.addColorStop(1, sc.harf[1]); x.fillStyle = g; x.fillText(h, bx, by)
    x.save(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#ffffff66'; x.lineWidth = 2.5; x.strokeText(h, bx + .8, by + .8); x.restore()
    L.push({ u: X / c.width, w: ws[i] + P * 2, a: ws[i] }); X += ws[i] + P * 2
  })
  return { c, L, cap, P, tw: ws.reduce((a, b) => a + b, 0) }
}

export async function sahna({ cv, hero, ui, sekin, ozgardi, OV = 150 }) {
  const D = dvigatel(cv); if (!D) return null
  const { gl, bind, draw } = D, pS = D.prog(F_SPR), pB = D.prog(F_BG), pM = D.prog(F_MIX)
  const nomlar = [...new Set(IDS.flatMap(i => ['g-' + i, 'x-' + i, ...SAHNA[i].n.map(o => o.n)]))], T = {}
  await Promise.all([...['260px Anton', '27px "Dela Gothic One"', '16px Onest'].map(f => document.fonts.load(f, 'QAHVA qahva').catch(() => {})), ...nomlar.map(async n => { T[n] = D.tex(await rasm(`qahva/${n}.webp`)) })])
  const soya = document.createElement('canvas'); soya.width = soya.height = 64; { const x = soya.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#200a'); g.addColorStop(1, '#2000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) } T.soya = D.tex(soya)
  const S = {}; for (const i of IDS) { const s = SAHNA[i], z = sozRasm(s); S[i] = { ...s, z, zt: D.tex(z.c), c: s.bg.map(hex), l: s.suyuq.map(hex) } }

  let W, H, CH, dpr, fb = [], G, R, eng = 2, sekn = .016
  const st = { id: null, keyin: null, p: 0, yon: 1, tik: false, t: 0, olcham: 1, olM: 1, vel: 0, kir: 0, px: 0, py: 0, mx: 0, my: 0, krem: true }
  function joy() {
    W = hero.clientWidth; H = hero.clientHeight; CH = H + OV; dpr = Math.min(devicePixelRatio || 1, eng); cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr)
    fb.forEach(f => { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f) })
    fb = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f } })
    const keng = W >= 900, top = 62
    if (keng) { const gh = Math.min(H * .74, 760); G = { x: W / 2, y: H * .53 - gh / 2, h: gh, sx: Math.min(W * .42, gh * .64), wy: H * .13, wh: H * .36, ww: Math.min(W * .84, 1500) } }
    else { const b = ui.offsetTop - 2, a = b - top, gh = Math.min(a * .86, W * 1.18); G = { x: W / 2, y: b - gh, h: gh, sx: W * .5, wy: top + 4, wh: Math.min(a * .36, W * .46), ww: W * .93 } }
    R = [W, CH, Math.min(W, 760), Math.min(W, 620)]
  }
  const spr = (t, x, y, w, h, r = 0, a = 1, b = 0, m = 0, U = [0, 0, 1, 1]) => { bind(t.t); pS.set({ Q: [x, y, w, h], rot: [Math.cos(r), Math.sin(r)], U, M: [a, b, m, 0] }); draw() }
  // sur: sahnaning yon siljishi (ekran ulushi), kir: kirish (0..1)
  function chiz(id, f, sur, surY, kir, vaqt) {
    const s = S[id], q = Math.min(G.sx, G.h * .62), t = st.t, X = sur * W, Y = surY * H
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, cv.width, cv.height)
    pB.use(); pB.set({ R, ...FULL(W, CH), c0: s.c[0], c1: s.c[1], c2: s.c[2], G: [G.x, G.y + G.h * .4, G.h, vaqt * .3] }); draw()
    pS.use(); pS.set({ R, T: 0 })
    const z = s.z, k = Math.min(G.ww / (z.tw + z.L.length * 4), G.wh / z.cap), ky = cl(G.wh / (z.cap * k), 1, 1.75); let lx = G.x - (z.tw + (z.L.length - 1) * 4) * k / 2
    z.L.forEach((l, i) => { const e = back(kir * 1.7 - i * .09), w = l.w * k, h = (z.cap + z.P * 2) * k * ky; spr(s.zt, lx + l.a * k / 2 + X * .35 + st.px * 6, G.wy + G.wh / 2 + (1 - e) * G.wh * 1.5 + Y * .4 - t * H * .1, w, h, (1 - e) * (i % 2 ? .5 : -.4), cl(e * 2), 0, 0, [l.u, 0, l.u + l.w / z.c.width, 1]); lx += (l.a + 4) * k })
    const nar = (o, i) => { const im = T[o.n], w = o.s * q, e = back(kir * 1.8 - .2 - i * .05), fx = Math.sin(vaqt * .7 + i * 2.1), fy = Math.sin(vaqt * .9 + i * 1.3), out = 1 + (1 - e) * .9 + t * 1.3
      spr(im, G.x + o.x * G.sx * out + X * o.z + st.px * 14 * o.z + fx * 3, G.y + G.h * (.42 + (o.y - .42) * out) + Y * o.z + st.py * 10 * o.z + fy * 6 - t * H * .25 * (o.z - .6), w, w * im.h / im.w, o.r + fx * .07 + sur * o.z * 1.3 + (1 - e) * 1.2 + t * 2 * (o.x > 0 ? 1 : -1), cl(e * 3), o.b || 0) }
    s.n.forEach((o, i) => o.z < 1 && nar(o, i))
    const qulf = st.t > .12, g = qulf ? null : stakan(t), eg = back(kir * 1.35), xr = T['x-' + id], rg = cl(1 - t / .1), rs = (1 + (1 - rg) * .35) * mix(.5, 1, eg), rw = Math.min(G.h * .84, G.sx * 1.86) * rs, ry = G.y + G.h * .655 + Y, rr = Math.sin(vaqt * .5) * .03 + sur * .25
    const gx = G.x + X * .85, tilt = sur * -.35 + st.vel * .12, osc = Math.sin(vaqt * 1.1) * G.h * .006
    if (rg > 0) spr(xr, gx, ry + osc, rw, rw * xr.h / xr.w, rr, rg * cl(eg * 1.5))
    if (g) { const im = T['g-' + id], h = g.h * mix(.86, 1, eg) * st.olcham, w = h * im.w / im.h; spr(T.soya, gx, g.y + g.h * .985 + Y, w * 1.25, h * .09, 0, .8 * cl(eg)); spr(im, gx + (g.x - G.x), g.y + g.h - h / 2 + (1 - eg) * H * .3 + Y + osc, w, h, tilt, cl(eg * 3)) }
    if (rg > 0) spr(xr, gx, ry + osc, rw, rw * xr.h / xr.w, rr, rg * cl(eg * 1.5), 0, .5)
    s.n.forEach((o, i) => o.z >= 1 && nar(o, i))
  }
  let nishon = null // karta joyi (hujjat bo'yicha)
  function stakan(t) { const a = { x: G.x, y: G.y, h: G.h }; if (!nishon) return a; const e = ss(0, 1, t); return { x: mix(a.x, nishon.x, e), y: mix(a.y, nishon.y, e), h: mix(a.h, nishon.h, e) } }

  let old = 0, anim = null, faol = true, raf = 0
  const kadr = ms => {
    raf = 0; const dt = Math.min(.05, (ms - old) / 1000 || .016); old = ms; if (st.keyin) sekn += (dt - sekn) * .06; const v = sekin ? 0 : ms / 1000
    if (anim) { anim.x = Math.min(1, anim.x + dt / anim.d); const e = anim.e(anim.x); st.p = mix(anim.a, anim.b, e); if (anim.x >= 1) { const b = anim.b; anim = null; if (b === 1) { st.id = st.keyin; st.krem = false } st.keyin = null; st.p = 0; if (sekn > .03 && eng > 1) { eng -= .5; sekn = .016; joy() } ozgardi && ozgardi(st.id, true) } }
    st.kir = Math.min(1, st.kir + dt / 1.5); st.olcham += (st.olM - st.olcham) * Math.min(1, dt * 9); st.px += (st.mx - st.px) * dt * 4; st.py += (st.my - st.py) * dt * 4; st.vel *= Math.exp(-dt * 6)
    if (st.id || st.keyin) {
      const sur = st.keyin, p = st.p, n = st.tik ? [0, 1] : [-st.yon, 0], kes = st.t > .001
      const hp = ss(.0, 1, p)
      if (sur) { if (!st.krem) chiz(st.id, fb[0].f, st.tik ? 0 : n[0] * hp * .42, 0, 1, v); chiz(sur, fb[1].f, st.tik ? 0 : -n[0] * (1 - hp) * .5, st.tik ? -(1 - hp) * .25 : 0, st.krem ? cl((p - .15) * 1.3) : cl(.25 + p * .8), v) }
      else chiz(st.id, kes ? fb[0].f : null, 0, 0, 1, v)
      if (sur || kes) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); pM.use(); bind(fb[0].t, 0); bind(fb[1].t, 1)
        const w = R[3] * .115, len = st.tik ? CH : W, a = n[0] < 0 ? -W - w * 4.6 : -w * 4.6, b = n[0] < 0 ? w * 5.2 : len + w * 5.2, l = S[sur || st.id].l, l2 = S[st.id || sur].l
        const w2 = 24
        pM.set({ R, ...FULL(W, CH), A: 0, B: 1, T: v, mode: kes ? 1 : 0, N1: sur ? n : [0, 0], W1: [mix(a, b, p), w, w * 1.25, 1.3 + IDS.indexOf(sur)], L1: l[0], D1: l[1], K1: l[2], bo: st.krem ? hex('#fdf3e3') : [-1, 0, 0], W2: [mix(CH + 60, H + 8, ss(0, .16, st.t)), w2, 20, 2.2], L2: l2[0], D2: l2[1], K2: l2[2] })
        draw()
      }
    }
    if (faol) sorov()
  }
  const sorov = () => { if (!raf) raf = requestAnimationFrame(kadr) }
  joy(); let kut; addEventListener('resize', () => { clearTimeout(kut); kut = setTimeout(() => { if (hero.clientWidth !== W || hero.clientHeight !== H) { joy(); ozgardi && ozgardi(null) } }, 120) })
  document.addEventListener('visibilitychange', () => { old = performance.now(); if (faol && !document.hidden) sorov() })
  sorov()
  const inout = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, out = x => 1 - (1 - x) ** 3
  return {
    st, get G() { return G }, stakan, joy, nishon(r) { nishon = r },
    kirish(id) { st.keyin = id; st.tik = true; anim = { x: 0, d: sekin ? .3 : 1.9, a: 0, b: 1, e: x => mix(x, inout(x), .7) } },
    ot(id, yon) { if (st.keyin || id === st.id) return false; st.keyin = id; st.yon = yon; st.tik = false; st.vel = yon; anim = { x: 0, d: sekin ? .25 : 1.25, a: 0, b: 1, e: inout }; return true },
    tort(id, yon, p) { if (anim) return false; st.keyin = id; st.yon = yon; st.tik = false; st.p = cl(p, 0, .98); return true },
    qoy(ha) { if (!st.keyin || anim) return; anim = { x: 0, d: Math.max(.25, (sekin ? .25 : .95) * (ha ? 1 - st.p : st.p)), a: st.p, b: ha ? 1 : 0, e: out } },
    get band() { return !!st.keyin }, qiy(x, y) { st.mx = x; st.my = y }, olcham(k) { st.olM = k },
    varaq(t) { st.t = t; const f = t < 1.15; if (f && !faol) { faol = true; old = performance.now(); sorov() } faol = f },
  }
}

// Menyu bilan kafe orasidagi shokolad to'lqin
export async function tolqin(cv, img, sekin) {
  const D = dvigatel(cv); if (!D) return; const { gl } = D, p = D.prog(F_MIX), T = D.tex(img), l = SAHNA.qahva.suyuq.map(hex); let on = false, raf = 0
  const kadr = ms => { raf = 0; const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    const r = img.getBoundingClientRect(), c = cv.getBoundingClientRect(), k = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k, [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map(x => parseFloat(x) / 100)
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); p.use(); D.bind(T.t)
    p.set({ R: [W, H, Math.min(W, 760), Math.min(W, 620)], ...FULL(W, H), A: 0, B: 0, T: sekin ? 0 : ms / 1000 + c.top / 260, mode: 2, W2: [-(r.top - c.top) + 4, 34, 34, 4.1], L2: l[0], D2: l[1], K2: l[2], IM: [r.left - c.left + (r.width - iw) * ox, r.top - c.top + (r.height - ih) * oy, iw, ih] }); D.draw(); if (on) raf = requestAnimationFrame(kadr) }
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(kadr) }).observe(cv)
}
