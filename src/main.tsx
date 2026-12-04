import { render } from 'preact';
import { App } from './app/App';
import { installAudioUnlock } from './game/audio';
import { startAnalytics } from './analytics';
import { captureInstallPrompt } from './ui/install';
import './styles/app.css';

const root = document.getElementById('app');
if (!root) throw new Error('#app missing');
installAudioUnlock();
startAnalytics();
captureInstallPrompt();
render(<App />, root);
