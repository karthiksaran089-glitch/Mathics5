'use client';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { BookOpen, Clock, Lightbulb, CheckCircle2, XCircle, ChevronRight, Loader2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import QuestionTimer from '@/app/ranked-mode-screen/components/QuestionTimer';
import { useChat } from '@/lib/hooks/useChat';
import { toast } from 'sonner';
import type { PracticeSessionState } from './PracticeModeClient';
import {
  fetchPracticeFallbackQuestion,
  type FallbackQuestion,
} from '@/lib/questions/fallbackQuestions';

// Topic ID → display name mapping (shared with PracticeConfigPhase)
const TOPIC_MAP: Record<string, string> = {
  'topic-os': 'Operating Systems', 'topic-dbms': 'DBMS', 'topic-algo': 'Algorithms',
  'topic-ds': 'Data Structures', 'topic-cn': 'Computer Networks', 'topic-toc': 'Theory of Computation',
  'topic-co': 'Computer Organisation', 'topic-dm': 'Discrete Mathematics', 'topic-pl': 'Programming Languages',
  'topic-cd': 'Compiler Design', 'topic-se': 'Software Engineering', 'topic-ai': 'Artificial Intelligence',
};

// Static local question bank — last-resort fallback when both AI and Supabase are unavailable.
const LOCAL_PRACTICE_BANK: FallbackQuestion[] = [
  {
    id: 'local-p-001', topic: 'Algorithms', difficulty: 'Medium', timeLimit: 60,
    text: 'What is the time complexity of building a max-heap from an unsorted array of n elements using the standard bottom-up heapify algorithm?',
    options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n²)'],
    correct: 1,
    explanation: 'Building a heap from an unsorted array using bottom-up heapify runs in O(n) time.',
    hint: 'Think about how many nodes are at each level of the heap and how much work each sift-down requires at that level.',
  },
  {
    id: 'local-p-002', topic: 'Operating Systems', difficulty: 'Hard', timeLimit: 75,
    text: "In a system using the Banker's Algorithm for deadlock avoidance, a process is in a SAFE state if:",
    options: ['All resources are currently available', 'There exists a safe sequence of process execution', 'No process is waiting for resources', 'The system is in a consistent state'],
    correct: 1,
    explanation: "The Banker's Algorithm defines a safe state as one where there exists at least one safe sequence.",
    hint: 'A safe state does not mean all resources are free right now — it means there is an ordering where every process can eventually finish.',
  },
  {
    id: 'local-p-003', topic: 'DBMS', difficulty: 'Medium', timeLimit: 60,
    text: 'Which normal form is violated when a non-prime attribute depends on only part of a composite primary key?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correct: 1,
    explanation: '2NF is violated when a non-prime attribute has a partial dependency on a composite primary key.',
    hint: 'Focus on the word "partial" — the attribute depends on only a part of the composite key, not the whole key.',
  },
  {
    id: 'local-p-004', topic: 'Data Structures', difficulty: 'Easy', timeLimit: 45,
    text: 'In a singly linked list, inserting a node at the beginning (head) has time complexity:',
    options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
    correct: 2,
    explanation: 'Inserting at the head of a singly linked list is O(1).',
    hint: 'You do not need to traverse the list at all — you only update the head pointer.',
  },
  {
    id: 'local-p-005', topic: 'Theory of Computation', difficulty: 'Hard', timeLimit: 90,
    text: 'Which of the following languages is NOT context-free?',
    options: ['L = {aⁿbⁿ | n ≥ 0}', 'L = {aⁿbⁿcⁿ | n ≥ 0}', 'L = {ww^R | w ∈ {a,b}*}', 'L = {aⁿb²ⁿ | n ≥ 0}'],
    correct: 1,
    explanation: 'L = {aⁿbⁿcⁿ | n ≥ 0} is NOT context-free.',
    hint: 'A pushdown automaton has only one stack. Think about how many independent counts are needed.',
  },
  {
    id: 'local-p-006', topic: 'Computer Networks', difficulty: 'Medium', timeLimit: 60,
    text: 'In TCP, the purpose of the 3-way handshake is to:',
    options: ['Encrypt the data before transmission', 'Establish a reliable connection by synchronizing sequence numbers', 'Determine the maximum segment size', 'Authenticate the client and server'],
    correct: 1,
    explanation: 'The TCP 3-way handshake establishes a reliable, full-duplex connection by synchronizing ISNs.',
    hint: 'The key word is "synchronize" — both sides need to agree on starting sequence numbers.',
  },
  {
    id: 'local-p-007', topic: 'Discrete Mathematics', difficulty: 'Medium', timeLimit: 60,
    text: 'How many edges does a complete graph Kₙ have?',
    options: ['n(n-1)', 'n(n-1)/2', 'n²', 'n(n+1)/2'],
    correct: 1,
    explanation: 'A complete graph Kₙ has n(n-1)/2 edges.',
    hint: 'Think of it as choosing 2 vertices from n to form an edge — this is C(n, 2).',
  },
  {
    id: 'local-p-008', topic: 'Compiler Design', difficulty: 'Hard', timeLimit: 75,
    text: 'Which parsing technique is used by most modern compilers?',
    options: ['LL(1) top-down parsing', 'Recursive descent with backtracking', 'LALR(1) bottom-up parsing', 'Earley parsing'],
    correct: 2,
    explanation: 'LALR(1) is used by most compiler generators like yacc/bison.',
    hint: 'Think about which parser generator tools (yacc, bison) are most commonly used in practice.',
  },
  {
    id: 'local-p-009', topic: 'Software Engineering', difficulty: 'Easy', timeLimit: 45,
    text: 'In the context of software testing, which technique tests the software without knowledge of its internal structure?',
    options: ['White-box testing', 'Grey-box testing', 'Black-box testing', 'Structural testing'],
    correct: 2,
    explanation: 'Black-box testing tests software from the user\'s perspective without knowledge of internal code structure.',
    hint: 'Think about what "black box" means — you cannot see inside it.',
  },
  {
    id: 'local-p-010', topic: 'Computer Organisation', difficulty: 'Hard', timeLimit: 75,
    text: 'Which addressing mode uses the content of a register as the memory address of the operand?',
    options: ['Immediate addressing', 'Direct addressing', 'Register indirect addressing', 'Indexed addressing'],
    correct: 2,
    explanation: 'Register indirect addressing uses the value stored in a register as the memory address.',
    hint: 'The word "indirect" is the key — the register holds the address of the data, not the data itself.',
  },
  {
    id: 'local-p-011', topic: 'Programming Languages', difficulty: 'Medium', timeLimit: 60,
    text: 'Which of the following is a characteristic of a purely functional programming language?',
    options: ['Mutable state is allowed', 'Functions have side effects', 'Referential transparency is guaranteed', 'Loops are the primary control structure'],
    correct: 2,
    explanation: 'Referential transparency means that a function call can be replaced by its return value without changing program behavior.',
    hint: 'In a purely functional language, the same input always produces the same output with no observable side effects.',
  },
  {
    id: 'local-p-012', topic: 'Artificial Intelligence', difficulty: 'Medium', timeLimit: 60,
    text: 'In the A* search algorithm, which heuristic property guarantees that the algorithm will always find the optimal path?',
    options: ['Consistency (monotonicity)', 'Admissibility (never overestimates)', 'Completeness', 'Optimality'],
    correct: 1,
    explanation: 'An admissible heuristic never overestimates the true cost to reach the goal.',
    hint: 'Think about what happens if the heuristic overestimates — it might cause A* to skip the true optimal path.',
  },
];

function getLocalPracticeFallback(
  topics: string[],
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed',
  usedIds: string[]
): FallbackQuestion {
  let pool = LOCAL_PRACTICE_BANK.filter((q) => !usedIds.includes(q.id));
  if (topics.length > 0) {
    const topicFiltered = pool.filter((q) => topics.includes(q.topic));
    if (topicFiltered.length > 0) pool = topicFiltered;
  }
  if (difficulty !== 'Mixed') {
    const diffFiltered = pool.filter((q) => q.difficulty === difficulty);
    if (diffFiltered.length > 0) pool = diffFiltered;
  }
  if (pool.length === 0) pool = LOCAL_PRACTICE_BANK;
  return pool[Math.floor(Math.random() * pool.length)];
}

interface PracticeQuestionPhaseProps {
  session: PracticeSessionState;
  feedback: {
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
  } | null;
  onSubmit: (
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
  ) => void;
  onNext: () => void;
}

export default function PracticeQuestionPhase({ session, feedback, onSubmit, onNext }: PracticeQuestionPhaseProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timerStopped, setTimerStopped] = useState(false);
  const [timeUsed, setTimeUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintText, setHintText] = useState('');
  const [question, setQuestion] = useState<FallbackQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const hasSubmitted = useRef(false);
  const usedIdsRef = useRef<string[]>([]);

  const { response: aiResponse, isLoading: hintLoading, error: hintError, sendMessage } = useChat(
    'GEMINI',
    'gemini/gemini-2.5-flash',
    false
  );

  useEffect(() => {
    if (hintError) toast.error('Could not load hint. Try again.');
  }, [hintError]);

  useEffect(() => {
    if (aiResponse && !hintLoading) {
      setHintText(aiResponse);
    }
  }, [aiResponse, hintLoading]);

  // Load question from Supabase practice_questions table; fall back to local bank
  useEffect(() => {
    if (session.phase === 'feedback') return;
    let cancelled = false;
    setLoading(true);
    setSelectedOption(null);
    setTimerStopped(false);
    setTimeUsed(0);
    setShowHint(false);
    setHintUsed(false);
    setHintText('');
    hasSubmitted.current = false;

    const load = async () => {
      const topicNames = session.config.selectedTopics
        .map((id) => TOPIC_MAP[id] || id)
        .filter(Boolean);

      let loaded: FallbackQuestion | null = null;
      try {
        const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000));
        loaded = await Promise.race([
          fetchPracticeFallbackQuestion(topicNames, session.config.difficulty, usedIdsRef.current),
          timeoutPromise,
        ]);
      } catch {
        loaded = null;
      }

      if (!loaded) {
        loaded = getLocalPracticeFallback(topicNames, session.config.difficulty, usedIdsRef.current);
      }

      if (!cancelled) {
        usedIdsRef.current = [...usedIdsRef.current, loaded.id];
        setQuestion(loaded);
        setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [session.currentQuestion, session.phase, session.config.selectedTopics, session.config.difficulty]);

  const handleOptionSelect = (optionIndex: number) => {
    if (timerStopped || hasSubmitted.current || session.phase === 'feedback' || !question) return;
    setSelectedOption(optionIndex);
    setTimerStopped(true);
    hasSubmitted.current = true;
    const isCorrect = optionIndex === question.correct;
    setTimeout(() => {
      onSubmit(optionIndex, question.correct, isCorrect, question.text, question.options as string[], question.explanation, question.topic, question.difficulty, timeUsed, hintUsed);
    }, 500);
  };

  const handleTimeout = useCallback(() => {
    if (hasSubmitted.current || !question) return;
    hasSubmitted.current = true;
    setTimerStopped(true);
    setTimeout(() => {
      onSubmit(null, question.correct, 'timeout', question.text, question.options as string[], question.explanation, question.topic, question.difficulty, question.timeLimit, hintUsed);
    }, 400);
  }, [question, hintUsed, onSubmit]);

  const handleTick = useCallback((remaining: number) => {
    if (question) setTimeUsed(question.timeLimit - remaining);
  }, [question]);

  const handleRequestHint = () => {
    if (hintLoading || !question) return;
    setShowHint(true);
    setHintUsed(true);

    // If the question has a stored hint, use it directly (no AI call needed)
    if (question.hint) {
      setHintText(question.hint);
      return;
    }

    // Otherwise fall back to AI-generated hint
    sendMessage([
      {
        role: 'system',
        content: 'You are a GATE CS exam tutor. Give a concise, helpful hint (2-3 sentences max) that guides the student toward the answer without revealing it directly. Focus on the key concept needed.',
      },
      {
        role: 'user',
        content: `Question: ${question.text}\n\nOptions:\nA) ${question.options[0]}\nB) ${question.options[1]}\nC) ${question.options[2]}\nD) ${question.options[3]}\n\nTopic: ${question.topic}\n\nProvide a hint without revealing the answer.`,
      },
    ], { temperature: 0.5, max_tokens: 150 });
  };

  // Loading state
  if ((loading || !question) && session.phase !== 'feedback') {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center py-24">
        <Loader2 size={32} className="animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground text-sm">Loading question…</span>
      </div>
    );
  }

  const difficultyVariant = (question?.difficulty ?? 'Medium') === 'Easy' ? 'success' : (question?.difficulty ?? 'Medium') === 'Medium' ? 'warning' : 'danger';
  const isLastQuestion = session.currentQuestion >= session.config.questionCount;

  // Feedback view
  if (session.phase === 'feedback' && feedback) {
    const isCorrect = feedback.correct === true;
    const isTimeout = feedback.correct === 'timeout';
    const optionLabels = ['A', 'B', 'C', 'D'];
    const fbDiffVariant = feedback.difficulty === 'Easy' ? 'success' : feedback.difficulty === 'Medium' ? 'warning' : 'danger';

    return (
      <div className="max-w-3xl mx-auto fade-in-up">
        {/* Verdict banner */}
        <div className={`flex items-center justify-between gap-4 p-4 rounded-xl mb-5 border ${
          isCorrect ? 'bg-success/10 border-success/30' : isTimeout ? 'bg-warning/10 border-warning/30' : 'bg-danger/10 border-danger/30'
        }`}>
          <div className="flex items-center gap-3">
            {isCorrect ? <CheckCircle2 size={24} className="text-success" /> : isTimeout ? <Clock size={24} className="text-warning" /> : <XCircle size={24} className="text-danger" />}
            <div>
              <p className={`text-base font-bold ${isCorrect ? 'text-success' : isTimeout ? 'text-warning' : 'text-danger'}`}>
                {isCorrect ? 'Correct!' : isTimeout ? 'Time Out' : 'Incorrect'}
              </p>
              <p className="text-xs text-muted-foreground">
                {isTimeout ? 'You ran out of time' : isCorrect ? `Answered in ${feedback.timeUsed}s` : `You selected option ${feedback.selectedOption !== null ? optionLabels[feedback.selectedOption] : '—'}`}
                {feedback.hintUsed && ' · Hint used'}
              </p>
            </div>
          </div>
          <Badge variant={fbDiffVariant} size="sm">{feedback.difficulty}</Badge>
        </div>

        {/* Question recap */}
        <div className="card-elevated p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={13} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">{feedback.topic}</span>
          </div>
          <p className="text-sm font-medium text-foreground leading-relaxed mb-4">{feedback.questionText}</p>
          <div className="flex flex-col gap-2">
            {feedback.options.map((option, idx) => {
              const isCorrectOption = idx === feedback.correctOption;
              const isSelectedOption = idx === feedback.selectedOption;
              const isWrongSelected = isSelectedOption && !isCorrect;
              let cls = 'option-idle opacity-50';
              if (isCorrectOption) cls = 'option-correct';
              else if (isWrongSelected) cls = 'option-wrong';
              return (
                <div key={`fb-opt-${idx}`} className={`flex items-start gap-3 p-3 rounded-xl border ${cls}`}>
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${isCorrectOption ? 'bg-success text-white' : isWrongSelected ? 'bg-danger text-white' : 'bg-muted text-muted-foreground'}`}>
                    {optionLabels[idx]}
                  </span>
                  <span className="text-sm text-foreground leading-relaxed pt-0.5 flex-1">{option}</span>
                  {isCorrectOption && <CheckCircle2 size={15} className="text-success flex-shrink-0 mt-0.5" />}
                  {isWrongSelected && <XCircle size={15} className="text-danger flex-shrink-0 mt-0.5" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Explanation */}
        <div className="card-elevated p-5 mb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Explanation</p>
          <p className="text-sm text-foreground leading-relaxed">{feedback.explanation}</p>
        </div>

        <div className="flex justify-end">
          <button onClick={onNext} className="btn-primary flex items-center gap-2 px-6 py-3 text-sm">
            {isLastQuestion ? 'View Practice Summary' : 'Next Question'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (!question) return null;

  // Question view
  return (
    <div className="max-w-3xl mx-auto fade-in-up">
      {/* Question header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono-data text-sm font-bold text-muted-foreground">
            Question {session.currentQuestion} of {session.config.questionCount}
          </span>
          <Badge variant={difficultyVariant} size="sm">{question.difficulty}</Badge>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted border border-border">
            <BookOpen size={10} className="text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground font-medium">{question.topic}</span>
          </div>
        </div>
        <QuestionTimer
          key={`ptimer-q${session.currentQuestion}`}
          totalSeconds={question.timeLimit}
          stopped={timerStopped}
          onTimeout={handleTimeout}
          onTick={handleTick}
        />
      </div>

      {/* Question Card */}
      <div className="card-elevated p-6 mb-5">
        <p className="text-base font-medium text-foreground leading-relaxed">{question.text}</p>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-3 mb-5">
        {question.options.map((option, idx) => {
          const optionKeys = ['A', 'B', 'C', 'D'];
          const isSelected = selectedOption === idx;
          const optionClass = !timerStopped
            ? isSelected ? 'option-selected' : 'option-idle cursor-pointer' : isSelected ?'option-selected' : 'option-idle opacity-60 cursor-not-allowed';
          return (
            <button
              key={`popt-${session.currentQuestion}-${idx}`}
              onClick={() => handleOptionSelect(idx)}
              disabled={timerStopped}
              className={`flex items-start gap-4 p-4 rounded-xl text-left transition-all duration-150 w-full ${optionClass}`}
            >
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${isSelected ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                {optionKeys[idx]}
              </span>
              <span className="text-sm text-foreground leading-relaxed pt-0.5 flex-1">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Hint Section */}
      <div className="card-elevated p-4">
        {!showHint ? (
          <button
            onClick={handleRequestHint}
            disabled={timerStopped}
            className="flex items-center gap-2.5 w-full text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/25 transition-colors">
              <Lightbulb size={15} className="text-accent" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Need a hint?</p>
              <p className="text-xs text-muted-foreground">Guided hint — won&apos;t reveal the answer</p>
            </div>
            <span className="ml-auto text-xs text-accent font-semibold">Show Hint →</span>
          </button>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Lightbulb size={14} className="text-accent" />
              </div>
              <p className="text-xs font-bold text-accent uppercase tracking-widest">Hint</p>
            </div>
            {hintLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 size={14} className="animate-spin" />
                Loading hint...
              </div>
            ) : (
              <p className="text-sm text-foreground leading-relaxed">{hintText || 'Think about the core concept this question is testing.'}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
