var WA_NUMBER="5554996230237";
var WA_MSG={geral:"Olá! Vi o site da Loop Web e quero uma prévia gratuita do site da minha empresa.\n\nMeu nome: \nNome da empresa: \nO que eu vendo ou faço: \n\nPode me ajudar?",
"Portfólio":"Olá! Tenho interesse no plano Portfólio da Loop Web. Quero um site para mostrar a minha empresa na internet e gostaria de receber uma prévia.\n\nMeu nome: \nNome da empresa: \nRamo de atuação: ",
Vendas:"Olá! Tenho interesse no plano Vendas da Loop Web. Quero vender online com controle de estoque e pagamentos e gostaria de receber uma prévia.\n\nMeu nome: \nNome da loja: \nO que eu vendo: ",
Empresarial:"Olá! Tenho interesse no plano Empresarial da Loop Web. Minha empresa tem equipe e quero conhecer o sistema completo, com código de barras e o Genius 1.3.\n\nMeu nome: \nNome da empresa: \nQuantos funcionários usariam o sistema: ",
pagamentos:"Olá! Quero receber as vendas da minha loja pelo Mercado Pago. Como funciona na Loop Web?\n\nMeu nome: \nNome da loja: ",
ai:"Olá! Quero conhecer o Genius 1.3, a inteligência artificial do sistema da Loop Web. Podemos marcar uma demonstração?\n\nMeu nome: \nNome da empresa: "};
function waText(a){var p=a.closest(".plan");if(p){var n=p.querySelector("h3").textContent;if(WA_MSG[n])return WA_MSG[n]}if(a.closest("#ai"))return WA_MSG.ai;if(a.closest("#pagamentos"))return WA_MSG.pagamentos;return WA_MSG.geral}
document.querySelectorAll("[data-wa]").forEach(function(a){a.href="https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(waText(a));a.target="_blank";a.rel="noopener"});
var AUTH="https://loop-auth-flow.base44.app/";
var PAGES={"sistema-ai":["ai","Genius 1.3 | Sistema com AI | Loop Web"],"area-do-cliente":["cliente","Área do cliente | Loop Web"],termos:["termos","Termos de Uso | Loop Web"],privacidade:["privacidade","Política de Privacidade | Loop Web"]};
function route(){var h=location.hash.slice(1),pg=PAGES[h];["home","ai","cliente","termos","privacidade"].forEach(function(id){document.getElementById(id).hidden=pg?pg[0]!==id:id!=="home"});document.title=pg?pg[1]:"Loop Web | Sites e sistema de vendas para a sua loja";var el=!pg&&h?document.getElementById(h):null;if(el){el.scrollIntoView()}else{window.scrollTo(0,0)}}
window.addEventListener("hashchange",route);route();
document.getElementById("sigw").onclick=function(){var o=this.firstChild,c=o.cloneNode(true);o.replaceWith(c)};
(function(){var b=document.getElementById("ck");try{if(localStorage.getItem("loopweb-aviso"))b.hidden=true}catch(e){}document.getElementById("ckok").onclick=function(){b.hidden=true;try{localStorage.setItem("loopweb-aviso","1")}catch(e){}}})();

(function(){
var rm=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
var bar=document.createElement("div");bar.className="prog";document.body.appendChild(bar);
var hd=document.querySelector("header"),mock=document.querySelector(".mock"),ticking=false;
var sels="section h2,section .sub,.feat,.step,.plan,details,.chips,.note,.fine,.band,.final .wrap>*,.legal>*,.aihero .wrap>*,.chat,.list2 li,.mp,.chead .wrap>*,footer .wrap>div";
var els=[].slice.call(document.querySelectorAll(sels)).filter(function(e){return!e.closest(".hero")&&!e.closest(".frame")||e.classList.contains("frame")});
var cnt=new Map();
els.forEach(function(e){var n=cnt.get(e.parentNode)||0;cnt.set(e.parentNode,n+1);e.style.setProperty("--i",Math.min(n,5))});
if(!rm&&"IntersectionObserver" in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.1,rootMargin:"0px 0px -5% 0px"});
 els.forEach(function(e){e.classList.add("rv");io.observe(e)});
}
var secs=["servicos","preco","duvidas"].map(function(id){return document.getElementById(id)});
function tick(){ticking=false;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
 bar.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")";hd.classList.toggle("s",y>8);
 if(mock&&!rm&&mock.offsetParent){var r=mock.getBoundingClientRect();mock.style.setProperty("--p",Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight*.62))).toFixed(3))}
 var act="";secs.forEach(function(s){if(s&&s.offsetParent&&s.getBoundingClientRect().top<innerHeight*.4)act=s.id});
 document.querySelectorAll(".nav nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+act)})}
addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(tick)}},{passive:true});
addEventListener("resize",tick);addEventListener("hashchange",function(){setTimeout(tick,60)});tick();
document.addEventListener("pointermove",function(e){if(!fine||!e.target.closest)return;var c=e.target.closest(".feat,.step,.plan");if(c){var r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")}},{passive:true});
})();

(function(){
var st=document.getElementById("stage"),sc=document.getElementById("scene");if(!st||!sc)return;
var rm=matchMedia("(prefers-reduced-motion:reduce)").matches,canHover=matchMedia("(hover:hover)").matches;
var layers=[].slice.call(sc.querySelectorAll(".layer")),legs=[].slice.call(document.querySelectorAll("#legend .leg"));
var vis=false,raf=0,t0=0,drag=false,lx=0,ly=0,moved=0,downEl=null,ox=0,oz=0,vz=0,pinned=-1,hover=-1,key="";
function ease(x){return 1-Math.pow(1-x,3)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function zOf(l){return +l.style.getPropertyValue("--z")}
function show(k,full){var kk=k+":"+full;if(kk===key)return;key=kk;
 layers.forEach(function(l){var z=zOf(l);l.classList.toggle("hl",full&&z===k);l.classList.toggle("glow",!full&&z===k);l.classList.toggle("up",full&&z>k)});
 sc.classList.toggle("focus",full&&k>=0);
 legs.forEach(function(l){var z=+l.dataset.k;l.classList.toggle("hl",z===k);l.classList.toggle("pin",full&&pinned===z)})}
function draw(t){var e=rm?1:ease(Math.min(1,t/2.4));var gap=e*(innerWidth<640?78:128);
 var sway=t>2.4&&!rm?Math.sin((t-2.4)*.5)*7:0;
 var rx=clamp(22+e*33+ox,30,72),rz=-8-e*27+sway+oz;
 sc.style.setProperty("--gap",gap.toFixed(1)+"px");sc.style.setProperty("--rx",rx.toFixed(2)+"deg");sc.style.setProperty("--rz",rz.toFixed(2)+"deg");sc.style.setProperty("--fo",e.toFixed(2));
 var sel=pinned>=0?pinned:hover;
 if(sel>=0)show(sel,true);else if(t>3.2&&!rm)show(3-Math.floor((t-3.2)/2.6)%4,false);else show(-1,false)}
function frame(now){raf=0;if(!vis)return;var t=(now-t0)/1000;
 if(!drag){oz=clamp(oz+vz,-55,55);vz*=.92;if(Math.abs(vz)<.02){vz=0;oz*=.985;ox*=.985}}
 draw(t);raf=requestAnimationFrame(frame)}
function start(){if(!raf&&vis)raf=requestAnimationFrame(frame)}
if(rm){draw(99)}
if("IntersectionObserver" in window){var seen=false;new IntersectionObserver(function(es){es.forEach(function(x){vis=x.isIntersecting;if(vis){if(!seen){seen=true;t0=performance.now()}start()}})},{threshold:.2}).observe(st)}else{vis=true;t0=performance.now();start()}
st.addEventListener("pointerdown",function(e){drag=true;moved=0;lx=e.clientX;ly=e.clientY;vz=0;downEl=e.target;st.classList.add("drag");try{st.setPointerCapture(e.pointerId)}catch(_){}});
st.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);oz=clamp(oz+dx*.3,-55,55);vz=dx*.08;ox=clamp(ox-dy*.15,-20,16);if(rm)draw(99)});
function up(e){if(!drag)return;drag=false;st.classList.remove("drag");
 if(e.type==="pointerup"&&moved<6&&downEl&&downEl.closest){var l=downEl.closest(".layer");if(l){var z=zOf(l);pinned=pinned===z?-1:z;if(rm)draw(99)}}downEl=null}
st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
legs.forEach(function(l){var k=+l.dataset.k;
 if(canHover){l.addEventListener("mouseenter",function(){hover=k;if(rm)draw(99)});l.addEventListener("mouseleave",function(){hover=-1;if(rm)draw(99)})}
 l.addEventListener("click",function(){pinned=pinned===k?-1:k;hover=-1;if(rm)draw(99)})});
document.getElementById("rever").addEventListener("click",function(){ox=0;oz=0;vz=0;pinned=-1;hover=-1;key="";t0=performance.now();var h=document.getElementById("propaganda");if(h)h.scrollIntoView({behavior:rm?"auto":"smooth",block:"center"});start()});
})();
