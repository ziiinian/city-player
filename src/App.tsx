import React from 'react';
import AppRouter from './router/index';
import { ThemeProvider } from './providers/ThemeProvider';
import { Toaster } from 'sonner';

function App() {
  return (
    <ThemeProvider>
      <div className="App">
        <AppRouter />
        <Toaster 
          position="top-right"
          richColors
          closeButton
          duration={4000}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
