import { useState, useEffect } from 'react';
import { Shield, User as UserIcon, Settings, Lock, Fingerprint, Activity, Clock, Database, HardDrive, Terminal } from 'lucide-react';
import { User, Role, SystemLog } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { customFetch } from '../lib/mockFetch';

interface AdminBoardProps {
  token: string;
}

interface Stats {
  totalProjects: number;
  totalUsers: number;
  statusBreakdown: { pending: number; approved: number; rejected: number; };
  roleBreakdown: { students: number; faculty: number; };
}

export default function AdminBoard({ token }: AdminBoardProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'stats'>('users');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'users') {
        const res = await customFetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } else if (activeTab === 'logs') {
        const res = await customFetch('/api/admin/logs', { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();
        setLogs(Array.isArray(data) ? data : []);
      } else if (activeTab === 'stats') {
        const res = await customFetch('/api/admin/stats', { headers: { 'Authorization': `Bearer ${token}` } });
        setStats(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleApprove = async (userId: string, approved: boolean) => {
    try {
      const res = await customFetch(`/api/admin/users/${userId}/approve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ approved })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, approved } : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const res = await customFetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== userId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
      <div className="mb-14">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-brand-accent rounded flex items-center justify-center text-black shadow-lg shadow-brand-accent/20">
             <Shield size={18} />
          </div>
          <h2 className="text-4xl font-serif tracking-tight text-white uppercase flex items-center gap-6">
            Administrator Override
            <span className="text-[10px] bg-red-600/20 text-red-400 border border-red-900/50 px-3 py-1 rounded font-sans tracking-[0.2em] leading-none uppercase animate-pulse">L7-SECURED</span>
          </h2>
        </div>
        <p className="text-gray-500 text-sm font-medium italic">
           Centralized Policy Management & Security Enclave Control
        </p>

        <div className="flex gap-8 mt-10 border-b border-brand-border">
          {['users', 'logs', 'stats'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "text-[10px] font-bold uppercase tracking-widest pb-3 border-b-2 transition-all",
                activeTab === tab ? "border-brand-accent text-white" : "border-transparent text-gray-600 hover:text-gray-400"
              )}
            >
              {tab === 'users' && 'Personnel Registry'}
              {tab === 'logs' && 'Security Logs'}
              {tab === 'stats' && 'Analytics'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-9 flex flex-col gap-10">
          <AnimatePresence mode="wait">
            {activeTab === 'users' && (
              <motion.div 
                key="users"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-brand-surface border border-brand-border rounded-lg overflow-hidden shadow-xl"
              >
                <div className="p-8 border-b border-brand-border flex items-center justify-between">
                   <h3 className="font-serif italic text-white text-lg flex items-center gap-3">
                     <UserIcon size={16} className="text-brand-accent/60" /> Registry of Human Entities
                   </h3>
                </div>
                {isLoading ? (
                  <div className="p-20 text-center"><Activity className="mx-auto animate-spin text-brand-accent/20" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-black/20 text-[10px] uppercase tracking-widest text-gray-500">
                        <tr>
                          <th className="p-5">Hash</th>
                          <th className="p-5">Identity</th>
                          <th className="p-5">Access Level</th>
                          <th className="p-5">Approval State</th>
                          <th className="p-5">Control</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border">
                        {users.map(u => (
                          <tr key={u.id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="p-5 font-mono text-[10px] text-gray-700">#{u.id.slice(-6)}</td>
                            <td className="p-5 text-sm text-white font-serif">
                              {u.fullName} <span className="text-[10px] text-gray-600 font-mono">(@{u.username})</span>
                            </td>
                            <td className="p-5 uppercase text-[9px] font-bold tracking-widest text-brand-accent">{u.role}</td>
                            <td className="p-5 text-sm text-white">
                              {u.approved !== false ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest bg-green-950/25 text-green-400 border border-green-900/40 rounded">
                                  ● Approved
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest bg-yellow-950/25 text-yellow-400 border border-yellow-900/40 rounded animate-pulse">
                                  ○ Pending Approval
                                </span>
                              )}
                            </td>
                            <td className="p-5">
                              {u.role === Role.FACULTY ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleToggleApprove(u.id, u.approved === false)}
                                    className={cn(
                                      "px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-widest transition-all",
                                      u.approved !== false
                                        ? "bg-red-950/20 border border-red-900/40 text-red-400 hover:bg-red-900/50"
                                        : "bg-brand-accent text-black hover:bg-brand-accent/90"
                                    )}
                                  >
                                    {u.approved !== false ? 'Suspend' : 'Approve'}
                                  </button>
                                  {u.approved === false && (
                                    <button
                                      onClick={() => handleRejectUser(u.id)}
                                      className="px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-widest transition-all bg-red-950/20 border border-red-900/40 text-red-400 hover:bg-red-600 hover:text-white"
                                    >
                                      Reject
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-600 text-[10px] uppercase tracking-wider italic">No override required</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'logs' && (
              <motion.div 
                key="logs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-brand-surface border border-brand-border rounded-lg overflow-hidden shadow-xl"
              >
                <div className="p-8 border-b border-brand-border flex items-center justify-between">
                  <h3 className="font-serif italic text-white text-lg flex items-center gap-3">
                    <Terminal size={16} className="text-brand-accent/60" /> Operational Streams
                  </h3>
                </div>
                <div className="max-h-[600px] overflow-y-auto p-4 space-y-2 bg-black/40 font-mono text-[10px]">
                   {logs.map(log => (
                     <div key={log.id} className="flex gap-4 p-2 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all">
                       <span className="text-gray-700">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                       <span className={cn(
                         "font-bold",
                         log.level === 'ERROR' ? "text-red-500" : log.level === 'WARN' ? "text-yellow-500" : "text-green-500"
                       )}>{log.action}</span>
                       <span className="text-gray-500">{log.details}</span>
                     </div>
                   ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'stats' && stats && (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="bg-brand-surface border border-brand-border rounded-lg p-8">
                  <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Inflow Distributions</h4>
                  <div className="space-y-6">
                    {Object.entries(stats.statusBreakdown).map(([status, count]) => (
                      <div key={status} className="space-y-2">
                        <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest">
                          <span className="text-gray-400">{status}</span>
                          <span className="text-white">{count}</span>
                        </div>
                        <div className="h-1.5 bg-black/40 rounded-full overflow-hidden border border-brand-border">
                          <div className="h-full bg-brand-accent" style={{ width: `${((count as number) / stats.totalProjects) * 100 || 0}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-brand-surface border border-brand-border rounded-lg p-8">
                   <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Persistence Metrics</h4>
                   <div className="flex items-end gap-2 mb-2">
                      <span className="text-6xl font-serif text-white tracking-tighter">{stats.totalProjects}</span>
                      <span className="text-[10px] font-bold text-gray-600 mb-2 tracking-widest uppercase">Total Artifacts</span>
                   </div>
                   <div className="pt-6 border-t border-brand-border mt-6 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[9px] font-bold text-gray-600 uppercase mb-1">Faculty Active</p>
                        <p className="text-xl font-serif text-white">{stats.roleBreakdown.faculty}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-gray-600 uppercase mb-1">Student Entry</p>
                        <p className="text-xl font-serif text-white">{stats.roleBreakdown.students}</p>
                      </div>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-3 space-y-8">
           <div className="bg-brand-surface border border-brand-border rounded-lg p-6 relative overflow-hidden group">
              <div className="flex items-center justify-between mb-6">
                 <div className="w-10 h-10 bg-brand-bg rounded border border-brand-border flex items-center justify-center">
                    <Database size={18} className="text-brand-accent/60" />
                 </div>
                 <span className="text-[9px] font-bold text-green-500 uppercase tracking-[0.2em]">Stable</span>
              </div>
              <p className="text-4xl font-serif text-white mb-1">JSON</p>
              <p className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em]">Persistence Driver</p>
           </div>

           <div className="bg-brand-surface border border-brand-border rounded-lg p-6 relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                 <div className="w-10 h-10 bg-brand-bg rounded border border-brand-border flex items-center justify-center">
                    <HardDrive size={18} className="text-gray-600" />
                 </div>
                 <span className="text-[9px] font-bold text-gray-700 uppercase tracking-[0.2em]">Sectors</span>
              </div>
              <div className="space-y-4">
                 {[2026, 2025, 2024].map(y => (
                   <div key={y} className="flex items-center justify-between gap-4">
                     <span className="text-[10px] font-bold text-gray-500 uppercase">Sector {y}</span>
                     <div className="flex-1 h-1 bg-black/40 rounded-full border border-brand-border">
                        <div className="h-full bg-brand-accent/40" style={{ width: `${Math.random() * 80 + 20}%` }} />
                     </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-brand-surface-light border border-brand-border rounded-lg p-7 shadow-2xl relative overflow-hidden">
              <Fingerprint className="absolute -bottom-6 -right-6 text-white/2" size={120} />
              <div className="relative z-10 text-center">
                <p className="text-[10px] font-bold text-brand-accent/60 uppercase tracking-[0.3em] mb-4">Master Security</p>
                <button className="w-full py-3 bg-red-900/30 border border-red-900/50 text-red-400 text-[9px] font-bold uppercase tracking-widest hover:bg-red-900/50 transition-all">
                  Backup Enclave
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
