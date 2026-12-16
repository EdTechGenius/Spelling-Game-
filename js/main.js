import { loadGame, hasStarted, requestPersistentStorage } from './store.js';
import { welcomeScreen, avatarScreen } from './screens/start.js';
import { worldsScreen, worldScreen, zoneScreen, listScreen, notebookScreen, shopScreen } from './screens/map.js';
import { learnScreen, practiseScreen, challengeScreen, checkScreen } from './screens/play.js';
import { reportScreen } from './screens/report.js';
import { villageScreen } from './screens/village.js';
import { introScreen } from './screens/intro.js';

let cleanup = null;
export function onLeave(fn) { cleanup = fn; }

export function go(path) {
  if (location.hash === '#' + path) route();
  else location.hash = path;
}

function route() {
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [page, a, b] = parts;
  // first visit: welcome, then make an explorer
  if (!hasStarted()) return page === 'avatar' ? avatarScreen(true) : welcomeScreen();

  switch (page) {
    case 'avatar': return avatarScreen(false);
    case 'report': return reportScreen();
    case 'world': return worldScreen(Number(a));
    case 'zone': return zoneScreen(a);
    case 'list': return listScreen(a, Number(b));
    case 'intro': return introScreen(a);
    case 'learn': return learnScreen(a);
    case 'practise': return practiseScreen(a, b);
    case 'challenge': return challengeScreen(a);
    case 'check': return checkScreen(a);
    case 'notebook': return notebookScreen();
    case 'shop': return shopScreen(Number(a));
    case 'village': return villageScreen(Number(a) || 4);
    default: return worldsScreen();
  }
}

window.addEventListener('hashchange', route);

loadGame();
requestPersistentStorage();
route();
