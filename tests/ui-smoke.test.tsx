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

  it('opens a lesson and a recognize exercise', async () => {
    const root = await mount();
    await act(() => navigate({ name: 'lesson', level: 1 }));
    expect(root.textContent).toContain('Letras nuevas');
    await act(() => navigate({ name: 'play', level: 1 }));
    expect(root.querySelectorAll('.option').length).toBeGreaterThanOrEqual(2);
  });
});
