// "My progress report" — one tidy page that students screenshot and send to their teacher.
import { h, mount } from '../ui.js';
import { profile, zone as zoneProgress, notebookAll, misspellings } from '../store.js';
import { WORLDS, findZone } from '../worlds.js';
import { avatarThumbnail, DEFAULT_AVATAR } from '../avatar.js';
import { zonesOpen } from '../calendar.js';
import { currentEra } from '../village.js';
import { VILLAGES } from './village.js';
import { topBar } from './map.js';
import { go } from '../main.js';

export function reportScreen() {
  const p = profile();
  const w = WORLDS[p.year] || WORLDS[4];
  const now = new Date();
  const dateText = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeText = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const notebook = notebookAll();
  const mastered = notebook.filter((e) => e.status === 'mastered');
  const tricky = notebook.filter((e) => e.status === 'tricky');
  const zonesDone = w.zones.filter((z) => zoneProgress(z.key).stars > 0).length;
  const stars = w.zones.reduce((n, z) => n + zoneProgress(z.key).stars, 0);
  const open = zonesOpen();
  const village = VILLAGES[p.year];
  const owned = p.owned || [];
  const built = village ? village.buildings.filter((b) => owned.includes(b.id)).length : 0;
  const era = village ? village.eras[currentEra(village, owned)] : null;

  // misspellings from the last 14 days, grouped by word (newest first)
  const since = Date.now() - 14 * 86400000;
  const recent = new Map();
  for (const m of [...misspellings()].reverse()) {
    if (new Date(m.at).getTime() < since) continue;
    const e = recent.get(m.word) || { word: m.word, typed: [], count: 0 };
    e.count++;
    if (!e.typed.includes(m.typed) && e.typed.length < 2) e.typed.push(m.typed);
    recent.set(m.word, e);
  }
  const recentList = [...recent.values()];

  const tile = (icon, value, label) => h('div', { class: 'rp-tile' }, h('span', { class: 'rp-icon' }, icon), h('b', {}, value), h('small', {}, label));
  const chips = (list, cls, max) => list.length
    ? h('div', { class: 'rp-chips' }, list.slice(0, max).map((e) => h('span', { class: `rp-chip ${cls}` }, e.word)),
      list.length > max ? h('span', { class: 'rp-more' }, `+${list.length - max} more`) : null)
    : h('p', { class: 'rp-empty' }, cls === 'mastered' ? 'None yet' : 'None — brilliant!');

  mount(topBar(h('div', { class: 'crumb' }, h('button', { class: 'btn btn-small btn-ghost', onclick: () => go('/') }, '◀ Worlds'))),
    h('main', { class: 'page report' },
      h('div', { class: 'rp-head' },
        h('img', { src: avatarThumbnail({ ...DEFAULT_AVATAR, ...(p.avatar || {}) }, 120), alt: '' }),
        h('div', { class: 'rp-who' },
          h('div', { class: 'rp-title' }, '📋 Spelling progress report'),
          h('h2', {}, p.name || 'Explorer'),
          h('div', { class: 'muted' }, `Year ${p.year} · ${w.icon} ${w.name}`)),
        h('div', { class: 'rp-date' }, h('b', {}, dateText), h('span', {}, timeText))),

      h('div', { class: 'rp-tiles' },
        tile('⭐', `${stars} / 54`, 'stars'),
        tile('🗺️', `${zonesDone} / ${open}`, 'open zones passed'),
        tile('📓', mastered.length, 'words in notebook'),
        tile('🔧', tricky.length, 'tricky words'),
        tile('💎', p.gems, 'gems'),
        village && tile(village.icon, `${built} / ${village.buildings.length}`, `${village.title.replace('My ', '')} built${era ? ` · ${era.name}` : ''}`)),

      h('div', { class: 'rp-zones' }, w.zones.map((z) => {
        const s = zoneProgress(z.key).stars;
        const isOpen = z.num <= open;
        return h('div', { class: `rp-zone ${isOpen ? '' : 'locked'} ${z.num === open ? 'week' : ''} ${s ? 'got' : ''}`, title: `${z.name} — ${z.title}` },
          h('b', {}, z.num), h('small', {}, z.title), h('span', {}, isOpen ? '★'.repeat(s) + '☆'.repeat(3 - s) : '🔒'));
      })),

      h('div', { class: 'rp-cols' },
        h('section', {}, h('h3', {}, `📓 Words I can spell (${mastered.length})`), chips(mastered, 'mastered', 36)),
        h('section', {}, h('h3', {}, `🔧 Tricky words (${tricky.length})`), chips(tricky, 'tricky', 24)),
        h('section', { class: 'rp-wide' }, h('h3', {}, `✏️ Words I misspelt in the last 14 days (${recentList.length})`),
          recentList.length ? h('div', { class: 'rp-miss' }, recentList.slice(0, 16).map((e) =>
            h('div', { class: 'rp-miss-row' }, h('b', {}, e.word), h('span', { class: 'muted' }, ` I wrote: ${e.typed.map((t) => `“${t}”`).join(', ')}`),
              e.count > 1 ? h('span', { class: 'rp-count' }, `×${e.count}`) : null)),
          recentList.length > 16 ? h('span', { class: 'rp-more' }, `+${recentList.length - 16} more`) : null)
            : h('p', { class: 'rp-empty' }, 'No misspellings — amazing!'))),

      h('p', { class: 'rp-tip' }, '📸 To send this to your teacher, take a screenshot: press the top button and the volume-up button at the same time.'),
    ));
  void findZone;
}
