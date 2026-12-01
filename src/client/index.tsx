import {createRoot} from 'react-dom/client';
import { App } from './components/App/App';
import './index.css';

const createApp = () => {
  const root = document.getElementById('root');
  
  if (!root) {
    throw new Error('Root element not found');
  }

  const app = <App />;

  createRoot(root).render(app);
}

const init = () => {
  if ((document.readyState === 'interactive' && Boolean(document.body)) || document.readyState === 'complete') {
    createApp();
  } else {
    document.addEventListener('DOMContentLoaded', createApp);
  }
};

init();
