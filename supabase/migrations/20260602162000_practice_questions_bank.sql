-- ============================================================
-- GateMathics: Practice Mode Question Bank
-- Fallback question table for Practice Mode.
-- Used when the AI question generation engine fails, times out,
-- or is unavailable. Questions can be manually added, modified,
-- or deleted directly in this table.
-- ============================================================

-- 1. TABLE

CREATE TABLE IF NOT EXISTS public.practice_questions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic        TEXT NOT NULL,
  difficulty   TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  time_limit   INTEGER NOT NULL DEFAULT 60,   -- seconds
  question     TEXT NOT NULL,
  option_a     TEXT NOT NULL,
  option_b     TEXT NOT NULL,
  option_c     TEXT NOT NULL,
  option_d     TEXT NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),  -- 0=A,1=B,2=C,3=D
  explanation  TEXT NOT NULL DEFAULT '',
  hint         TEXT NOT NULL DEFAULT '',      -- optional hint shown to user in practice mode
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. INDEXES
CREATE INDEX IF NOT EXISTS idx_practice_questions_topic      ON public.practice_questions(topic);
CREATE INDEX IF NOT EXISTS idx_practice_questions_difficulty ON public.practice_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_practice_questions_is_active  ON public.practice_questions(is_active);

-- 3. UPDATED_AT TRIGGER
CREATE OR REPLACE FUNCTION public.update_practice_questions_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_practice_questions_updated_at ON public.practice_questions;
CREATE TRIGGER trg_practice_questions_updated_at
  BEFORE UPDATE ON public.practice_questions
  FOR EACH ROW EXECUTE FUNCTION public.update_practice_questions_updated_at();

-- 4. ENABLE RLS
ALTER TABLE public.practice_questions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read active questions
DROP POLICY IF EXISTS "practice_questions_select_active" ON public.practice_questions;
CREATE POLICY "practice_questions_select_active"
ON public.practice_questions
FOR SELECT
TO authenticated
USING (is_active = TRUE);

-- Anon (guests) can also read active questions
DROP POLICY IF EXISTS "practice_questions_select_active_anon" ON public.practice_questions;
CREATE POLICY "practice_questions_select_active_anon"
ON public.practice_questions
FOR SELECT
TO anon
USING (is_active = TRUE);

-- 5. SEED DATA — 12 GATE CS questions for Practice Mode
-- Practice mode includes an extra `hint` column for guided learning.
-- You can manually INSERT / UPDATE / DELETE rows here at any time.

INSERT INTO public.practice_questions
  (topic, difficulty, time_limit, question, option_a, option_b, option_c, option_d, correct_index, explanation, hint)
VALUES
  (
    'Algorithms', 'Medium', 60,
    'What is the time complexity of building a max-heap from an unsorted array of n elements using the standard bottom-up heapify algorithm?',
    'O(n log n)', 'O(n)', 'O(log n)', 'O(n²)',
    1,
    'Building a heap from an unsorted array using bottom-up heapify runs in O(n) time. Although each individual sift-down is O(log n), most elements are near the leaves and require only O(1) work.',
    'Think about how many nodes are at each level of the heap and how much work each sift-down requires at that level.'
  ),
  (
    'Operating Systems', 'Hard', 75,
    'In a system using the Banker''s Algorithm for deadlock avoidance, a process is in a SAFE state if:',
    'All resources are currently available',
    'There exists a safe sequence of process execution',
    'No process is waiting for resources',
    'The system is in a consistent state',
    1,
    'The Banker''s Algorithm defines a safe state as one where there exists at least one safe sequence — an ordering of all processes such that each can obtain its required resources and complete.',
    'A safe state does not mean all resources are free right now — it means there is an ordering where every process can eventually finish.'
  ),
  (
    'DBMS', 'Medium', 60,
    'Which normal form is violated when a non-prime attribute depends on only part of a composite primary key?',
    '1NF', '2NF', '3NF', 'BCNF',
    1,
    '2NF (Second Normal Form) is violated when a non-prime attribute has a partial dependency on a composite primary key.',
    'Focus on the word "partial" — the attribute depends on only a part of the composite key, not the whole key.'
  ),
  (
    'Data Structures', 'Easy', 45,
    'In a singly linked list, inserting a node at the beginning (head) has time complexity:',
    'O(n)', 'O(log n)', 'O(1)', 'O(n log n)',
    2,
    'Inserting at the head of a singly linked list is O(1) because it only requires creating the new node, setting its next pointer to the current head, and updating the head pointer.',
    'You do not need to traverse the list at all — you only update the head pointer.'
  ),
  (
    'Theory of Computation', 'Hard', 90,
    'Which of the following languages is NOT context-free?',
    'L = {aⁿbⁿ | n ≥ 0}', 'L = {aⁿbⁿcⁿ | n ≥ 0}', 'L = {ww^R | w ∈ {a,b}*}', 'L = {aⁿb²ⁿ | n ≥ 0}',
    1,
    'L = {aⁿbⁿcⁿ | n ≥ 0} is NOT context-free. It requires counting and matching three quantities simultaneously, which a PDA cannot do.',
    'A pushdown automaton has only one stack. Think about how many independent counts are needed to verify membership.'
  ),
  (
    'Computer Networks', 'Medium', 60,
    'In TCP, the purpose of the 3-way handshake is to:',
    'Encrypt the data before transmission',
    'Establish a reliable connection by synchronizing sequence numbers',
    'Determine the maximum segment size',
    'Authenticate the client and server',
    1,
    'The TCP 3-way handshake (SYN → SYN-ACK → ACK) establishes a reliable, full-duplex connection by synchronizing initial sequence numbers (ISNs) between client and server.',
    'The key word is "synchronize" — both sides need to agree on starting sequence numbers before data transfer begins.'
  ),
  (
    'Discrete Mathematics', 'Medium', 60,
    'How many edges does a complete graph Kₙ have?',
    'n(n-1)', 'n(n-1)/2', 'n²', 'n(n+1)/2',
    1,
    'A complete graph Kₙ has n(n-1)/2 edges. Each of the n vertices connects to every other vertex, giving n(n-1) directed pairs. Since each undirected edge is counted twice, we divide by 2.',
    'Think of it as choosing 2 vertices from n to form an edge — this is a combinations problem: C(n, 2).'
  ),
  (
    'Compiler Design', 'Hard', 75,
    'Which parsing technique is used by most modern compilers for its efficiency and ability to handle most programming language grammars?',
    'LL(1) top-down parsing', 'Recursive descent with backtracking', 'LALR(1) bottom-up parsing', 'Earley parsing',
    2,
    'LALR(1) (Look-Ahead LR with 1 token of lookahead) is the parsing technique used by most compiler generators like yacc/bison. It handles a large class of grammars efficiently in O(n) time.',
    'Think about which parser generator tools (yacc, bison) are most commonly used in practice and what algorithm they implement.'
  ),
  (
    'Software Engineering', 'Easy', 45,
    'In the context of software testing, which technique tests the software without knowledge of its internal structure?',
    'White-box testing', 'Grey-box testing', 'Black-box testing', 'Structural testing',
    2,
    'Black-box testing (also called functional testing) tests software from the user''s perspective without knowledge of internal code structure.',
    'Think about what "black box" means — you cannot see inside it. You only observe inputs and outputs.'
  ),
  (
    'Computer Organisation', 'Hard', 75,
    'Which addressing mode uses the content of a register as the memory address of the operand?',
    'Immediate addressing', 'Direct addressing', 'Register indirect addressing', 'Indexed addressing',
    2,
    'Register indirect addressing uses the value stored in a register as the memory address where the actual operand is located. The register holds a pointer to the data, not the data itself.',
    'The word "indirect" is the key — the register does not hold the data, it holds the address of the data.'
  ),
  (
    'Programming Languages', 'Medium', 60,
    'Which of the following is a characteristic of a purely functional programming language?',
    'Mutable state is allowed', 'Functions have side effects', 'Referential transparency is guaranteed', 'Loops are the primary control structure',
    2,
    'Referential transparency means that a function call can be replaced by its return value without changing program behavior. This is a core property of purely functional languages like Haskell.',
    'In a purely functional language, the same input always produces the same output with no observable side effects.'
  ),
  (
    'Artificial Intelligence', 'Medium', 60,
    'In the A* search algorithm, which heuristic property guarantees that the algorithm will always find the optimal path?',
    'Consistency (monotonicity)', 'Admissibility (never overestimates)', 'Completeness', 'Optimality',
    1,
    'An admissible heuristic never overestimates the true cost to reach the goal. This property guarantees that A* will always find the optimal (shortest) path when one exists.',
    'Think about what happens if the heuristic overestimates — it might cause A* to skip the true optimal path.'
  )
ON CONFLICT DO NOTHING;
