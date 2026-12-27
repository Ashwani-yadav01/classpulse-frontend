import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TeacherAuthProvider } from './context/TeacherAuthContext';
import { StudentAuthProvider } from './context/StudentAuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AppRoutes } from './router';
import './styles/global.css';

export function App() {
  // Prevent mouse-wheel scrolling from incrementing/decrementing focused number inputs anywhere in the app
  useEffect(() => {
    const handleWheel = () => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && active.type === 'number') {
        active.blur();
      }
    };
    document.addEventListener('wheel', handleWheel, { passive: true, capture: true });
    return () => document.removeEventListener('wheel', handleWheel, { capture: true });
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <TeacherAuthProvider>
          <StudentAuthProvider>
            <div className="app-container min-h-screen flex flex-col bg-background-primary w-full max-w-full overflow-x-hidden">
              <Navbar />
              <main className="main-content flex-1 w-full max-w-full pt-16 md:pt-20 pb-20 md:pb-8 overflow-x-hidden">
                <AppRoutes />
              </main>
              <Footer />
            </div>
          </StudentAuthProvider>
        </TeacherAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
