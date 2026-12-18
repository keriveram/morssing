import { useEffect } from 'preact/hooks';
import { Home } from './screens/Home';
import { Lesson } from './screens/Lesson';
import { Play } from './screens/Play';
import { Results } from './screens/Results';
import { Settings } from './screens/Settings';
import { Calibrate } from './screens/Calibrate';
import { Boss } from './screens/Boss';
import { Badges } from './screens/Badges';
import { Practice } from './screens/Practice';
import { ready, route, toast, type Route } from './state';

export function App() {
  if (!ready.value) return null;
  const r = route.value;
  return (
    <>
      <RouteFocus name={r.name} />
      {renderRoute(r)}
      {toast.value && (
        <div class="toast" role="status">
          {toast.value}
        </div>
      )}
    </>
  );
}

/**
 * On every screen change, scroll to the top and move keyboard and screen reader
 * focus to the screen title, so the change of screen is announced.
 */
function RouteFocus({ name }: { name: string }) {
  useEffect(() => {
    window.scrollTo?.(0, 0);
    const title = document.querySelector<HTMLElement>('main h1, main h2');
    if (!title) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }, [name]);
  return null;
}

function renderRoute(r: Route) {
  return (
    <>
      {r.name === 'home' && <Home />}
      {r.name === 'lesson' && <Lesson levelNumber={r.level} />}
      {r.name === 'play' && <Play key={r.level} levelNumber={r.level} />}
      {r.name === 'boss' && <Boss key={r.level} levelNumber={r.level} />}
      {r.name === 'results' && <Results levelNumber={r.level} result={r.result} />}
      {r.name === 'settings' && <Settings />}
      {r.name === 'calibrate' && <Calibrate />}
      {r.name === 'badges' && <Badges />}
      {r.name === 'practice' && <Practice />}
    </>
  );
}
