import React, { useState } from 'react';
import { Shield, UserPlus, Fingerprint, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { AuthResponse, Role } from '../types';
import { customFetch } from '../lib/mockFetch';

interface RegisterProps {
  onRegisterSuccess: (authData: AuthResponse) => void;
  onBackToLogin: () => void;
}

export default function Register({ onRegisterSuccess, onBackToLogin }: RegisterProps) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
    role: Role.STUDENT
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await customFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        onRegisterSuccess(data);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-accent/5 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-brand-accent/5 rounded-full blur-[120px]" />

      <div className="w-full max-w-md relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="p-10 border-b border-brand-border text-center relative">
            <button 
              onClick={onBackToLogin}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="w-14 h-14 bg-brand-accent rounded-xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-accent/20">
              <UserPlus className="text-black" size={28} />
            </div>
            <h1 className="text-3xl font-serif text-white tracking-tight">ENROLLMENT</h1>
            <p className="text-brand-accent/60 text-[10px] font-bold mt-2 uppercase tracking-[0.3em]">
              New Entity Registration
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-900/20 text-red-400 p-4 rounded border border-red-900/50 text-[11px] font-bold uppercase tracking-widest text-center"
              >
                {error}
              </motion.div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">Personnel Role</label>
                <div className="grid grid-cols-2 gap-4">
                  {[Role.STUDENT, Role.FACULTY].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setFormData({...formData, role: r})}
                      className={`py-2 rounded border text-[10px] font-bold uppercase tracking-widest transition-all ${
                        formData.role === r 
                          ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' 
                          : 'border-brand-border bg-brand-surface-light text-gray-600'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">Full Legal Identity</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full bg-brand-surface-light border border-brand-border rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-700"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">System Identifier</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className="w-full bg-brand-surface-light border border-brand-border rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-700"
                  placeholder="Choose username"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em]">Security Protocol</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-brand-surface-light border border-brand-border rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-700"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              disabled={isLoading}
              className="w-full py-4 bg-brand-accent text-black font-bold text-xs uppercase tracking-[0.2em] hover:bg-brand-accent/90 active:scale-[0.98] transition-all disabled:opacity-50 mt-4"
            >
              {isLoading ? 'Processing...' : 'Complete Enrollment'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
