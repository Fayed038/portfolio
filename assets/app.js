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
cf.addEventListener('submit',function(e){e.preventDefault();btn.disabled=true;lbl.textContent='Sending…';
var data={};new FormData(cf).forEach(function(v,k){data[k]=v});
fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
.then(function(r){return r.json()}).then(function(d){if(!d.success)throw new Error(d.message);cf.reset();note.textContent="Sent — thanks, I'll get back to you soon."})
.catch(function(){note.textContent='Something went wrong — email me directly at hufayed19@gmail.com.'})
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
e.preventDefault();document.documentElement.classList.add('leaving');setTimeout(function(){location.href=a.href},240)});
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

/* ---------- hidden terminal (Ctrl/Cmd+K, backtick, or the footer link) ---------- */
var H=function(s){return s},D='<span class="d">',E='</span>',C='<span class="c">';
var OUT={
help:function(){return 'Commands:\n  about      who I am\n  projects   what I have built\n  stack      tools I use\n  services   what I can build for you\n  contact    how to reach me\n  open work | about | contact | home\n  clear      clear the screen\n  exit       close (or press Esc)'},
about:function(){return 'Md Hammad Ullah Fayed — Product Builder in Dhaka.\nBusiness software, from idea to launch.\nCurrently at HB Jamil Group of Industries.\nOpen to freelance and remote work.'},
projects:function(){return C+'01'+E+'  Pause Padel Club            '+D+'court booking · live'+E+'\n'+C+'02'+E+'  GLTC corporate website      '+D+'Next.js · live'+E+'\n'+C+'03'+E+'  GLTC inventory system       '+D+'Node.js · React'+E+'\n'+C+'04'+E+'  Key Points… Tea Points!     '+D+'community cha map · live'+E+'\n'+C+'05'+E+'  HBTrace                     '+D+'field tracking · live, used when needed'+E+'\n'+C+'06'+E+'  GP Tracker Auto-Watcher     '+D+'my first automation pipeline, later developed into HB Tracker'+E+'\n'+C+'07'+E+'  Factory Production Log      '+D+'completed, no longer in use'+E+'\n'+D+'… plus tools and personal projects on the Work page.'+E},
stack:function(){return 'Frontend     Next.js · React · Vite · HTML · CSS · JS\nBackend      Node.js · Python · SQL · Firebase · Supabase\nInfra        Linux VPS · PM2 · Vercel · Git · GitHub\nAutomation   Pandas · Playwright · WeasyPrint · Whisper · Ollama'},
services:function(){return C+'01'+E+'  Company website\n'+C+'02'+E+'  Business platform\n'+C+'03'+E+'  Automation & dashboards\n'+D+'Fixed scope, and I stay on after launch.'+E},
contact:function(){return 'Email      hufayed19@gmail.com\nWhatsApp   +880 1340-602232\nLinkedIn   linkedin.com/in/md-hammad-ullah-fayed-251744271\nGitHub     github.com/Fayed038\n'+D+'Type "open contact" to go to the contact form.'+E}
};
OUT.hire=OUT.contact;OUT.ls=OUT.projects;OUT.whoami=OUT.about;
var PAGES={home:'index.html',work:'work.html',about:'about.html',contact:'contact.html'};
var ov,out,inp,hist=[],hi=0;
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function print(h){var d=document.createElement('div');d.innerHTML=h;out.appendChild(d);out.scrollTop=out.scrollHeight}
function run(raw){var c=raw.trim();if(!c)return;print(D+'lone_wolf@fayed:~$'+E+' '+esc(c));hist.push(c);hi=hist.length;var l=c.toLowerCase(),m=l.match(/^open\s+(\w+)$/);
if(l==='clear'){out.innerHTML='';return}if(l==='exit'||l==='quit'){close();return}
if(m&&PAGES[m[1]]){print('Opening '+m[1]+'…');location.href=PAGES[m[1]];return}
if(l==='tracks'){var n=found().length;print('Trail: '+n+'/'+ALL.length+' tracks found.'+(n===ALL.length?'':'  '+D+'Keep looking — one is hidden on every page.'+E));return}
if(l==='tracks reset'){store.set(KEY,'[]');refresh();print('Trail reset.');return}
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
