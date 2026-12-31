/* Bosh sahna: sahifa aylantirilganda sanchqidagi spagetti pastga cho'ziladi, buralib aylanadi va likopchaga tushadi.
   Hammasi bitta s (0..4, ekran balandligi birligida) dan hisoblanadi. b-00..b-47.webp = buralgan spagettining to'liq bir aylanishi (Blender'da chizilgan). */
const Sahna=(()=>{
const N=48,$=i=>document.getElementById(i),im=[],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
let W,H,s=0,last=-1,spin=0,pt=0,on=true,calm=false,els=[];
// har masalliq: balandlikdagi o'rni, boshlang'ich burchagi, o'lchami
const ORB=[["midiya",.17,.4,.17],["pomidor",.30,2.5,.14],["krevetka",.43,4.6,.18],["yarim",.56,.9,.13],["rayhon",.36,3.7,.12],["sarimsoq",.70,5.6,.11],["parmezan",.64,2.9,.13],["midiya",.80,1.6,.15],["pomidor",.84,4.3,.10]];
function load(){const seq=[];for(const st of[8,4,2,1])for(let i=0;i<N;i+=st)if(!seq.includes(i))seq.push(i);
 let k=0;const go=()=>{if(k>=seq.length)return;const i=seq[k++],a=new Image();a.src=`pasta/b-${String(i).padStart(2,"0")}.webp`;a.decode().then(()=>{im[i]=a;last=-1},()=>{}).then(go)};go();go();go()}
function near(i){for(let d=0;d<N/2;d++){const a=im[(i+d)%N]||im[(i-d+N)%N];if(a)return a}}
function size(){const r=$("st").getBoundingClientRect();W=r.width;H=r.height;last=-1}
function frame(t){if(!on){pt=0;return}requestAnimationFrame(frame);const dt=pt?Math.min(.05,(t-pt)/1000):0;pt=t;
 const go=cl(scrollY/H,0,4);s+=(go-s)*(calm?1:1-Math.exp(-dt*14));if(Math.abs(go-s)<.0004)s=go;
 const big=W>=860,busy=s>.35&&s<3.7;if(busy&&!calm)spin+=dt*3.2;
 $("red").style.transform=`translateY(${-s*H}px)`;$("red").firstElementChild.style.opacity=1-sm(.02,.3,s);$("hd").classList.toggle("dk",s>.93);
 // sanchqi
 const fh=big?H*1.12:Math.min(W*1.93,H*.92),fw=fh*790/1506,ax=.385*fw,cx=big?W*mix(.64,.5,sm(.35,1.5,s)):W*mix(.52,.5,sm(.3,1.3,s));
 const e=sm(-.25,1.6,s),y0=big?-18:Math.max(H*.2,150),bot=mix(y0+fh,H*.085,(e-sm(-.25,1.6,0))/(1-sm(-.25,1.6,0)))-sm(2.75,3.25,s)*H*.5,sw=calm?0:Math.sin(t/1400)*(1-sm(0,.5,s))*1.1;
 const f=$("fk");f.style.width=fw+"px";f.style.transform=`translate(${cx-ax}px,${bot-fh}px) rotate(${sw}deg)`;f.style.visibility=bot<-20?"hidden":"visible";
 // buralgan spagetti
 const hh=big?H*.96:Math.min(H*.86,W*2),hw=hh*480/1066,dn=sm(2.95,3.5,s),c=$("bur");
 const pl=$("lg"),pw=Math.min(W*.96,H*.86,900),ph=pw*647/1200,py=mix(H*1.05,H*.53-ph*.5+(big?H*.04:0),sm(2.7,3.4,s));
 const vis=s>.12&&dn<.999;c.style.visibility=vis?"visible":"hidden";
 if(vis){const sy=mix(1,.3,dn*dn);c.style.width=hw+"px";c.style.height=hh+"px";const Y=bot-hh*.2+dn*(py+ph*.62-hh*.96*sy-(bot-hh*.2));
  c.style.transform=`translate(${cx-hw/2}px,${Y}px) scale(${mix(1,.8,dn)},${sy})`;c.style.opacity=1-sm(.72,1,dn);
  const k=((Math.round(s*34+spin)%N)+N)%N;if(k!==last){const a=near(k);if(a){const g=c.getContext("2d");g.clearRect(0,0,480,1066);g.drawImage(a,0,0);if(im[k])last=k}}}
 pl.style.width=pw+"px";pl.style.transform=`translate(${(W-pw)/2}px,${py}px)`;pl.style.visibility=s>2.65?"visible":"hidden";
 // masalliqlar atrofida aylanadi, orqaga o'tganda spagetti ortida qoladi
 const inn=sm(1.05,1.75,s),R=(big?Math.min(W*.205,H*.44):W*.37),out=sm(3,3.5,s),ang=(s*34+spin)/N*Math.PI*2*.55;
 ORB.forEach((o,i)=>{const el=els[i],d=cl(inn*1.6-i*.07),q=out?sm(0,1,cl(out*1.5-i*.05)):0,a=ang+o[2],z=Math.cos(a),r=R*(1+(1-d)*1.3)*(1-q*.8),sc=(big?H*1.05:W*1.18)*o[3]*(1+z*.16)*(1-q*.65);
  const x=W/2+Math.sin(a)*r,y=mix(H*.10+o[1]*hh*.84,py+ph*.42,q)+Math.sin(t/900+i*2)*(calm?0:5);
  el.style.visibility=d>0&&q<.98?"visible":"hidden";el.style.zIndex=z>0?5:2;el.style.opacity=Math.min(1,d*2)*(1-sm(.7,1,q));
  el.style.transform=`translate(${x-sc/2}px,${y-sc/2}px)`;el.firstChild.style.width=sc+"px";el.firstChild.style.transform=`rotate(${Math.sin(a*.5+i)*28}deg)`;
  const lb=el.lastChild;if(lb!==el.firstChild){lb.style.opacity=sm(.72,.92,Math.abs(Math.sin(a)))*sm(-.75,-.4,z)*d*(1-sm(0,.2,out));lb.style.transform=`translate(calc(${sc/2}px - 50%),${sc*.98}px)`}});
 const h2=$("t2"),h3=$("t3");h2.style.opacity=sm(1.1,1.5,s)*(1-sm(2.6,2.9,s));h2.style.transform=`translateY(${(1-sm(1.1,1.5,s))*40}px)`;
 const k3=sm(3.42,3.75,s);h3.style.opacity=k3;h3.style.transform=`translateY(${(1-k3)*30}px)`;h3.style.visibility=k3>.02?"visible":"hidden"}
function start(c,names){calm=c;const box=$("orb");els=ORB.map((o,i)=>{const d=document.createElement("div");d.className="ob";d.innerHTML=`<img src="pasta/${o[0]}.webp" alt="">`+(i<7?`<span>${names[o[0]]}</span>`:"");box.append(d);return d});
 size();s=cl(scrollY/H,0,4);addEventListener("resize",size);load();
 new IntersectionObserver(v=>{const w=v[0].isIntersecting;if(w&&!on){on=true;requestAnimationFrame(frame)}else on=w},{rootMargin:"40px"}).observe($("film"));requestAnimationFrame(frame)}
return{start}})();
