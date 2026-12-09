import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { configureAmplify } from './amplify.js';

const missing = configureAmplify();
const root = createRoot(document.getElementById('root'));

if (missing.length > 0) {
  root.render(
    <main style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Missing configuration</h1>
      <p>Set these variables (see .env.example) and rebuild:</p>
      <ul>
        {missing.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </main>,
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
