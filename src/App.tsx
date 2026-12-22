import React from 'react';
import { Toaster } from 'react-hot-toast';
import { Dashboard } from './components/Dashboard';

export const App: React.FC = () => {
  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0F1524',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#E7EAF3',
            borderRadius: '12px',
            fontSize: '14px',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: '#090D16' },
            duration: 3000,
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#090D16' },
            duration: 4000,
          },
          loading: {
            style: {
              background: '#0F1524',
              border: '1px solid rgba(139, 92, 246, 0.35)',
              color: '#E7EAF3',
            },
          },
        }}
      />
      <Dashboard />
    </>
  );
};

export default App;
