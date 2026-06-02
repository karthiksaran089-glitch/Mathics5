'use client';
import React, { useState } from 'react';
import Toast from '@/components/ui/Toast';
import RankedHeader from './RankedHeader';
import DraftBanPhase from './DraftBanPhase';
import QuestionPhase from './QuestionPhase';
import FeedbackPhase from './FeedbackPhase';
import SummaryPhase from './SummaryPhase';

export type RankedPhase = 'lobby' | 'question' | 'feedback' | 'summary';

export interface QuestionResult {
  questionId: string;
  questionNum: number;
  topic: string;
  correct: boolean | 'timeout';
  lpDelta: number;
  timeUsed: number;
}

export interface SessionState {
  phase: RankedPhase;
  currentQuestion: number;
  totalQuestions: number;
  lpWager: number;
  selectedTopics: string[];
  bannedTopics: string[];
  results: QuestionResult[];
  currentLP: number;
  baseLP: number;
}

const INITIAL_LP = 847;

export default function RankedModeClient() {
  const [session, setSession] = useState<SessionState>({
    phase: 'lobby',
    currentQuestion: 0,
    totalQuestions: 10,
    lpWager: 100,
    selectedTopics: [],
    bannedTopics: [],
    results: [],
    currentLP: INITIAL_LP,
    baseLP: INITIAL_LP,
  });

  const [currentFeedback, setCurrentFeedback] = useState<{
    correct: boolean | 'timeout';
    selectedOption: number | null;
    correctOption: number;
    explanation: string;
    questionText: string;
    options: string[];
    lpDelta: number;
    topic: string;
    timeUsed: number;
  } | null>(null);

  const startMatch = (lpWager: number, selectedTopics: string[], bannedTopics: string[]) => {
    setSession((prev) => ({
      ...prev,
      phase: 'question',
      currentQuestion: 1,
      lpWager,
      selectedTopics,
      bannedTopics,
      results: [],
      currentLP: INITIAL_LP,
      baseLP: INITIAL_LP,
    }));
  };

  const submitAnswer = (
    selectedOption: number | null,
    correctOption: number,
    isCorrect: boolean | 'timeout',
    questionText: string,
    options: string[],
    explanation: string,
    topic: string,
    timeUsed: number
  ) => {
    const lpDelta = isCorrect === true
      ? session.lpWager
      : isCorrect === 'timeout'
      ? -Math.floor(session.lpWager * 0.5)
      : -session.lpWager;

    const result: QuestionResult = {
      questionId: `q-${session.currentQuestion}`,
      questionNum: session.currentQuestion,
      topic,
      correct: isCorrect,
      lpDelta,
      timeUsed,
    };

    setCurrentFeedback({
      correct: isCorrect,
      selectedOption,
      correctOption,
      explanation,
      questionText,
      options,
      lpDelta,
      topic,
      timeUsed,
    });

    setSession((prev) => ({
      ...prev,
      phase: 'feedback',
      results: [...prev.results, result],
      currentLP: prev.currentLP + lpDelta,
    }));
  };

  const nextQuestion = () => {
    if (session.currentQuestion >= session.totalQuestions) {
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
      phase: 'lobby',
      currentQuestion: 0,
      totalQuestions: 10,
      lpWager: 100,
      selectedTopics: [],
      bannedTopics: [],
      results: [],
      currentLP: INITIAL_LP,
      baseLP: INITIAL_LP,
    });
    setCurrentFeedback(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <RankedHeader session={session} />

      {/* Full-width container with equal px-4 padding, no left offset */}
      <div className="w-full px-4 py-4 lg:max-w-screen-xl lg:mx-auto lg:px-8 lg:py-6">
        {session.phase === 'lobby' && (
          <DraftBanPhase onStart={startMatch} />
        )}
        {session.phase === 'question' && (
          <QuestionPhase session={session} onSubmit={submitAnswer} />
        )}
        {session.phase === 'feedback' && currentFeedback && (
          <FeedbackPhase
            feedback={currentFeedback}
            session={session}
            onNext={nextQuestion}
          />
        )}
        {session.phase === 'summary' && (
          <SummaryPhase session={session} onPlayAgain={playAgain} />
        )}
      </div>

      <Toast />
    </div>
  );
}