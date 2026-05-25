import { AlertTriangle, Home, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

interface UnauthorizedProps {
  onBack: () => void;
  onLogout: () => void;
}

export default function Unauthorized({ onBack, onLogout }: UnauthorizedProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-10 relative z-10">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8 p-6 bg-red-900/10 border border-red-900/30 rounded-full"
      >
        <AlertTriangle size={64} className="text-red-500 animate-pulse" />
      </motion.div>
      
      <h1 className="text-5xl font-serif text-white mb-4 tracking-tight">ACCESS DENIED</h1>
      <p className="text-gray-500 font-bold uppercase tracking-[0.4em] text-[10px] mb-8">Role authorization failure detected // Security breach logged</p>
      
      <div className="p-6 bg-brand-surface border border-brand-border rounded max-w-lg mb-10 italic">
        <p className="text-xs text-gray-400">
          "Your current identity hash does not possess the required L7-Override permissions for this sector. 
          This unauthorized attempt has been permanently recorded in the system logs.json archive."
        </p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={onBack}
          className="px-8 py-3 bg-brand-surface border border-brand-border text-white text-[10px] font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-black transition-all flex items-center gap-2"
        >
          <Home size={14} /> Return to Safety
        </button>
        <button
          onClick={onLogout}
          className="px-8 py-3 bg-red-900/20 border border-red-900/50 text-red-400 text-[10px] font-bold uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"
        >
          <LogOut size={14} /> Purge Identity
        </button>
      </div>
    </div>
  );
}
