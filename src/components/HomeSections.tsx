import React from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  FileEdit,
  Linkedin,
  PenTool,
  TrendingUp,
  ArrowRight,
  Bot,
  Mic,
  Volume2,
  BadgeCheck,
  CircleAlert,
  CheckCircle2,
  User,
} from 'lucide-react';

export type ToolId = 'home' | 'resume' | 'interview' | 'writing' | 'builder' | 'linkedin';

interface HomeSectionsProps {
  onOpenTool: (tool: ToolId) => void;
  toolSectionRef: React.RefObject<HTMLDivElement | null>;
}

const cardCls =
  'space-glass backdrop-blur-md rounded-2xl p-6';

const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({
  children,
  delay = 0,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

const SectionHeading: React.FC<{ eyebrow: string; title: React.ReactNode; sub: string }> = ({ eyebrow, title, sub }) => (
  <div className="max-w-3xl space-y-4">
    <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[#A78BFA]">
      {eyebrow}
      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
    </span>
    <h2 className="text-[30px] md:text-[42px] font-bold font-syne text-white tracking-tight leading-[1.15]">{title}</h2>
    <p className="text-base text-[#94A6C8] leading-relaxed">{sub}</p>
  </div>
);

const waveformHeights = [0.6, 0.3, 0.8, 0.4, 0.2, 0.9, 0.5, 0.7, 0.3, 0.8, 0.4, 0.6, 0.9, 0.3, 0.7, 0.5];

const keywords = [
  { label: 'React', value: 95 },
  { label: 'TypeScript', value: 90 },
  { label: 'GraphQL', value: 74 },
  { label: 'Testing', value: 68 },
  { label: 'AWS / CI-CD', value: 55 },
];

const missingSkills = ['GraphQL', 'Playwright', 'Kubernetes'];

const toolCards: { id: ToolId; icon: React.ElementType; title: string; desc: string }[] = [
  {
    id: 'builder',
    icon: FileEdit,
    title: 'Resume Builder',
    desc: 'From blank page to interview-ready. Build, refine, and export a clean PDF.',
  },
  {
    id: 'linkedin',
    icon: Linkedin,
    title: 'LinkedIn Optimizer',
    desc: 'Turn your profile into a recruiter magnet with section-by-section AI copy.',
  },
  {
    id: 'writing',
    icon: PenTool,
    title: 'Cover Letter Generator',
    desc: 'Generate tailored cover letters that sound like you — in seconds.',
  },
  {
    id: 'resume',
    icon: TrendingUp,
    title: 'Career Insights',
    desc: 'Understand your positioning, scores, and the next best move across roles.',
  },
];

const IndicatorButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    onClick={onClick}
    className="relative overflow-hidden bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl px-6 py-3.5 text-base shadow-lg shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
  >
    <span className="btn-shimmer" aria-hidden />
    <span className="relative z-10">{children}</span>
  </button>
);

export const HomeSections: React.FC<HomeSectionsProps> = ({ onOpenTool, toolSectionRef }) => (
  <>
    {/* ===== SECTION 1: ATS CHECKER ===== */}
    <section className="py-20 max-w-6xl mx-auto px-4 md:px-8">
      <Reveal>
        <SectionHeading
          eyebrow="ATS Compatibility"
          title={
            <>
              Does your resume pass the <span className="text-[#A78BFA]">ATS test?</span>
            </>
          }
          sub="Upload your resume and confirm it parses cleanly, covers the keywords recruiters search for, and ranks against the role you want."
        />
      </Reveal>

      <Reveal delay={0.12} className="mt-10">
        <div className={cardCls}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button
              onClick={() => onOpenTool('resume')}
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/15 bg-white/[0.03] px-6 py-12 text-center cursor-pointer hover:border-[#8B5CF6]/60 hover:bg-[#8B5CF6]/5 transition-colors group"
            >
              <span className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#A78BFA] mb-4 group-hover:scale-105 transition-transform">
                <Upload size={22} />
              </span>
              <span className="text-sm font-semibold text-white">Drag & drop your resume here</span>
              <span className="text-xs text-[#94A6C8] mt-1">PDF or DOCX · up to 10MB</span>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#A78BFA]">
                Browse Resume <ArrowRight size={14} />
              </span>
            </button>

            <div className="flex flex-col justify-center space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest uppercase text-white">Keyword Coverage</span>
                <span className="text-[11px] font-semibold text-[#10B981]">87% overall</span>
              </div>
              <div className="space-y-3">
                {keywords.map((k, i) => (
                  <div key={k.label} className="flex items-center gap-3">
                    <span className="text-xs text-[#94A6C8] w-24 flex-shrink-0">{k.label}</span>
                    <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-emerald-400"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${k.value}%` }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease: 'easeOut' }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-white w-8 text-right">{k.value}</span>
                  </div>
                ))}
              </div>
              <div className="pt-1">
                <span className="text-xs font-bold tracking-widest uppercase text-white">Missing Skills</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {missingSkills.map(s => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/25 text-[11px] font-semibold text-[#6EE7B7]"
                    >
                      <CircleAlert size={12} /> {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>

    {/* ===== SECTION 2: MOCK INTERVIEWER ===== */}
    <section className="py-20 max-w-6xl mx-auto px-4 md:px-8">
      <Reveal>
        <SectionHeading
          eyebrow="AI Mock Interviewer"
          title={
            <>
              Rehearse like it's <span className="text-[#10B981]">the real thing.</span>
            </>
          }
          sub="AI-generated questions, live feedback on content, tone, and delivery — timed exactly like the real interview."
        />
      </Reveal>

      <Reveal delay={0.12} className="mt-10">
        <div className={cardCls}>
          <div className="rounded-xl overflow-hidden bg-slate-900 ring-1 ring-slate-800">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1 flex items-center gap-1.5">
                  <Bot size={12} /> AI Interviewer
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#34D399]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
                REC · 00:42
              </span>
            </div>

            <div className="px-5 py-10 flex flex-col items-center gap-7">
              <span className="w-16 h-16 rounded-full bg-gradient-to-br from-[#10B981]/25 via-slate-700/40 to-[#6366F1]/25 ring-1 ring-white/15 flex items-center justify-center text-slate-300">
                <User size={30} />
              </span>
              <div className="flex items-end justify-center gap-[3px] h-10">
                {waveformHeights.map((v, i) => (
                  <div
                    key={i}
                    className={`w-[4px] rounded-full ${i % 2 === 0 ? 'bg-[#818CF8]' : 'bg-[#34D399]'}`}
                    style={{
                      height: `${v * 100}%`,
                      animation: `waveform ${0.6 + v * 0.5}s ease-in-out infinite`,
                      animationDelay: `${i * 0.08}s`,
                      transformOrigin: 'bottom',
                    }}
                  />
                ))}
              </div>
              <p className="text-sm text-slate-300 italic text-center max-w-md">
                "Tell me about a time you optimized a complex system..."
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-center gap-6 text-slate-400">
              <Mic size={15} />
              <Volume2 size={15} />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Live Session</span>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <IndicatorButton onClick={() => onOpenTool('interview')}>
              Start a Mock Interview <ArrowRight size={16} />
            </IndicatorButton>
          </div>
        </div>
      </Reveal>
    </section>

    {/* ===== SECTION 3: WRITING ENHANCER ===== */}
    <section className="py-20 max-w-6xl mx-auto px-4 md:px-8">
      <Reveal>
        <SectionHeading
          eyebrow="AI Writing Enhancer"
          title={
            <>
              Write emails that <span className="text-[#10B981]">get replies.</span>
            </>
          }
          sub="Paste any professional writing. Get an AI-polished version with every change explained."
        />
      </Reveal>

      <Reveal delay={0.12} className="mt-10">
        <div className={cardCls}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-slate-100 border border-slate-200 p-5">
              <span className="inline-block text-[10px] font-bold tracking-widest uppercase text-slate-500 px-2.5 py-1 bg-white/70 rounded-full">
                Original Draft
              </span>
              <div className="mt-3 space-y-2 text-xs text-slate-500 leading-relaxed">
                <p className="line-through decoration-red-400/50">Hey, I am interested in the job.</p>
                <p className="line-through decoration-red-400/50">I saw your post, here is my resume.</p>
                <p>Let me know if we can talk.</p>
              </div>
            </div>
            <div className="rounded-xl bg-white border border-[#10B981]/30 shadow-[inset_0_0_24px_rgba(16,185,129,0.06)] p-5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase text-[#047857] px-2.5 py-1 bg-[#10B981]/10 rounded-full">
                <CheckCircle2 size={12} /> AI-Enhanced
              </span>
              <div className="mt-3 space-y-2 text-xs text-[#0F172A] leading-relaxed">
                <p>
                  Dear Hiring Manager,<br />
                  I am writing to express my strong interest in the role. With my background in{' '}
                  <span className="text-[#047857] font-semibold">full-stack architecture</span>, I am eager to discuss how I
                  can contribute to your projects.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {['Clear opening', 'Specific impact', 'Strong closing'].map(t => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#10B981]/10 text-[10px] font-semibold text-[#047857]"
                  >
                    <BadgeCheck size={11} /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>

    {/* ===== SECTION 4: TOOL SUITE GRID ===== */}
    <section ref={toolSectionRef} className="py-20 max-w-6xl mx-auto px-4 md:px-8 scroll-mt-24">
      <Reveal>
        <SectionHeading
          eyebrow="Your Career Toolkit"
          title={
            <>
              More tools to <span className="text-[#A78BFA]">accelerate your growth.</span>
            </>
          }
          sub="Everything you need to move from candidate to hired — in one dashboard."
        />
      </Reveal>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {toolCards.map((t, i) => (
          <motion.button
            key={t.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
            onClick={() => onOpenTool(t.id)}
            className="space-glass hover:border-[#8B5CF6]/50 transition-all duration-300 p-6 text-left group"
          >
            <span className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#94A6C8] group-hover:text-[#A78BFA] group-hover:border-[#8B5CF6]/40 transition-colors">
              <t.icon size={20} />
            </span>
            <h3 className="mt-4 text-base font-bold font-syne text-white">{t.title}</h3>
            <p className="mt-1.5 text-sm text-[#94A6C8] leading-relaxed">{t.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#A78BFA]">
              Open tool <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  </>
);