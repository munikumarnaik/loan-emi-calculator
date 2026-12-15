import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LoanCalculator } from './components/LoanCalculator';
import './page.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main>
      <LoanCalculator />
    </main>
  </StrictMode>,
);
