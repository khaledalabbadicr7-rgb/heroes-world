const CACHE_NAME = 'heroes-world-v67';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './js/anime_puppet.js?v=12.19.0',
  './js/hero_3d_bridge.js?v=12.19.0',
  './js/hero_looks_3d.js?v=12.19.0',
  './js/enemy_looks_3d.js?v=12.19.0',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/skip_ai_emblem.png?v=12.17.0',
  './assets/bg_menu.jpg',
  './assets/arena_plains.jpg',
  './assets/arena_village.jpg',
  './assets/arena_desert.jpg',
  './assets/arena_ruins.jpg',
  './assets/arena_volcano.jpg',
  './assets/hero_lucy.png',
  './assets/hero_bousy.png',
  './assets/hero_lolita.png',
  './assets/hero_misa.png',
  './assets/hero_teoman.png',
  './assets/hero_bedromen.png',
  './assets/hero_noyan.png',
  './assets/hero_sezen.png',
  './assets/heads/head_lucy.png?v=7.5.0',
  './assets/heads/head_bousy.png?v=7.5.0',
  './assets/heads/head_lolita.png?v=7.5.0',
  './assets/heads/head_misa.png?v=7.5.0',
  './assets/heads/head_teoman.png?v=7.5.0',
  './assets/heads/head_bedromen.png?v=7.5.0',
  './assets/heads/head_noyan.png?v=7.5.0',
  './assets/heads/head_sezen.png?v=7.5.0',
  './assets/sprites/teoman_run.png?v=12.11.0',
  './assets/sprites/teoman_attack.png?v=12.11.0',
  './assets/sprites/teoman_kick.png?v=12.11.0',
  './assets/sprites/lucy_run.png?v=12.11.0',
  './assets/sprites/lucy_attack.png?v=12.11.0',
  './assets/sprites/bousy_run.png?v=12.11.0',
  './assets/sprites/bousy_attack.png?v=12.11.0',
  './assets/sprites/lolita_run.png?v=12.11.0',
  './assets/sprites/lolita_attack.png?v=12.11.0',
  './assets/sprites/misa_run.png?v=12.11.0',
  './assets/sprites/misa_attack.png?v=12.11.0',
  './assets/sprites/bedromen_run.png?v=12.11.0',
  './assets/sprites/bedromen_attack.png?v=12.11.0',
  './assets/sprites/noyan_run.png?v=12.11.0',
  './assets/sprites/noyan_attack.png?v=12.11.0',
  './assets/sprites/sezen_run.png?v=12.11.0',
  './assets/sprites/sezen_attack.png?v=12.11.0',
  './assets/sprites/monster_slime_walk.png?v=12.11.0',
  './assets/sprites/monster_boar_walk.png?v=12.11.0',
  './assets/sprites/monster_goblin_walk.png?v=12.11.0',
  './assets/sprites/monster_crow_walk.png?v=12.11.0',
  './assets/sprites/monster_bandit_walk.png?v=12.11.0',
  './assets/sprites/monster_skeleton_walk.png?v=12.11.0',
  './assets/sprites/monster_scorpion_walk.png?v=12.11.0',
  './assets/sprites/boss_ogre_walk.png?v=12.11.0',
  './assets/sprites/boss_ogre_attack.png?v=12.11.0',
  './assets/sprites/boss_warlord_walk.png?v=12.11.0',
  './assets/sprites/boss_warlord_attack.png?v=12.11.0',
  './assets/sprites/boss_scorpion_walk.png?v=12.11.0',
  './assets/sprites/boss_scorpion_attack.png?v=12.11.0',
  './assets/sprites/boss_colossus_walk.png?v=12.11.0',
  './assets/sprites/boss_colossus_attack.png?v=12.11.0',
  './assets/sprites/boss_dragon_walk.png?v=12.11.0',
  './assets/sprites/boss_dragon_attack.png?v=12.11.0',
  './assets/boss_ogre.png',
  './assets/boss_warlord.png',
  './assets/boss_scorpion.png',
  './assets/boss_colossus.png',
  './assets/boss_dragon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const uPath = new URL(e.request.url).pathname;
  const isCode = e.request.destination === 'document' || e.request.destination === 'script' || uPath.endsWith('.html') || uPath.endsWith('.js');
  if (isCode) {
    // Network-First so new game updates always appear immediately on phones!
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  } else {
    // Cache-First for heavy illustrated art assets
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('./index.html'))));
  }
});
