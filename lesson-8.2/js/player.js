(function(){
'use strict';
var C=window.CONTENT;
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
var stage=$('#stage'),slide=$('#slide'),bNext=$('#bNext'),bBack=$('#bBack'),cue=$('#cue'),cc=$('#cc'),cctx=$('#cctx'),hint=$('#hint'),drawer=$('#drawer'),scrim=$('#scrim'),gate=$('#gate'),bPlay=$('#bPlay'),seek=$('#seek'),vtime=$('#vtime'),voBox=$('.vo'),heardEl=$('#heard');
var N=C.slides.length,qs=location.search;
var P=window.P={C:C,defs:{},i:-1,state:{},ccOn:true,muted:/[?&]mute/.test(qs),maxUnlocked:0,busy:false,rate:+((qs.match(/[?&]rate=([\d.]+)/)||[])[1]||1),onBusy:null,last:null,unlocked:false,token:0};
var au=new Audio();au.preload='auto';P.au=au;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}P.esc=esc;
function pad(n){return (n<10?'0':'')+n;}P.pad=pad;
function st(i){var id=C.slides[i].id;return P.state[id]||(P.state[id]={heard:{},vis:{},done:false,data:{}});}P.st=st;
/* ---------- responsive fit: fill the frame, no dead space ---------- */
function fit(){var vw=window.innerWidth,vh=window.innerHeight;var s=Math.min(vw/1280,vh/720);var W=vw/s,Hh=vh/s;
 stage.style.width=W+'px';stage.style.height=Hh+'px';stage.style.transform='scale('+s+')';
 var area=Hh-98-70;stage.style.setProperty('--padx',((W-1280)/2)+'px');stage.style.setProperty('--pady',Math.max(0,(area-556)/2)+'px');P.scale=s;}
window.addEventListener('resize',fit);fit();
/* ---------- narration engine: ONE audio element, caption-synced sentence segments, seekable ---------- */
var E=null;
function dur(k){return C.durations[k]||2;}
function fmt(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+pad(t%60);}
function showCC(t){cctx.textContent=t||'';cc.classList.toggle('on',!!t&&P.ccOn);}
function setBusy(b){P.busy=b;stage.classList.toggle('vo-on',b);if(P.onBusy)P.onBusy(b);updHint();}
function pos(){if(!E)return 0;if(E.done)return E.total;return E.off[E.idx]+(E.inGap?dur(E.list[E.idx].k):Math.min(au.currentTime||0,dur(E.list[E.idx].k)));}
function ui(){var tot=E?E.total:0,p=pos(),mx=E?E.max:0;
 var pc=tot?p/tot*100:0;seek.value=tot?Math.round(p/tot*1000):0;seek.style.setProperty('--p',pc+'%');heardEl.style.setProperty('--h',(tot?mx/tot*100:0)+'%');
 vtime.textContent=fmt(p)+' / '+fmt(tot);seek.setAttribute('aria-valuetext',fmt(p)+' of '+fmt(tot));
 var paused=!E||E.paused||E.done;voBox.classList.toggle('paused',paused);voBox.classList.toggle('blocked',!!(E&&E.blocked));
 bPlay.setAttribute('aria-label',E&&E.done?'Replay narration':(paused?'Play narration':'Pause narration'));}
setInterval(ui,200);au.addEventListener('timeupdate',function(){if(E&&!E.inGap){E.max=Math.max(E.max,pos());}ui();});
function showGate(){gate.hidden=false;if(E)E.blocked=true;ui();}
function hideGate(){gate.hidden=true;if(E)E.blocked=false;}
P.stop=function(){if(E){E.dead=true;clearTimeout(E.t);}E=null;au.onended=null;au.onerror=null;try{au.pause();}catch(e){}hideGate();showCC('');if(P.busy)setBusy(false);ui();};
P.run=function(list,onSeg,after){P.stop();if(!list||!list.length){if(after)after();return;}
 var off=[0];list.forEach(function(s,i){off.push(off[i]+dur(s.k));});
 E={list:list,onSeg:onSeg,after:after,off:off,total:off[list.length],idx:0,max:0,fired:{},paused:false,done:false,afterDone:false};P.last=E;setBusy(true);startSeg(E,0,0);};
function startSeg(R,i,o){if(R.dead)return;clearTimeout(R.t);R.inGap=false;R.idx=i;
 if(i>=R.list.length){R.done=true;R.max=R.total;au.onended=null;setBusy(false);ui();setTimeout(function(){if(!R.dead&&!P.busy)showCC('');},500);if(!R.afterDone){R.afterDone=true;if(R.after)R.after();}return;}
 for(var j=0;j<=i;j++){if(!R.fired[j]){R.fired[j]=1;if(R.onSeg)R.onSeg(j,R.list[j]);}}
 var s=R.list[i];showCC(s.t);
 au.onended=function(){if(R===E&&!R.dead)segEnd(R,i);};
 au.onerror=function(){if(R===E&&!R.dead){clearTimeout(R.t);R.t=setTimeout(function(){segEnd(R,i);},dur(s.k)*1000/P.rate);}};
 au.src='assets/audio/'+s.k+'.mp3';au.muted=P.muted;
 if(o>0.05){var setT=function(){au.removeEventListener('loadedmetadata',setT);try{au.currentTime=o;}catch(e){}};au.addEventListener('loadedmetadata',setT);}
 try{au.defaultPlaybackRate=P.rate;au.playbackRate=P.rate;}catch(e){}
 if(!R.paused)doPlay(R);ui();}
function doPlay(R){var pr;try{pr=au.play();}catch(e){pr=null;}
 if(pr&&pr.then){pr.then(function(){if(R===E){hideGate();try{au.playbackRate=P.rate;}catch(e){}}}).catch(function(e){if(R!==E||R.dead)return;
  if(e&&e.name==='NotAllowedError'){R.paused=true;showGate();}
  else if(!(e&&e.name==='AbortError')){var s=R.list[R.idx];clearTimeout(R.t);R.t=setTimeout(function(){segEnd(R,R.idx);},dur(s.k)*1000/P.rate);}});}}
function segEnd(R,i){if(R.dead||R.idx!==i||R.inGap)return;R.max=Math.max(R.max,R.off[i+1]);R.inGap=true;ui();
 R.t=setTimeout(function(){if(R.dead)return;if(R.paused){R.pendingNext=true;return;}startSeg(R,i+1,0);},320/P.rate);}
P.toggle=function(){var R=E;if(!R){P.replay();return;}if(R.done){P.replay();return;}
 if(R.paused){R.paused=false;hideGate();if(R.pendingNext){R.pendingNext=false;startSeg(R,R.idx+1,0);}else if(!R.inGap)doPlay(R);}
 else{R.paused=true;try{au.pause();}catch(e){}}ui();};
P.replay=function(){var R=P.last;if(!R)return;if(E&&E!==R)P.stop();R.dead=false;E=R;R.done=false;R.paused=false;R.pendingNext=false;R.blocked=false;setBusy(true);startSeg(R,0,0);};
function seekTo(t){var R=E;if(!R)return;t=Math.max(0,Math.min(t,R.max));var i=0;while(i<R.list.length-1&&R.off[i+1]<=t)i++;
 if(R.done){R.done=false;setBusy(true);}
 if(i===R.idx&&!R.inGap&&au.src){try{au.currentTime=t-R.off[i];}catch(e){}if(!R.paused&&au.paused)doPlay(R);}else startSeg(R,i,t-R.off[i]);ui();}
seek.addEventListener('input',function(){if(!E){seek.value=0;return;}var t=seek.value/1000*E.total;if(t>E.max+0.05){t=E.max;}seekTo(t);});
bPlay.onclick=function(){P.toggle();};
gate.onclick=function(){if(E){E.paused=false;hideGate();doPlay(E);}};
/* unlock audio on the first gesture (works inside LMS iframes) and resume a blocked clip on any gesture */
function gesture(){if(!P.unlocked){P.unlocked=true;try{var AC=window.AudioContext||window.webkitAudioContext;if(AC){var ctx=new AC();if(ctx.resume)ctx.resume();var b=ctx.createBuffer(1,1,22050),src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start(0);P.ctx=ctx;}}catch(x){}
  if(!E){try{au.src='assets/audio/silent.mp3';var pr=au.play();if(pr&&pr.catch)pr.catch(function(){});}catch(x){}}}
 if(E&&E.blocked){E.paused=false;hideGate();doPlay(E);}}
document.addEventListener('pointerdown',gesture,true);document.addEventListener('keydown',gesture,true);
/* ---------- navigation ---------- */
function built(j){return !!P.defs[C.slides[j].id];}
function canOpen(j){return j<=P.maxUnlocked&&built(j);}
function updHint(){var s=P.i>=0?st(P.i):null;hint.textContent=P.busy?'Listen to the narration\u2026':(s&&!s.done?(P.hint||''):'');}
P.setHint=function(t){P.hint=t;updHint();};
var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';P.LOCK=LOCK;
function navUI(){var s=st(P.i),ok=s.done&&P.i<N-1;
 bNext.setAttribute('aria-disabled',ok?'false':'true');bNext.setAttribute('aria-label',ok?'Next':'Next, locked until this screen is complete');bNext.classList.toggle('ready',ok);
 bBack.setAttribute('aria-disabled',P.i===0?'true':'false');
 $('#snum').textContent=pad(P.i+1);$('#stot').textContent=pad(N);
 var nx=C.slides[P.i+1];$('#upnext').innerHTML=nx?'<span>Up next</span>'+esc(nx.menu):'<span>Final screen</span>';
 var jd='',done=0;C.slides.forEach(function(x,j){var sj=st(j),can=canOpen(j);if(sj.done)done=j;
  jd+='<li class="'+(sj.done?'done ':'')+(j===P.i?'cur':'')+'"><button data-go="'+j+'"'+(can?'':' disabled')+(j===P.i?' aria-current="step"':'')+' aria-label="Screen '+(j+1)+' of '+N+': '+esc(x.menu)+(j===P.i?', current':(sj.done?', completed':(can?'':', locked')))+'">'+(sj.done&&j!==P.i?'\u2713':(j+1))+'</button>'+(can?'':'<span class="lkb">'+LOCK+'</span>')+'<span class="tip" aria-hidden="true">'+esc(x.menu)+'</span></li>';});
 $('#jdots').innerHTML=jd;var far=0;for(var j=0;j<N;j++)if(st(j).done)far=j+ (j<N-1?1:0);$('#jfill').style.width=(Math.min(far,N-1)/(N-1)*100)+'%';
 buildMenu();updHint();}
P.navUI=navUI;
function buildMenu(){var h='',d=0;C.slides.forEach(function(x,j){var sj=st(j),can=canOpen(j);if(sj.done)d++;
  h+='<li class="'+(sj.done?'done ':'')+(j===P.i?'cur':'')+'"><button data-go="'+j+'"'+(can?'':' disabled')+(j===P.i?' aria-current="step"':'')+' aria-label="'+(j+1)+'. '+esc(x.menu)+(j===P.i?', current':(sj.done?', completed':(can?'':', locked')))+'"><span class="n">'+(sj.done?'\u2713':(j+1))+'</span><span class="t">'+esc(x.menu)+'</span>'+(can?'':'<span class="s">'+LOCK+'</span>')+'</button></li>';});
 $('#mlist').innerHTML=h;$('#dcount').textContent=d+' of '+N+' screens complete';}
document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b||b.disabled)return;var j=+b.getAttribute('data-go');if(!canOpen(j))return;closeMenu(true);go(j);});
function openMenu(){buildMenu();drawer.classList.add('open');scrim.classList.add('on');drawer.setAttribute('aria-hidden','false');drawer.inert=false;$('#bMenu').setAttribute('aria-expanded','true');setTimeout(function(){($('#mlist li.cur button')||$('#bClose')).focus();},350);}
function closeMenu(nf){if(!drawer.classList.contains('open'))return;drawer.classList.remove('open');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');drawer.inert=true;$('#bMenu').setAttribute('aria-expanded','false');if(!nf)$('#bMenu').focus();}
drawer.inert=true;P.openMenu=openMenu;
$('#bMenu').onclick=function(){drawer.classList.contains('open')?closeMenu():openMenu();};$('#bClose').onclick=function(){closeMenu();};scrim.onclick=function(){closeMenu();};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();});
$('#bCC').onclick=function(){P.ccOn=!P.ccOn;this.setAttribute('aria-pressed',String(P.ccOn));if(!P.ccOn)cc.classList.remove('on');else if(cctx.textContent)cc.classList.add('on');};
$('#bSound').onclick=function(){P.muted=!P.muted;au.muted=P.muted;this.setAttribute('aria-pressed',String(!P.muted));this.setAttribute('aria-label',P.muted?'Sound off':'Sound on');};
if(P.muted)$('#bSound').setAttribute('aria-pressed','false');
$('#bReplay').onclick=function(){P.replay();};
bNext.onclick=function(){if(bNext.getAttribute('aria-disabled')==='true'){if(P.onLockedNext)P.onLockedNext();else bNext.animate([{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:300});return;}if(built(P.i+1))go(P.i+1);else openMenu();};
bBack.onclick=function(){if(P.i>0)go(P.i-1);};
/* completion: closing bridge, tick + "Click Next to continue.", then Next unlocks */
P.complete=function(d,last){var s=st(P.i);if(s.done||s.finishing)return;s.finishing=true;var tk=P.token;
 var list=(d.close||[]).slice();if(!last)list.push({k:'next',t:C.clips.next});
 P.run(list,function(i,g){if(g.k==='next'){cue.classList.add('on');cc.classList.add('up');}},function(){if(tk!==P.token)return;s.done=true;s.finishing=false;P.maxUnlocked=Math.max(P.maxUnlocked,last?P.i:P.i+1);navUI();SC.save();if(last)SC.complete();});};
function go(i){if(i<0||i>=N||!canOpen(i))return;P.stop();P.last=null;P.onBusy=null;P.onLockedNext=null;P.token++;var tk=P.token;cue.classList.remove('on');cc.classList.remove('up');
 var dir=i>=P.i?1:-1;P.i=i;P.hint='';var old=slide.firstElementChild;
 if(old){old.classList.add(dir>0?'out-l':'out-r');old.setAttribute('aria-hidden','true');old.inert=true;(function(o){setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o);},440);})(old);}
 var d=C.slides[i];var el=document.createElement('section');el.className='sl s-'+d.type+' '+(old?(dir>0?'in-r':'in-l'):'in-f');el.setAttribute('aria-label',d.menu);slide.appendChild(el);
 var s=st(i);s.finishing=false;var begin=P.defs[d.id].render(el,s,d);navUI();SC.loc(i);slide.focus({preventScroll:true});
 /* the voiceover starts after the slide transition has finished */
 setTimeout(function(){if(tk===P.token&&begin)begin();},old?650:250);}
P.go=go;
/* ---------- shared helpers for slides ---------- */
P.register=function(id,def){P.defs[id]=def;};
var WHO={guide:'Grace, your Creditor Academy guide',kayla:'Kayla'};
var POSE={wave:'waving hello',point:'pointing to the content',explain:'explaining with open hands',worried:'reading a letter with a worried look',think:'thinking, hand on chin',calm:'holding the letter, calmer and curious'};
P.avatar=function(who,pose,cls){return '<div class="avatar '+who+' '+(cls||'')+'"><img src="assets/img/'+who+'_'+pose+'.webp" alt="'+WHO[who]+', '+POSE[pose]+'"></div>';};
P.pose=function(wrap,who,pose){var img=wrap&&wrap.querySelector('img');if(!img||img.src.indexOf(who+'_'+pose+'.webp')>-1)return;img.style.opacity=0;setTimeout(function(){img.src='assets/img/'+who+'_'+pose+'.webp';img.alt=WHO[who]+', '+POSE[pose];img.style.opacity=1;},230);};
P.spans=function(segs,on){return segs.map(function(g){return '<span class="w'+(on?' on':'')+'" data-k="'+g.k+'">'+esc(g.t)+'</span>';}).join(' ');};
P.light=function(root,k){var w=root.querySelector('.w[data-k="'+k+'"]');if(w)w.classList.add('on');};
/* intro: open bridge + heading/instruction lines; .ci[data-i] elements appear in step with the voice */
P.intro=function(el,d,extra,after,onSeg){var list=(d.open||[]).concat(d.intro||[]).concat(extra||[]);var o=(d.open||[]).length;
 P.run(list,function(i,g){var idx=i-o;$$('.ci',el).forEach(function(x){if(+x.getAttribute('data-i')<=idx)x.classList.add('on');});if(onSeg)onSeg(i,g);},function(){$$('.ci',el).forEach(function(x){x.classList.add('on');});if(after)after();});};
/* sequential items: the next one unlocks only after the current one is opened and its voiceover has ended */
P.items=function(o){var s=o.s,n=o.btns.length,ready=false;
 function avail(j){return ready&&(j===0||!!s.heard[j-1]);}
 function refresh(){o.btns.forEach(function(b,j){var lk=!avail(j);b.classList.toggle('locked',lk);b.classList.toggle('seen',!!s.heard[j]);b.classList.toggle('opened',!!s.vis[j]);
  b.setAttribute('aria-disabled',(lk||P.busy)?'true':'false');var base=b.getAttribute('data-label')||'';b.setAttribute('aria-label',base+(lk?', locked':(s.heard[j]?', completed':'')));});}
 o.btns.forEach(function(b,j){b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')==='true')return;act(j);});});
 function act(j){var first=!s.heard[j];s.vis[j]=1;o.open(j,first);refresh();
  P.run(o.keys(j),function(i,g){if(o.onSeg)o.onSeg(j,i,g);},function(){s.heard[j]=1;if(o.heard)o.heard(j);refresh();
   var all=true;for(var x=0;x<n;x++)if(!s.heard[x])all=false;
   if(all&&!s.done)P.complete(o.d);else if(first&&o.btns[j+1])o.btns[j+1].focus({preventScroll:true});});}
 P.onBusy=refresh;refresh();return {start:function(){ready=true;refresh();if(!s.done&&o.btns[0])o.btns[0].focus({preventScroll:true});},refresh:refresh};};
var ICON={coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9.4c-.5-.9-1.6-1.4-3-1.4-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.4M12 6v2M12 16v2"/>',
 scale:'<path d="M12 4v16M7 20h10M5 7.5h14M5 7.5l-3 6a3 3 0 0 0 6 0zM19 7.5l-3 6a3 3 0 0 0 6 0z"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v4M12 18h.01"/>',
 house:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 tap:'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.6 14a1.6 1.6 0 0 1 2.6-1.8L9 15"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
 arrow:'<path d="M5 12h13M13 6l6 6-6 6"/>',sound:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>'};
P.ICON=ICON;P.icon=function(n,c){return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+(ICON[n]||'')+'</svg>';};
P.tick=function(){return '<span class="tick" aria-hidden="true">\u2713</span>';};
P.lockI=function(){return '<span class="lki" aria-hidden="true">'+LOCK+'</span>';};
/* ---------- SCORM 1.2 (no-op without an LMS API) ---------- */
var SC=(function(){var api=null;function find(w){var n=0;try{while(w&&!w.API&&w.parent&&w.parent!==w&&n<10){w=w.parent;n++;}return w&&w.API?w.API:null;}catch(e){return null;}}
 api=find(window)||(window.opener?find(window.opener):null);var on=false;
 function sv(k,v){if(on)try{api.LMSSetValue(k,String(v));}catch(e){}}function gv(k){if(on)try{return api.LMSGetValue(k);}catch(e){}return '';}function cm(){if(on)try{api.LMSCommit('');}catch(e){}}
 if(api)try{on=String(api.LMSInitialize(''))==='true';}catch(e){}
 var o={loc:function(i){sv('cmi.core.lesson_location',i);o.save();},
  save:function(){if(!on)return;var d={m:P.maxUnlocked,s:{}};for(var k in P.state)d.s[k]={h:P.state[k].heard,v:P.state[k].vis,d:P.state[k].done};sv('cmi.suspend_data',JSON.stringify(d).slice(0,4000));cm();},
  score:function(p){sv('cmi.core.score.min',0);sv('cmi.core.score.max',100);sv('cmi.core.score.raw',p);cm();},
  complete:function(){sv('cmi.core.lesson_status','completed');cm();},
  restore:function(){if(!on)return 0;var s0=gv('cmi.core.lesson_status');if(!s0||s0==='not attempted')sv('cmi.core.lesson_status','incomplete');
   try{var d=JSON.parse(gv('cmi.suspend_data')||'null');if(d){P.maxUnlocked=d.m||0;for(var k in d.s)P.state[k]={heard:d.s[k].h||{},vis:d.s[k].v||{},done:!!d.s[k].d,data:{}};}}catch(e){}
   var l=parseInt(gv('cmi.core.lesson_location'),10);return isNaN(l)?0:Math.min(l,P.maxUnlocked);}};
 window.addEventListener('beforeunload',function(){if(on){o.save();sv('cmi.core.exit','suspend');try{api.LMSFinish('');}catch(e){}on=false;}});return o;})();
P.SC=SC;
P.start=function(){var s0=SC.restore();var m=qs.match(/[?&]s=(\d+)/);if(m&&/[?&]dev/.test(qs)){s0=+m[1]-1;for(var j=0;j<s0;j++)st(j).done=true;P.maxUnlocked=s0;}
 while(s0>0&&!built(s0))s0--;go(s0);};
})();
