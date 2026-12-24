/* Halaman Beranda LogiPop — identitas brand dan jalur utama permainan. */
(function (L) {
  'use strict';
  L.router.register('/', {
    title:'Beranda', viewClass:'view--scene',
    render:function(root,ctx){
      root.innerHTML='<section class="home home--brand">'+
        '<div class="brand-mark" aria-label="LogiPop"><span class="brand-star">★</span><span class="brand-word">Logi<span>Pop</span></span></div>'+
        '<p class="brand-tagline">LET’S THINK AND PLAY!</p>'+
        '<div class="home-mascot" aria-hidden="true">⭐<span>♪</span></div>'+
        '<h1 class="title">Ayo Main Musik Bersama!</h1>'+
        '<p class="home-welcome">Belajar nada, temukan pola, dan bersenang-senang bersama Poppy!</p>'+
        '<button class="btn btn--primary btn--xl" type="button" data-start>▶ MULAI BERMAIN!</button>'+
        '<div class="shortcuts">'+
          '<button class="shortcut shortcut--green" type="button" data-action="profile"><span class="shortcut__icon">🧒</span><span>Profil</span></button>'+
          '<button class="shortcut shortcut--peach" type="button" data-action="mode"><span class="shortcut__icon">🥁</span><span>Pilih Mode</span></button>'+
          '<button class="shortcut shortcut--lilac" type="button" data-action="tutorial"><span class="shortcut__icon">📖</span><span>Tutorial</span></button>'+
        '</div>'+
        '<section class="home-songs"><h2>Lagu Favorit</h2><p>Pilih lagu dan langsung mulai belajar piano.</p><div class="home-songs__grid">'+
          L.songs.all().filter(function(song){return !!song.piano;}).slice(0,4).map(function(song){return '<button type="button" class="home-song" data-song="'+song.id+'"><span>'+song.emoji+'</span><b>'+song.title+'</b><small>▶ Mainkan</small></button>';}).join('')+
        '</div></section>'+
        '<p class="home-footnote">🎵 Main sambil belajar, satu nada setiap langkah!</p>'+ 
      '</section>';
      root.querySelector('[data-start]').addEventListener('click',function(){ctx.go('/mode');});
      root.querySelector('.shortcuts').addEventListener('click',function(e){var b=e.target.closest('[data-action]');if(!b)return;var a=b.dataset.action;if(a==='mode')ctx.go('/mode');else if(a==='profile')ctx.go('/profile');else if(a==='tutorial')ctx.go('/tutorial');});
      root.querySelector('.home-songs__grid').addEventListener('click',function(e){var b=e.target.closest('[data-song]');if(!b)return;L.state.set({mode:'learning',instrument:'piano',song:b.dataset.song});ctx.go('/play');});
    }
  });
})(window.Logipop = window.Logipop || {});
