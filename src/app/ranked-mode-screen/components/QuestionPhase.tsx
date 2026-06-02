'use client';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import QuestionTimer from './QuestionTimer';
import Badge from '@/components/ui/Badge';
import { BookOpen, Clock, Loader2 } from 'lucide-react';
import type { SessionState } from './RankedModeClient';
import {
  fetchRankedFallbackQuestion,
  type FallbackQuestion,
} from '@/lib/questions/fallbackQuestions';

// Static local question bank — used as last-resort fallback when both AI
// and Supabase are unavailable (e.g. no network at all).
const LOCAL_QUESTION_BANK: FallbackQuestion[] = [
  {
    id: 'local-r-001',
    topic: 'Algorithms',
    difficulty: 'Medium',
    timeLimit: 60,
    text: 'What is the time complexity of building a max-heap from an unsorted array of n elements using the standard bottom-up heapify algorithm?',
    options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n²)'],
    correct: 1,
    explanation: 'Building a heap from an unsorted array using bottom-up heapify runs in O(n) time. Although each individual sift-down is O(log n), most elements are near the leaves and require only O(1) work. The total work sums to O(n) by analysis of the geometric series.',
  },
  {
    id: 'local-r-002',
    topic: 'Operating Systems',
    difficulty: 'Hard',
    timeLimit: 75,
    text: "In a system using the Banker's Algorithm for deadlock avoidance, a process is in a SAFE state if:",
    options: ['All resources are currently available', 'There exists a safe sequence of process execution', 'No process is waiting for resources', 'The system is in a consistent state'],
    correct: 1,
    explanation: "The Banker's Algorithm defines a safe state as one where there exists at least one safe sequence — an ordering of all processes such that each process can obtain all its required resources and complete.",
  },
  {
    id: 'local-r-003',
    topic: 'DBMS',
    difficulty: 'Medium',
    timeLimit: 60,
    text: 'Which normal form is violated when a non-prime attribute depends on only part of a composite primary key?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correct: 1,
    explanation: '2NF (Second Normal Form) is violated when a non-prime attribute has a partial dependency on a composite primary key.',
  },
  {
    id: 'local-r-004',
    topic: 'Data Structures',
    difficulty: 'Easy',
    timeLimit: 45,
    text: 'In a singly linked list, inserting a node at the beginning (head) has time complexity:',
    options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
    correct: 2,
    explanation: 'Inserting at the head of a singly linked list is O(1) because it only requires creating the new node, setting its next pointer to the current head, and updating the head pointer.',
  },
  {
    id: 'local-r-005',
    topic: 'Theory of Computation',
    difficulty: 'Hard',
    timeLimit: 90,
    text: 'Which of the following languages is NOT context-free?',
    options: ['L = {aⁿbⁿ | n ≥ 0}', 'L = {aⁿbⁿcⁿ | n ≥ 0}', 'L = {ww^R | w ∈ {a,b}*}', 'L = {aⁿb²ⁿ | n ≥ 0}'],
    correct: 1,
    explanation: 'L = {aⁿbⁿcⁿ | n ≥ 0} is NOT context-free. It requires counting and matching three quantities simultaneously, which a PDA cannot do.',
  },
  {
    id: 'local-r-006',
    topic: 'Computer Networks',
    difficulty: 'Medium',
    timeLimit: 60,
    text: 'In TCP, the purpose of the 3-way handshake is to:',
    options: ['Encrypt the data before transmission', 'Establish a reliable connection by synchronizing sequence numbers', 'Determine the maximum segment size', 'Authenticate the client and server'],
    correct: 1,
    explanation: 'The TCP 3-way handshake (SYN → SYN-ACK → ACK) establishes a reliable, full-duplex connection by synchronizing initial sequence numbers (ISNs) between client and server.',
  },
  {
    id: 'local-r-007',
    topic: 'Discrete Mathematics',
    difficulty: 'Medium',
    timeLimit: 60,
    text: 'How many edges does a complete graph Kₙ have?',
    options: ['n(n-1)', 'n(n-1)/2', 'n²', 'n(n+1)/2'],
    correct: 1,
    explanation: 'A complete graph Kₙ has n(n-1)/2 edges. Each of the n vertices connects to every other vertex, giving n(n-1) directed pairs. Since each undirected edge is counted twice, we divide by 2.',
  },
  {
    id: 'local-r-008',
    topic: 'Computer Organisation',
    difficulty: 'Hard',
    timeLimit: 75,
    text: 'In a direct-mapped cache with 16 cache lines and block size of 4 words, what is the cache line number for memory address 0x2C (decimal 44)?',
    options: ['3', '11', '2', '7'],
    correct: 1,
    explanation: 'For address 44 (binary: 101100): block offset = lower 2 bits = 00. Cache index = next 4 bits = 1011 = 11 in decimal. So the cache line number is 11.',
  },
  {
    id: 'local-r-009',
    topic: 'Compiler Design',
    difficulty: 'Hard',
    timeLimit: 75,
    text: 'Which parsing technique is used by most modern compilers for its efficiency and ability to handle most programming language grammars?',
    options: ['LL(1) top-down parsing', 'Recursive descent with backtracking', 'LALR(1) bottom-up parsing', 'Earley parsing'],
    correct: 2,
    explanation: 'LALR(1) (Look-Ahead LR with 1 token of lookahead) is the parsing technique used by most compiler generators like yacc/bison. It handles a large class of grammars efficiently in O(n) time.',
  },
  {
    id: 'local-r-010',
    topic: 'Software Engineering',
    difficulty: 'Easy',
    timeLimit: 45,
    text: 'In the context of software testing, which technique tests the software without knowledge of its internal structure?',
    options: ['White-box testing', 'Grey-box testing', 'Black-box testing', 'Structural testing'],
    correct: 2,
    explanation: "Black-box testing (also called functional testing) tests software from the user's perspective without knowledge of internal code structure.",
  },
];

function getLocalFallback(topics: string[], usedIds: string[]): FallbackQuestion {
  let pool = LOCAL_QUESTION_BANK.filter((q) => !usedIds.includes(q.id));
  if (topics.length > 0) {
    const topicFiltered = pool.filter((q) => topics.includes(q.topic));
    if (topicFiltered.length > 0) pool = topicFiltered;
  }
  if (pool.length === 0) pool = LOCAL_QUESTION_BANK;
  return pool[Math.floor(Math.random() * pool.length)];
}

interface QuestionPhaseProps {
  session: SessionState;
  onSubmit: (
    selectedOption: number | null,
    correctOption: number,
    isCorrect: boolean | 'timeout',
    questionText: string,
    options: string[],
    explanation: string,
    topic: string,
    timeUsed: number
  ) => void;
}

export default function QuestionPhase({ session, onSubmit }: QuestionPhaseProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timerStopped, setTimerStopped] = useState(false);
  const [timeUsed, setTimeUsed] = useState(0);
  const [question, setQuestion] = useState<FallbackQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const hasSubmitted = useRef(false);
  const usedIdsRef = useRef<string[]>([]);

  // Load question: try Supabase ranked_questions table, fall back to local bank
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSelectedOption(null);
    setTimerStopped(false);
    setTimeUsed(0);
    hasSubmitted.current = false;

    const load = async () => {
      // Map topic IDs to topic names (same mapping as DraftBanPhase)
      const topicMap: Record<string, string> = {
        'topic-os': 'Operating Systems', 'topic-dbms': 'DBMS', 'topic-algo': 'Algorithms',
        'topic-ds': 'Data Structures', 'topic-cn': 'Computer Networks', 'topic-toc': 'Theory of Computation',
        'topic-co': 'Computer Organisation', 'topic-dm': 'Discrete Mathematics', 'topic-pl': 'Programming Languages',
        'topic-cd': 'Compiler Design', 'topic-se': 'Software Engineering', 'topic-ai': 'Artificial Intelligence',
      };
      const topicNames = session.selectedTopics.map((id) => topicMap[id] || id).filter(Boolean);

      // Try Supabase fallback table first (with 4s timeout)
      let loaded: FallbackQuestion | null = null;
      try {
        const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000));
        loaded = await Promise.race([
          fetchRankedFallbackQuestion(topicNames, usedIdsRef.current),
          timeoutPromise,
        ]);
      } catch {
        loaded = null;
      }

      // If Supabase failed or timed out, use local bank
      if (!loaded) {
        loaded = getLocalFallback(topicNames, usedIdsRef.current);
      }

      if (!cancelled) {
        usedIdsRef.current = [...usedIdsRef.current, loaded.id];
        setQuestion(loaded);
        setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [session.currentQuestion, session.selectedTopics]);

  const handleOptionSelect = (optionIndex: number) => {
    if (timerStopped || hasSubmitted.current || !question) return;
    setSelectedOption(optionIndex);
    setTimerStopped(true);
    hasSubmitted.current = true;
    const isCorrect = optionIndex === question.correct;
    setTimeout(() => {
      onSubmit(optionIndex, question.correct, isCorrect, question.text, question.options as string[], question.explanation, question.topic, timeUsed);
    }, 600);
  };

  const handleTimeout = useCallback(() => {
    if (hasSubmitted.current || !question) return;
    hasSubmitted.current = true;
    setTimerStopped(true);
    setTimeout(() => {
      onSubmit(null, question.correct, 'timeout', question.text, question.options as string[], question.explanation, question.topic, question.timeLimit);
    }, 400);
  }, [question, onSubmit]);

  const handleTick = useCallback((remaining: number) => {
    if (question) setTimeUsed(question.timeLimit - remaining);
  }, [question]);

  if (loading || !question) {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center py-24">
        <Loader2 size={32} className="animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground text-sm">Loading question…</span>
      </div>
    );
  }

  const difficultyVariant = question.difficulty === 'Easy' ? 'success' : question.difficulty === 'Medium' ? 'warning' : 'danger';

  return (
    <div className="max-w-3xl mx-auto fade-in-up">
      {/* Question header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono-data text-sm font-bold text-muted-foreground">
            Question {session.currentQuestion} of {session.totalQuestions}
          </span>
          <Badge variant={difficultyVariant} size="sm">{question.difficulty}</Badge>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted border border-border">
            <BookOpen size={10} className="text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground font-medium">{question.topic}</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20">
            <Clock size={10} className="text-accent" />
            <span className="text-[11px] text-accent font-semibold font-mono-data">±{session.lpWager} LP</span>
          </div>
        </div>

        {/* Timer */}
        <QuestionTimer
          key={`timer-q${session.currentQuestion}`}
          totalSeconds={question.timeLimit}
          stopped={timerStopped}
          onTimeout={handleTimeout}
          onTick={handleTick}
        />
      </div>

      {/* Question Card */}
      <div className="card-elevated p-6 mb-5">
        <p className="text-base font-medium text-foreground leading-relaxed">
          {question.text}
        </p>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-3">
        {question.options.map((option, idx) => {
          const optionKeys = ['A', 'B', 'C', 'D'];
          const isSelected = selectedOption === idx;
          const optionClass = !timerStopped
            ? isSelected
              ? 'option-selected' : 'option-idle cursor-pointer'
            : isSelected
            ? 'option-selected' : 'option-idle opacity-60 cursor-not-allowed';

          return (
            <button
              key={`option-${session.currentQuestion}-${idx}`}
              onClick={() => handleOptionSelect(idx)}
              disabled={timerStopped}
              className={`flex items-start gap-4 p-4 rounded-xl text-left transition-all duration-150 w-full ${optionClass}`}
            >
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                isSelected ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
              }`}>
                {optionKeys[idx]}
              </span>
              <span className="text-sm text-foreground leading-relaxed pt-0.5">{option}</span>
            </button>
          );
        })}
      </div>

      {timerStopped && selectedOption === null && (
        <div className="mt-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-sm text-danger font-medium text-center">
          ⏱ Time&apos;s up! Moving to feedback…
        </div>
      )}
    </div>
  );
}