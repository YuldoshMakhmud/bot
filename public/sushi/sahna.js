/* Bosh sahna: sahifa aylantirilganda yigit sakrab kesadi, qiyiq ekranni supurib o'tadi, keyin sushi o'raydi va taxtani uzatadi.
   Hammasi bitta vaqt o'qi (t, 0..10) funksiyasi, shuning uchun orqaga aylantirilsa ham to'g'ri ko'rinadi. */
const Sahna=(()=>{
const $=i=>document.getElementById(i),IM={},TAU=6.2832;
const load=n=>IM[n]=IM[n]||(i=>{i.src=`sushi/${n}.webp`;i.decode?.().then(()=>i.ok=1,()=>i.onload=()=>i.ok=1);return i})(new Image);
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},li=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
/* Har holat: bel (tugun) nuqtasi x,y va o'lchovga asos bo'lgan bo'y */
const HIP={p1:[400,530,1529],p2:[434,380,1069],p3:[390,340,1069],p4:[568,440,1069],p5:[400,336,1069],p6:[304,350,1069],p7:[328,580,1069]};
/* boshlanish, holat, x va y (bo'yga nisbatan, yerdan) boshidan oxirigacha, burilish */
const SEG=[[0,"p1",0,0,.644,.644,0,0],[.9,"p2",0,-.03,.47,.385,0,-.02],[1.7,"p3",0,.02,.52,.66,-.04,.02],[2.05,"p4",.04,.07,.68,.76,-.05,.03],[2.68,"p5",.03,-.03,.77,.75,-.06,.05],[3.05,"p6",-.03,-.02,.74,.56,-.06,.1],[3.5,"p7",-.02,-.02,.3,.325,0,0]];
/* Masalliqlar: butun, ikki bo'lagi, yoydagi burchak, sachragan zarra rangi, o'lchami */
const ING=[["i-los",["i-los1","i-los2"],-166,"#ff6a32",1],["i-avo",["i-avo1","i-avo2"],-118,"#dfe59a",.74],["i-tun",["i-tun1","i-tun2"],-58,"#b31632",1],["i-bod",["i-bod1","i-bod2"],-12,"#4d8a35",.56]];
const CUT=2.62,A0=-205,A1=22,OUT=["fila","tuna-m","krevetka","losos","ajdar","tempura","tuna-m","fila"];
const seed=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
let c,g,W,H,D,wide,h,CX,G,K,cur=0,last=0,vis=true,hit=()=>{},still=false,was=0,dirty=1;

function size(){const r=$("st").getBoundingClientRect();D=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;c.width=W*D;c.height=H*D;wide=W>=860;
 G=H*(wide?.93:.87);h=wide?H*.78:Math.min(H*.585,W*1.36);CX=W*(wide?.66:.5);
 K=wide?Math.min(W*.62,H*.86*1121/965):Math.min(W*1.36,H*.56*1121/965);dirty=1}
function img(n,x,y,w,a=0,al=1,sy=1){const i=load(n);if(!i.ok||al<=0)return;g.save();g.globalAlpha=al;g.translate(x,y);a&&g.rotate(a);sy!==1&&g.scale(1,sy);const q=w*i.height/i.width;g.drawImage(i,-w/2,-q/2,w,q);g.restore()}

/* Yigit t vaqtda qayerda va qaysi holatda */
function at(t){let s=SEG[0],e=.9;for(let i=0;i<SEG.length;i++)if(t>=SEG[i][0]){s=SEG[i];e=SEG[i+1]?SEG[i+1][0]:3.8}
 const k=s[1]==="p7"?1-Math.pow(1-li(t,s[0],e),3):li(t,s[0],e);return{n:s[1],x:CX+mix(s[2],s[3],k)*h,y:G-mix(s[4],s[5],k)*h,r:mix(s[6],s[7],k)}}
function man(t,al,now){const p=at(t),b=HIP[p.n],i=load(p.n);if(!i.ok)return;const s=h/b[2],br=p.n==="p1"&&!still?1+Math.sin(now/900)*.004:1;
 g.save();g.globalAlpha=al;g.translate(p.x,p.y);g.rotate(p.r);g.scale(s,s*br);g.drawImage(i,-b[0],-b[1]);g.restore()}
function shade(x,w,al){g.save();g.translate(x,G);g.scale(1,.1);const q=g.createRadialGradient(0,0,0,0,0,w);q.addColorStop(0,`rgba(43,58,18,${al})`);q.addColorStop(1,"rgba(43,58,18,0)");g.fillStyle=q;g.beginPath();g.arc(0,0,w,0,TAU);g.fill();g.restore()}
function disc(x,y,r,t,now){img("suzani",x,y,r*2,t*.35+(still?0:now/26000))}

/* Pichoq izi: boshi t bilan yuguradi, dumi ortidan yetib oladi */
const arc=()=>({x:CX,y:G-.8*h,rx:wide?h*.62:Math.min(W*.42,h*.5),ry:h*(wide?.31:.27)});
const ang=t=>mix(A0,A1,li(t,CUT,CUT+.42));
function slash(t){if(t<CUT||t>CUT+1)return;const o=arc(),a=ang(t),b=mix(A0,A1,Math.pow(li(t,CUT+.16,CUT+.75),1.4));if(a-b<1)return;const n=36,f=1-li(t,CUT+.55,CUT+1),P=(d,k)=>{const r=d*TAU/360;return[Math.cos(r)*(o.rx*1.22+k),Math.sin(r)*(o.ry*1.22+k*.8)]};
 g.save();g.globalAlpha=f;g.translate(o.x,o.y);g.rotate(-.12);
 for(const[m,col]of[[1,"#fff"],[.34,"#14201a"]]){g.fillStyle=col;g.beginPath();for(let i=0;i<=n;i++){const d=mix(b,a,i/n),w=Math.sin(Math.pow(i/n,1.7)*Math.PI)*h*.05*m,q=P(d,w);i?g.lineTo(...q):g.moveTo(...q)}for(let i=n;i>=0;i--){const d=mix(b,a,i/n),w=Math.sin(Math.pow(i/n,1.7)*Math.PI)*h*.05*m;g.lineTo(...P(d,-w))}g.fill()}
 g.restore()}
function food(t,now){const o=arc(),u=h*(wide?.17:.2);ING.forEach((q,i)=>{const A=wide&&!i?-150:q[2],r=A*TAU/360,k=sm(t,.8,2.2),bob=still?0:Math.sin(now/760+i*1.9)*h*.012*(1-k*.6);
 /* tinch turganda yigitning ikki yonida, zarbadan oldin yoyga teriladi */
 const RX=(wide?[-.44,-.4,.5,.6]:[-.4,-.36,.37,.4])[i]*(wide?h:W),RY=[wide?.99:.86,.52,.94,.56][i]*h;
 const x=mix(CX+RX,o.x+Math.cos(r)*o.rx,k),y=mix(G-RY,o.y+Math.sin(r)*o.ry,k)+bob,w=u*q[4],tc=CUT+.42*(A-A0)/(A1-A0),d=t-tc,rot=(i%2?-.25:.2)*(1-k)+(i-1.5)*.12;
 if(d<0)return img(q[0],x,y,w,rot);
 if(d>2.2)return;const v=(i-1.5)*.1;
 q[1].forEach((n,j)=>{const s=j?1:-1;img(n,x+(s*.13+v)*d*h*1.2+s*w*.2,y+(j?.02:-.3)*d*h+.62*d*d*h+s*w*.12,w*.66,rot+s*d*1.5)});
 g.fillStyle=q[3];for(let j=0;j<12;j++){const a=seed(i*20+j)*TAU,f=(.15+seed(i*31+j)*.5)*h,X=x+Math.cos(a)*f*d,Y=y+Math.sin(a)*f*d-.1*d*h+.7*d*d*h,z=h*(.004+seed(j*7+i)*.009)*(1-li(d,.6,1.6));if(z>0){g.beginPath();g.ellipse(X,Y,z*1.7,z,a,0,TAU);g.fill()}}})}

function jang(t,now){const r=h*(wide?.4:.35);disc(CX,G-h*(wide?.7:.72),r*(1+.05*sm(t,CUT,CUT+.2)*(1-sm(t,CUT+.2,CUT+.8))),t,now);
 const p=at(t),up=cl((G-p.y)/h-.3);shade(p.x,h*(.36-.12*up),.55*(1-up*.6));
 food(t,now);
 if(!still&&t>1.7&&t<3.62)for(let k=3;k;k--)man(t-k*.055,.13*(4-k)/2,now);
 man(t,1,now);slash(t)}

/* Taxta ortida: o'rash, kesish, uzatish. Rasmlar bir xil stolga tekislangan */
function oshxona(t,now){const w=K,s=w/1121,B=H+46*s,top=B-965*s;
 disc(CX,top+215*s,w*(wide?.33:.42),t,now);
 const n=t<6.35?"k1":t<7.2?"k2":t<7.95?"k3":"k4",i=load(n);
 if(i.ok){const q=n==="k4"?990/965:1,j=n==="k1"&&!still?Math.sin(t*14)*1.6*s:0;g.drawImage(i,CX-w/2+j,B-i.height*s*(1121/i.width)*1,w,i.height*s*(1121/i.width))}
 const X=x=>CX-w/2+x*s,Y=y=>B-(965-y)*s;
 /* 7 ta tez kesish izi */
 if(t>6.6&&t<7.45)for(let j=0;j<7;j++){const d=t-6.62-j*.075;if(d<0||d>.34)continue;const x=X(379+j*51),k=1-d/.34;g.strokeStyle=`rgba(255,255,255,${k})`;g.lineWidth=5*s*k+1;g.beginPath();g.moveTo(x+26*s,Y(560));g.lineTo(x-14*s,Y(560+240*cl(d*9)));g.stroke()}
 if(n!=="k4")return;
 /* taxtadagi 8 dona, keyin tomoshabin tomon uchadi */
 const F=OUT.map((id,j)=>{const x0=X(346+j*59),y0=B-(990-560)*s,pop=sm(t,7.95+j*.03,8.2+j*.03),f=li(t,8.55+(j*3%8)*.075,9.75+(j*3%8)*.075);return{id,j,x0,y0,pop,f}}).sort((a,b)=>a.f-b.f);
 for(const p of F){if(p.pop<=0)continue;const z=1/(1-.8*p.f*p.f),side=(p.j-3.5)/3.5,x=p.x0+side*W*(wide?.34:.42)*p.f*z*.55,y=p.y0-Math.sin(p.f*Math.PI)*h*.3+p.f*p.f*(H*1.25-p.y0)*1.08,b=62*s*z*(p.f?1:p.pop);
  img(p.id,x,y-(p.f?0:(1-p.pop)*30*s),b*(1+p.f*.7),side*p.f*3.2+p.f*p.j)}}

function frame(t,now){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
 const wp=(t-4.55)/1.05;
 if(wp<=0)jang(t,now);else if(wp>=1)oshxona(t,now);
 else{ /* qiyiq chapdan o'ngga supuradi, ortida yangi sahna */
  const L=Math.max(H*1.5,1100),T=L*687/1300,x=mix(-T*.62,W+T*.62,wp*wp*(3-2*wp));
  g.save();g.beginPath();g.rect(Math.max(0,x),0,W*2,H);g.clip();jang(t,now);g.restore();
  g.save();g.beginPath();g.rect(0,0,x,H);g.clip();oshxona(t,now);g.restore();
  img("mato",x,H/2,L,1.42+wp*.24)}
 word(t)}

/* Sarlavha ham zarbdan ikkiga bo'linadi; so'zlar navbat bilan chiqadi */
const CAPS=[[3.3,4.75],[5.25,6.3],[6.55,7.9],[8.05,9.55]];
function word(t){const a=$("h1"),d=t-CUT-.12;a.classList.toggle("cut",d>0);a.style.visibility=d>1.1?"hidden":"visible";
 if(d>0){a.children[1].style.transform=`translate(${-d*W*(wide?.3:.85)}px,${-d*50}px) rotate(${-d*12}deg)`;a.children[2].style.transform=`translate(${d*W*.1}px,${d*30+d*d*H*1.05}px) rotate(${d*17}deg)`}
 document.querySelectorAll(".cap").forEach((e,i)=>{const[s,q]=CAPS[i],on=t>s&&t<q;e.style.visibility=on?"visible":"hidden";if(!on)return;const k=1-Math.pow(1-li(t,s,s+.22),3),z=li(t,q-.2,q),y=k*130;e.style.clipPath=z?`polygon(0 0,100% 0,100% ${100-z*130+30}%,0 ${100-z*130}%)`:`polygon(0 0,100% 0,100% ${y-30}%,0 ${y}%)`;e.style.transform=`translateY(${(1-k)*-26}px)`});
 const e=$("cta"),f=1-li(t,.35,.8);e.style.opacity=f;e.style.visibility=f?"visible":"hidden"}

function goal(){const r=$("film").getBoundingClientRect(),q=r.height-H;return q>1?cl(-r.top/q)*10:0}
function tick(now){requestAnimationFrame(tick);const dt=Math.min(50,now-last)/16.7;last=now;$("hd").classList.toggle("on",$("menyu").getBoundingClientRect().top<H*.6);
 if(!vis)return;const T=still?0:goal(),d=T-cur;cur+=cl(d*.17*dt,-.09*dt,.09*dt);if(Math.abs(T-cur)<.002)cur=T;
 if(was<CUT&&cur>=CUT&&!still){shing(1);hit()}if(was<6.62&&cur>=6.62&&!still)for(let i=0;i<7;i++)shing(.35,i*.055);was=cur;
 frame(cur,now)}

/* Ovoz: pichoq shuvillashi va jarangi, kod bilan */
let ac;const api={loud:false,shing,start,get t(){return cur},draw(t,now=0){cur=was=t;frame(t,now)}};
function shing(v,at=0){if(!api.loud)return;ac=ac||new AudioContext;ac.resume();const t=ac.currentTime+at,o=ac.createGain();o.gain.value=v*.5;o.connect(ac.destination);
 const n=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(i/d.length*Math.PI)**2;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain();s.buffer=n;f.type="bandpass";f.Q.value=1.4;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(6500,t+.2);q.gain.value=.9;s.connect(f).connect(q).connect(o);s.start(t);
 for(const[z,k]of[[3150,.12],[4720,.08],[7430,.05]]){const w=ac.createOscillator(),e=ac.createGain();w.frequency.value=z;e.gain.setValueAtTime(0,t+.09);e.gain.linearRampToValueAtTime(k,t+.1);e.gain.exponentialRampToValueAtTime(.0004,t+.75);w.connect(e).connect(o);w.start(t+.09);w.stop(t+.8)}}

function start(calm,onHit){still=calm;hit=onHit;c=$("cv");g=c.getContext("2d");g.imageSmoothingQuality="high";
 ["p1","suzani",...ING.map(i=>i[0])].forEach(load);const rest=()=>["p2","p3","p4","p5","p6","p7",...ING.flatMap(i=>i[1]),"mato","k1","k2","k3","k4",...OUT].forEach(load);if(!calm)document.readyState==="complete"?rest():(setTimeout(rest,400));
 size();addEventListener("resize",()=>{size();g.imageSmoothingQuality="high"});new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($("film"));requestAnimationFrame(tick)}
return api})();
