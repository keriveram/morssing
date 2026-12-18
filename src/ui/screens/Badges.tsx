import { BADGES } from '../../core/badges';
import { liveStreak } from '../../core/streak';
import { TopBar } from '../components/TopBar';
import { progress } from '../state';

export function Badges() {
  const p = progress.value;
  const earned = BADGES.filter((b) => p.badges[b.id]).length;
  return (
    <main class="screen">
      <TopBar title="Insignias" />
      <div class="stats">
        <div>
          <strong>
            {earned}/{BADGES.length}
          </strong>
          <span>Insignias</span>
        </div>
        <div>
          <strong>{liveStreak(p.streak, new Date())}</strong>
          <span>Racha (días)</span>
        </div>
        <div>
          <strong>{p.streak.best}</strong>
          <span>Mejor racha</span>
        </div>
      </div>
      <ul class="badges" role="list" style={{ padding: 0, margin: 0, listStyle: 'none' }}>
        {BADGES.map((b) => {
          const date = p.badges[b.id];
          return (
            <li key={b.id} class={`card badge ${date ? '' : 'locked'}`}>
              <div class="icon" aria-hidden="true">
                {b.icon}
              </div>
              <h3>{b.name}</h3>
              <p>{b.description}</p>
              <p>{date ? `Ganada el ${date}` : 'Pendiente'}</p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
