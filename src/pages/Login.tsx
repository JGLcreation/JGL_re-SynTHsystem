import React, { useState } from 'react';
import { Shield, BookOpen, Fingerprint } from 'lucide-react';
import { motion } from 'motion/react';
import { AuthResponse } from '../types';
import { customFetch } from '../lib/mockFetch';

interface LoginProps {
  onLoginSuccess: (authData: AuthResponse) => void;
  onShowRegister: () => void;
}

export default function Login({ onLoginSuccess, onShowRegister }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await customFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Decorative Blur */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-accent/5 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-brand-accent/5 rounded-full blur-[120px]" />

      <div className="w-full max-w-md relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="p-10 border-b border-brand-border text-center relative">
            <div className="w-14 h-14 bg-brand-accent rounded-xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-accent/20">
              <Shield className="text-black" size={28} />
            </div>
            <h1 className="text-3xl font-serif text-white tracking-tight">RE-SYNTH</h1>
            <p className="text-brand-accent/60 text-[10px] font-bold mt-2 uppercase tracking-[0.3em]">
              Research Ingestion Engine
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-8">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-900/20 text-red-400 p-4 rounded border border-red-900/50 text-[11px] font-bold uppercase tracking-widest text-center"
              >
                {error}
              </motion.div>
            )}

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">
                  Personnel Identity
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-brand-surface-light border border-brand-border rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all font-medium placeholder:text-gray-700"
                  placeholder="ID Number / Username"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">
                  Security Protocol
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-brand-surface-light border border-brand-border rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all font-medium placeholder:text-gray-700"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              disabled={isLoading}
              className="w-full py-4 bg-brand-accent text-black font-bold text-xs uppercase tracking-[0.2em] hover:bg-brand-accent/90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Authorize Access'}
            </button>

            <div className="text-center pt-4 border-t border-brand-border">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                No access credentials?{' '}
                <button 
                  type="button" 
                  onClick={onShowRegister}
                  className="text-brand-accent hover:underline ml-1"
                >
                  Enroll Personnel
                </button>
              </p>
            </div>
          </form>
        </motion.div>

        {/* Demo Credentials */}
        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            { r: 'Admin', u: 'admin', p: 'admin123' },
            { r: 'Faculty', u: 'faculty1', p: 'faculty123' },
            { r: 'Student', u: 'student1', p: 'student123' }
          ].map(cred => (
            <div key={cred.r} className="bg-brand-surface border border-brand-border p-3 rounded text-[9px] font-mono text-gray-500">
               <p className="text-brand-accent/60 font-bold uppercase mb-1">{cred.r}</p>
               <p className="truncate">U: {cred.u}</p>
               <p className="truncate">P: {cred.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
