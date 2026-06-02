'use client';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { BookOpen, Clock, Lightbulb, CheckCircle2, XCircle, ChevronRight, Loader2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import QuestionTimer from '@/app/ranked-mode-screen/components/QuestionTimer';
import { useChat } from '@/lib/hooks/useChat';
import { toast } from 'sonner';
import type { PracticeSessionState } from './PracticeModeClient';

// Shared question bank — same as ranked mode, extended with difficulty tags
const QUESTION_BANK = [
  {
    id: 'pq-001', topic: 'Algorithms', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'What is the time complexity of building a max-heap from an unsorted array of n elements using the standard bottom-up heapify algorithm?',
    options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n²)'],
    correct: 1,
    explanation: 'Building a heap from an unsorted array using bottom-up heapify runs in O(n) time. Although each individual sift-down is O(log n), most elements are near the leaves and require only O(1) work. The total work sums to O(n) by analysis of the geometric series.',
  },
  {
    id: 'pq-002', topic: 'Operating Systems', difficulty: 'Hard' as const, timeLimit: 75,
    text: "In a system using the Banker's Algorithm for deadlock avoidance, a process is in a SAFE state if:",
    options: ['All resources are currently available', 'There exists a safe sequence of process execution', 'No process is waiting for resources', 'The system is in a consistent state'],
    correct: 1,
    explanation: "The Banker's Algorithm defines a safe state as one where there exists at least one safe sequence — an ordering of all processes such that each process can obtain all its required resources and complete, then releasing those resources for subsequent processes.",
  },
  {
    id: 'pq-003', topic: 'DBMS', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'Which normal form is violated when a non-prime attribute depends on only part of a composite primary key?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correct: 1,
    explanation: '2NF (Second Normal Form) is violated when a non-prime attribute has a partial dependency on a composite primary key — meaning it depends on only a subset of the key, not the full key.',
  },
  {
    id: 'pq-004', topic: 'Data Structures', difficulty: 'Easy' as const, timeLimit: 45,
    text: 'In a singly linked list, inserting a node at the beginning (head) has time complexity:',
    options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
    correct: 2,
    explanation: 'Inserting at the head of a singly linked list is O(1) because it only requires creating the new node, setting its next pointer to the current head, and updating the head pointer.',
  },
  {
    id: 'pq-005', topic: 'Theory of Computation', difficulty: 'Hard' as const, timeLimit: 90,
    text: 'Which of the following languages is NOT context-free?',
    options: ['L = {aⁿbⁿ | n ≥ 0}', 'L = {aⁿbⁿcⁿ | n ≥ 0}', 'L = {ww^R | w ∈ {a,b}*}', 'L = {aⁿb²ⁿ | n ≥ 0}'],
    correct: 1,
    explanation: 'L = {aⁿbⁿcⁿ | n ≥ 0} is NOT context-free. It requires counting and matching three quantities simultaneously, which a pushdown automaton (PDA) cannot do.',
  },
  {
    id: 'pq-006', topic: 'Computer Networks', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'In TCP, the purpose of the 3-way handshake is to:',
    options: ['Encrypt the data before transmission', 'Establish a reliable connection by synchronizing sequence numbers', 'Determine the maximum segment size', 'Authenticate the client and server'],
    correct: 1,
    explanation: 'The TCP 3-way handshake (SYN → SYN-ACK → ACK) establishes a reliable, full-duplex connection by synchronizing initial sequence numbers (ISNs) between client and server.',
  },
  {
    id: 'pq-007', topic: 'Discrete Mathematics', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'How many edges does a complete graph Kₙ have?',
    options: ['n(n-1)', 'n(n-1)/2', 'n²', 'n(n+1)/2'],
    correct: 1,
    explanation: 'A complete graph Kₙ has n(n-1)/2 edges. Each of the n vertices connects to every other vertex, giving n(n-1) directed pairs. Since each undirected edge is counted twice, we divide by 2.',
  },
  {
    id: 'pq-008', topic: 'Compiler Design', difficulty: 'Hard' as const, timeLimit: 75,
    text: 'Which parsing technique is used by most modern compilers for its efficiency and ability to handle most programming language grammars?',
    options: ['LL(1) top-down parsing', 'Recursive descent with backtracking', 'LALR(1) bottom-up parsing', 'Earley parsing'],
    correct: 2,
    explanation: 'LALR(1) (Look-Ahead LR with 1 token of lookahead) is the parsing technique used by most compiler generators like yacc/bison. It handles a large class of grammars efficiently in O(n) time.',
  },
  {
    id: 'pq-009', topic: 'Software Engineering', difficulty: 'Easy' as const, timeLimit: 45,
    text: 'In the context of software testing, which technique tests the software without knowledge of its internal structure?',
    options: ['White-box testing', 'Grey-box testing', 'Black-box testing', 'Structural testing'],
    correct: 2,
    explanation: "Black-box testing (also called functional testing) tests software from the user's perspective without knowledge of internal code structure.",
  },
  {
    id: 'pq-010', topic: 'Computer Organisation', difficulty: 'Hard' as const, timeLimit: 75,
    text: 'Which addressing mode uses the content of a register as the memory address of the operand?',
    options: ['Immediate addressing', 'Direct addressing', 'Register indirect addressing', 'Indexed addressing'],
    correct: 2,
    explanation: 'Register indirect addressing uses the value stored in a register as the memory address where the actual operand is located. The register holds a pointer to the data, not the data itself.',
  },
  {
    id: 'pq-011', topic: 'Programming Languages', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'Which of the following is a characteristic of a purely functional programming language?',
    options: ['Mutable state is allowed', 'Functions have side effects', 'Referential transparency is guaranteed', 'Loops are the primary control structure'],
    correct: 2,
    explanation: 'Referential transparency means that a function call can be replaced by its return value without changing program behavior. This is a core property of purely functional languages like Haskell.',
  },
  {
    id: 'pq-012', topic: 'Artificial Intelligence', difficulty: 'Medium' as const, timeLimit: 60,
    text: 'In the A* search algorithm, which heuristic property guarantees that the algorithm will always find the optimal path?',
    options: ['Consistency (monotonicity)', 'Admissibility (never overestimates)', 'Completeness', 'Optimality'],
    correct: 1,
    explanation: 'An admissible heuristic never overestimates the true cost to reach the goal. This property guarantees that A* will always find the optimal (shortest) path when one exists.',
  },
];

function getFilteredQuestions(config: PracticeSessionState['config']) {
  let pool = [...QUESTION_BANK];
  if (config.selectedTopics.length > 0) {
    const topicNames = config.selectedTopics.map((id) => {
      const map: Record<string, string> = {
        'topic-os': 'Operating Systems', 'topic-dbms': 'DBMS', 'topic-algo': 'Algorithms',
        'topic-ds': 'Data Structures', 'topic-cn': 'Computer Networks', 'topic-toc': 'Theory of Computation',
        'topic-co': 'Computer Organisation', 'topic-dm': 'Discrete Mathematics', 'topic-pl': 'Programming Languages',
        'topic-cd': 'Compiler Design', 'topic-se': 'Software Engineering', 'topic-ai': 'Artificial Intelligence',
      };
      return map[id] || '';
    });
    pool = pool.filter((q) => topicNames.includes(q.topic));
  }
  if (config.difficulty !== 'Mixed') {
    pool = pool.filter((q) => q.difficulty === config.difficulty);
  }
  if (pool.length === 0) pool = [...QUESTION_BANK];
  return pool;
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
  const hasSubmitted = useRef(false);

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

  // Reset state when question changes
  useEffect(() => {
    setSelectedOption(null);
    setTimerStopped(false);
    setTimeUsed(0);
    setShowHint(false);
    setHintUsed(false);
    setHintText('');
    hasSubmitted.current = false;
  }, [session.currentQuestion]);

  const filteredPool = getFilteredQuestions(session.config);
  const questionIndex = (session.currentQuestion - 1) % filteredPool.length;
  const question = filteredPool[questionIndex];

  const handleOptionSelect = (optionIndex: number) => {
    if (timerStopped || hasSubmitted.current || session.phase === 'feedback') return;
    setSelectedOption(optionIndex);
    setTimerStopped(true);
    hasSubmitted.current = true;
    const isCorrect = optionIndex === question.correct;
    setTimeout(() => {
      onSubmit(optionIndex, question.correct, isCorrect, question.text, question.options, question.explanation, question.topic, question.difficulty, timeUsed, hintUsed);
    }, 500);
  };

  const handleTimeout = useCallback(() => {
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;
    setTimerStopped(true);
    setTimeout(() => {
      onSubmit(null, question.correct, 'timeout', question.text, question.options, question.explanation, question.topic, question.difficulty, question.timeLimit, hintUsed);
    }, 400);
  }, [question, hintUsed, onSubmit]);

  const handleTick = useCallback((remaining: number) => {
    setTimeUsed(question.timeLimit - remaining);
  }, [question.timeLimit]);

  const handleRequestHint = () => {
    if (hintLoading || hintText) return;
    setShowHint(true);
    setHintUsed(true);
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

  const difficultyVariant = question.difficulty === 'Easy' ? 'success' : question.difficulty === 'Medium' ? 'warning' : 'danger';
  const isLastQuestion = session.currentQuestion >= session.config.questionCount;

  // Feedback view
  if (session.phase === 'feedback' && feedback) {
    const isCorrect = feedback.correct === true;
    const isTimeout = feedback.correct === 'timeout';
    const optionLabels = ['A', 'B', 'C', 'D'];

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
          <Badge variant={difficultyVariant} size="sm">{feedback.difficulty}</Badge>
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

      {/* AI Hint Section */}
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
              <p className="text-xs text-muted-foreground">AI-powered hint — won't reveal the answer</p>
            </div>
            <span className="ml-auto text-xs text-accent font-semibold">Show Hint →</span>
          </button>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Lightbulb size={14} className="text-accent" />
              </div>
              <p className="text-xs font-bold text-accent uppercase tracking-widest">AI Hint</p>
            </div>
            {hintLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 size={14} className="animate-spin" />
                Generating hint...
              </div>
            ) : (
              <p className="text-sm text-foreground leading-relaxed">{hintText || 'Think about the core concept this question is testing. Consider what each option implies about the underlying theory.'}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
