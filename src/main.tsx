import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@/styles/index.css';
import '@/styles/editorial.css';
import '@/styles/portfolio.css';
import '@/styles/selected-work.css';
import '@/styles/home-showcase.css';
import '@/styles/summit.css';
import '@/styles/footer.css';
import '@/styles/blogs.css';
import '@/styles/pages.css';
import '@/styles/hero.css';
import '@/styles/expertise.css';
import { App } from './App';

const root = document.getElementById('root')!;
const application = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (root.hasAttribute('data-prerendered')) hydrateRoot(root, application);
else createRoot(root).render(application);
