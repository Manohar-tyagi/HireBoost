import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  FileText,
  FileEdit,
  MessageSquare,
  PenTool,
  HelpCircle,
  AlertTriangle,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  Linkedin,
  Github,
  Twitter,
  Mail,
} from 'lucide-react';
import { AmbientBackground } from './AmbientBackground';
import { HeroFocal } from './HeroFocal';
import { HomeSections } from './HomeSections';
import { HowItWorksModal } from './HowItWorksModal';

const ResumeAnalyzer = React.lazy(() => import('./ResumeAnalyzer').then(m => ({ default: m.ResumeAnalyzer })));
const MockInterview = React.lazy(() => import('./MockInterview').then(m => ({ default: m.MockInterview })));
const WritingEnhancer = React.lazy(() => import('./WritingEnhancer').then(m => ({ default: m.WritingEnhancer })));
const LinkedInAnalyzer = React.lazy(() => import('./LinkedInAnalyzer').then(m => ({ default: m.LinkedInAnalyzer })));
const ResumeBuilder = React.lazy(() => import('./ResumeBuilder'));

const ShimmerBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`shimmer rounded-xl ${className}`} />
);

const ResumeSkeleton: React.FC = () => (
  <div className="w-full max-w-5xl mx-auto space-y-8 p-4">
    <ShimmerBlock className="h-10 w-1/4" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-card rounded-2xl p-6 space-y-6">
        <ShimmerBlock className="h-6 w-1/2" />
        <ShimmerBlock className="h-24 w-full" />
        <ShimmerBlock className="h-32 w-full" />
      </div>
      <div className="space-card rounded-2xl p-6 space-y-6">
        <ShimmerBlock className="h-6 w-1/2" />
        <ShimmerBlock className="h-12 w-full" />
        <ShimmerBlock className="h-12 w-full" />
        <ShimmerBlock className="h-12 w-full" />
      </div>
    </div>
  </div>
);

const InterviewSkeleton: React.FC = () => (
  <div className="w-full max-w-4xl mx-auto space-y-8 p-4">
    <ShimmerBlock className="h-10 w-1/3 mx-auto" />
    <div className="space-card rounded-2xl p-6 space-y-4">
      <ShimmerBlock className="h-6 w-1/4" />
      <ShimmerBlock className="h-4 w-3/4" />
      <ShimmerBlock className="h-4 w-1/2" />
      <ShimmerBlock className="h-12 w-1/3" />
    </div>
  </div>
);

const WritingSkeleton: React.FC = () => (
  <div className="w-full max-w-5xl mx-auto space-y-8 p-4">
    <ShimmerBlock className="h-10 w-1/4" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-card rounded-2xl p-6 space-y-4">
        <ShimmerBlock className="h-6 w-1/3" />
        <ShimmerBlock className="h-48 w-full" />
      </div>
      <div className="space-card rounded-2xl p-6 space-y-4">
        <ShimmerBlock className="h-6 w-1/3" />
        <ShimmerBlock className="h-48 w-full" />
      </div>
    </div>
  </div>
);

const BuilderSkeleton: React.FC = () => (
  <div className="w-full max-w-5xl mx-auto space-y-8 p-4">
    <ShimmerBlock className="h-10 w-1/4" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-card rounded-2xl p-6 space-y-6">
        <ShimmerBlock className="h-6 w-full" />
        <ShimmerBlock className="h-12 w-full" />
        <ShimmerBlock className="h-12 w-full" />
        <ShimmerBlock className="h-32 w-full" />
      </div>
      <div className="space-card rounded-2xl p-6 space-y-6">
        <ShimmerBlock className="h-6 w-1/2" />
        <ShimmerBlock className="h-48 w-full" />
        <ShimmerBlock className="h-24 w-full" />
      </div>
    </div>
  </div>
);

const LinkedInSkeleton: React.FC = () => (
  <div className="w-full max-w-5xl mx-auto space-y-8 p-4">
    <ShimmerBlock className="h-10 w-1/4" />
    <div className="space-card rounded-2xl p-6 space-y-6">
      <ShimmerBlock className="h-6 w-1/2" />
      <ShimmerBlock className="h-24 w-full" />
      <ShimmerBlock className="h-32 w-full" />
    </div>
  </div>
);

const staggerHero = (i: number) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] } },
});

export const Dashboard: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'home' | 'resume' | 'interview' | 'writing' | 'builder' | 'linkedin'>('home');
  const [showBanner, setShowBanner] = useState(true);
  const [apiStatus, setApiStatus] = useState<'loading' | 'simulated' | 'live'>('loading');
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef as React.RefObject<HTMLElement>,
    offset: ['start start', 'end start'],
  });
const heroScale = useTransform(heroScroll, [0, 1], [1, 0.72]);
  const heroY = useTransform(heroScroll, [0, 1], [0, 90]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -42]);

  useEffect(() => {
    fetch('/api/mode')
      .then(res => res.json())
      .then(data => setApiStatus(data.mode === 'live' ? 'live' : 'simulated'))
      .catch(() => setApiStatus('simulated'));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const heroHeight = heroRef.current?.offsetHeight ?? window.innerHeight;
      setScrolledPastHero(window.scrollY > heroHeight - 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (tool: 'home' | 'resume' | 'interview' | 'writing' | 'builder' | 'linkedin') => {
    setActiveTool(tool);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToTools = () => {
    toolsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cardConfig = [
    {
      id: 'resume' as const,
      gradient: 'gradient-banner-resume',
      accent: '#8B5CF6',
      darker: '#6D4FE0',
      orbColor: '#8B5CF6',
      icon: FileText,
      tag: 'Most Popular',
      title: 'Resume Analyzer',
      desc: 'Upload your resume (PDF/DOCX) and a target position. Get match score updates, missing skill diagnostics, and direct bullet point rewrites.',
      btn: 'Analyze My Resume',
    },
    {
      id: 'interview' as const,
      gradient: 'gradient-banner-interview',
      accent: '#A78BFA',
      darker: '#8B5CF6',
      orbColor: '#A78BFA',
      icon: MessageSquare,
      tag: null,
      title: 'Mock Interview',
      desc: 'Configure target roles and difficulty levels. Engage in a 7-question interview flow with individual answer grading and a final scorecard.',
      btn: 'Start Interview',
    },
    {
      id: 'writing' as const,
      gradient: 'gradient-banner-writing',
      accent: '#10B981',
      darker: '#059669',
      orbColor: '#10B981',
      icon: PenTool,
      tag: null,
      title: 'Writing Enhancer',
      desc: 'Optimize professional emails, cover letters, or LinkedIn pitches. Get a side-by-side diff showing tone and clarity improvements.',
      btn: 'Enhance My Writing',
    },
    {
      id: 'builder' as const,
      gradient: 'gradient-banner-builder',
      accent: '#60A5FA',
      darker: '#3B82F6',
      orbColor: '#60A5FA',
      icon: FileEdit,
      tag: 'New',
      title: 'Resume Builder',
      desc: 'Build a professional resume from scratch or enhance your existing one. Download as a clean PDF instantly.',
      btn: 'Build My Resume →',
    },
    {
      id: 'linkedin' as const,
      gradient: 'gradient-banner-linkedin',
      accent: '#0EA5E9',
      darker: '#0284C7',
      orbColor: '#0EA5E9',
      icon: Linkedin,
      tag: null,
      title: 'LinkedIn Optimizer',
      desc: 'Get your LinkedIn profile found by recruiters. Section-by-section AI optimization with ready-to-copy improvements.',
      btn: 'Optimize Profile →',
    },
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-[#E7EAF3] relative isolate font-inter overflow-x-hidden w-full">
      <AmbientBackground />
      {/* Simulation banner */}
      {apiStatus === 'simulated' && showBanner && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-[rgba(245,158,11,0.08)] border-b border-[rgba(245,158,11,0.15)] px-6 py-[10px] text-center text-sm text-[#F59E0B] font-medium flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 mx-auto">
            <AlertTriangle size={16} />
            ⚡ Simulation Mode — Add GEMINI_API_KEY for live AI
          </span>
          <button onClick={() => setShowBanner(false)} className="hover:text-[#F59E0B]/80 cursor-pointer flex-shrink-0" aria-label="Dismiss banner">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Navbar */}
      <header
        className={`fixed left-0 right-0 z-40 h-16 transition-all duration-300 ${
          scrolledPastHero || activeTool !== 'home'
            ? 'space-glass-deep border-b border-white/10'
            : 'bg-transparent border-b border-transparent'
        } ${apiStatus === 'simulated' && showBanner ? 'top-[42px]' : 'top-0'}`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-full flex items-center justify-between">
          <div onClick={() => handleNavClick('home')} className="flex items-center gap-2.5 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#4F8EF7] flex items-center justify-center shadow-lg shadow-indigo-500/40 group-hover:scale-105 transition-transform">
              <Sparkles className="text-white" size={16} />
            </div>
            <span className="text-[22px] font-bold font-syne tracking-tight text-white">
              Hire<span className="text-gradient-violet">Boost</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {cardConfig.map(c => (
              <button
                key={c.id}
                onClick={() => handleNavClick(c.id)}
                className="relative text-sm font-medium transition-colors duration-200 cursor-pointer pb-1"
                style={{ color: activeTool === c.id ? '#FFFFFF' : '#94A6C8' }}
              >
                {c.id === 'resume' ? 'Resume Check' : c.id === 'interview' ? 'Mock Interview' : c.id === 'writing' ? 'Writing Check' : 'LinkedIn'}
                {activeTool === c.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, ${c.accent}, ${c.darker})` }} />
                )}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-6">
            <button onClick={() => setIsHowItWorksOpen(true)} className="text-sm font-medium text-[#94A6C8] hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors">
              <HelpCircle size={16} /> How it works
            </button>
            <div className="flex items-center gap-2 px-[10px] py-1 rounded-full border border-white/10" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <span className={`w-2 h-2 rounded-full ${apiStatus === 'live' ? 'bg-[#10B981] animate-pulse' : 'bg-[#F59E0B]'}`} />
              <span className="text-xs font-semibold text-[#94A6C8]">● {apiStatus === 'live' ? 'Live' : 'Simulated'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:hidden">
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-white/5 rounded-full border border-white/10">
              <span className={`w-1.5 h-1.5 rounded-full ${apiStatus === 'live' ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`} />
              <span className="text-[10px] font-semibold text-[#94A6C8]">{apiStatus === 'live' ? 'Live' : 'Sim'}</span>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 text-[#94A6C8] hover:text-white bg-white/5 rounded-lg border border-white/10 cursor-pointer"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className={`fixed left-0 w-full md:hidden space-glass-deep border-b border-white/10 overflow-hidden z-30 ${apiStatus === 'simulated' && showBanner ? 'top-[90px]' : 'top-16'}`}
          >
            <div className="px-6 py-8 flex flex-col gap-5">
              {cardConfig.map(c => (
                <button key={c.id} onClick={() => handleNavClick(c.id)} className="text-left text-base font-semibold py-2 text-[#B6C2D9] hover:text-white cursor-pointer">
                  {c.id === 'resume' ? 'Resume Check' : c.id === 'interview' ? 'Mock Interview' : c.id === 'writing' ? 'Writing Check' : c.id === 'builder' ? 'Resume Builder' : 'LinkedIn'}
                </button>
              ))}
              <div className="h-px bg-white/10 my-2" />
              <button onClick={() => { setIsHowItWorksOpen(true); setIsMobileMenuOpen(false); }} className="text-left text-base font-semibold py-2 text-[#B6C2D9] hover:text-white flex items-center gap-2 cursor-pointer">
                <HelpCircle size={18} /> How it works
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {activeTool === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* ===== HERO SECTION ===== */}
              <section ref={heroRef} className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
                <div className="absolute inset-0 z-[2] flex items-center px-6 md:px-12 py-28">
                  <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-10 items-center">
                    {/* Left: kinetic typography + CTA */}
                    <motion.div style={{ y: heroTextY }} className="text-center lg:text-left space-y-7">
                      <motion.div
                        custom={0}
                        variants={staggerHero}
                        initial="initial"
                        animate="animate"
                        className="inline-flex"
                      >
                        <div className="inline-flex items-center gap-2 pl-3.5 pr-3 py-1.5 rounded-full space-glass border-[#8B5CF6]/30 shadow-lg shadow-[#8B5CF6]/10">
                          <Sparkles size={12} className="text-[#A78BFA]" />
                          <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C4B5FD]">AI Career Ecosystem</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" title="Live" />
                        </div>
                      </motion.div>
                      <h1 className="text-[42px] md:text-[64px] lg:text-[72px] font-[800] font-syne text-[#EAF0FF] leading-[1.08] tracking-tight text-shadow-hero">
                        {"Your Career,\nUpgraded.".split('\n').map((line, li) => (
                          <span key={li} className="block">
                            {line.split(' ').map((word, wi) => (
                              <motion.span
                                key={`${li}-${wi}`}
                                custom={1 + li * 10 + wi}
                                variants={staggerHero}
                                initial="initial"
                                animate="animate"
                                className={`inline-block mr-[0.15em] ${
                              word.startsWith('Career')
                                ? 'bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] bg-clip-text text-transparent'
                                : word.startsWith('Upgraded')
                                ? 'bg-gradient-to-r from-[#10B981] to-emerald-400 bg-clip-text text-transparent'
                                : ''
                            }`}
                              >
                                {word}{' '}
                              </motion.span>
                            ))}
                          </span>
                        ))}
                      </h1>
                      <motion.p
                        custom={3}
                        variants={staggerHero}
                        initial="initial"
                        animate="animate"
                        className="text-lg md:text-xl text-[#94A6C8] leading-relaxed max-w-[520px] mx-auto lg:mx-0"
                      >
                        Know exactly where you stand — before you apply. AI reads your resume, rehearses your
                        interview, and rewrites your writing.
                      </motion.p>
                      <motion.div
                        custom={4}
                        variants={staggerHero}
                        initial="initial"
                        animate="animate"
                        className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
                      >
                        <div className="group relative">
                          <span
                            aria-hidden
                            className="absolute -inset-1 rounded-xl bg-[#8B5CF6]/40 blur-lg opacity-70 group-hover:opacity-100 transition-opacity"
                          />
                          <button
                            onClick={jumpToTools}
                            className="relative overflow-hidden bg-[#8B5CF6] hover:bg-[#7C4AF5] text-white font-semibold rounded-xl px-7 py-3.5 text-base shadow-lg shadow-[#8B5CF6]/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                          >
                            <span className="btn-shimmer" aria-hidden />
                            <span className="relative z-10">Start Boosting</span>
                            <ArrowRight size={18} className="relative z-10 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                        <button
                          onClick={() => setIsHowItWorksOpen(true)}
                          className="space-glass text-[#E7EAF3] hover:border-[#8B5CF6]/60 hover:shadow-[0_0_28px_rgba(139,92,246,0.25)] transition-all rounded-xl px-6 py-3.5 text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          How it works <HelpCircle size={16} />
                        </button>
                      </motion.div>
                      <motion.span
                        custom={5}
                        variants={staggerHero}
                        initial="initial"
                        animate="animate"
                        className="block text-[10px] uppercase tracking-wider text-[#5B6B8A] animate-pulse"
                      >
                        Scroll Down to Explore
                      </motion.span>
                    </motion.div>

                    {/* Right: 3D neural orbital focal point + floating parallax cards (Layer 10) */}
                    <motion.div
                      initial={{ opacity: 0, y: 60, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.9, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
className="relative z-10 overflow-visible"
                    >
                      <motion.div style={{ scale: heroScale, y: heroY }} className="relative">
                        <HeroFocal />
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              </section>

              <HomeSections onOpenTool={handleNavClick} toolSectionRef={toolsRef} />
            </motion.div>
          ) : (
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
              className="max-w-7xl mx-auto px-4 md:px-8 py-10 w-full"
              style={{ paddingTop: '5rem' }}
            >
              <div className="mb-6">
                <button onClick={() => handleNavClick('home')} className="btn-ghost text-xs font-semibold px-4 py-2 cursor-pointer">
                  ← Back to Dashboard
                </button>
              </div>
              <Suspense fallback={activeTool === 'resume' ? <ResumeSkeleton /> : activeTool === 'interview' ? <InterviewSkeleton /> : activeTool === 'writing' ? <WritingSkeleton /> : activeTool === 'builder' ? <BuilderSkeleton /> : <LinkedInSkeleton />}>
                {activeTool === 'resume' ? <ResumeAnalyzer /> : activeTool === 'interview' ? <MockInterview /> : activeTool === 'writing' ? <WritingEnhancer /> : activeTool === 'builder' ? <ResumeBuilder /> : <LinkedInAnalyzer />}
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-[#0B101D] border-t border-white/5 mt-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
            <div className="max-w-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#4F8EF7] flex items-center justify-center">
                  <Sparkles className="text-white" size={16} />
                </div>
                <span className="text-xl font-bold font-syne text-white">HireBoost</span>
              </div>
              <p className="text-sm text-[#5B6B8A] leading-relaxed">
                AI-powered tools that read your resume, rehearse your interview, and rewrite your writing.
              </p>
              <div className="flex items-center gap-3">
                {[{ Icon: Github, label: 'GitHub' }, { Icon: Linkedin, label: 'LinkedIn' }, { Icon: Twitter, label: 'Twitter' }, { Icon: Mail, label: 'Email' }].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    onClick={e => e.preventDefault()}
                    className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#94A6C8] hover:text-[#A78BFA] hover:border-[#8B5CF6]/40 transition-colors"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">
              <div className="space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#94A6C8]">Product</span>
                {[
                  { label: 'Resume Check', id: 'resume' },
                  { label: 'Mock Interview', id: 'interview' },
                  { label: 'Writing Check', id: 'writing' },
                ].map(l => (
                  <button key={l.id} onClick={() => handleNavClick(l.id as 'resume' | 'interview' | 'writing')} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#94A6C8]">Tools</span>
                <button onClick={() => handleNavClick('builder')} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                  Resume Builder
                </button>
                <button onClick={() => handleNavClick('linkedin')} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                  LinkedIn Optimizer
                </button>
                <button onClick={() => setIsHowItWorksOpen(true)} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                  How it works
                </button>
              </div>
              <div className="space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#94A6C8]">Legal</span>
                <button onClick={e => e.preventDefault()} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                  Privacy Policy
                </button>
                <button onClick={e => e.preventDefault()} className="block text-sm text-[#5B6B8A] hover:text-white cursor-pointer transition-colors">
                  Terms of Service
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#5B6B8A]">&copy; {new Date().getFullYear()} HireBoost AI Platform. All rights reserved.</p>
            <p className="text-xs text-[#5B6B8A]">Built with AI &middot; Deep-space core, heavy on results</p>
          </div>
        </div>
      </footer>

      <HowItWorksModal isOpen={isHowItWorksOpen} onClose={() => setIsHowItWorksOpen(false)} />
    </div>
  );
};
