import { LogOut, BookOpen, Upload, Shield, User as UserIcon, Bell, Database } from 'lucide-react';
import { User, Role } from '../../types';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  activePath: string;
  onNavigate: (path: string) => void;
}

export default function Navbar({ user, onLogout, activePath, onNavigate }: NavbarProps) {
  if (!user) return null;

  const navItems = [
    { name: 'Repository', path: 'dashboard', icon: BookOpen, roles: [Role.STUDENT, Role.FACULTY, Role.ADMIN] },
    { name: 'Upload', path: 'upload', icon: Upload, roles: [Role.STUDENT] },
    { name: 'Enclave', path: 'admin', icon: Shield, roles: [Role.ADMIN] },
  ];

  const filteredItems = navItems.filter(item => {
    if (user.role === Role.FACULTY && user.approved === false) {
      return item.path === 'dashboard';
    }
    return item.roles.includes(user.role);
  });

  return (
    <nav className="bg-brand-surface border-b border-brand-border sticky top-0 z-50 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between h-full items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-8 h-8 bg-brand-accent rounded flex items-center justify-center text-black font-bold text-lg shadow-lg shadow-brand-accent/20">
              Σ
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg tracking-tight text-white leading-none">RE-SYNTH</span>
              <span className="text-[9px] text-brand-accent/80 uppercase font-sans tracking-[0.2em]">Academic Repository</span>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-1">
            {filteredItems.map((item) => (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={cn(
                  "px-4 py-1.5 rounded text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 transition-all",
                  activePath === item.path
                    ? "bg-brand-accent text-black"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={12} />
                {item.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-4 border-r border-brand-border pr-6">
               <button className="text-gray-600 hover:text-brand-accent transition-colors relative group">
                  <Bell size={16} />
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-brand-accent rounded-full" />
                  <div className="absolute top-full right-0 mt-4 px-3 py-1.5 bg-brand-surface border border-brand-border rounded text-[9px] text-gray-500 font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap">
                    Active Streams: 04
                  </div>
               </button>
               {user.role === Role.ADMIN && (
                 <div className="flex items-center gap-2 text-red-500/60 font-mono text-[9px] border border-red-900/30 px-2 py-0.5 rounded bg-red-900/5">
                   <Database size={10} />
                   <span>SECURED_STORAGE</span>
                 </div>
               )}
            </div>

            <div className="hidden md:flex flex-col items-end">
              <span className="text-[11px] font-bold text-white tracking-wide">{user.fullName}</span>
              <span className="text-[9px] text-brand-accent/60 uppercase tracking-widest">{user.role}</span>
            </div>
            
            <button
              onClick={onLogout}
              className="w-8 h-8 rounded-full border border-brand-border bg-brand-surface-light flex items-center justify-center text-gray-500 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
