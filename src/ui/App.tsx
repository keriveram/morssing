import { Home } from './screens/Home';
import { Lesson } from './screens/Lesson';
import { Play } from './screens/Play';
import { Results } from './screens/Results';
import { Settings } from './screens/Settings';
import { Calibrate } from './screens/Calibrate';
import { ready, route, toast } from './state';

export function App() {
  if (!ready.value) return null;
  const r = route.value;
  return (
    <>
      {r.name === 'home' && <Home />}
      {r.name === 'lesson' && <Lesson levelNumber={r.level} />}
      {(r.name === 'play' || r.name === 'boss') && <Play key={r.level} levelNumber={r.level} />}
      {r.name === 'results' && <Results levelNumber={r.level} result={r.result} />}
      {r.name === 'settings' && <Settings />}
      {r.name === 'calibrate' && <Calibrate />}
      {(r.name === 'practice' || r.name === 'badges') && <Home />}
      {toast.value && (
        <div class="toast" role="status">
          {toast.value}
        </div>
      )}
    </>
  );
}
