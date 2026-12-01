import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, FileText, Film, RefreshCw } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { SignInButton, SignUpButton } from '@clerk/clerk-react';
import { DEMO_MODE } from '../config/auth';

const WorkspaceAction: React.FC<React.PropsWithChildren<{ className: string; signUp?: boolean }>> = ({ children, className, signUp = false }) => {
  if (DEMO_MODE) return <Link to="/dashboard" className={className}>{children}</Link>;
  return signUp
    ? <SignUpButton mode="modal"><button className={className}>{children}</button></SignUpButton>
    : <SignInButton mode="modal"><button className={className}>{children}</button></SignInButton>;
};

const FEATURES = [
  {
    num: '01',
    icon: <MessageSquare size={20} />,
    title: 'AI Brainstorm',
    desc: 'Socratic prompts, concept mapping, and study plans that keep your thinking in motion.',
  },
  {
    num: '02',
    icon: <FileText size={20} />,
    title: 'File Analyzer',
    desc: 'Upload your performance data and surface exactly where your attention should go next.',
  },
  {
    num: '03',
    icon: <Film size={20} />,
    title: 'Video Summaries',
    desc: 'Turn long lectures into clean takeaways, timestamps, and revision-ready notes.',
  },
  {
    num: '04',
    icon: <RefreshCw size={20} />,
    title: 'Backup & Restore',
    desc: 'Back up and restore every learning artifact — chat threads, analyses, summaries, focus sessions.',
  },
];

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-swiss-bg text-swiss-ink">
      {/* ── Sticky header ─────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 bg-swiss-bg px-6 py-3 md:px-10"
        style={{ borderBottom: '2px solid #141414' }}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6">
          <p
            className="font-black tracking-tighter text-swiss-ink"
            style={{ fontSize: 20, letterSpacing: '-0.045em' }}
          >
            Cognito
          </p>

          {/* Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            <a
              href="#features"
              className="px-4 py-2 text-[13px] font-semibold uppercase tracking-widest text-swiss-muted transition-colors hover:text-swiss-ink"
              style={{ letterSpacing: '0.08em' }}
            >
              Features
            </a>
            <a
              href="#about"
              className="px-4 py-2 text-[13px] font-semibold uppercase tracking-widest text-swiss-muted transition-colors hover:text-swiss-ink"
              style={{ letterSpacing: '0.08em' }}
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {!DEMO_MODE && <SignInButton mode="modal"><button className="swiss-btn-muted px-4 py-2">Log in</button></SignInButton>}
            <WorkspaceAction signUp className="swiss-btn-primary inline-flex items-center gap-2 px-5 py-2">{DEMO_MODE ? 'Open workspace' : 'Start free'} <ArrowRight size={13} /></WorkspaceAction>
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="hero-arrive mx-auto max-w-[1280px] px-6 pb-24 pt-20 md:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Left: headline + CTA */}
          <div className="flex flex-col justify-center">
            <div
              className="mb-8 inline-block"
              style={{ borderBottom: '2px solid #141414', paddingBottom: 4, width: 'fit-content' }}
            >
              <span className="mono-label" style={{ color: '#C43218' }}>
                AI Study Companion
              </span>
            </div>

            <h1
              className="font-black text-swiss-ink"
              style={{
                fontSize: 'clamp(40px, 6vw, 72px)',
                lineHeight: 1.05,
                letterSpacing: '-0.045em',
                maxWidth: '14ch',
              }}
            >
              Study tools built for deep work.
            </h1>

            <p className="mt-6 max-w-[55ch] text-[17px] leading-relaxed text-swiss-muted">
              Cognito combines AI tutoring, data-driven study insights, video synthesis, and
              library workflows — all in a single focused workspace.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <WorkspaceAction signUp className="swiss-btn-primary inline-flex items-center gap-2 px-7 py-3 text-[13px]">{DEMO_MODE ? 'Enter Cognito' : 'Start studying'} <ArrowRight size={14} /></WorkspaceAction>
              <a
                href="#features"
                className="swiss-btn px-7 py-3 text-[13px]"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Right: index card */}
          <div
            className="hidden lg:block"
            style={{ border: '2px solid #141414', borderRadius: 4, background: '#FFFFFF', padding: 32 }}
          >
            <p className="mono-label mb-6" style={{ borderBottom: '1px solid #D4D3CD', paddingBottom: 12 }}>
              Tool Index — {new Date().getFullYear()}
            </p>
            {FEATURES.map((f) => (
              <div
                key={f.num}
                className="flex items-start gap-4 py-4"
                style={{ borderBottom: '1px solid #D4D3CD' }}
              >
                <span
                  className="font-mono text-xs font-bold leading-none text-swiss-muted flex-shrink-0 mt-0.5"
                  style={{ width: 24, color: '#5C5C58', letterSpacing: '0.04em' }}
                >
                  {f.num}
                </span>
                <span className="flex-shrink-0 text-swiss-red mt-0.5">{f.icon}</span>
                <div>
                  <p className="text-[14px] font-bold tracking-tight text-swiss-ink">{f.title}</p>
                  <p className="mt-1 text-[13px] leading-snug text-swiss-muted">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <ScrollReveal>
      <section
        id="features"
        className="mx-auto max-w-[1280px] px-6 pb-24 md:px-10"
        style={{ borderTop: '2px solid #141414', paddingTop: 64 }}
      >
        <div className="mb-12">
          <h2
            className="font-black text-swiss-ink"
            style={{ fontSize: 'clamp(28px, 4vw, 48px)', letterSpacing: '-0.04em' }}
          >
            A toolkit for focused learning.
          </h2>
          <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-swiss-muted">
            Every tool is designed to reduce friction and keep you in flow — not distract you from it.
          </p>
        </div>

        <div className="grid gap-px bg-swiss-ink md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.num}
              className="landing-feature-card flex flex-col gap-4 bg-white p-8"
            >
              <div className="flex items-center justify-between">
                <span className="landing-feature-icon text-swiss-red">{f.icon}</span>
                <span
                  className="font-mono text-xs font-bold text-swiss-muted"
                  style={{ letterSpacing: '0.08em' }}
                >
                  {f.num}
                </span>
              </div>
              <h3
                className="font-bold text-swiss-ink"
                style={{ fontSize: 18, letterSpacing: '-0.02em' }}
              >
                {f.title}
              </h3>
              <p className="text-[14px] leading-relaxed text-swiss-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* ── About / CTA ──────────────────────────────────────────────── */}
      <ScrollReveal>
      <section
        id="about"
        className="mx-auto max-w-[1280px] px-6 pb-24 md:px-10"
        style={{ borderTop: '2px solid #141414', paddingTop: 64 }}
      >
        <div
          className="grid gap-12 lg:grid-cols-2"
        >
          <div>
            <h2
              className="font-black text-swiss-ink"
              style={{ fontSize: 'clamp(28px, 4vw, 48px)', letterSpacing: '-0.04em' }}
            >
              Designed for the long session.
            </h2>
            <p className="mt-5 max-w-[55ch] text-[16px] leading-relaxed text-swiss-muted">
              Cognito keeps each surface flat and readable, with a clear path from a learning question
              to useful practice. Light theme, clean grid, purposeful detail.
            </p>
            <div className="mt-8">
              <WorkspaceAction className="swiss-btn-primary inline-flex items-center gap-2 px-7 py-3 text-[13px]">{DEMO_MODE ? 'Continue to Dashboard' : 'Log in to continue'} <ArrowRight size={14} /></WorkspaceAction>
            </div>
          </div>

          <div
            className="grid grid-cols-2 gap-px bg-swiss-ink"
          >
            {[
              { label: 'Chat Threads', value: 'Unlimited' },
              { label: 'File Analyses', value: 'CSV → AI' },
              { label: 'Video Summaries', value: 'Any YouTube URL' },
              { label: 'Library Backup', value: 'JSON export' },
            ].map((item) => (
              <div key={item.label} className="bg-white p-6">
                <p className="mono-label mb-2">{item.label}</p>
                <p
                  className="font-bold text-swiss-ink"
                  style={{ fontSize: 20, letterSpacing: '-0.02em' }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer
        className="px-6 py-6 md:px-10"
        style={{ borderTop: '2px solid #141414', background: '#141414', color: '#F3F2EE' }}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
          <p className="font-black tracking-tighter" style={{ fontSize: 18, letterSpacing: '-0.04em' }}>
            Cognito
          </p>
          <p className="mono-label" style={{ color: '#D4D3CD' }}>
            AI Study Companion — {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
