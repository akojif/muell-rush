import { render } from 'preact';
import { App } from './app/App';
import { installAudioUnlock } from './game/audio';
import './styles/app.css';

const root = document.getElementById('app');
if (!root) throw new Error('#app missing');
installAudioUnlock();
render(<App />, root);
