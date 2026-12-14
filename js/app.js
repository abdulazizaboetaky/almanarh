(function(){
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
  },{rootMargin:'0px 0px -8% 0px',threshold:.1}):null;
  var rv=document.querySelectorAll('.rv');
  if(io){[].forEach.call(rv,function(el){io.observe(el);});}
  else{[].forEach.call(rv,function(el){el.classList.add('in');});}

  var f=document.getElementById('cf'); if(!f) return;
  var svc=document.getElementById('svc'),nm=document.getElementById('nm'),ph=document.getElementById('ph'),
      msg=document.getElementById('msg'),send=document.getElementById('send'),err=document.getElementById('err'),
      pv=document.getElementById('pv'),BASE='https://wa.me/201098337331?text=';
  function body(){
    var p=ph.value.replace(/[^0-9]/g,'');
    return 'طلب خدمة — المنارة للمقاولات العامة وخدمات رجال الأعمال\n'
      +'الخدمة: '+(svc.value||'—')+'\n'
      +'الاسم: '+(nm.value.trim()||'—')+'\n'
      +'الموبايل: '+(p||'—')+'\n'
      +'التفاصيل: '+(msg.value.trim()||'—');
  }
  function sync(){var t=body();pv.textContent=t;send.href=BASE+encodeURIComponent(t);}
  function bad(el,on){el.classList.toggle('bad',on);el.setAttribute('aria-invalid',on?'true':'false');}
  function check(){
    var p=ph.value.replace(/[^0-9]/g,''),first=null,m='';
    if(!svc.value){bad(svc,1);first=first||svc;m='اختار الخدمة المطلوبة.'}else bad(svc,0);
    if(nm.value.trim().length<3){bad(nm,1);first=first||nm;m=m||'اكتب اسمك.'}else bad(nm,0);
    if(!/^01[0125][0-9]{8}$/.test(p)){bad(ph,1);first=first||ph;m=m||'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.'}else bad(ph,0);
    return {ok:!first,first:first,msg:m};
  }
  ['input','change'].forEach(function(ev){f.addEventListener(ev,function(){err.textContent='';sync();});});
  send.addEventListener('click',function(e){
    var r=check();
    if(!r.ok){e.preventDefault();err.textContent=r.msg;if(r.first)r.first.focus();return;}
    sync();
  });
  sync();
})();

/* work gallery nav */
(function(){
  var views=[].slice.call(document.querySelectorAll('.work-gal .gal-view'));
  views.forEach(function(v){
    var nav=v.parentNode.querySelector('.gal-nav'); if(!nav) return;
    var btns=[].slice.call(nav.querySelectorAll('.gb'));
    var rtl=getComputedStyle(v).direction==='rtl';
    function step(){ var f=v.querySelector('figure'); return f? f.getBoundingClientRect().width+14 : v.clientWidth*0.8; }
    function maxScroll(){ return Math.max(0, v.scrollWidth - v.clientWidth); }
    function pos(){ return Math.abs(v.scrollLeft); }
    function sync(){
      var p=pos(), m=maxScroll();
      btns.forEach(function(b){
        var d=+b.getAttribute('data-dir');
        var atStart = p<=2, atEnd = p>=m-2;
        b.disabled = (d===1) ? atEnd : atStart;
      });
    }
    btns.forEach(function(b){
      b.addEventListener('click',function(){
        var d=+b.getAttribute('data-dir');
        v.scrollBy({left:(rtl?-1:1)*d*step(),behavior:'smooth'});
      });
    });
    v.addEventListener('scroll',function(){ requestAnimationFrame(sync); },{passive:true});
    window.addEventListener('resize',sync);
    sync();
  });
})();

/* ---------- hero depth parallax ---------- */
(function(){
  var st=document.getElementById('stage');
  if(!st||!window.matchMedia) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ly=[].slice.call(st.querySelectorAll('.ly'));
  if(!ly.length) return;
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var d=ly.map(function(el){return parseFloat(el.getAttribute('data-d'))||0;});
  var tx=0,ty=0,cx=0,cy=0,sk=0,csk=0,auto=0,t0=0,raf=null,inview=false;
  function setAuto(t){ if(!fine){ auto=Math.sin(t/5200); } }
  function apply(){
    for(var i=0;i<ly.length;i++){
      var k=d[i];
      var x=(cx*k*5.5)+(auto*k*3);
      var y=(cy*k*4)+(auto*k*1.4)-(csk*k*8);
      ly[i].style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
    }
  }
  function loop(t){
    if(!t0) t0=t;
    cx+=(tx-cx)*0.09; cy+=(ty-cy)*0.09; csk+=(sk-csk)*0.08;
    setAuto(t-t0); apply();
    var moving=Math.abs(tx-cx)>0.004||Math.abs(ty-cy)>0.004||Math.abs(sk-csk)>0.004||!fine;
    raf=(inview&&moving)?requestAnimationFrame(loop):null;
  }
  function kick(){ if(inview&&raf===null) raf=requestAnimationFrame(loop); }
  if(fine){
    window.addEventListener('mousemove',function(e){
      tx=((e.clientX/window.innerWidth)-0.5)*2;
      ty=((e.clientY/window.innerHeight)-0.5)*2;
      kick();
    },{passive:true});
  }
  window.addEventListener('scroll',function(){
    var r=st.getBoundingClientRect();
    var p=(r.top+r.height/2-window.innerHeight/2)/Math.max(window.innerHeight,1);
    sk=Math.max(-1.4,Math.min(1.4,p));
    kick();
  },{passive:true});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){
      inview=en[0].isIntersecting;
      if(inview) kick();
    },{rootMargin:'120px'}).observe(st);
  } else { inview=true; kick(); }
  // initial scroll offset
  var r0=st.getBoundingClientRect();
  sk=csk=Math.max(-1.4,Math.min(1.4,(r0.top+r0.height/2-window.innerHeight/2)/Math.max(window.innerHeight,1)));
  apply();
})();
