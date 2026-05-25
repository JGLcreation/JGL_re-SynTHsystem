import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Check, AlertCircle, X, ChevronRight, BookOpen, Code, File as FileIcon, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { customFetch } from '../lib/mockFetch';

interface ProjectUploadProps {
  token: string;
  onSuccess: () => void;
}

export default function ProjectUpload({ token, onSuccess }: ProjectUploadProps) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    year: new Date().getFullYear().toString(),
    course: 'BSIT',
    keywords: '',
    description: ''
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [faculties, setFaculties] = useState<{ id: string; fullName: string; username: string }[]>([]);
  const [selectedFaculty, setSelectedFaculty] = useState<{ id: string; fullName: string } | null>(null);
  const [facultySearch, setFacultySearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const sourceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const res = await customFetch('/api/faculty', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setFaculties(data);
        }
      } catch (err) {
        console.error('Failed to load faculties:', err);
      }
    };
    fetchFaculties();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) return setError('Manuscript PDF is required');
    
    setIsLoading(true);
    setError('');

    const keywordsArray = formData.keywords.split(',').map(k => k.trim()).filter(k => k);
    
    const body = new FormData();
    body.append('title', formData.title);
    body.append('author', formData.author);
    body.append('year', formData.year);
    body.append('course', formData.course);
    body.append('description', formData.description);
    body.append('keywords', JSON.stringify(keywordsArray));
    if (selectedFaculty) {
      body.append('advisorId', selectedFaculty.id);
    }
    body.append('pdf', pdfFile);
    if (sourceFile) body.append('source', sourceFile);

    try {
      const res = await customFetch('/api/projects', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body
      });

      if (res.ok) {
        setIsSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        const data = await res.json();
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredFaculties = faculties.filter(f => 
    f.fullName.toLowerCase().includes(facultySearch.toLowerCase()) ||
    f.username.toLowerCase().includes(facultySearch.toLowerCase())
  );

  if (isSuccess) {
    return (
      <div className="max-w-xl mx-auto py-32 px-4 text-center relative z-10">
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="w-20 h-20 bg-brand-accent rounded-full flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-brand-accent/20"
        >
          <Check className="text-black" size={32} />
        </motion.div>
        <h2 className="text-4xl font-serif text-white uppercase tracking-tight mb-4">INGESTION COMPLETE</h2>
        <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-[10px]">Updating Central Registry Index...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
      <div className="mb-14">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-brand-accent rounded flex items-center justify-center text-black shadow-lg shadow-brand-accent/20">
             <Upload size={18} />
          </div>
          <h2 className="text-4xl font-serif tracking-tight text-white uppercase">Artifact Submission</h2>
        </div>
        <p className="text-gray-500 text-sm font-medium italic">
           Systematic integration of academic metadata into the RE-SYNTH secure enclave
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-10">
           {error && (
             <div className="bg-red-900/10 border border-red-900/30 text-red-400 p-5 rounded flex items-center gap-4">
               <AlertCircle size={20} />
               <span className="text-[10px] font-bold uppercase tracking-widest">{error}</span>
             </div>
           )}

           <div className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Document Title</label>
                   <input
                     required
                     value={formData.title}
                     onChange={e => setFormData({...formData, title: e.target.value})}
                     className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-800"
                     placeholder="Title of research artifact..."
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Primary Contributor</label>
                   <input
                     required
                     value={formData.author}
                     onChange={e => setFormData({...formData, author: e.target.value})}
                     className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-800"
                     placeholder="Identity identifier..."
                   />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Academic Cycle</label>
                   <div className="relative">
                     <select
                       value={formData.year}
                       onChange={e => setFormData({...formData, year: e.target.value})}
                       className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all appearance-none cursor-pointer"
                     >
                       {[2026, 2025, 2024, 2023, 2022].map(y => (
                         <option key={y} value={y}>{y}</option>
                       ))}
                     </select>
                     <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-700 pointer-events-none" size={14} />
                   </div>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Course Code</label>
                   <div className="relative">
                     <select
                       value={formData.course}
                       onChange={e => setFormData({...formData, course: e.target.value})}
                       className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all appearance-none cursor-pointer"
                     >
                       {['BSIT', 'BSCS', 'BSIS', 'ACT'].map(c => (
                         <option key={c} value={c}>{c}</option>
                       ))}
                     </select>
                     <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-700 pointer-events-none" size={14} />
                   </div>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Semantic Keywords</label>
                   <input
                     value={formData.keywords}
                     onChange={e => setFormData({...formData, keywords: e.target.value})}
                     className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-800"
                     placeholder="RBAC, Security, Neural..."
                   />
                </div>
             </div>

             <div className="space-y-2">
              <div className="space-y-2 relative">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Target Faculty Reviewer // Advisor</label>
                {selectedFaculty ? (
                  <div className="flex items-center justify-between bg-brand-accent/5 border border-brand-accent/30 rounded px-5 py-3 text-sm text-white">
                    <div className="flex items-center gap-3">
                      <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-pulse" />
                      <span className="font-serif italic text-brand-accent">{selectedFaculty.fullName}</span>
                      <span className="text-[10px] text-gray-400 font-mono uppercase">Assigned reviewer</span>
                    </div>
                    <button 
                      type="button"
                      onClick={() => {
                        setSelectedFaculty(null);
                        setFacultySearch('');
                      }}
                      className="text-gray-500 hover:text-white transition-colors p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="text"
                      value={facultySearch}
                      onChange={e => {
                        setFacultySearch(e.target.value);
                        setShowDropdown(true);
                      }}
                      onFocus={() => setShowDropdown(true)}
                      className="w-full bg-brand-surface border border-brand-border rounded px-5 py-3 pl-11 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-800"
                      placeholder="Search approved faculty to review this project..."
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700" size={16} />
                    {showDropdown && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                        <div className="absolute left-0 right-0 mt-2 bg-brand-surface border border-brand-border rounded shadow-2xl z-20 max-h-48 overflow-y-auto divide-y divide-brand-border/40 custom-scrollbar">
                          {filteredFaculties.length > 0 ? (
                            filteredFaculties.map(f => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                  setSelectedFaculty(f);
                                  setShowDropdown(false);
                                }}
                                className="w-full text-left px-5 py-3 text-xs text-gray-300 hover:bg-brand-accent/5 hover:text-brand-accent transition-colors flex justify-between items-center"
                              >
                                <span>{f.fullName}</span>
                                <span className="text-[9px] font-mono text-gray-600">@{f.username}</span>
                              </button>
                            ))
                          ) : (
                            <div className="px-5 py-3 text-xs text-gray-600 italic text-center">No approved faculty matches found</div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Research Synopsis</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-brand-surface border border-brand-border rounded p-5 text-sm text-white focus:outline-none focus:border-brand-accent transition-all placeholder:text-gray-800 resize-none"
                  placeholder="Summarize structural findings..."
                />
             </div>
           </div>

           <button
             disabled={isLoading}
             className="w-full py-4 bg-brand-accent text-black font-extrabold text-[11px] uppercase tracking-[0.3em] hover:bg-brand-accent/90 transition-all shadow-xl shadow-brand-accent/10 active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed"
           >
              {isLoading ? 'Processing Ingestion...' : 'Commit Sequence'}
           </button>
        </form>

        <div className="lg:col-span-5 space-y-8">
           {/* PDF Artifact */}
           <div className="bg-brand-surface border border-brand-border rounded p-8 relative overflow-hidden">
              <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-6 block">Manuscript PDF Artifact</span>
              <div 
                onClick={() => pdfInputRef.current?.click()}
                className={cn(
                  "border border-dashed rounded flex flex-col items-center justify-center p-10 text-center cursor-pointer transition-all",
                  pdfFile ? "border-brand-accent bg-brand-accent/5" : "border-gray-800 hover:border-gray-600 hover:bg-white/2"
                )}
              >
                <input type="file" className="hidden" ref={pdfInputRef} accept=".pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
                {pdfFile ? (
                  <div className="flex items-center gap-4">
                    <FileText className="text-brand-accent" size={24} />
                    <span className="text-xs text-white truncate max-w-[200px]">{pdfFile.name}</span>
                    <button onClick={(e) => { e.stopPropagation(); setPdfFile(null); }} className="text-red-500 hover:text-red-400"><X size={16} /></button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <FileIcon className="text-gray-700 mx-auto" size={24} />
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Upload PDF Manuscript</p>
                  </div>
                )}
              </div>
           </div>

           {/* Source Artifact */}
           <div className="bg-brand-surface border border-brand-border rounded p-8 relative overflow-hidden">
              <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-6 block">Source Code Artifact (ZIP)</span>
              <div 
                onClick={() => sourceInputRef.current?.click()}
                className={cn(
                  "border border-dashed rounded flex flex-col items-center justify-center p-10 text-center cursor-pointer transition-all",
                  sourceFile ? "border-brand-accent bg-brand-accent/5" : "border-gray-800 hover:border-gray-600 hover:bg-white/2"
                )}
              >
                <input type="file" className="hidden" ref={sourceInputRef} accept=".zip,.rar,.7z" onChange={(e) => setSourceFile(e.target.files?.[0] || null)} />
                {sourceFile ? (
                  <div className="flex items-center gap-4">
                    <Code className="text-brand-accent" size={24} />
                    <span className="text-xs text-white truncate max-w-[200px]">{sourceFile.name}</span>
                    <button onClick={(e) => { e.stopPropagation(); setSourceFile(null); }} className="text-red-500 hover:text-red-400"><X size={16} /></button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Code className="text-gray-700 mx-auto" size={24} />
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Upload Source ZIP (Optional)</p>
                  </div>
                )}
              </div>
           </div>

           <div className="p-5 border-l-2 border-brand-accent/30 bg-white/2 rounded-r">
              <div className="text-[9px] uppercase text-gray-600 font-bold mb-2 tracking-widest flex items-center gap-2">
                 <BookOpen size={10} className="text-brand-accent" />
                 Ingestion Policy
              </div>
              <p className="text-[10px] text-gray-500 italic leading-relaxed">
                "All data segments must pass primary validation checks to ensure zero-hallucination integrity across the repository."
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
