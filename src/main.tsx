import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/globals.css';
import './sounds';
import App from './App';

history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
