(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var nav=$('.nav'),mb=$('.menu-btn');
if(mb)mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});$$('.reveal').forEach(function(el){io.observe(el)});document.documentElement.className+=' js-ok'}
else document.documentElement.className+=' reveal-all';
var toast=$('.toast');
$$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){if(navigator.clipboard)navigator.clipboard.writeText(b.dataset.copy);if(toast){toast.classList.add('show');setTimeout(function(){toast.classList.remove('show')},1800)}})});
var cf=$('#contactForm');
if(cf){var note=$('#cfNote'),btn=$('#cfSubmitBtn'),lbl=$('.t',btn);
cf.addEventListener('submit',function(e){e.preventDefault();btn.disabled=true;lbl.textContent='Sending…';note.className='mono s-send';note.textContent='> sending…';
var data={};new FormData(cf).forEach(function(v,k){data[k]=v});
fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
.then(function(r){return r.json()}).then(function(d){if(!d.success)throw new Error(d.message);cf.reset();note.className='mono s-ok';note.textContent='> sent ✓  thanks, I\'ll get back to you soon.'})
.catch(function(){note.className='mono s-fail';note.textContent='> failed ✗  email me directly at hufayed19@gmail.com.'})
.then(function(){btn.disabled=false;lbl.textContent='Send message'})})}


/* ---------- wolf tilt (pointer on desktop, scroll on touch), only while hero is visible ---------- */
var wolf=$('.wolf'),reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(wolf&&!reduce){var ws=$('svg',wolf),tx=0,ty=0,cx=0,cy=0,vis=true,raf=0,hero=wolf.parentNode;
function loop(){cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;ws.style.setProperty('--ry',cx.toFixed(2)+'deg');ws.style.setProperty('--rx',cy.toFixed(2)+'deg');raf=(vis&&(Math.abs(tx-cx)>.02||Math.abs(ty-cy)>.02))?requestAnimationFrame(loop):0}
function kick(){if(!raf&&vis)raf=requestAnimationFrame(loop)}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;kick()}).observe(hero);
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine)window.addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5)*2*16;ty=-(e.clientY/innerHeight-.5)*2*10;kick()},{passive:true});
else window.addEventListener('scroll',function(){tx=Math.sin(scrollY/170)*14;ty=Math.cos(scrollY/260)*6;kick()},{passive:true})}
/* ---------- page transitions ---------- */
window.addEventListener('pageshow',function(){document.documentElement.classList.remove('leaving')});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download')||reduce)return;
var u;try{u=new URL(a.href,location.href)}catch(x){return}if(!/^(https?|file):$/.test(u.protocol)||(u.origin!==location.origin&&u.protocol!=='file:')||u.pathname===location.pathname)return;
e.preventDefault();document.documentElement.classList.add('leaving');setTimeout(function(){location.href=a.href},290)});
/* ---------- Follow the tracks (optional game) ---------- */
var KEY='lw_tracks',ALL=['home','work','about','contact'];
var store={get:function(k){try{return localStorage.getItem(k)}catch(x){}try{var n=JSON.parse(window.name||'{}');return n[k]||null}catch(x){return null}},
set:function(k,v){try{localStorage.setItem(k,v);return}catch(x){}try{var n=JSON.parse(window.name||'{}');n[k]=v;window.name=JSON.stringify(n)}catch(x){}}};
function found(){try{var a=JSON.parse(store.get(KEY)||'[]');return a.filter(function(t){return ALL.indexOf(t)>-1})}catch(x){return[]}}
var pill,rew,PAWSVG='<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="5" cy="10.5" rx="2" ry="2.7"/><ellipse cx="9.2" cy="5.8" rx="2" ry="2.7"/><ellipse cx="14.8" cy="5.8" rx="2" ry="2.7"/><ellipse cx="19" cy="10.5" rx="2" ry="2.7"/><path d="M12 11c-3.5 0-6 3-6 5.5 0 2 1.6 2.8 3 2.4 1-.3 2-.5 3-.5s2 .2 3 .5c1.4.4 3-.4 3-2.4 0-2.5-2.5-5.5-6-5.5z"/></svg>';
function refresh(){var f=found();$$('.paw').forEach(function(p){p.classList.toggle('found',f.indexOf(p.dataset.track)>-1)});document.documentElement.classList.toggle('awake',f.length===ALL.length);
if(f.length){if(!pill){pill=document.createElement('div');pill.className='tracks mono';pill.setAttribute('aria-live','polite');document.body.appendChild(pill)}pill.innerHTML=PAWSVG+'<span>'+(f.length===ALL.length?'Trail complete':'Tracks '+f.length+'/'+ALL.length)+'</span>';setTimeout(function(){pill.classList.add('show')},20)}else if(pill)pill.classList.remove('show')}
function reward(){if(!rew){rew=document.createElement('div');rew.className='reward';rew.setAttribute('role','dialog');rew.setAttribute('aria-label','Trail complete');
rew.innerHTML='<span class="mono dim">Trail complete · 4/4</span><h3>You found the whole trail.</h3><p>If you\'re here to build something, say hello.</p><div class="row2"><a class="btn p" href="contact.html">Say hello</a><button type="button" class="btn">Close</button></div><span class="mono dim">— lone_wolf</span>';
document.body.appendChild(rew);$('button',rew).addEventListener('click',function(){rew.classList.remove('show')})}setTimeout(function(){rew.classList.add('show')},700)}
$$('.paw').forEach(function(p){p.addEventListener('click',function(e){e.stopPropagation();var f=found(),t=p.dataset.track;if(f.indexOf(t)>-1)return;f.push(t);store.set(KEY,JSON.stringify(f));p.classList.add('pulse');refresh();if(f.length===ALL.length)reward()})});
refresh();


/* ---------- cursor layer: targeting reticle. Mouse only; off for touch + reduced motion. The real pointer is never hidden. ---------- */
(function(){
if(reduce||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
var ret=document.createElement('div');ret.className='ret';ret.setAttribute('aria-hidden','true');ret.innerHTML='<div class="ret-in"><i></i><i></i><i></i><i></i></div>';
var dot=document.createElement('div');dot.className='ret-dot';dot.setAttribute('aria-hidden','true');
var rd=document.createElement('div');rd.className='ret-rd';rd.setAttribute('aria-hidden','true');
document.body.appendChild(ret);document.body.appendChild(dot);document.body.appendChild(rd);
var inn=ret.firstChild,mx=-200,my=-200,on=false,hidden=false,raf=0,lastY=scrollY;
var B={x:-200,y:-200,w:28,h:28},T={x:-200,y:-200,w:28,h:28};
var lockEl=null,sig=0,readout='';
/* project images: visible label, and a click that opens that project's own live link */
$$('.feat').forEach(function(f){var a=$('.btn.p[href^="http"]',f),sh=$('.shot',f);if(a&&sh){sh.dataset.cursor='visit ↗';sh.style.cursor='pointer';sh.addEventListener('click',function(){window.open(a.href,'_blank','noopener')})}});
var wolfEl=$('.wolf');if(wolfEl)wolfEl.dataset.cursor='scatter';
/* hero: lines from the cursor to the wolf's nearest points + eyes that follow */
var hw=wolfEl,cv,cx2,pts=[],eyes=hw&&$('.eyes',hw),heroVis=false,W=0,H=0,dpr=1;
if(hw){cv=document.createElement('canvas');cv.className='cur-cv';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);cx2=cv.getContext('2d');
$$('.wp',hw).forEach(function(c){pts.push([+c.getAttribute('cx'),+c.getAttribute('cy')])});
var size=function(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';cx2.setTransform(dpr,0,0,dpr,0,0)};size();addEventListener('resize',size);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){heroVis=e[0].isIntersecting;if(!heroVis)cx2.clearRect(0,0,W,H)}).observe(hw);else heroVis=true}
function drawHero(){if(!hw||!heroVis)return;cx2.clearRect(0,0,W,H);if(!on)return;var r=hw.getBoundingClientRect(),k=r.width/400,list=[];
for(var i=0;i<pts.length;i++){var px=r.left+pts[i][0]*k,py=r.top+pts[i][1]*k,d=Math.hypot(px-mx,py-my);list.push([d,px,py])}
list.sort(function(a,b){return a[0]-b[0]});cx2.lineWidth=1.2;
for(var j=0;j<4;j++){var p=list[j];if(p[0]>380)break;var a=(1-p[0]/380)*.85;cx2.strokeStyle='rgba(127,159,194,'+a.toFixed(3)+')';cx2.beginPath();cx2.moveTo(mx,my);cx2.lineTo(p[1],p[2]);cx2.stroke();cx2.fillStyle='rgba(207,227,255,'+a.toFixed(3)+')';cx2.fillRect(p[1]-2,p[2]-2,4,4)}
if(eyes){var ex=r.left+r.width/2,ey=r.top+r.height*.5,dx=mx-ex,dy=my-ey,m=Math.hypot(dx,dy)||1,s=Math.min(1,m/400)*5;eyes.style.transform='translate('+(dx/m*s).toFixed(2)+'px,'+(dy/m*s).toFixed(2)+'px)'}}
function pad(n){n=Math.max(0,Math.round(n));return ('000'+n).slice(-4)}
function word(el){
if(el.classList.contains('wolf'))return'lone_wolf';
var d=el.dataset&&el.dataset.cursor;if(d)return d;
if(el.matches('.menu-btn'))return'menu';
if(el.hasAttribute('data-copy'))return'copy';
if(el.matches('.tlink'))return'terminal';
var h=el.getAttribute&&el.getAttribute('href')||'';
if(/^mailto:/.test(h))return'mail';if(/^tel:/.test(h))return'call';
if(/^https?:/.test(h)&&el.target==='_blank')return'visit ↗';
if(el.matches('button[type=submit]'))return'send';
if(h)return'open';return'press'}
function pickTarget(t){
if(!t||!t.closest)return null;
if(t.closest('input,textarea,select'))return'hide';
var el=t.closest('a[href],button,.btn,[data-cursor],.row');if(!el||el.classList.contains('paw'))return null;
var r=el.getBoundingClientRect();if(r.width*r.height>.55*innerWidth*innerHeight||r.width<4||r.height<4)return null;return el}
function classify(t){var el=pickTarget(t);hidden=el==='hide';lockEl=(el&&el!=='hide')?el:null}
function pawSignal(){var ps=$$('.paw:not(.found)'),best=0;for(var i=0;i<ps.length;i++){var b=ps[i].getBoundingClientRect();if(!b.width)continue;var d=Math.hypot(b.left+b.width/2-mx,b.top+b.height/2-my);if(d<130)best=Math.max(best,1-d/130)}return best}
function aim(){
sig=lockEl?0:pawSignal();
if(lockEl){var r=lockEl.getBoundingClientRect(),p=4;T={x:r.left-p,y:r.top-p,w:r.width+2*p,h:r.height+2*p};readout='[ '+word(lockEl)+' ]'}
else if(sig>0){var s=Math.round(16+12*(1-sig));T={x:mx-s/2,y:my-s/2,w:s,h:s};readout='[ signal '+Math.max(1,Math.round(sig*100))+'% ]'}
else{T={x:mx-14,y:my-14,w:28,h:28};readout='';
if(hw){var wr=hw.getBoundingClientRect();if(mx>wr.left-110&&mx<wr.right+110&&my>wr.top-110&&my<wr.bottom+110)readout='[ lone_wolf ]'}}}
function frame(){raf=0;if(!on)return;
var moved=Math.abs(lastY-scrollY)>0;lastY=scrollY;
if(moved){var u=document.elementFromPoint(mx,my);if(u)classify(u)}
aim();var f=lockEl?.42:.5,e1=false;
['x','y','w','h'].forEach(function(k){var d=T[k]-B[k];if(Math.abs(d)>.25){B[k]+=d*f;e1=true}else B[k]=T[k]});
ret.style.transform='translate3d('+B.x.toFixed(1)+'px,'+B.y.toFixed(1)+'px,0)';ret.style.width=B.w.toFixed(1)+'px';ret.style.height=B.h.toFixed(1)+'px';
dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';
ret.classList.toggle('lock',!!lockEl);ret.classList.toggle('sig',sig>0&&!lockEl);ret.classList.toggle('hide',hidden);dot.classList.toggle('hide',hidden);
if(readout&&!hidden){rd.textContent=readout;var rw=rd.offsetWidth||90,x=mx+18,y=my+18;if(x+rw>innerWidth-8)x=mx-rw-18;if(y>innerHeight-30)y=my-34;rd.style.transform='translate3d('+x+'px,'+y+'px,0)';rd.classList.add('show')}else rd.classList.remove('show');
drawHero();
if(e1||lockEl)raf=requestAnimationFrame(frame)}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('pointermove',function(e){if(e.pointerType&&e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;if(!on){on=true;B={x:mx-14,y:my-14,w:28,h:28};ret.classList.add('on');dot.classList.add('on')}classify(e.target);kick()},{passive:true});
addEventListener('scroll',function(){if(on)kick()},{passive:true});
document.documentElement.addEventListener('mouseleave',function(){on=false;ret.classList.remove('on');dot.classList.remove('on');rd.classList.remove('show');lockEl=null;if(cx2)cx2.clearRect(0,0,W,H)});
document.addEventListener('visibilitychange',function(){if(document.hidden){on=false;ret.classList.remove('on');dot.classList.remove('on');rd.classList.remove('show')}});
/* click: a fast bracket squeeze, nothing else */
addEventListener('pointerdown',function(e){if((e.pointerType&&e.pointerType!=='mouse')||e.button>0||hidden||!inn.animate)return;inn.animate([{transform:'scale(1)'},{transform:'scale(.78)',offset:.4},{transform:'scale(1)'}],{duration:220,easing:'cubic-bezier(.3,0,.2,1)'})});
})();

/* ---------- scroll trail: a thin line at the page edge that fills as you read, wolf mark at its tip ---------- */
(function(){
var MK='<svg class="wolf-mark" viewBox="-10 -10 420 420" aria-hidden="true"><path d="M90 40 70 152 42 240 58 330 132 374 174 392 200 400 226 392 268 374 342 330 358 240 330 152 310 40 284 92 200 98 116 92Z" fill="none" stroke="currentColor" stroke-width="26" stroke-linejoin="miter"/><path class="e" d="M112 196 178 220 150 218 120 206Z"/><path class="e" d="M288 196 222 220 250 218 280 206Z"/></svg>';
var t=document.createElement('div');t.className='trail';t.setAttribute('aria-hidden','true');t.innerHTML='<i class="fill"></i><span class="tip">'+MK+'</span>';document.body.appendChild(t);
var fill=$('.fill',t),tip=$('.tip',t),tick=0;
function upd(){tick=0;var max=document.documentElement.scrollHeight-innerHeight;if(max<200){t.style.opacity=0;return}t.style.opacity='';var p=Math.min(1,Math.max(0,scrollY/max)),h=t.clientHeight;fill.style.transform='scaleY('+p.toFixed(4)+')';tip.style.transform='translateY('+(p*h).toFixed(1)+'px)'}
function ask(){if(!tick)tick=requestAnimationFrame(upd)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);upd();setTimeout(upd,600)
})();
/* ---------- tap or click the hero wolf: it scatters, then re-assembles ---------- */
(function(){
var w=$('.wolf');if(!w||reduce||!w.animate)return;var busy=false,svg=$('svg',w);
w.style.cursor='pointer';w.dataset.cursor='Scatter';
w.addEventListener('click',function(){if(busy)return;busy=true;var D=1900,pts=$$('.wp',w),lines=$$('.wl',w),facets=$$('.wf',w),eyes=$$('.eye',w);
pts.forEach(function(p,i){var a=Math.random()*6.283,d=60+Math.random()*110,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
p.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) scale(1.6)',offset:.3,easing:'cubic-bezier(.2,.8,.2,1)'},{transform:'translate('+(dx*.85).toFixed(1)+'px,'+(dy*.85).toFixed(1)+'px) scale(1.2)',offset:.42},{transform:'translate(0,0) scale(1)'}],{duration:D,easing:'cubic-bezier(.6,0,.2,1)',delay:(i%9)*12})});
lines.forEach(function(l,i){l.animate([{strokeDashoffset:0,opacity:1},{strokeDashoffset:0,opacity:0,offset:.18},{strokeDashoffset:1,opacity:0,offset:.52},{strokeDashoffset:0,opacity:1}],{duration:D,delay:i*6,easing:'ease-in-out'})});
facets.forEach(function(f){f.animate([{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.7},{opacity:1}],{duration:D})});
eyes.forEach(function(e){e.animate([{opacity:1},{opacity:.15,offset:.25},{opacity:.15,offset:.7},{opacity:1,filter:'drop-shadow(0 0 12px #cfe3ff)',offset:.85},{opacity:1}],{duration:D})});
setTimeout(function(){busy=false},D+150)})
})();

/* ---------- stage 2: targeting motion across pages ---------- */
(function(){
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(rm||!('IntersectionObserver' in window))return;
var html=document.documentElement;
/* 1. labels decode into place, once */
var G='01/<>_#+=$%';
function decode(el){var t=el.textContent,n=t.length,t0=performance.now(),D=560;
el.style.minWidth=el.offsetWidth+'px';
(function tick(now){var p=Math.min(1,((now||performance.now())-t0)/D),k=Math.floor(p*n),o='';
for(var i=0;i<n;i++){var c=t.charAt(i);o+=(i<k||c===' '||c==='—'||c==='–'||c==='·'||c==='.'||c===',')?c:G.charAt(Math.floor(Math.random()*G.length))}
el.textContent=o;if(p<1)requestAnimationFrame(tick);else{el.textContent=t;el.style.minWidth=''}})()}
var dio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){dio.unobserve(e.target);setTimeout(function(){decode(e.target)},120)}})},{threshold:.6});
[].slice.call(document.querySelectorAll('.phero>.mono,.shead>.mono.dim,.feat-t>.mono.dim')).forEach(function(el){dio.observe(el)});
/* 2. targeting brackets on project frames and the portrait */
[].slice.call(document.querySelectorAll('.shot,.portrait')).forEach(function(f){var i=document.createElement('i');i.className='fb';i.setAttribute('aria-hidden','true');f.appendChild(i)});
/* 3. career path lights up step by step */
var ab=document.querySelector('.about-t p:nth-of-type(2)');
if(ab){var w=document.createTreeWalker(ab,NodeFilter.SHOW_TEXT,null),tn;
while(tn=w.nextNode()){var m=tn.nodeValue.match(/Excel data entry[^.]*?product building/);
if(m){var idx=tn.nodeValue.indexOf(m[0]),before=tn.nodeValue.slice(0,idx),after=tn.nodeValue.slice(idx+m[0].length),parts=m[0].split(' → '),frag=document.createDocumentFragment();
if(before)frag.appendChild(document.createTextNode(before));
parts.forEach(function(s,i){var sp=document.createElement('span');sp.className='st';sp.textContent=s;frag.appendChild(sp);if(i<parts.length-1)frag.appendChild(document.createTextNode(' → '))});
if(after)frag.appendChild(document.createTextNode(after));tn.parentNode.replaceChild(frag,tn);
var sts=[].slice.call(ab.querySelectorAll('.st')),done=false;
var light=function(){if(done)return;done=true;sts.forEach(function(s,i){setTimeout(function(){s.classList.add('lit');setTimeout(function(){s.classList.add('set')},650)},i*260)})};
new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();light()}},{threshold:.6}).observe(ab);
setTimeout(light,6000);break}}}
/* 4. page change: bracket frame wipe */
html.classList.add('wipe-ready');
var wp=document.createElement('div');wp.className='wipe';wp.setAttribute('aria-hidden','true');document.body.appendChild(wp);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
try{var u=new URL(a.href,location.href);if(u.pathname!==location.pathname&&/^(https?|file):$/.test(u.protocol)&&(u.origin===location.origin||u.protocol==='file:'))sessionStorage.setItem('lw_w','1')}catch(x){}},true);
setTimeout(function(){html.classList.remove('wipe-in');try{sessionStorage.removeItem('lw_w')}catch(x){}},700);
window.addEventListener('pageshow',function(ev){if(ev.persisted){html.classList.remove('leaving','wipe-in')}});
})();

/* ---------- leave your track (guestbook) ---------- */
var TRACK_API='/api/track';
var trkHint=null;
var TRK={on:!!TRACK_API||html_dataset_preview(),demo:!TRACK_API,K:'lw_track',
L:{here:['was here.','I was here'],interested:['is interested in working together.','Interested'],exploring:['is just exploring.','Just exploring']}};
function html_dataset_preview(){return document.documentElement.getAttribute('data-preview')==='1'}
function trkGet(){try{return JSON.parse(localStorage.getItem(TRK.K)||'null')}catch(e){return null}}
function trkSet(v){try{if(v)localStorage.setItem(TRK.K,JSON.stringify(v));else localStorage.removeItem(TRK.K)}catch(e){}}
function trkClean(n){return String(n||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,20)}
function trkLine(c,n){return (n||'A visitor')+' '+TRK.L[c][0]}
function trkPost(body){return fetch(TRACK_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return null}).then(function(d){if(!r.ok){var e=new Error(String(r.status));e.status=r.status;e.code=d&&d.error;throw e}return d})})}
function trkMsg(e){var c=e&&e.code;if(c==='limit')return 'Too many tracks from this network today. Please try again tomorrow.';if(c==='busy')return 'A lot of tracks right now. Please try again in an hour.';if(c==='name')return 'Please use a different name.';return 'Not saved. Please check your connection and try again.'}
function trkInfo(){return fetch(TRACK_API,{headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function leaveTrack(c,name,hp){
 if(!TRK.L[c])return Promise.reject(new Error('bad choice'));
 var n=trkClean(name),have=trkGet();
 if(have)return Promise.resolve({again:true,c:have.c,n:have.n});
 var done=function(count){trkSet({c:c,n:n});if(trkHint){trkHint.remove();trkHint=null};return {c:c,n:n,count:count,saved:!TRK.demo}};
 if(TRK.demo)return Promise.resolve(done(null));
 return trkPost({choice:c,name:n,hp:hp||''}).then(function(d){return done(d&&typeof d.count==='number'?d.count:null)});
}
(function(){
var sec=$('#track');if(!sec||!TRK.on)return;
var wall=document.createElement('p');wall.className='mono dim track-wall';wall.hidden=true;
var meta=$('#trackMeta'),res=$('#trackRes'),line=$('#trackLine'),sub=$('#trackSub'),hello=$('#trackHello'),inp=$('#trackName'),hp=$('#trackHp'),opts=$('.track-opts',sec),box=$('.track-box',sec);
var base=TRK.demo?'Demo. Nothing is saved on a server.':'Your name shows here.';
var stats=document.createElement('p');stats.className='mono dim track-stats';stats.hidden=true;meta.parentNode.insertBefore(stats,meta);
var names=[],cv=0,cc=0;
function renderWall(){var l=names.filter(Boolean).slice(0,12);wall.hidden=!l.length;wall.textContent=l.length?'Recent: '+l.join(' · '):''}
function renderStats(){var a=[];if(cv>0)a.push(cv.toLocaleString('en-US')+' visit'+(cv===1?'':'s'));if(cc>0)a.push(cc+' track'+(cc===1?'':'s'));stats.hidden=!a.length;stats.textContent=a.join(' · ')}
function show(r,fresh){
 if(trkHint){trkHint.remove();trkHint=null}
 var c=r.c,n=r.n;line.textContent=trkLine(c,n);
 sub.textContent=r.again?'You already left your track from this browser.':(TRK.demo?'Demo: saved only in this browser.':'Saved. Thank you.');
 if(r.count>0&&!TRK.demo)sub.textContent+='  ·  '+r.count+' track'+(r.count===1?'':'s')+' left so far.';
 if(fresh&&n){names=names.filter(function(x){return x!==n});names.unshift(n);renderWall()}
 if(fresh&&r.count>0){cc=r.count;renderStats()}
 hello.hidden=c!=='interested';res.hidden=false;opts.hidden=true;$('.track-name',sec).hidden=true;
 res.classList.remove('stamp');void res.offsetWidth;if(fresh)res.classList.add('stamp');
}
meta.textContent=base;
var have=trkGet();if(have)show({c:have.c,n:have.n,again:true},false);
meta.parentNode.appendChild(wall);
[].slice.call(opts.querySelectorAll('button')).forEach(function(b){b.addEventListener('click',function(){
 [].forEach.call(opts.querySelectorAll('button'),function(x){x.disabled=true});
 leaveTrack(b.dataset.c,inp.value,hp.value).then(function(r){show(r,!r.again)}).catch(function(e){meta.textContent=trkMsg(e);[].forEach.call(opts.querySelectorAll('button'),function(x){x.disabled=false})})})});
if(TRK.demo)sec.hidden=false;else trkInfo().then(function(d){sec.hidden=false;if(d){cv=+d.visits||0;cc=Math.max(cc,+d.count||0);renderStats();if(d.names&&d.names.length){var mine=names.slice();names=d.names.map(function(x){return trkClean(x.name)}).filter(Boolean);mine.forEach(function(m){if(names.indexOf(m)<0)names.unshift(m)});renderWall()}}}).catch(function(){});
if(location.hash==='#track')setTimeout(function(){sec.scrollIntoView({block:'center'})},300);
})();
/* small "leave your track" hint, top right, on every page until a track is left or it is dismissed */
(function(){
if(!TRK.on||trkGet())return;
try{if(sessionStorage.getItem('lw_th'))return}catch(e){}
function mk(){
 var d=document.createElement('div');d.className='track-hint mono';
 d.innerHTML='<a href="index.html#track"><svg viewBox="0 0 64 64" width="14" height="14" aria-hidden="true"><ellipse cx="14" cy="28" rx="6" ry="8" transform="rotate(-18 14 28)"/><ellipse cx="26" cy="15" rx="6" ry="8.5" transform="rotate(-6 26 15)"/><ellipse cx="40" cy="15" rx="6" ry="8.5" transform="rotate(6 40 15)"/><ellipse cx="52" cy="28" rx="6" ry="8" transform="rotate(18 52 28)"/><path d="M32 30c-9 0-17 9-17 17 0 6 5 9 10 8 3-1 5-2 7-2s4 1 7 2c5 1 10-2 10-8 0-8-8-17-17-17z"/></svg><span>Leave your track</span></a><button type="button" class="th-x" aria-label="Dismiss">\u00d7</button>';
 $('button',d).addEventListener('click',function(){try{sessionStorage.setItem('lw_th','1')}catch(e){}d.remove();trkHint=null});
 document.body.appendChild(d);trkHint=d;setTimeout(function(){d.classList.add('on')},1200);
 var s=$('#track');if(s&&'IntersectionObserver' in window)new IntersectionObserver(function(es){d.classList.toggle('off',es[0].isIntersecting)}).observe(s);
}
if(TRK.demo)mk();else trkInfo().then(mk).catch(function(){});
})();
/* one visit per browser session, counted automatically (no name, no tap) */
(function(){
if(!TRACK_API||navigator.webdriver)return;
try{if(sessionStorage.getItem('lw_v'))return;sessionStorage.setItem('lw_v','1')}catch(e){return}
var p=location.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/^\//,'')||'home';
if(['work','about','contact'].indexOf(p)<0)p='home';
setTimeout(function(){try{fetch(TRACK_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'visit',page:p}),keepalive:true}).catch(function(){})}catch(e){}},900);
})();

/* ---------- hidden terminal (Ctrl/Cmd+K, backtick, or the footer link) ---------- */
var H=function(s){return s},D='<span class="d">',E='</span>',C='<span class="c">';
var OUT={
help:function(){return 'Commands:\n  about      who I am\n  projects   what I have built\n  stack      tools I use\n  services   what I can build for you\n  contact    how to reach me\n  cv         download my CV (PDF)\n  open work | about | contact | home\n  clear      clear the screen\n  exit       close (or press Esc)'},
about:function(){return 'Md Hammad Ullah Fayed — Product Builder in Dhaka.\nBusiness software, from idea to launch.\nCurrently at HB Jamil Group of Industries.\nOpen to freelance and remote work.'},
projects:function(){return C+'01'+E+'  Pause Padel Club            '+D+'court booking · live'+E+'\n'+C+'02'+E+'  GLTC corporate website      '+D+'Next.js · live'+E+'\n'+C+'03'+E+'  GLTC inventory system       '+D+'Node.js · React'+E+'\n'+C+'04'+E+'  Key Points… Tea Points!     '+D+'community cha map · live'+E+'\n'+C+'05'+E+'  HBTrace                     '+D+'field tracking · live, used when needed'+E+'\n'+C+'06'+E+'  GP Tracker Auto-Watcher     '+D+'my first automation pipeline, later developed into HB Tracker'+E+'\n'+C+'07'+E+'  Factory Production Log      '+D+'completed, no longer in use'+E+'\n'+D+'… plus tools and personal projects on the Work page.'+E},
stack:function(){return 'Frontend     Next.js · React · Vite · HTML · CSS · JS\nBackend      Node.js · Python · SQL · Firebase · Supabase\nInfra        Linux VPS · PM2 · Vercel · Git · GitHub\nAutomation   Pandas · Playwright · WeasyPrint · Whisper · Ollama'},
services:function(){return C+'01'+E+'  Company website\n'+C+'02'+E+'  Business platform\n'+C+'03'+E+'  Automation & dashboards\n'+D+'Fixed scope, and I stay on after launch.'+E},
contact:function(){return 'Email      hufayed19@gmail.com\nWhatsApp   +880 1340-602232\nLinkedIn   linkedin.com/in/md-hammad-ullah-fayed-251744271\nGitHub     github.com/Fayed038\n'+D+'Type "open contact" to go to the contact form.'+E}
};
OUT.cv=function(){var a=document.createElement('a');a.href='assets/Fayed-CV.pdf';a.download='Fayed-CV.pdf';document.body.appendChild(a);setTimeout(function(){a.click();a.remove()},250);return 'Preparing Fayed-CV.pdf …  '+D+'download starting.'+E};OUT.resume=OUT.cv;if(TRK.on){var _h=OUT.help;OUT.help=function(){return _h()+'\n  track      leave your track (guestbook)'}}OUT.hire=OUT.contact;OUT.ls=OUT.projects;OUT.whoami=OUT.about;
var PAGES={home:'index.html',work:'work.html',about:'about.html',contact:'contact.html'};
var ov,out,inp,hist=[],hi=0;
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function print(h){var d=document.createElement('div');d.innerHTML=h;out.appendChild(d);out.scrollTop=out.scrollHeight}
function run(raw){var c=raw.trim();if(!c)return;print(D+'lone_wolf@fayed:~$'+E+' '+esc(c));hist.push(c);hi=hist.length;var l=c.toLowerCase(),m=l.match(/^open\s+(\w+)$/);
if(l==='clear'){out.innerHTML='';return}if(l==='exit'||l==='quit'){close();return}
if(m&&PAGES[m[1]]){print('Opening '+m[1]+'…');location.href=PAGES[m[1]];return}
if(l==='tracks'){var n=found().length;print('Trail: '+n+'/'+ALL.length+' tracks found.'+(n===ALL.length?'':'  '+D+'Keep looking — one is hidden on every page.'+E));return}
if(l==='tracks reset'){store.set(KEY,'[]');refresh();print('Trail reset.');return}
var tm=c.match(/^track(?:\s+(here|interested|exploring))?(?:\s+(.+))?$/i);
if(tm){tm[1]=tm[1]&&tm[1].toLowerCase();if(!TRK.on){print('Tracks are not switched on yet.');return}
 if(!tm[1]){var h=trkGet();print('Leave your track:  track here | interested | exploring  [name]\n'+(h?D+'You left: '+esc(trkLine(h.c,h.n))+E:D+'No track yet from this browser.'+E));return}
 print('Leaving your track…');leaveTrack(tm[1],tm[2]||'').then(function(r){print(C+'✓'+E+' '+esc(trkLine(r.c,r.n))+(r.again?'  '+D+'(already left)'+E:'')+(r.c==='interested'?'\n'+D+'Say hello: type "open contact".'+E:''))}).catch(function(e){print(esc(trkMsg(e)))});return}
if(OUT[l]){print(OUT[l]());return}print('command not found: '+esc(c)+'  '+D+'(type help)'+E)}
function build(){ov=document.createElement('div');ov.className='term-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Terminal');
ov.innerHTML='<div class="term"><div class="bar"><i></i><i></i><i></i><b class="mono" style="margin-left:12px">lone_wolf@fayed: ~</b><button class="x mono" aria-label="Close terminal" type="button">esc</button></div><div class="t-out" aria-live="polite"></div><div class="t-chips"></div><form class="t-in" autocomplete="off"><span>lone_wolf@fayed:~$</span><input spellcheck="false" autocapitalize="off" aria-label="Terminal command"></form></div>';
document.body.appendChild(ov);out=$('.t-out',ov);inp=$('input',ov);var ch=$('.t-chips',ov);
['help','about','projects','stack','services','contact'].forEach(function(n){var b=document.createElement('button');b.type='button';b.textContent=n;b.addEventListener('click',function(){run(n);inp.focus()});ch.appendChild(b)});
$('form',ov).addEventListener('submit',function(e){e.preventDefault();run(inp.value);inp.value=''});
inp.addEventListener('keydown',function(e){if(e.key==='ArrowUp'&&hist.length){hi=Math.max(0,hi-1);inp.value=hist[hi]||'';e.preventDefault()}else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||'';e.preventDefault()}});
$('.x',ov).addEventListener('click',close);ov.addEventListener('click',function(e){if(e.target===ov)close()});
print('Hi — I\'m Fayed. Type '+C+'help'+E+' or tap a command below.')}
var lastFocus;function open(){if(!ov)build();lastFocus=document.activeElement;ov.classList.add('open');document.body.style.overflow='hidden';setTimeout(function(){inp.focus()},30)}
function close(){if(!ov)return;ov.classList.remove('open');document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.addEventListener('keydown',function(e){var t=e.target,typing=t&&/INPUT|TEXTAREA/.test(t.tagName);
if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();ov&&ov.classList.contains('open')?close():open()}
else if(e.key==='`'&&!typing){e.preventDefault();ov&&ov.classList.contains('open')?close():open()}
else if(e.key==='Escape'&&ov&&ov.classList.contains('open'))close()});
var fl=$('.foot div:nth-child(3)');if(fl){var tb=document.createElement('button');tb.type='button';tb.className='mono tlink';tb.textContent='Terminal ⌘K';tb.style.cssText='padding:0;color:inherit;text-transform:none;letter-spacing:.02em';tb.addEventListener('click',open);fl.appendChild(document.createElement('br'));fl.appendChild(tb)}
})();
