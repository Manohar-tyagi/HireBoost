import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle, AlertCircle, AlertTriangle, XCircle, Sparkles, X, Cpu } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { JobScraper } from './JobScraper';
import { ATSSimulator } from './ATSSimulator';
import { ResumeDocumentStage } from './ResumeDocumentStage';
import { DocumentScanSkeleton } from './DocumentScanSkeleton';
import { HighlightedResume } from './HighlightedResume';
import { ParticleDecayManager } from './ParticleDecay';
import { fireMagicPolish } from './magicPolish';
import {
  type HighlightTerm,
  type WeakPhraseInfo,
  findWeakPhrases,
} from './documentTerms';

interface ScoreBreakdown { skillsRelevance: number; experienceRelevance: number; keywordsMatch: number; educationCerts: number; }
interface MissingSkill { skill: string; reason: string; priority: string; }
interface Recommendation { tip: string; impact: string; category: string; }
interface NextSteps { thisWeek: string[]; thisMonth: string[]; beforeApplying: string[]; }
interface AnalysisResults {
  matchScore: number;
  scoreBreakdown: ScoreBreakdown;
  matchedSkills: string[];
  missingSkills: MissingSkill[];
  recommendations: Recommendation[];
  overallVerdict: string;
  verdictType: string;
  nextSteps?: NextSteps;
  parsedText?: string;
}

const MIN_SCAN_MS = 2400;

export const ResumeAnalyzer: React.FC = () => {
  const [jobRole, setJobRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [jobRoleHighlight, setJobRoleHighlight] = useState(false);
  const [activeTab, setActiveTab] = useState<'match' | 'ats'>('match');
  const [resumeText, setResumeText] = useState('');
  const [phase, setPhase] = useState<'input' | 'workspace'>('input');
  const [scanDone, setScanDone] = useState(false);
  const [polishedSet, setPolishedSet] = useState<Set<string>>(new Set());
  const [starTray, setStarTray] = useState<WeakPhraseInfo[]>([]);
  const [showBars, setShowBars] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) { setFile(acceptedFiles[0]); toast.success("Resume uploaded successfully!"); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
    multiple: false,
    onDropRejected: () => toast.error("Invalid file. Please upload a PDF or DOCX file under 5MB."),
  });

  const handleRemoveFile = (e: React.MouseEvent) => { e.stopPropagation(); setFile(null); };

  const handleAnalyze = async () => {
    if (!file || !jobRole.trim()) return;
    setIsAnalyzing(true); setResults(null); setAnimatedScore(0);
    setPhase('workspace'); setScanDone(false);
    const started = Date.now();
    setPolishedSet(new Set()); setStarTray([]); setActiveTab('match');
    const formData = new FormData();
    formData.append('resume', file); formData.append('jobRole', jobRole);
    if (jobDescription) formData.append('jobDescription', jobDescription);
    const lt = toast.loading("Analyzing your resume against the target role...");
    try {
      const res = await fetch('/api/analyze-resume', { method: 'POST', body: formData });
      toast.dismiss(lt);
      if (!res.ok) { const ed = await res.json(); throw new Error(ed.details || "Failed to analyze resume."); }
      const data = await res.json();
      setResults(data);
      if (data.parsedText) setResumeText(data.parsedText);
      const elapsed = Date.now() - started;
      const wait = Math.max(0, MIN_SCAN_MS - elapsed);
      setTimeout(() => { setScanDone(true); setActiveTab('match'); }, wait);
      toast.success("Resume analysis complete!");
    } catch (err) { toast.error(err instanceof Error && err.message ? err.message : "Something went wrong."); setPhase('input'); }
    finally { setIsAnalyzing(false); }
  };

  useEffect(() => {
    if (!results || !scanDone) return;
    // Intentional count-up animation driven by scan completion.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnimatedScore(0);
    const target = results.matchScore;
    let cur = 0;
    const step = Math.ceil(target / 55);
    const iv = setInterval(() => { cur += step; if (cur >= target) { setAnimatedScore(target); clearInterval(iv); } else setAnimatedScore(cur); }, 25);
    return () => clearInterval(iv);
  }, [results, scanDone]);

  useEffect(() => { if (results && scanDone) { const t = setTimeout(() => setShowBars(true), 250); return () => clearTimeout(t); } }, [results, scanDone]);

  const handleJobExtracted = (data: { jobTitle: string; company: string; description: string; location: string }) => {
    if (data.jobTitle) { setJobRole(data.jobTitle); setJobRoleHighlight(true); setTimeout(() => setJobRoleHighlight(false), 1500); }
    if (data.description) setJobDescription(data.description);
  };

  const weakInfos = useMemo(() => (resumeText ? findWeakPhrases(resumeText) : []), [resumeText]);

  const highlightTerms: HighlightTerm[] = useMemo(() => {
    if (!results) return [];
    const skills = results.matchedSkills.slice(0, 30).map(t => ({ text: t, type: 'emerald' as const }));
    const missing = results.missingSkills.slice(0, 24).map(m => ({ text: m.skill, type: 'amber' as const }));
    const weak = weakInfos.map(w => ({ text: w.phrase.trim(), type: 'violet' as const }));
    return [...skills, ...missing, ...weak];
  }, [results, weakInfos]);

  const handleReset = () => { setResults(null); setJobRole(''); setJobDescription(''); setFile(null); setResumeText(''); setPhase('input'); setScanDone(false); setStarTray([]); setPolishedSet(new Set()); };

  const scoreColor = (score: number) => {
    if (score >= 75) return { stroke: '#10B981', text: '#10B981', label: 'Excellent match! Your resume contains the core keywords required.' };
    if (score >= 50) return { stroke: '#F59E0B', text: '#F59E0B', label: 'Moderate compatibility. Adding suggested skills will boost ATS score.' };
    return { stroke: '#EF4444', text: '#EF4444', label: 'Low compatibility. Refactoring is highly recommended.' };
  };

  const verdictConfig = (type: string) => {
    if (type === 'Strong Match') return { border: '#10B981', bg: 'rgba(16,185,129,0.12)', color: '#10B981', icon: AlertCircle };
    if (type === 'Moderate Match') return { stroke: '#F59E0B', border: '#F59E0B', bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', icon: AlertTriangle };
    return { border: '#EF4444', bg: 'rgba(239,68,68,0.12)', color: '#EF4444', icon: XCircle };
  };

  const priorityColor = (priority: string) => {
    const p = priority.toLowerCase();
    if (p === 'high') return { color: '#EF4444', bg: 'rgba(239,68,68,0.15)' };
    if (p === 'medium') return { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' };
    return { color: '#94A6C8', bg: 'rgba(148,166,200,0.15)' };
  };

  const polishPhrase = (info: WeakPhraseInfo | null, _segText: string, e: React.MouseEvent) => {
    if (!info) return;
    if (!polishedSet.has(info.verb)) {
      fireMagicPolish(e.clientX, e.clientY);
      setPolishedSet(prev => new Set(prev).add(info.verb));
      setStarTray(prev => [...prev, info]);
      toast.success("Magic polished: " + info.verb);
    }
  };

  const polishAll = () => {
    weakInfos.forEach(info => {
      if (!polishedSet.has(info.verb)) setStarTray(prev => [...prev, info]);
    });
    setPolishedSet(new Set(weakInfos.map(w => w.verb)));
    if (weakInfos.length > 0) { fireMagicPolish(window.innerWidth * 0.5, window.innerHeight * 0.35); toast.success(`Magic polished ${weakInfos.length} weak phrases!`); }
  };

  const breakdownLabels = ['Skills Relevance', 'Experience', 'Keywords', 'Education'];
  const breakdownKeys: (keyof ScoreBreakdown)[] = ['skillsRelevance', 'experienceRelevance', 'keywordsMatch', 'educationCerts'];
  const breakdownMax = [40, 30, 20, 10];

  return (
    <div className="w-full max-w-6xl mx-auto">
      <ParticleDecayManager />
      <AnimatePresence mode="wait">
        {phase === 'input' && !isAnalyzing && (
          <motion.div key="input" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2 space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold font-syne text-white">ATS Compatibility Checker</h2>
              <p className="text-xs md:text-sm text-[#94A6C8] leading-relaxed">Applicant Tracking Systems screen out up to 75% of resumes before a human recruiter ever sees them. Pasting your target role and uploading your resume allows our AI system to analyze:</p>
              <ul className="space-y-2.5 text-xs text-[#94A6C8]">
                {['Missing technical & soft skills keywords', 'Formatting & quantitative measurements', 'Action-verb phrasing suggestions'].map(item => (
                  <li key={item} className="flex items-center gap-2"><CheckCircle className="text-[#8B5CF6] flex-shrink-0" size={14} /><span>{item}</span></li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-3 space-card rounded-2xl p-7 space-y-5">
              <JobScraper onJobExtracted={handleJobExtracted} />
              <div className="space-y-2">
                <label htmlFor="job-role" className="block text-[13px] font-medium text-[#C4B5FD] uppercase tracking-wider">Target Job Position</label>
                <input id="job-role" type="text" placeholder="e.g. Senior Frontend Engineer at Stripe" value={jobRole} onChange={e => setJobRole(e.target.value)}
                  className="w-full input-field text-sm transition-all duration-300"
                  style={jobRoleHighlight ? { borderColor: '#10B981' } : undefined} />
              </div>
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-[#C4B5FD] uppercase tracking-wider">Upload Resume</label>
                {!file ? (
                  <div {...getRootProps()} className={`border-2 rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 ${isDragActive ? 'border-solid border-[#8B5CF6] bg-[#8B5CF6]/[0.07] scale-[1.01]' : 'border-dashed border-white/20 hover:border-[#8B5CF6]/60 bg-white/[0.02]'}`}>
                    <input {...getInputProps()} />
                    <UploadCloud size={32} className="text-[#8B5CF6]" />
                    <div className="text-center space-y-1">
                      <p className="text-[15px] text-[#94A6C8]">Drop your resume here</p>
                      <p className="text-xs text-[#5B6B8A]">PDF or DOCX · Max 10MB</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-[#10B981]/[0.1] border border-[#10B981]/30 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle size={20} className="text-[#10B981] flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{file.name}</p>
                        <p className="text-[10px] text-[#94A6C8]">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button onClick={handleRemoveFile} className="p-1 hover:bg-white/10 rounded-md text-[#94A6C8] hover:text-[#EF4444] transition-colors cursor-pointer" aria-label="Remove file">
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
              <button onClick={handleAnalyze} disabled={!file || !jobRole.trim()} className={`w-full h-12 text-sm font-bold tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all ${file && jobRole.trim() ? 'btn-primary' : 'opacity-35 bg-white/5 text-[#5B6B8A] border border-white/10 cursor-not-allowed'}`}>
                <Sparkles size={16} /> Analyze My Resume
              </button>
            </div>
          </motion.div>
        )}

        {isAnalyzing && phase === 'input' && (
          <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-card rounded-2xl p-12 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/25 flex items-center justify-center text-[#8B5CF6]">
              <FileText size={32} className="rec-dot" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold font-syne text-white">Extracting Resume Signals…</h3>
              <p className="text-xs text-[#94A6C8] max-w-xs leading-relaxed">Initializing AI compatibility engine.</p>
            </div>
          </motion.div>
        )}

        {phase === 'workspace' && (
          <motion.div key="workspace" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <button onClick={handleReset} className="btn-ghost text-xs font-semibold px-4 py-2 cursor-pointer">
                ← New Analysis
              </button>
              <span className="text-[10px] uppercase tracking-widest text-[#5B6B8A]">{jobRole}</span>
            </div>

            <div className="split-root">
              {/* LEFT: Document stage */}
              <div className="split-pane-left">
                <ResumeDocumentStage
                  fileName={file?.name ?? 'document.pdf'}
                  scanning={!scanDone}
                  highlighted={scanDone && highlightTerms.length > 0}
                >
                  {!scanDone ? (
                    <DocumentScanSkeleton />
                  ) : resumeText ? (
                    <HighlightedResume
                      text={resumeText}
                      terms={highlightTerms}
                      weakInfos={weakInfos}
                      onPolish={polishPhrase}
                    />
                  ) : (
                    <div className="paper-face px-8 py-10 text-sm text-[#64748B] italic">No parsed resume text available. The AI matched keywords without displaying the document.</div>
                  )}
                </ResumeDocumentStage>
              </div>

              {/* RIGHT: Score card & action items */}
              <div className="sticky top-[96px] max-h-[calc(100vh-140px)] overflow-y-auto space-y-5 pr-2 pb-8" style={{ scrollbarGutter: 'stable' }}>
                {/* Tab bar */}
                <div className="inline-flex space-glass rounded-xl p-1">
                  <button onClick={() => setActiveTab('match')}
                    className="px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    style={{
                      background: activeTab === 'match' ? 'rgba(255,255,255,0.08)' : 'transparent',
                      color: activeTab === 'match' ? '#FFFFFF' : '#5B6B8A',
                    }}>
                    Score Card
                  </button>
                  <button onClick={() => setActiveTab('ats')}
                    className="px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    style={{
                      background: activeTab === 'ats' ? 'rgba(255,255,255,0.08)' : 'transparent',
                      color: activeTab === 'ats' ? '#FFFFFF' : '#5B6B8A',
                    }}>
                    <Cpu size={13} /> ATS Sim
                  </button>
                </div>

                {activeTab === 'match' && (
                  <>
                    {!scanDone && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-glass rounded-2xl p-6 text-center space-y-5">
                        <div className="mx-auto w-16 h-16 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/25 flex items-center justify-center">
                          <Sparkles size={28} className="text-[#8B5CF6] rec-dot" />
                        </div>
                        <div>
                          <div className="text-sm font-bold font-syne text-white">AI core analyzing resume…</div>
                          <p className="text-[11px] text-[#94A6C8] mt-1">Scanning skills, keywords, ATS formatting & impact metrics</p>
                        </div>
                        <div className="flex justify-center gap-3 pt-1">
                          {[0, 1, 2].map(i => (
                            <span key={i} className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {scanDone && results && (
                      <>
                        {/* Score ring */}
                        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-glass rounded-2xl p-6 flex flex-col items-center gap-4">
                          <div className="relative w-[160px] h-[160px]">
                            <svg className="w-full h-full -rotate-90">
                              <circle cx="80" cy="80" r="62" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                              <circle
                                cx="80" cy="80" r="62"
                                stroke={scoreColor(results.matchScore).stroke}
                                strokeWidth="8" fill="transparent"
                                strokeDasharray={2 * Math.PI * 62}
                                strokeDashoffset={2 * Math.PI * 62 * (1 - animatedScore / 100)}
                                strokeLinecap="round"
                                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-[44px] font-syne font-bold text-white leading-none">{animatedScore}<span className="text-2xl text-[#94A6C8]">%</span></span>
                              <span className="text-[11px] text-[#94A6C8]">Match</span>
                            </div>
                          </div>
                          <p className="text-[12px] text-[#B6C2D9] text-center leading-relaxed">{scoreColor(results.matchScore).label}</p>
                        </motion.div>

                        {/* Breakdown bars */}
                        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-glass rounded-2xl p-5 space-y-3">
                          {breakdownLabels.map((label, i) => {
                            const val = results.scoreBreakdown[breakdownKeys[i]];
                            const max = breakdownMax[i];
                            const pct = Math.min(100, (val / max) * 100);
                            return (
                              <div key={label} className="flex items-center gap-3">
                                <span className="text-[11px] text-[#B6C2D9] w-24 flex-shrink-0">{label}</span>
                                <div className="flex-1 bg-white/5 rounded-full h-[6px]">
                                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: showBars ? `${pct}%` : '0%', backgroundColor: scoreColor(results.matchScore).stroke }} />
                                </div>
                                <span className="text-[10px] text-[#94A6C8] w-12 text-right">{val}/{max}</span>
                              </div>
                            );
                          })}
                        </motion.div>

                        {/* Verdict */}
                        {(() => {
                          const vc = verdictConfig(results.verdictType);
                          const VIcon = vc.icon;
                          return (
                            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-xl p-4 border" style={{ background: vc.bg, borderColor: vc.border + '55' }}>
                              <div className="flex items-center gap-3">
                                <VIcon size={22} style={{ color: vc.color }} />
                                <div>
                                  <div className="text-sm font-bold" style={{ color: vc.color }}>{results.verdictType}</div>
                                  <div className="text-[11px] text-[#94A6C8]">{results.overallVerdict}</div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })()}

                        {/* Quick skills to add */}
                        {results.missingSkills.length > 0 && (
                          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="space-glass rounded-2xl p-5 space-y-3">
                            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                              <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                              <h4 className="text-[11px] font-bold text-[#EF4444] uppercase tracking-[0.1em]">Skills to Add</h4>
                              <span className="ml-auto text-[10px] font-bold text-[#EF4444] bg-[#EF4444]/15 px-2 py-0.5 rounded-full">{results.missingSkills.length}</span>
                            </div>
                            <div className="space-y-2">
                              {results.missingSkills.slice(0, 5).map((item, i) => {
                                const pc = priorityColor(item.priority);
                                return (
                                  <div key={i} className="p-3 rounded-lg border-l-[3px] bg-white/[0.02]" style={{ borderColor: pc.color }}>
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.color }}>{item.priority.toUpperCase()}</span>
                                    </div>
                                    <p className="text-[14px] font-semibold text-white">{item.skill}</p>
                                    <p className="text-[11px] text-[#94A6C8] leading-relaxed mt-0.5">{item.reason}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}

                        {/* Quick recommendations */}
                        {results.recommendations.length > 0 && (
                          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="space-glass rounded-2xl p-5 space-y-3">
                            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                              <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                              <h4 className="text-[11px] font-bold text-[#A78BFA] uppercase tracking-[0.1em]">How to Improve</h4>
                            </div>
                            <div className="space-y-2">
                              {results.recommendations.slice(0, 3).map((rec, i) => {
                                const ic = priorityColor(rec.impact);
                                return (
                                  <div key={i} className="p-3 rounded-lg border-l-[3px] border-[#8B5CF6] bg-[#8B5CF6]/[0.03]">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: ic.bg, color: ic.color }}>{rec.impact.toUpperCase()}</span>
                                    </div>
                                    <p className="text-[13px] text-[#B6C2D9] leading-relaxed">{rec.tip}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}

                        {/* Next steps */}
                        {results.nextSteps && (
                          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="space-glass rounded-2xl p-5 space-y-4">
                            <h4 className="text-[11px] font-bold text-[#94A6C8] uppercase tracking-[0.1em] border-b border-white/10 pb-2">What to do next</h4>
                            <div className="space-y-3">
                              {[{ l: 'This week', a: results.nextSteps.thisWeek }, { l: 'This month', a: results.nextSteps.thisMonth }, { l: 'Before applying', a: results.nextSteps.beforeApplying }].filter(c => c.a?.length).map(col => (
                                <div key={col.l} className="rounded-lg bg-white/[0.02] border border-white/5 p-3">
                                  <span className="text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider block mb-1.5">{col.l}</span>
                                  <ul className="space-y-1">
                                    {col.a.map((s: string, i: number) => (
                                      <li key={i} className="text-[12px] text-[#94A6C8] leading-relaxed flex items-start gap-2">
                                        <span className="w-1 h-1 rounded-full bg-[#8B5CF6] mt-1.5 flex-shrink-0" />
                                        {s}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </>
                    )}
                  </>
                )}

                {activeTab === 'ats' && scanDone && resumeText && (
                  <ATSSimulator resumeText={resumeText} jobRole={jobRole} />
                )}

                {activeTab === 'ats' && scanDone && !resumeText && (
                  <div className="space-glass rounded-2xl p-6 text-center text-sm text-[#94A6C8]">No parsed resume text available.</div>
                )}

                {activeTab === 'ats' && !scanDone && (
                  <div className="space-glass rounded-2xl p-8 text-center text-sm text-[#94A6C8]">ATS Simulation is available after scan completes.</div>
                )}
              </div>
            </div>

            {/* Magic Polish tray */}
            {scanDone && weakInfos.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="space-glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
                    <h3 className="text-[13px] font-bold text-[#C4B5FD] uppercase tracking-wider">Magic Polish</h3>
                    <span className="text-[10px] font-bold text-[#C4B5FD] bg-[#A78BFA]/15 px-2 py-0.5 rounded-full">{starTray.length}/{weakInfos.length} polished</span>
                  </div>
                  <button onClick={polishAll} className="text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-[#8B5CF6]/40 text-[#C4B5FD] hover:bg-[#8B5CF6]/10 cursor-pointer transition-colors flex items-center gap-1.5">
                    <Sparkles size={12} /> Polish All Weak Phrases
                  </button>
                </div>
                <div className="space-y-3">
                  {weakInfos.map((info, i) => {
                    const done = polishedSet.has(info.verb);
                    return (
                      <div key={i} className={`rounded-xl p-4 border transition-all ${done ? 'bg-[#10B981]/[0.06] border-[#10B981]/30' : 'bg-white/[0.02] border-white/10 hover:border-[#8B5CF6]/40'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className={`text-[13px] font-bold ${done ? 'text-[#6EE7B7]' : 'text-[#C4B5FD]'}`}>{info.verb}</span>
                            {done && <span className="ml-2 text-[9px] text-[#10B981] font-semibold uppercase tracking-wider">Polished</span>}
                            {done && (
                              <div className="mt-2 space-y-1 star-spawn">
                                <div className="flex gap-2">
                                  <span className="text-[9px] font-bold text-[#8B5CF6] w-8 flex-shrink-0">S:</span>
                                  <span className="text-[12px] text-[#B6C2D9] leading-relaxed">{info.star.s}</span>
                                </div>
                                <div className="flex gap-2">
                                  <span className="text-[9px] font-bold text-[#8B5CF6] w-8 flex-shrink-0">T:</span>
                                  <span className="text-[12px] text-[#B6C2D9] leading-relaxed">{info.star.t}</span>
                                </div>
                                <div className="flex gap-2">
                                  <span className="text-[9px] font-bold text-[#8B5CF6] w-8 flex-shrink-0">A:</span>
                                  <span className="text-[12px] text-[#B6C2D9] leading-relaxed">{info.star.a}</span>
                                </div>
                                <div className="flex gap-2">
                                  <span className="text-[9px] font-bold text-[#10B981] w-8 flex-shrink-0">R:</span>
                                  <span className="text-[12px] text-[#B6C2D9] leading-relaxed">{info.star.r}</span>
                                </div>
                              </div>
                            )}
                          </div>
                          {!done && (
                            <span className="text-[10px] text-[#5B6B8A] italic flex-shrink-0 mt-1">Click in doc to polish</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};