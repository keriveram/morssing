import { render } from 'preact';
import './ui/styles.css';
import { App } from './ui/App';
import { initState } from './ui/state';
import { audio } from './io/audio';

// Browsers only allow audio after a user gesture: unlock on the first touch or key.
const unlock = () => audio.unlock();
window.addEventListener('pointerdown', unlock, { passive: true });
window.addEventListener('keydown', unlock);

void initState();
render(<App />, document.getElementById('app')!);
