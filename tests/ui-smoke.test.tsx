// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { App } from '../src/ui/App';
import { initState, navigate } from '../src/ui/state';

async function mount() {
  const root = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(root);
  await act(async () => {
    await initState();
    render(<App />, root);
  });
  return root;
}

describe('app smoke test', () => {
  it('renders the home screen with the board and level 1', async () => {
    const root = await mount();
    expect(root.querySelector('svg.board')).not.toBeNull();
    expect(root.querySelectorAll('.board .node')).toHaveLength(26);
    expect(root.textContent).toContain('Nivel 1');
  });

  it('opens a lesson and its first exercise', async () => {
    const root = await mount();
    await act(() => navigate({ name: 'lesson', level: 1 }));
    expect(root.textContent).toContain('Letras nuevas');
    await act(() => navigate({ name: 'play', level: 1 }));
    const exercise = root.querySelector('.option, .key, svg.board.interactive');
    expect(exercise).not.toBeNull();
  });
});

describe('phase 2 screens', () => {
  it('shows the settings and calibration screens', async () => {
    const root = await mount();
    await act(() => navigate({ name: 'settings' }));
    expect(root.querySelectorAll('input[type="range"]').length).toBeGreaterThanOrEqual(5);
    await act(() => navigate({ name: 'calibrate' }));
    expect(root.querySelector('.key')).not.toBeNull();
  });
});

describe('phase 3 screens', () => {
  it('shows a boss intro and the badges screen', async () => {
    const root = await mount();
    await act(() => navigate({ name: 'boss', level: 5 }));
    expect(root.textContent).toContain('Transmite la frase');
    await act(() => navigate({ name: 'badges' }));
    expect(root.querySelectorAll('.badge').length).toBeGreaterThan(5);
  });
});

describe('phase 4 screens', () => {
  it('translates text in free practice', async () => {
    const root = await mount();
    await act(() => navigate({ name: 'practice' }));
    expect(root.textContent).toContain('.... --- .-.. .- / -- ..- -. -.. ---');
  });
});
