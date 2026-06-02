'use client';
import React from 'react';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import Badge from '@/components/ui/Badge';
import { Trophy, ChevronRight, Flame, Star } from 'lucide-react';
import type { SessionState } from './RankedModeClient';

const STEPS = [
  { key: 'step-draft', label: 'Draft & Ban', phase: 'lobby' },
  { key: 'step-question', label: 'Question', phase: 'question' },
  { key: 'step-feedback', label: 'Feedback', phase: 'feedback' },
  { key: 'step-summary', label: 'Summary', phase: 'summary' },
];

interface RankedHeaderProps {
  session: SessionState;
}

export default function RankedHeader({ session }: RankedHeaderProps) {
  const activeIndex = STEPS.findIndex((s) => s.phase === session.phase);
  const lpDelta = session.currentLP - session.baseLP;

  return (
    <header className="sticky top-0 z-10 bg-card/90 backdrop-blur-md border-b border-border">
      <div className="max-w-screen-xl mx-auto px-4 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Left: LP display */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <AppLogo size={28} />
            <span className="hidden sm:block font-bold text-sm text-gradient-primary">GateMathics</span>
          </Link>
          <div className="h-5 w-px bg-border hidden sm:block" />
          <div className="flex items-center gap-1.5">
            <Trophy size={14} className="text-accent" />
            <span className="font-mono-data text-sm font-bold text-accent">{session.currentLP} LP</span>
            {lpDelta !== 0 && (
              <span className={`font-mono-data text-xs font-semibold ${lpDelta > 0 ? 'text-success' : 'text-danger'}`}>
                ({lpDelta > 0 ? '+' : ''}{lpDelta})
              </span>
            )}
          </div>
          <Badge variant="silver" size="sm">
            <Star size={9} />
            Silver
          </Badge>
        </div>

        {/* Center: Step progress */}
        <div className="hidden md:flex items-center gap-1">
          {STEPS.map((step, i) => {
            const isActive = step.phase === session.phase;
            const isPast = i < activeIndex;
            return (
              <React.Fragment key={step.key}>
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-accent/20 text-accent border border-accent/40'
                      : isPast
                      ? 'text-success' :'text-muted-foreground'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive
                        ? 'bg-accent text-accent-foreground'
                        : isPast
                        ? 'bg-success text-white' :'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isPast ? '✓' : i + 1}
                  </span>
                  {step.label}
                </div>
                {i < STEPS.length - 1 && (
                  <ChevronRight size={12} className="text-border" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right: Ranked mode badge + question counter */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {session.phase === 'question' || session.phase === 'feedback' ? (
            <span className="font-mono-data text-xs text-muted-foreground">
              Q {session.currentQuestion}/{session.totalQuestions}
            </span>
          ) : null}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/15 border border-accent/30">
            <Flame size={12} className="text-accent" />
            <span className="text-[11px] font-bold text-accent uppercase tracking-wide">Ranked</span>
          </div>
        </div>
      </div>
    </header>
  );
}