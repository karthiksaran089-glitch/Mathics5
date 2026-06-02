'use client';
import React, { useState } from 'react';
import Toast from '@/components/ui/Toast';
import PracticeConfigPhase from './PracticeConfigPhase';
import PracticeQuestionPhase from './PracticeQuestionPhase';
import PracticeSummaryPhase from './PracticeSummaryPhase';

export type PracticePhase = 'config' | 'question' | 'feedback' | 'summary';

export interface PracticeConfig {
  selectedTopics: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  questionCount: number;
}

export interface PracticeQuestionResult {
  questionId: string;
  questionNum: number;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  correct: boolean | 'timeout';
  timeUsed: number;
  hintUsed: boolean;
}

export interface PracticeSessionState {
  phase: PracticePhase;
  config: PracticeConfig;
  currentQuestion: number;
  results: PracticeQuestionResult[];
}

const DEFAULT_CONFIG: PracticeConfig = {
  selectedTopics: [],
  difficulty: 'Mixed',
  questionCount: 10,
};

export default function PracticeModeClient() {
  const [session, setSession] = useState<PracticeSessionState>({
    phase: 'config',
    config: DEFAULT_CONFIG,
    currentQuestion: 0,
    results: [],
  });

  const [currentFeedback, setCurrentFeedback] = useState<{
    correct: boolean | 'timeout';
    selectedOption: number | null;
    correctOption: number;
    explanation: string;
    questionText: string;
    options: string[];
    topic: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    timeUsed: number;
    hintUsed: boolean;
  } | null>(null);

  const startSession = (config: PracticeConfig) => {
    setSession({
      phase: 'question',
      config,
      currentQuestion: 1,
      results: [],
    });
    setCurrentFeedback(null);
  };

  const submitAnswer = (
    selectedOption: number | null,
    correctOption: number,
    isCorrect: boolean | 'timeout',
    questionText: string,
    options: string[],
    explanation: string,
    topic: string,
    difficulty: 'Easy' | 'Medium' | 'Hard',
    timeUsed: number,
    hintUsed: boolean
  ) => {
    const result: PracticeQuestionResult = {
      questionId: `pq-${session.currentQuestion}`,
      questionNum: session.currentQuestion,
      topic,
      difficulty,
      correct: isCorrect,
      timeUsed,
      hintUsed,
    };

    setCurrentFeedback({
      correct: isCorrect,
      selectedOption,
      correctOption,
      explanation,
      questionText,
      options,
      topic,
      difficulty,
      timeUsed,
      hintUsed,
    });

    setSession((prev) => ({
      ...prev,
      phase: 'feedback',
      results: [...prev.results, result],
    }));
  };

  const nextQuestion = () => {
    if (session.currentQuestion >= session.config.questionCount) {
      setSession((prev) => ({ ...prev, phase: 'summary' }));
    } else {
      setSession((prev) => ({
        ...prev,
        phase: 'question',
        currentQuestion: prev.currentQuestion + 1,
      }));
      setCurrentFeedback(null);
    }
  };

  const playAgain = () => {
    setSession({
      phase: 'question',
      config: session.config,
      currentQuestion: 1,
      results: [],
    });
    setCurrentFeedback(null);
  };

  const tryNewQuestions = () => {
    setSession({
      phase: 'config',
      config: DEFAULT_CONFIG,
      currentQuestion: 0,
      results: [],
    });
    setCurrentFeedback(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Practice Header */}
      <div className="sticky top-0 z-10 bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-foreground">Practice Mode</span>
            {session.phase !== 'config' && (
              <>
                <div className="w-px h-4 bg-border" />
                <span className="text-xs text-muted-foreground font-mono-data">
                  {session.phase === 'summary' ?'Complete'
                    : `Q${session.currentQuestion} / ${session.config.questionCount}`}
                </span>
              </>
            )}
          </div>
          {session.phase !== 'config' && session.phase !== 'summary' && (
            <div className="flex items-center gap-2">
              {/* Progress bar */}
              <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{
                    width: `${((session.currentQuestion - 1) / session.config.questionCount) * 100}%`,
                  }}
                />
              </div>
              <span className="text-[11px] font-mono-data text-muted-foreground">
                {Math.round(((session.currentQuestion - 1) / session.config.questionCount) * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 lg:px-8 py-6">
        {session.phase === 'config' && (
          <PracticeConfigPhase onStart={startSession} />
        )}
        {(session.phase === 'question' || session.phase === 'feedback') && (
          <PracticeQuestionPhase
            session={session}
            feedback={currentFeedback}
            onSubmit={submitAnswer}
            onNext={nextQuestion}
          />
        )}
        {session.phase === 'summary' && (
          <PracticeSummaryPhase
            session={session}
            onPlayAgain={playAgain}
            onTryNew={tryNewQuestions}
          />
        )}
      </div>
      <Toast />
    </div>
  );
}
