(function(){
'use strict';
var P=window.P,C=P.C,esc=P.esc;
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
/* ---------- Screen 1: Title (source blocks 1 Title + 2 Banner image) ---------- */
P.register('title',{render:function(el,s,d){
 var mins=Math.round(Object.keys(C.durations).reduce(function(a,k){return a+C.durations[k];},0)/60);
 el.innerHTML='<div class="deco" aria-hidden="true"></div><div class="cv">'+
 '<div class="tcard"><div class="pills"><span class="pill g">Lesson 8.2</span><span class="pill">Realty Trust</span></div>'+
 '<h1>The &lsquo;Buddy Sues You First&rsquo; Plan: <em>Do Not Use It</em></h1>'+
 '<p class="crs">'+esc(C.course)+'</p>'+
 '<div class="meta"><span>'+P.icon('layers')+C.slides.length+' screens</span><span>'+P.icon('clock')+'About '+(mins+3)+' minutes</span><span>'+P.icon('sound')+'Narrated, with captions</span></div>'+
 '<div class="startrow"><button class="startb" id="startB">'+P.icon('arrow')+'<span>Start lesson</span></button><p class="snote">'+P.icon('sound')+'<span>Turn your sound on. Select CC for captions.</span></p></div>'+
 '<div class="feat"><img src="assets/img/kayla_face.webp" alt=""><span>Follow <b>Kayla</b>, a learner like you, through this lesson.</span></div></div>'+
 '<div class="arch"><img src="'+d.banner+'" alt="'+esc(d.bannerAlt)+'"></div>'+
 P.avatar('guide','wave','guide')+
 '<div class="bubble pop" style="animation-delay:.9s"><b>Hi, I\'m Grace!</b>Your guide for this lesson.</div></div>';
 var b=$('#startB',el),started=false;
 function run(){if(started)return;started=true;b.setAttribute('aria-disabled','true');b.querySelector('span').textContent='Listening\u2026';P.setHint('');
  P.intro(el,d,[],function(){P.pose($('.guide',el),'guide','point');P.complete(d);},function(i,g){if(g.k==='br_title_o3')P.pose($('.guide',el),'guide','explain');});}
 function done(){b.setAttribute('aria-disabled','false');b.querySelector('span').textContent='Continue';}
 b.onclick=function(){if(s.done){$('#bNext').click();return;}run();};
 if(s.done){done();return function(){};}
 P.onLockedNext=run;/* Next click on the title also starts the narration */
 var anyClick=function(e){if(!el.isConnected){document.removeEventListener('pointerdown',anyClick,true);return;}if(e.target.closest('#drawer,#bMenu,.journey'))return;document.removeEventListener('pointerdown',anyClick,true);setTimeout(run,0);};
 return function(){P.setHint('Select Start lesson to begin.');if(P.unlocked){run();}else document.addEventListener('pointerdown',anyClick,true);
  var t=setInterval(function(){if(!el.isConnected){clearInterval(t);return;}if(s.done){done();clearInterval(t);}},300);};
}});
/* ---------- Screen 2: A story to start (source block 3, one text block, sentences synced) ---------- */
P.register('story',{render:function(el,s,d){
 var p1=d.paras[0],p2=d.paras[1],all=p1.concat(p2),on=s.done;
 el.innerHTML='<div class="bgx" role="img" aria-label="Illustration of a cosy living room with a sofa, a lamp and a window"></div><div class="cv">'+
  '<div class="namet"><img src="assets/img/kayla_face.webp" alt=""><span>Meet <b>Kayla</b></span></div>'+
  P.avatar('kayla',on?'calm':'worried','kayla')+
  '<div class="thought" aria-hidden="true"><img src="'+C.slides[0].banner+'" alt=""><i></i><i></i></div>'+
  '<article class="scard"><span class="eyb">What Kayla heard</span><h2 class="h2 ci'+(on?' on':'')+'" data-i="0">A story to start</h2>'+
  '<p>'+P.spans(p1,on)+'</p><p class="para2">'+P.spans(p2,on)+'</p>'+
  '<div class="storydots" aria-hidden="true">'+all.map(function(){return '<i'+(on?' class="on"':'')+'></i>';}).join('')+'</div></article></div>';
 var k=$('.kayla',el),th=$('.thought',el),dots=$$('.storydots i',el);
 var POSES={story_p1_1:'worried',story_p1_2:'calm',story_p1_3:'worried',story_p1_4:'think',story_p2_1:'think',story_p2_2:'calm'};
 return function(){P.setHint('');
  P.intro(el,d,all,function(){th.classList.remove('on');P.complete(d);},function(i,g){
   $$('.w.now',el).forEach(function(x){x.classList.remove('now');});
   if(g.k==='br_story_o')P.pose(k,'kayla','worried');
   var ix=all.findIndex(function(a){return a.k===g.k;});
   if(ix>-1){P.light(el,g.k);var w=$('.w[data-k="'+g.k+'"]',el);if(w)w.classList.add('now');for(var j=0;j<=ix;j++)dots[j].classList.add('on');
    P.pose(k,'kayla',POSES[g.k]);th.classList.toggle('on',g.k==='story_p1_3');}});};
}});
/* ---------- Screen 3: In plain words (source blocks 4 Heading + 5 Tabs) ---------- */
P.register('plain',{render:function(el,s,d){
 el.innerHTML='<div class="cv"><div class="hd"><span class="eyb ci'+(s.done?' on':'')+'" data-i="0">Kayla wants the basics</span><h2 class="h2 ci'+(s.done?' on':'')+'" data-i="0">'+esc(d.heading)+'</h2>'+
  '<p class="ins ci'+(s.done?' on':'')+'" data-i="1">'+P.icon('tap')+esc(d.instr)+'</p></div>'+
  '<div class="tabrow" role="group" aria-label="Tabs">'+d.items.map(function(it,j){return '<button class="tabb" data-label="Tab '+(j+1)+' of '+d.items.length+': '+esc(it.title)+'" aria-controls="tpanel"><span class="ic">'+P.icon(it.icon)+'</span><span>'+esc(it.title)+'</span><span class="st"></span></button>';}).join('')+'</div>'+
  '<div class="tpanel" id="tpanel" aria-live="polite"><div class="empty">'+P.icon('tap')+'Select the first tab to begin.</div></div>'+
  P.avatar('guide','point','guide')+'<div class="bubble gbub ci'+(s.done?' on':'')+'" data-i="1">Open the tabs in order. The next one unlocks when I finish.</div></div>';
 var btns=$$('.tabb',el),panel=$('.tpanel',el);
 function mark(){btns.forEach(function(b,j){b.querySelector('.st').innerHTML=b.classList.contains('locked')?P.lockI():(s.heard[j]?P.tick():'');var nxt=-1;for(var x=0;x<btns.length;x++)if(!s.heard[x]){nxt=x;break;}b.classList.toggle('next',j===nxt);});}
 function open(j){var it=d.items[j];btns.forEach(function(b,x){b.classList.toggle('cur',x===j);b.setAttribute('aria-pressed',x===j?'true':'false');});
  var m=it.media.video?'<video src="'+it.media.video+'" poster="'+it.media.poster+'" muted loop playsinline autoplay aria-label="'+esc(it.alt)+'"></video>':'<img src="'+it.media.img+'" alt="'+esc(it.alt)+'">';
  var heard=!!s.heard[j];
  panel.className='tpanel'+(it.big?' big':'');panel.innerHTML='<div class="med swap">'+m+'</div><div class="txt swap"><span class="eyb">Tab '+(j+1)+' of '+d.items.length+'</span><h3>'+esc(it.title)+'</h3>'+it.paras.map(function(p){return '<p>'+P.spans(p,heard)+'</p>';}).join('')+'</div>';
  P.setHint('');}
 var ctl=P.items({s:s,d:d,btns:btns,open:open,
  keys:function(j){var it=d.items[j];return [it.titleK].concat([].concat.apply([],it.paras));},
  onSeg:function(j,i,g){P.light(panel,g.k);},heard:function(){mark();}});
 var r0=ctl.refresh;P.onBusy=function(){r0();mark();};mark();
 if(s.done){open(d.items.length-1);}
 return function(){if(s.done){ctl.start();mark();return;}
  P.intro(el,d,[],function(){ctl.start();mark();P.setHint('Select tab 1 to begin.');});};
}});

/* ======== shared helpers for screens 4-13 ======== */
(function(){var I=P.ICON;
I.up='<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>';
I.check='<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>';
I.folder='<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
I.shield='<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>';
I.eye='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
I.stop='<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>';I.play='<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>';
I.gavel='<path d="M14 4l6 6M11 7l6 6M12.5 5.5l-5 5M18.5 11.5l-5 5M10 12l-7 7M3 21h10"/>';
I.flip='<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>';
I.chev='<path d="M6 9l6 6 6-6"/>';I.send='<path d="M5 12h14M13 6l6 6-6 6"/>';
})();
function seqMark(btns,s,stSel){var nxt=-1;for(var x=0;x<btns.length;x++)if(!s.heard[x]){nxt=x;break;}
 btns.forEach(function(b,j){b.classList.toggle('next',j===nxt);var st=stSel?b.querySelector(stSel):null;if(st)st.innerHTML=b.classList.contains('locked')?P.lockI():(s.heard[j]?P.tick():'');});}
function curMark(btns,j){btns.forEach(function(b,x){b.classList.toggle('cur',x===j);});}
function hdr(d,s,eyb,extra){var on=s.done?' on':'';return '<div class="hdr"><span class="eyb ci'+on+'" data-i="0">'+esc(eyb)+'</span><h2 class="h2 ci'+on+'" data-i="0">'+esc(d.heading)+'</h2><p class="ins ci'+on+'" data-i="1">'+P.icon('tap')+esc(d.instr)+'</p>'+(extra||'')+'</div>';}
function kchip(t){return '<span class="kchip"><img src="assets/img/kayla_face.webp" alt=""><span>'+t+'</span></span>';}
function flat(a){return [].concat.apply([],a);}
/* generic sequential-reveal screen wiring */
function seqScreen(el,s,d,btns,cfg){
 function lab(j){if(!cfg.txt)return;var b=btns[j];if(!b.dataset.l0)b.dataset.l0=b.getAttribute('data-label');b.setAttribute('data-label',b.dataset.l0+': '+cfg.txt(j));}
 var ctl=P.items({s:s,d:d,btns:btns,open:function(j,first){curMark(btns,j);lab(j);if(cfg.open)cfg.open(j,first);P.setHint('');},
  keys:cfg.keys,onSeg:function(j,i,g){if(cfg.seg)cfg.seg(j,i,g);},heard:function(j){seqMark(btns,s,cfg.st);if(cfg.heard)cfg.heard(j);}});
 var r0=ctl.refresh;P.onBusy=function(b){r0();seqMark(btns,s,cfg.st);if(cfg.busy)cfg.busy(b);};seqMark(btns,s,cfg.st);
 if(s.done){btns.forEach(function(b,j){lab(j);});if(cfg.restore)cfg.restore();ctl.refresh();}
 return function(){if(s.done){ctl.start();seqMark(btns,s,cfg.st);return;}
  var extra=cfg.pre||[];P.intro(el,{open:(d.open||[]).concat(d.kaylaK?[d.kaylaK]:[]),intro:d.intro},extra,function(){ctl.start();seqMark(btns,s,cfg.st);P.setHint(cfg.hint||'Select the first item to begin.');},cfg.introSeg);};}
P.seqScreen=seqScreen;

/* ---------- Screen 4: Labeled graphic (block 6) ---------- */
P.register('courthouse',{render:function(el,s,d){
 el.innerHTML='<div class="cv"><div class="hsimg"><img src="'+d.img+'" alt="'+esc(d.alt)+'">'+
  d.items.map(function(it,j){return '<button class="mk" style="left:'+it.x+'%;top:'+it.y+'%" data-j="'+j+'" tabindex="-1" aria-hidden="true">'+(j+1)+'</button>';}).join('')+
  '<div class="tags"></div>'+(d.link?'<a class="vlink" href="'+d.link.url+'" target="_blank" rel="noopener noreferrer">'+P.icon('play')+'<span><small>Optional video &middot; opens in a new tab</small><b>'+esc(d.link.title)+'</b><em>'+esc(d.link.by)+'</em></span></a>':'')+'</div>'+
  '<div class="hspanel"><span class="eyb ci'+(s.done?' on':'')+'" data-i="0">Labeled graphic</span><h2 class="sr-only">'+esc(d.srTitle||'Labeled graphic')+'</h2>'+
  '<p class="ins ci'+(s.done?' on':'')+'" data-i="0">'+P.icon('tap')+esc(d.instr)+'</p>'+
  '<ul class="mlist" aria-label="Markers">'+d.items.map(function(it,j){return '<li><button class="mbtn" data-label="Marker '+(j+1)+' of '+d.items.length+': '+esc(it.label)+'"><span class="n">'+(j+1)+'</span><span class="t">'+esc(it.label)+'</span><span class="st stt"></span></button></li>';}).join('')+'</ul>'+
  '<div class="card hsdet" aria-live="polite"><p class="empty">'+P.icon('tap')+' Select marker 1 on the picture or in the list.</p></div>'+
  '<p style="margin-top:12px">'+kchip('Kayla explores the <b>lake</b>')+'</p></div></div>';
 var btns=$$('.mbtn',el),mks=$$('.mk',el),det=$('.hsdet',el),tags=$('.tags',el);
 function syncMk(){mks.forEach(function(m,j){var b=btns[j];m.classList.toggle('locked',b.classList.contains('locked'));m.classList.toggle('seen',!!s.heard[j]);m.classList.toggle('next',b.classList.contains('next'));m.classList.toggle('cur',b.classList.contains('cur'));m.innerHTML=b.classList.contains('locked')?P.LOCK:(s.heard[j]?'\u2713':(j+1));});}
 mks.forEach(function(m,j){m.onclick=function(){btns[j].click();};});
 function tag(j){if(tags.querySelector('[data-j="'+j+'"]'))return;var it=d.items[j];tags.insertAdjacentHTML('beforeend','<span class="mtag" data-j="'+j+'" aria-hidden="true" style="left:'+it.x+'%;top:'+it.y+'%">'+esc(it.label)+'</span>');}
 function show(j,heard){var it=d.items[j];det.innerHTML='<span class="eyb">Marker '+(j+1)+' of '+d.items.length+'</span><h3>'+esc(it.label)+'</h3><p>'+P.spans(it.segs,heard)+'</p>';}
 var b=seqScreen(el,s,d,btns,{st:'.st',hint:'Select marker 1 to begin.',
  open:function(j){show(j,!!s.heard[j]);tag(j);syncMk();},keys:function(j){var it=d.items[j];return [it.labelK].concat(it.segs);},
  seg:function(j,i,g){P.light(det,g.k);},heard:function(){syncMk();},busy:function(){syncMk();},
  restore:function(){d.items.forEach(function(x,j){tag(j);});show(d.items.length-1,true);curMark(btns,d.items.length-1);}});
 syncMk();return b;}});

/* ---------- Screen 5: Key points (blocks 7-8) ---------- */
P.register('keypoints',{render:function(el,s,d){
 el.innerHTML='<div class="cv">'+hdr(d,s,"Kayla's key points")+
  '<div class="acc">'+d.items.map(function(it,j){return '<div class="acci"><button class="acch" aria-expanded="false" data-label="'+esc(it.title)+'"><span class="n">'+(j+1)+'</span><span class="t">'+esc(it.title)+'</span><span class="st stt"></span>'+P.icon('chev','chev')+'</button><div class="accb" role="region">'+P.spans(it.segs,!!s.heard[j])+'</div></div>';}).join('')+'</div>'+
  '<div class="frame"><img src="'+d.img+'" alt="'+esc(d.alt)+'"></div>'+
  '<div class="frame vframe"><video src="assets/video/courthouse-facade.mp4" poster="assets/video/courthouse-facade-poster.jpg" muted loop playsinline autoplay aria-label="Slow pan across the columns of a courthouse"></video></div>'+
  P.avatar('guide','explain','guide')+'</div>';
 var wraps=$$('.acci',el),btns=$$('.acch',el);
 function sync(){wraps.forEach(function(w,j){var b=btns[j];w.classList.toggle('locked',b.classList.contains('locked'));w.classList.toggle('next',b.classList.contains('next'));w.classList.toggle('cur',b.classList.contains('cur'));b.setAttribute('aria-expanded',b.classList.contains('cur')?'true':'false');});}
 return seqScreen(el,s,d,btns,{st:'.st',hint:'Open Point 1 to begin.',
  open:function(j){curMark(btns,j);sync();},keys:function(j){return d.items[j].segs;},seg:function(j,i,g){P.light(wraps[j],g.k);},
  heard:sync,busy:sync,restore:function(){curMark(btns,d.items.length-1);sync();}});}});

/* ---------- Screen 6: Side by side (blocks 9-10) ---------- */
P.register('sidebyside',{render:function(el,s,d){
 function col(c){var C0=d.cols[c];var its=d.items.map(function(it,j){return {it:it,j:j};}).filter(function(o){return o.it.col===c;});
  return '<div class="col c'+c+'"><div class="colh"><img src="'+C0.img+'" alt="'+esc(C0.alt)+'">'+(C0.img2?'<img src="'+C0.img2+'" alt="'+esc(C0.alt2)+'">':'')+'</div>'+
  '<div class="colt"><span class="ic">'+P.icon(C0.icon)+'</span>'+esc(C0.title)+'</div>'+
  its.map(function(o,n){return '<button class="flip" data-j="'+o.j+'" data-label="'+esc(C0.title)+', card '+(n+1)+'"><span class="fi"><span class="fa"><span class="ic">'+P.icon(o.it.icon)+'</span><span>Card '+(n+1)+'<small>Select to flip</small></span></span><span class="fb" aria-live="polite"><span class="ic">'+P.icon(o.it.icon)+'</span>'+P.spans(o.it.segs,!!s.heard[o.j])+'</span></span><span class="st"></span></button>';}).join('')+'</div>';}
 el.innerHTML='<div class="cv">'+hdr(d,s,'Kayla compares two views')+col(0)+col(1)+'<div class="vs" aria-hidden="true">VS</div>'+P.avatar('kayla',s.done?'calm':'think','kayla')+'</div>';
 var btns=d.items.map(function(x,j){return $('.flip[data-j="'+j+'"]',el);}),k=$('.kayla',el);
 return seqScreen(el,s,d,btns,{st:'.st',hint:'Select card 1 under The plan.',txt:function(j){return d.items[j].segs.map(function(g){return g.t;}).join(' ');},
  open:function(j){btns[j].classList.add('opened');},
  keys:function(j){var it=d.items[j],first=d.items.findIndex(function(x){return x.col===it.col;})===j;return (first?[d.cols[it.col].colK]:[]).concat(it.segs);},
  seg:function(j,i,g){P.light(btns[j],g.k);},heard:function(j){if(j===d.items.length-1)P.pose(k,'kayla','calm');},
  restore:function(){btns.forEach(function(b){b.classList.add('opened');});}});}});

/* ---------- Screen 7: What to know (blocks 11-12) ---------- */
P.register('whattoknow',{render:function(el,s,d){
 el.innerHTML='<div class="cv">'+hdr(d,s,"Kayla's checklist of facts",kchip('Kayla is <b>almost ready</b>'))+
  '<div class="prow">'+d.items.map(function(it,j){return '<button class="pnl" data-label="Panel '+(j+1)+' of '+d.items.length+': '+esc(it.title)+'"><span class="pim"><img src="'+it.img+'" alt="'+esc(it.alt)+'"></span><span class="plab"><span class="n">'+(j+1)+'</span><span class="t">'+esc(it.title)+'</span><span class="st stt"></span></span><span class="ptx" aria-live="polite">'+P.spans(it.segs,!!s.heard[j])+'</span></button>';}).join('')+'</div></div>';
 var btns=$$('.pnl',el);
 return seqScreen(el,s,d,btns,{st:'.st',hint:'Open panel 1 to begin.',txt:function(j){return d.items[j].segs.map(function(g){return g.t;}).join(' ');},
  keys:function(j){return [d.items[j].titleK].concat(d.items[j].segs);},seg:function(j,i,g){P.light(btns[j],g.k);},
  restore:function(){curMark(btns,d.items.length-1);}});}});

/* ---------- quiz engine (screen 8 and screen 13) ---------- */
function quiz(el,s,d,isKC){
 var Q=d.qs,L='abcd',data=s.data;data.ans=data.ans||[];data.qi=data.qi||0;
 el.innerHTML='<div class="cv"><div class="qleft"><div class="frame"><img src="'+d.img+'" alt="'+esc(d.alt)+'"></div>'+P.avatar('kayla',s.done?'calm':'think','kayla')+
  '<div class="bubble ci'+(s.done?' on':'')+'" data-i="-1">'+esc(d.kayla)+'</div></div>'+
  '<section class="card qcard" aria-label="'+esc(d.heading)+'"><div class="qtop"><div><span class="eyb">'+(isKC?'Final check':'Kayla\'s check')+'</span><h2 class="h2">'+esc(d.heading)+'</h2><p class="ins">'+esc(d.instr)+'</p></div>'+
  '<div style="text-align:right"><div class="qnum" id="qnum"></div><div class="qdots" aria-hidden="true">'+Q.map(function(){return '<i></i>';}).join('')+'</div></div></div>'+
  '<div class="qbody"><p class="qq" id="qq-'+d.id+'"></p><div class="opts" role="radiogroup" aria-labelledby="qq-'+d.id+'"></div></div>'+
  '<div class="score"></div>'+
  (isKC?'<div class="donecard" role="status"><div class="dtop"><span class="aw">'+P.icon('award')+'</span><div><span class="eyb">Lesson 8.2 complete</span><br><b class="w" data-k="kc_done">'+esc(C.clips.kc_done)+'</b></div></div></div>':'')+
  '<div class="qact"><div class="fbk" aria-live="polite"></div><button class="btnp" id="qsub-'+d.id+'" aria-disabled="true">Submit'+P.icon('send')+'</button></div></section></div>';
 var k=$('.kayla',el),qq=$('.qq',el),opts=$('.opts',el),fbk=$('.fbk',el),sub=$('.btnp',el),dots=$$('.qdots i',el),score=$('.score',el),body=$('.qbody',el),sel=-1,phase='wait';
 function dotsUI(){dots.forEach(function(x,i){x.className=data.ans[i]!=null?(data.ans[i]===Q[i].correct?'ok':'no'):(i===data.qi?'on':'');});}
 function setSub(label,en){sub.firstChild.textContent=label;sub.setAttribute('aria-disabled',en&&!P.busy?'false':'true');}
 function showQ(i,ro){var q=Q[i];sel=ro?data.ans[i]:-1;$('#qnum',el).textContent='Question '+(i+1)+' of '+Q.length;qq.textContent=q.q;
  opts.innerHTML=q.opts.map(function(o,j){return '<button class="opt" role="radio" aria-checked="false" data-j="'+j+'" aria-disabled="'+(ro?'true':'false')+'"><span class="l">'+L[j]+'</span><span>'+esc(o)+'</span></button>';}).join('');
  fbk.className='fbk';fbk.innerHTML='';dotsUI();
  $$('.opt',opts).forEach(function(b){b.onclick=function(){if(phase!=='choose'||P.busy)return;sel=+b.getAttribute('data-j');$$('.opt',opts).forEach(function(x){x.setAttribute('aria-checked',x===b?'true':'false');x.tabIndex=x===b?0:-1;});setSub('Submit',true);};});
  if(ro)mark(i);}
 opts.addEventListener('keydown',function(e){if(!/Arrow(Up|Down|Left|Right)/.test(e.key))return;var bs=$$('.opt',opts),c=bs.indexOf(document.activeElement);if(c<0)return;e.preventDefault();var n=(c+(/Down|Right/.test(e.key)?1:bs.length-1))%bs.length;bs[n].focus();bs[n].click();});
 function mark(i){var q=Q[i],a=data.ans[i],ok=a===q.correct;$$('.opt',opts).forEach(function(b,j){b.setAttribute('aria-disabled','true');if(j===q.correct)b.classList.add('right');else if(j===a)b.classList.add('wrong');if(j===a)b.setAttribute('aria-checked','true');});
  fbk.className='fbk on '+(ok?'ok':'no');fbk.innerHTML='<b>'+(ok?'Correct.':'Incorrect.')+'</b>'+(ok?'':'<span class="w on">'+esc(q.ansK.t)+'</span> ')+P.spans(q.fbK,true);}
 function ask(i){data.qi=i;phase='wait';showQ(i,false);setSub('Submit',false);
  P.run(Q[i].qK,null,function(){phase='choose';P.setHint('Choose an answer, then select Submit.');var f=$('.opt',opts);if(f)f.focus({preventScroll:true});});}
 function summary(){var c=0;Q.forEach(function(q,i){if(data.ans[i]===q.correct)c++;});return c;}
 function lessonScore(){var all=0,tot=0;C.slides.forEach(function(sl,ix){if(sl.qs){var sd=P.st(ix).data;sl.qs.forEach(function(q,i){tot++;if(sd.ans&&sd.ans[i]===q.correct)all++;});}});return [all,tot];}
 function showScore(){var c=summary();body.style.display='none';fbk.className='fbk';sub.style.display='none';$('#qnum',el).textContent='Results';var ls=lessonScore();
  score.innerHTML=(isKC?'<div class="big"><b class="w on">'+ls[0]+' / '+ls[1]+'</b><span>Your lesson score: '+ls[0]+' of '+ls[1]+' questions correct.</span></div>':'<div class="big"><b class="w on">'+c+' / '+Q.length+'</b><span>'+esc(d.scoreK[c].t)+'</span></div>')+Q.map(function(q,i){var ok=data.ans[i]===q.correct;return '<div class="row">'+(ok?P.tick():'<span class="x" aria-hidden="true">\u2715</span>')+'<span><b>Question '+(i+1)+':</b> '+(ok?'Correct':'Incorrect')+'. Correct answer: '+L[q.correct]+'. '+esc(q.opts[q.correct])+'</span></div>';}).join('');score.classList.add('on');}
 sub.onclick=function(){if(sub.getAttribute('aria-disabled')==='true')return;
  if(phase==='choose'&&sel>-1){var i=data.qi,q=Q[i];data.ans[i]=sel;phase='fb';mark(i);dotsUI();var ok=sel===q.correct;P.pose(k,'kayla',ok?'calm':'worried');setSub('Submit',false);
   var list=[{k:ok?'res_ok':'res_no',t:C.clips[ok?'res_ok':'res_no']}].concat(ok?[]:[q.ansK]).concat(q.fbK);
   P.run(list,null,function(){P.pose(k,'kayla','think');if(i<Q.length-1){phase='next';setSub('Next question',true);sub.focus({preventScroll:true});P.setHint('Select Next question.');}
    else{phase='end';sub.style.display=isKC?'none':'';finish();}});}
  else if(phase==='next'){ask(data.qi+1);}};
 P.onBusy=function(){if(phase==='choose'&&sel>-1)setSub('Submit',true);else if(phase==='next')setSub('Next question',true);else setSub(sub.firstChild.textContent,false);};
 function finish(){if(isKC){P.pose(k,'kayla','calm');showScore();var dc=$('.donecard',el);dc.classList.add('on');dc.querySelector('.w').classList.add('on');
   var ls=lessonScore();P.SC.score(Math.round(ls[0]/ls[1]*100));P.complete(d,true);}
  else{showScore();P.pose(k,'kayla','calm');P.run([d.scoreK[summary()]],null,function(){P.complete(d);});}}
 if(s.done){showQ(Q.length-1,true);showScore();if(isKC){$('.donecard',el).classList.add('on');$('.w',$('.donecard',el)).classList.add('on');}return function(){};}
 return function(){P.intro(el,{open:d.open.concat(d.kaylaK?[d.kaylaK]:[]),intro:d.intro},[],function(){ask(0);},function(i,g){if(g.k===(d.kaylaK||{}).k)$('.bubble',el).classList.add('on');});};}
P.register('quiz',{render:function(el,s,d){return quiz(el,s,d,false);}});
P.register('kc',{render:function(el,s,d){var b=quiz(el,s,d,true);var orig=P.complete;return b;}});

/* ---------- Screen 9: Reality check (blocks 14 statement, 15 text, 16 gavel image) ---------- */
P.register('reality',{render:function(el,s,d){
 el.innerHTML='<div class="cv"><div class="stmt ci'+(s.done?' on':'')+'" data-i="-1"><p>'+d.statement.map(function(g){return esc(g.t);}).join(' ')+'</p></div>'+
  hdr(d,s,'Kayla takes a step back')+
  '<div class="rcards">'+d.items.map(function(it,j){return '<button class="rcard" data-label="Card '+(j+1)+' of '+d.items.length+'"><span class="fi"><span class="fa"><span class="big">'+(j+1)+'</span><small>'+P.icon('flip')+'Select to reveal</small></span><span class="fb" aria-live="polite">'+it.segs.map(function(g){return '<p>'+P.spans([g],!!s.heard[j])+'</p>';}).join('')+'</span></span><span class="st"></span></button>';}).join('')+'</div>'+
  '<div class="frame"><img src="'+d.img+'" alt="'+esc(d.alt)+'"></div>'+P.avatar('kayla','think','kayla')+'</div>';
 var btns=$$('.rcard',el),stmt=$('.stmt',el);
 /* statement (block 14) is read first, before the Reality check heading */
 var b=seqScreen(el,s,d,btns,{st:'.st',hint:'Select card 1 to reveal it.',txt:function(j){return d.items[j].segs.map(function(g){return g.t;}).join(' ');},
  open:function(j){btns[j].classList.add('opened');},keys:function(j){return d.items[j].segs;},seg:function(j,i,g){P.light(btns[j],g.k);},
  restore:function(){btns.forEach(function(x){x.classList.add('opened');});}});
 if(s.done)return b;
 return function(){P.run(d.open.concat(d.statement),function(i,g){if(g.k===d.statement[0].k)stmt.classList.add('on');},function(){
   var d2={open:[],intro:d.intro,kaylaK:null};var save=d.open;d.open=[];b();d.open=save;});};}});

/* ---------- Screen 10: Before you act (blocks 17-18) ---------- */
P.register('beforeact',{render:function(el,s,d){
 el.innerHTML='<div class="cv">'+hdr(d,s,'Kayla gets ready')+
  '<div class="card cklist" role="group" aria-label="Checklist">'+d.items.map(function(it,j){return '<button class="cki" role="checkbox" aria-checked="'+(s.heard[j]?'true':'false')+'" data-label="'+esc(it.segs.map(function(g){return g.t;}).join(' '))+'"><span class="box"></span><span>'+esc(it.segs.map(function(g){return g.t;}).join(' '))+'</span></button>';}).join('')+
  '<div class="ckfoot">'+kchip("Kayla's <b>checklist</b>")+'<span class="prog"><span id="ckn">0 of 3</span><i><b></b></i></span></div></div>'+
  '<div class="frame v1"><video src="assets/video/court-papers.mp4" poster="assets/video/court-papers-poster.jpg" muted loop playsinline autoplay aria-label="A person sorts and reads court papers at a desk"></video></div>'+
  '<div class="frame i1"><img src="'+d.imgs[0][0]+'" alt="'+esc(d.imgs[0][1])+'"></div><div class="frame i2"><img src="'+d.imgs[1][0]+'" alt="'+esc(d.imgs[1][1])+'"></div></div>';
 var btns=$$('.cki',el);
 function sync(){var n=0;btns.forEach(function(b,j){b.setAttribute('aria-checked',s.vis[j]?'true':'false');if(s.vis[j])n++;b.querySelector('.box').innerHTML=b.classList.contains('locked')?P.LOCK:(s.vis[j]?'\u2713':'');});
  $('#ckn',el).textContent=n+' of '+btns.length+' ticked';$('.prog b',el).style.width=(n/btns.length*100)+'%';}
 return seqScreen(el,s,d,btns,{hint:'Tick item 1 to begin.',open:function(){sync();},keys:function(j){return d.items[j].segs;},heard:sync,busy:sync,restore:sync});}});

/* ---------- Screen 11: Key Takeaways (block 19) ---------- */
P.register('takeaways',{render:function(el,s,d){
 el.innerHTML='<div class="cv">'+P.avatar('kayla',s.done?'calm':'think','kayla')+'<div class="bubble ci'+(s.done?' on':'')+'" data-i="-1">'+esc(d.kayla)+'</div>'+
  '<div class="board"><div class="bhd"><span class="eyb ci'+(s.done?' on':'')+'" data-i="0">Kayla\'s board</span><h2 class="h2 ci'+(s.done?' on':'')+'" data-i="0">'+esc(d.heading)+'</h2><p class="ins ci'+(s.done?' on':'')+'" data-i="1">'+P.icon('tap')+esc(d.instr)+'</p></div>'+
  d.items.map(function(it,j){return '<button class="note n'+j+'" data-label="Takeaway '+(j+1)+' of '+d.items.length+'"><span class="pin" aria-hidden="true"></span><span class="fi"><span class="fa"><span class="ic">'+P.icon(it.icon)+'</span>Takeaway '+(j+1)+'<small>'+P.icon('flip')+'Select to reveal</small></span><span class="fb" aria-live="polite"><span>'+P.spans(it.segs,!!s.heard[j])+'</span></span></span><span class="st"></span></button>';}).join('')+
  '<div class="polar"><span class="pin" aria-hidden="true"></span><video src="assets/video/hero-courthouse.mp4" poster="assets/video/hero-courthouse-poster.jpg" muted loop playsinline autoplay aria-label="A courthouse exterior on a sunny day"></video></div>'+
  '<div class="polar polar2"><span class="pin" aria-hidden="true"></span><img src="assets/img/takeaways-courtroom.jpg" alt="An empty courtroom with wooden benches and the judge\'s bench"></div></div></div>';
 var btns=$$('.note',el),k=$('.kayla',el);
 return seqScreen(el,s,d,btns,{st:'.st',hint:'Select Takeaway 1 to reveal it.',txt:function(j){return d.items[j].segs.map(function(g){return g.t;}).join(' ');},introSeg:function(i,g){if(g.k==='ky_kt')$('.bubble',el).classList.add('on');},
  open:function(j){btns[j].classList.add('opened');},keys:function(j){return d.items[j].segs;},seg:function(j,i,g){P.light(btns[j],g.k);},heard:function(j){if(j===btns.length-1)P.pose(k,'kayla','calm');},
  restore:function(){btns.forEach(function(x){x.classList.add('opened');});}});}});

/* ---------- Screen 12: Your next steps (block 20) ---------- */
P.register('nextsteps',{render:function(el,s,d){
 el.innerHTML='<div class="cv">'+P.avatar('kayla','calm','kayla')+'<div class="bubble ci'+(s.done?' on':'')+'" data-i="-1">'+esc(d.kayla)+'</div>'+hdr(d,s,"Kayla's plan")+
  '<ol class="stepl">'+d.items.map(function(it,j){return '<li><button class="stb" data-label="Step '+(j+1)+' of '+d.items.length+'"><span class="n"></span><span class="t">Step '+(j+1)+'</span></button></li>';}).join('')+'</ol>'+
  '<div class="card stdet"><div class="sim"><img src="'+d.img+'" alt="'+esc(d.alt)+'"></div><div class="stx" aria-live="polite"><p class="empty">Select Step 1 to reveal it.</p></div></div></div>';
 var btns=$$('.stb',el),tx=$('.stx',el);
 function sync(){btns.forEach(function(b,j){b.querySelector('.n').innerHTML=b.classList.contains('locked')?P.LOCK:(s.heard[j]?'\u2713':(j+1));});}
 function show(j,h){tx.innerHTML='<span class="eyb">Step '+(j+1)+' of '+d.items.length+'</span><h3>Step '+(j+1)+'</h3>'+d.items[j].segs.map(function(g){return '<p>'+P.spans([g],h)+'</p>';}).join('');}
 return seqScreen(el,s,d,btns,{hint:'Select Step 1 to begin.',introSeg:function(i,g){if(g.k==='ky_ns')$('.bubble',el).classList.add('on');},
  open:function(j){show(j,!!s.heard[j]);sync();},keys:function(j){return d.items[j].segs;},seg:function(j,i,g){P.light(tx,g.k);},heard:sync,busy:sync,
  restore:function(){show(d.items.length-1,true);curMark(btns,d.items.length-1);sync();}});}});

P.start();
})();
