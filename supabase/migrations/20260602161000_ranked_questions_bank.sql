-- ============================================================
-- GateMathics: Ranked Mode Question Bank
-- Fallback question table for Ranked Mode.
-- Used when the AI question generation engine fails, times out,
-- or is unavailable. Questions can be manually added, modified,
-- or deleted directly in this table.
-- ============================================================

-- 1. TABLE

CREATE TABLE IF NOT EXISTS public.ranked_questions (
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
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. INDEXES
CREATE INDEX IF NOT EXISTS idx_ranked_questions_topic      ON public.ranked_questions(topic);
CREATE INDEX IF NOT EXISTS idx_ranked_questions_difficulty ON public.ranked_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_ranked_questions_is_active  ON public.ranked_questions(is_active);

-- 3. UPDATED_AT TRIGGER
CREATE OR REPLACE FUNCTION public.update_ranked_questions_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ranked_questions_updated_at ON public.ranked_questions;
CREATE TRIGGER trg_ranked_questions_updated_at
  BEFORE UPDATE ON public.ranked_questions
  FOR EACH ROW EXECUTE FUNCTION public.update_ranked_questions_updated_at();

-- 4. ENABLE RLS
ALTER TABLE public.ranked_questions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read active questions
DROP POLICY IF EXISTS "ranked_questions_select_active" ON public.ranked_questions;
CREATE POLICY "ranked_questions_select_active"
ON public.ranked_questions
FOR SELECT
TO authenticated
USING (is_active = TRUE);

-- Anon (guests) can also read active questions
DROP POLICY IF EXISTS "ranked_questions_select_active_anon" ON public.ranked_questions;
CREATE POLICY "ranked_questions_select_active_anon"
ON public.ranked_questions
FOR SELECT
TO anon
USING (is_active = TRUE);

-- 5. SEED DATA — 10 GATE CS questions for Ranked Mode
-- You can manually INSERT / UPDATE / DELETE rows here at any time.

INSERT INTO public.ranked_questions
  (topic, difficulty, time_limit, question, option_a, option_b, option_c, option_d, correct_index, explanation)
VALUES
  (
    'Algorithms', 'Medium', 60,
    'What is the time complexity of building a max-heap from an unsorted array of n elements using the standard bottom-up heapify algorithm?',
    'O(n log n)', 'O(n)', 'O(log n)', 'O(n²)',
    1,
    'Building a heap from an unsorted array using bottom-up heapify runs in O(n) time. Although each individual sift-down is O(log n), most elements are near the leaves and require only O(1) work. The total work sums to O(n) by analysis of the geometric series.'
  ),
  (
    'Operating Systems', 'Hard', 75,
    'In a system using the Banker''s Algorithm for deadlock avoidance, a process is in a SAFE state if:',
    'All resources are currently available',
    'There exists a safe sequence of process execution',
    'No process is waiting for resources',
    'The system is in a consistent state',
    1,
    'The Banker''s Algorithm defines a safe state as one where there exists at least one safe sequence — an ordering of all processes such that each process can obtain all its required resources and complete, then releasing those resources for subsequent processes.'
  ),
  (
    'DBMS', 'Medium', 60,
    'Which normal form is violated when a non-prime attribute depends on only part of a composite primary key?',
    '1NF', '2NF', '3NF', 'BCNF',
    1,
    '2NF (Second Normal Form) is violated when a non-prime attribute has a partial dependency on a composite primary key — meaning it depends on only a subset of the key, not the full key.'
  ),
  (
    'Data Structures', 'Easy', 45,
    'In a singly linked list, inserting a node at the beginning (head) has time complexity:',
    'O(n)', 'O(log n)', 'O(1)', 'O(n log n)',
    2,
    'Inserting at the head of a singly linked list is O(1) because it only requires creating the new node, setting its next pointer to the current head, and updating the head pointer — a constant number of operations regardless of list size.'
  ),
  (
    'Theory of Computation', 'Hard', 90,
    'Which of the following languages is NOT context-free?',
    'L = {aⁿbⁿ | n ≥ 0}', 'L = {aⁿbⁿcⁿ | n ≥ 0}', 'L = {ww^R | w ∈ {a,b}*}', 'L = {aⁿb²ⁿ | n ≥ 0}',
    1,
    'L = {aⁿbⁿcⁿ | n ≥ 0} is NOT context-free. It requires counting and matching three quantities simultaneously, which a pushdown automaton (PDA) cannot do.'
  ),
  (
    'Computer Networks', 'Medium', 60,
    'In TCP, the purpose of the 3-way handshake is to:',
    'Encrypt the data before transmission',
    'Establish a reliable connection by synchronizing sequence numbers',
    'Determine the maximum segment size',
    'Authenticate the client and server',
    1,
    'The TCP 3-way handshake (SYN → SYN-ACK → ACK) establishes a reliable, full-duplex connection by synchronizing initial sequence numbers (ISNs) between client and server.'
  ),
  (
    'Discrete Mathematics', 'Medium', 60,
    'How many edges does a complete graph Kₙ have?',
    'n(n-1)', 'n(n-1)/2', 'n²', 'n(n+1)/2',
    1,
    'A complete graph Kₙ has n(n-1)/2 edges. Each of the n vertices connects to every other vertex, giving n(n-1) directed pairs. Since each undirected edge is counted twice, we divide by 2.'
  ),
  (
    'Computer Organisation', 'Hard', 75,
    'In a direct-mapped cache with 16 cache lines and block size of 4 words, what is the cache line number for memory address 0x2C (decimal 44)?',
    '3', '11', '2', '7',
    1,
    'For address 44 (binary: 101100): block offset = lower 2 bits = 00. Cache index = next 4 bits = 1011 = 11 in decimal. So the cache line number is 11.'
  ),
  (
    'Compiler Design', 'Hard', 75,
    'Which parsing technique is used by most modern compilers for its efficiency and ability to handle most programming language grammars?',
    'LL(1) top-down parsing', 'Recursive descent with backtracking', 'LALR(1) bottom-up parsing', 'Earley parsing',
    2,
    'LALR(1) (Look-Ahead LR with 1 token of lookahead) is the parsing technique used by most compiler generators like yacc/bison. It handles a large class of grammars efficiently in O(n) time.'
  ),
  (
    'Software Engineering', 'Easy', 45,
    'In the context of software testing, which technique tests the software without knowledge of its internal structure?',
    'White-box testing', 'Grey-box testing', 'Black-box testing', 'Structural testing',
    2,
    'Black-box testing (also called functional testing) tests software from the user''s perspective without knowledge of internal code structure. Testers provide inputs and verify outputs against specifications.'
  )
ON CONFLICT DO NOTHING;
