/* MELODIKA: keyboard sederhana dengan timbre reed/melodica. */
(function (L) {
  'use strict';
  var WHITE=[
    {id:'C4',label:'Do',freq:261.63,key:'a',color:'#ef4444'},{id:'D4',label:'Re',freq:293.66,key:'s',color:'#f97316'},
    {id:'E4',label:'Mi',freq:329.63,key:'d',color:'#fbbf24'},{id:'F4',label:'Fa',freq:349.23,key:'f',color:'#4ade80'},
    {id:'G4',label:'Sol',freq:392,key:'g',color:'#2dd4bf'},{id:'A4',label:'La',freq:440,key:'h',color:'#3b82f6'},
    {id:'B4',label:'Si',freq:493.88,key:'j',color:'#a855f7'},{id:'C5',label:'Do',freq:523.25,key:'k',color:'#ec4899'}
  ];
  function reed(ctx,dest,id){var n=WHITE.find(function(x){return x.id===id;});if(!n)return{release:function(){}};var t=ctx.currentTime,out=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2600;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.28,t+.025);var oscs=[];[[1,'sawtooth',.7],[2,'square',.12],[3,'sine',.08]].forEach(function(p){var o=ctx.createOscillator(),g=ctx.createGain();o.type=p[1];o.frequency.value=n.freq*p[0];g.gain.value=p[2];o.connect(g);g.connect(filter);o.start(t);oscs.push(o);});filter.connect(out);out.connect(dest);var released=false;return{release:function(){if(released)return;released=true;var now=ctx.currentTime;out.gain.cancelScheduledValues(now);out.gain.setTargetAtTime(.0001,now,.055);oscs.forEach(function(o){try{o.stop(now+.25);}catch(e){}});}};}
  L.instruments.register({id:'melodica',image:'assets/kid/melodika.svg',name:'Melodika Ceria',icon:'🎷',theme:'peach',image:'',chart:'piano',lanes:WHITE,keyHelp:'A–K',sound:reed,createController:function(host,o){return L.PianoKeyboard.create(host,{whiteKeys:WHITE,blackKeys:[],onNoteOn:function(n){o.onPlay(n.id);},onNoteOff:function(n){o.onStop(n.id);}});}});
})(window.Logipop = window.Logipop || {});
