import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { applyTheme } from './theme';

applyTheme();

const render = () => createRoot(document.getElementById('root')!).render(<App />);

if (import.meta.env.DEV) void import('./dev/debug').then(render);
else render();
