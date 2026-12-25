/* XILOFON: delapan bilah nada dengan suara perkusi bernada. */
(function (L) {
  'use strict';
  var NOTES = [
    { id:'C4', label:'Do', freq:261.63, key:'a', color:'#ef5350' },
    { id:'D4', label:'Re', freq:293.66, key:'s', color:'#ff9800' },
    { id:'E4', label:'Mi', freq:329.63, key:'d', color:'#ffca28' },
    { id:'F4', label:'Fa', freq:349.23, key:'f', color:'#66bb6a' },
    { id:'G4', label:'Sol',freq:392.00, key:'g', color:'#26a69a' },
    { id:'A4', label:'La', freq:440.00, key:'h', color:'#42a5f5' },
    { id:'B4', label:'Si', freq:493.88, key:'j', color:'#7e57c2' },
    { id:'C5', label:'Do', freq:523.25, key:'k', color:'#ec407a' }
  ];
  function sound(ctx, dest, id) {
    var n = NOTES.find(function(x){ return x.id === id; }); if (!n) return { release:function(){} };
    var t=ctx.currentTime, o=ctx.createOscillator(), g=ctx.createGain(), f=ctx.createBiquadFilter();
    o.type='sine'; o.frequency.setValueAtTime(n.freq,t);
    f.type='lowpass'; f.frequency.value=4200;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.55,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+1.15);
    o.connect(f); f.connect(g); g.connect(dest); o.start(t); o.stop(t+1.2);
    return { release:function(){ var now=ctx.currentTime; try{g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0.0001,now,0.025);o.stop(now+0.12);}catch(e){} } };
  }
  L.instruments.register({
    id:'xylophone', name:'Xilofon Ceria', icon:'🎼', theme:'mint', image:'assets/images/xylophone.png', chart:'piano',
    lanes:NOTES, keyHelp:'A–K', sound:sound,
    createController:function(host, o){
      host.innerHTML='<div class="xylo-board" role="group" aria-label="Bilah xilofon">'+NOTES.map(function(n,i){return '<button type="button" class="xylo-bar" data-note="'+n.id+'" style="--bar:'+n.color+';--bar-h:'+(76+i*2)+'%" aria-label="'+n.label+'"><span>'+n.label+'</span><small>'+(n.key===' '?'SPASI':n.key.toUpperCase())+'</small></button>';}).join('')+'</div>';
      var board=host.firstChild, active=new Map(), down=new Set();
      function on(id,src){if(!id||active.has(src))return;active.set(src,id);var b=board.querySelector('[data-note="'+id+'"]');if(b)b.classList.add('is-active');o.onPlay(id);}
      function off(src){var id=active.get(src);if(!id)return;active.delete(src);if(Array.from(active.values()).indexOf(id)!==-1)return;   // masih ditahan jari / tombol lain
        var b=board.querySelector('[data-note="'+id+'"]');if(b)b.classList.remove('is-active');o.onStop(id);}
      function downPointer(e){var b=e.target.closest('[data-note]');if(!b)return;e.preventDefault();var src='p'+e.pointerId;on(b.dataset.note,src);}
      function upPointer(e){off('p'+e.pointerId);}
      function kd(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;var n=NOTES.find(function(x){return x.key===e.key.toLowerCase();});if(n&&n.key===' ')e.preventDefault();if(n&&!down.has(e.key)){down.add(e.key);on(n.id,'k'+e.key);}}
      function ku(e){down.delete(e.key);off('k'+e.key);}
      function releaseAll(){down.clear();Array.from(active.keys()).forEach(off);}   // pindah tab: keyup tidak datang
      window.addEventListener('blur',releaseAll);
      board.addEventListener('pointerdown',downPointer);window.addEventListener('pointerup',upPointer);window.addEventListener('pointercancel',upPointer);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
      return {setActive:function(id,on){var b=board.querySelector('[data-note="'+id+'"]');if(b)b.classList.toggle('is-active',on);},setTarget:function(id){board.querySelectorAll('[data-note]').forEach(function(b){b.classList.toggle('is-target',b.dataset.note===id);});},destroy:function(){window.removeEventListener('pointerup',upPointer);window.removeEventListener('pointercancel',upPointer);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',releaseAll);host.innerHTML='';}};
    }
  });
})(window.Logipop = window.Logipop || {});
