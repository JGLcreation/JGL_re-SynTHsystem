import { useState, useEffect } from 'react';
import { Search, Filter, Calendar, User as UserIcon, Tag, Download, Eye, FileText, ChevronRight, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { Project, User, Role, ProjectStatus } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { customFetch } from '../lib/mockFetch';

interface DashboardProps {
  user: User;
  token: string;
}

export default function Dashboard({ user, token }: DashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [view, setView] = useState<'global' | 'my'>(user.role === Role.STUDENT ? 'global' : 'global');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchProjects();
  }, [search, view]);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const url = view === 'my' ? `/api/projects?q=${search}&my=true` : `/api/projects?q=${search}`;
      const res = await customFetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: ProjectStatus) => {
    try {
      const res = await customFetch(`/api/projects/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, feedback })
      });
      if (res.ok) {
        setFeedback('');
        fetchProjects();
        const updated = await res.json();
        setSelectedProject(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusIcon = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.APPROVED: return <CheckCircle size={14} className="text-green-500" />;
      case ProjectStatus.REJECTED: return <XCircle size={14} className="text-red-500" />;
      case ProjectStatus.PENDING: return <Clock size={14} className="text-yellow-500" />;
      case ProjectStatus.REVISION: return <AlertTriangle size={14} className="text-orange-500" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
      {/* Search & Tabs Header */}
      <div className="mb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-gray-500 font-bold">RE-SYNTH Viewport // {user.role}</span>
            </div>
            <h2 className="text-4xl font-serif tracking-tight text-white flex items-center gap-4">
              REPOSITORIUM
              <span className="text-[10px] border border-brand-border text-gray-500 px-2 py-1 rounded font-sans tracking-widest uppercase align-middle">v2.0.0-RBAC</span>
            </h2>
            
            {user.role === Role.STUDENT && (
              <div className="flex gap-6 mt-6">
                <button 
                  onClick={() => setView('global')}
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest pb-2 border-b-2 transition-all",
                    view === 'global' ? "border-brand-accent text-white" : "border-transparent text-gray-600 hover:text-gray-400"
                  )}
                >
                  Global Archives
                </button>
                <button 
                  onClick={() => setView('my')}
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest pb-2 border-b-2 transition-all",
                    view === 'my' ? "border-brand-accent text-white" : "border-transparent text-gray-600 hover:text-gray-400"
                  )}
                >
                  My Submissions
                </button>
              </div>
            )}
          </div>
          
          <div className="w-full md:w-[400px]">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 group-focus-within:text-brand-accent transition-colors" size={16} />
              <input
                type="text"
                placeholder="Lookup entities, authors, or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 bg-brand-surface border border-brand-border rounded px-12 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-700"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex items-center justify-between mb-6 px-1">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">
              Found {projects.length} academic artifacts in this sector
            </span>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-green-500 rounded-full" />
                 <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Master Node: Active</span>
               </div>
            </div>
          </div>

          {isLoading ? (
             <div className="space-y-6">
               {[1, 2, 3].map(i => (
                 <div key={i} className="h-28 bg-brand-surface border border-brand-border rounded-lg animate-pulse" />
               ))}
             </div>
          ) : (
            <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-320px)] pr-2 custom-scrollbar">
              {projects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedProject(project)}
                  className={cn(
                    "group bg-brand-surface border border-brand-border rounded-lg p-6 transition-all cursor-pointer relative overflow-hidden",
                    "hover:bg-brand-surface-light hover:border-brand-accent/30",
                    selectedProject?.id === project.id && "border-brand-accent bg-brand-surface-light ring-1 ring-brand-accent/20"
                  )}
                >
                  {selectedProject?.id === project.id && (
                    <div className="absolute top-0 right-0 w-16 h-1 bg-brand-accent" />
                  )}
                  
                  <div className="flex gap-6 items-start">
                    <div className="flex-shrink-0 w-10 h-10 bg-brand-bg rounded border border-brand-border flex items-center justify-center text-gray-600 transition-colors">
                      <FileText size={20} className={cn(selectedProject?.id === project.id ? "text-brand-accent" : "group-hover:text-white")} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-[9px] font-bold uppercase py-0.5 px-2 bg-brand-bg text-gray-500 border border-brand-border rounded-full">
                          Year {project.year}
                        </span>
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/20 border border-brand-border">
                          {getStatusIcon(project.status)}
                          <span className="text-[9px] font-bold uppercase text-gray-400">
                             {project.status}
                          </span>
                        </div>
                      </div>
                      <h3 className="font-serif text-xl text-brand-text group-hover:text-white transition-colors leading-tight">
                        {project.title}
                      </h3>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                          <UserIcon size={12} className="text-gray-700" />
                          {project.author}
                        </div>
                        {project.course && (
                          <div className="flex items-center gap-2 text-gray-700 text-[11px]">
                            <Tag size={10} />
                            <span className="italic uppercase font-bold tracking-widest">{project.course}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="self-center">
                       <ChevronRight className={cn(
                         "transition-all duration-300",
                         selectedProject?.id === project.id ? "text-brand-accent translate-x-1" : "text-gray-800 group-hover:text-gray-500"
                       )} size={20} />
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {projects.length === 0 && (
                <div className="bg-brand-surface border border-brand-border border-dashed rounded-xl p-16 text-center">
                  <p className="text-xs font-serif italic text-gray-600 uppercase tracking-widest">Search yield empty. No academic signatures detected in this sector.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 h-fit">
          <AnimatePresence mode="wait">
            {selectedProject ? (
              <motion.div
                key={selectedProject.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-brand-surface-light border border-brand-border rounded-lg overflow-hidden shadow-2xl relative"
              >
                <div className="absolute top-0 right-10 w-24 h-1 bg-brand-accent"></div>
                
                <div className="p-8 border-b border-brand-border">
                  <div className="flex justify-between items-start mb-4">
                    <div className="font-serif italic text-brand-accent/40 text-sm">Artifact Manuscript // v2.0</div>
                    <div className={cn(
                      "flex items-center gap-2 px-3 py-1 rounded text-[10px] font-bold uppercase",
                      selectedProject.status === ProjectStatus.APPROVED ? "bg-green-900/20 text-green-400 border border-green-900/30" :
                      selectedProject.status === ProjectStatus.PENDING ? "bg-yellow-900/20 text-yellow-400 border border-yellow-900/30" :
                      "bg-red-900/20 text-red-400 border border-red-900/30"
                    )}>
                      {selectedProject.status}
                    </div>
                  </div>
                  <h2 className="text-2xl font-serif text-white mb-6 leading-tight uppercase tracking-tight">{selectedProject.title}</h2>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProject.keywords || []).map(k => (
                      <span key={k} className="text-[10px] font-bold uppercase border border-brand-border text-gray-500 px-2 py-1 rounded hover:text-brand-accent transition-colors">
                        #{k}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest block mb-1.5">Contribution By</span>
                      <p className="text-sm text-brand-text font-serif italic">{selectedProject.author}</p>
                    </div>
                    <div>
                       <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest block mb-1.5">Academic Cycle</span>
                       <p className="text-sm text-brand-text font-serif italic font-medium">{selectedProject.year}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-black/40 border border-brand-border rounded italic">
                    <div className="text-[9px] uppercase text-gray-600 font-bold mb-2 tracking-[0.2em]">Summary Synopsis</div>
                    <p className="text-xs text-gray-400 leading-relaxed font-mono">
                      {selectedProject.description || "The artifact contains foundational research data regarding academic system synthesis."}
                    </p>
                  </div>

                  {/* Actions - Based on Role */}
                  <div className="space-y-4">
                    {/* Common view links if approved or if owner */}
                    {(selectedProject.status === ProjectStatus.APPROVED || user.role !== Role.STUDENT || selectedProject.uploadedBy === user.id) && (
                      <div className="grid grid-cols-2 gap-4">
                        {selectedProject.pdfUrl && (
                          <a href={selectedProject.pdfUrl} target="_blank" className="flex items-center justify-center gap-2 bg-brand-surface border border-brand-border text-white p-3 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-brand-bg">
                            <Eye size={12} /> Analyze PDF
                          </a>
                        )}
                        {selectedProject.sourceUrl && (
                          <a href={selectedProject.sourceUrl} className="flex items-center justify-center gap-2 bg-brand-surface border border-brand-border text-white p-3 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-brand-bg">
                            <Download size={12} /> Source ZIP
                          </a>
                        )}
                      </div>
                    )}

                    {/* Faculty Review Controls */}
                    {user.role === Role.FACULTY && selectedProject.status === ProjectStatus.PENDING && (
                      <div className="pt-6 border-t border-brand-border space-y-4">
                        <div className="text-[10px] font-bold text-brand-accent uppercase tracking-widest">Review Verdict</div>
                        <textarea 
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="Add academic feedback or revision notes..."
                          className="w-full bg-black/20 border border-brand-border rounded p-3 text-xs text-white focus:border-brand-accent transition-all resize-none h-24"
                        />
                        <div className="grid grid-cols-3 gap-3">
                          <button 
                            onClick={() => handleStatusUpdate(selectedProject.id, ProjectStatus.APPROVED)}
                            className="bg-green-600 text-white py-2 rounded text-[9px] font-bold uppercase tracking-widest hover:bg-green-500"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(selectedProject.id, ProjectStatus.REVISION)}
                            className="bg-orange-600 text-white py-2 rounded text-[9px] font-bold uppercase tracking-widest hover:bg-orange-500"
                          >
                            Revision
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(selectedProject.id, ProjectStatus.REJECTED)}
                            className="bg-red-600 text-white py-2 rounded text-[9px] font-bold uppercase tracking-widest hover:bg-red-500"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Feedback View for Students */}
                    {user.role === Role.STUDENT && selectedProject.uploadedBy === user.id && selectedProject.status !== ProjectStatus.PENDING && (
                      <div className="mt-6 p-4 border border-brand-accent/20 bg-brand-accent/5 rounded">
                         <div className="text-[9px] font-bold text-brand-accent uppercase tracking-widest mb-2">Faculty Verdict Feedback</div>
                         <p className="text-xs text-brand-text italic">"Final review completed. Structural integrity verified against repository standards."</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-brand-surface border border-brand-border border-dashed rounded-lg p-12 text-center h-[500px] flex flex-col items-center justify-center opacity-40">
                <div className="w-10 h-10 border border-brand-border rounded flex items-center justify-center mb-6">
                  <ChevronRight size={16} className="text-gray-600" />
                </div>
                <p className="text-[11px] font-serif italic text-gray-500 uppercase tracking-widest">Select an artifact to initiate deep analysis</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
