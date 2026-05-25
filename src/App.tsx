/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AuthResponse, User, Role } from './types';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProjectUpload from './pages/ProjectUpload';
import AdminBoard from './pages/AdminBoard';
import Unauthorized from './pages/Unauthorized';
import Navbar from './components/layout/Navbar';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [auth, setAuth] = useState<AuthResponse | null>(() => {
    const saved = localStorage.getItem('dssc_auth');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentPath, setCurrentPath] = useState('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (auth) {
      localStorage.setItem('dssc_auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('dssc_auth');
    }
  }, [auth]);

  const handleAuthSuccess = (data: AuthResponse) => {
    setAuth(data);
    setIsRegistering(false);
    setCurrentPath('dashboard');
  };

  const handleLogout = () => {
    setAuth(null);
  };

  const renderContent = () => {
    if (!auth) return null;

    if (auth.user.role === Role.FACULTY && auth.user.approved === false) {
      return (
        <div className="flex-1 flex items-center justify-center min-h-[50vh] md:min-h-[60vh] py-12 px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl bg-brand-surface border border-brand-border/60 rounded-xl p-10 md:p-12 shadow-2xl text-center relative"
          >
            <h2 className="text-3xl font-serif text-white mb-6 leading-tight tracking-tight">
              Account Pending Approval
            </h2>
            <p className="text-sm text-gray-400 mb-8 leading-relaxed max-w-sm mx-auto">
              Your faculty account is currently awaiting approval from the administrator. Please check back later.
            </p>
            <button
              onClick={handleLogout}
              className="w-full py-3 bg-brand-accent hover:bg-brand-accent/90 text-black font-extrabold text-xs uppercase tracking-[0.2em] rounded transition-all active:scale-[0.99] shadow-lg shadow-brand-accent/25"
            >
              LOGOUT
            </button>
          </motion.div>
        </div>
      );
    }

    switch (currentPath) {
      case 'dashboard':
        return <Dashboard user={auth.user} token={auth.token} />;
      case 'upload':
        if (auth.user.role === Role.ADMIN || auth.user.role === Role.FACULTY) return <Unauthorized onBack={() => setCurrentPath('dashboard')} onLogout={handleLogout} />;
        return <ProjectUpload token={auth.token} onSuccess={() => setCurrentPath('dashboard')} />;
      case 'admin':
        if (auth.user.role !== Role.ADMIN) return <Unauthorized onBack={() => setCurrentPath('dashboard')} onLogout={handleLogout} />;
        return <AdminBoard token={auth.token} />;
      case 'unauthorized':
        return <Unauthorized onBack={() => setCurrentPath('dashboard')} onLogout={handleLogout} />;
      default:
        return <Dashboard user={auth.user} token={auth.token} />;
    }
  };

  if (!auth) {
    return isRegistering ? (
      <Register 
        onRegisterSuccess={handleAuthSuccess} 
        onBackToLogin={() => setIsRegistering(false)} 
      />
    ) : (
      <Login 
        onLoginSuccess={handleAuthSuccess} 
        onShowRegister={() => setIsRegistering(true)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg font-sans selection:bg-brand-accent selection:text-black">
      <Navbar 
        user={auth.user} 
        onLogout={handleLogout} 
        activePath={currentPath}
        onNavigate={setCurrentPath}
      />
      
      <main className="relative min-h-[calc(100vh-64px-64px)] flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] overflow-hidden z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:32px_32px]" />
      </div>

      <footer className="h-10 bg-brand-bg border-t border-brand-border flex items-center px-6 justify-between text-[10px] tracking-wider text-gray-600 uppercase z-10 shrink-0">
        <div className="flex space-x-6">
          <span>DSSC ENGINE V.4.2.1</span>
          <span className="hidden sm:inline">SECURE ARCHIVE ACTIVE</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-brand-accent/60">© 2026 RE-SYNTH ACADEMIC</span>
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
        </div>
      </footer>
    </div>
  );
}

