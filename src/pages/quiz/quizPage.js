/**
 * PAGE 6: QUIZ AND CHALLENGES (/quiz)
 * Independent quiz state with difficulty levels, interactive memory diagrams,
 * predict-the-next-allocation challenges, instant feedback, and final result screen.
 */

import { createIcons, icons } from 'lucide';
import { loadQuizProgress, saveQuizProgress } from '../../utils/storage.js';

const QUESTIONS = [
  {
    id: 'q1',
    difficulty: 'Foundations',
    type: 'Predict Next Allocation',
    question: 'A process requires 150 KB. Which hole will First Fit choose?',
    diagram: [
      { label: 'H1', size: 100, type: 'hole' },
      { label: 'H2', size: 200, type: 'hole' },
      { label: 'H3', size: 500, type: 'hole' }
    ],
    context: 'Incoming Process: P = 150 KB',
    options: [
      { key: 'A', label: 'H1 (100 KB)' },
      { key: 'B', label: 'H2 (200 KB)' },
      { key: 'C', label: 'H3 (500 KB)' },
      { key: 'D', label: 'None' }
    ],
    correctIndex: 1,
    explanation:
      'First Fit scans from the lowest address (H1). H1 (100 KB) is insufficient for 150 KB, so it moves to H2 (200 KB). Since 200 KB >= 150 KB, First Fit allocates inside H2 immediately and leaves 50 KB free.'
  },
  {
    id: 'q2',
    difficulty: 'Foundations',
    type: 'Memory Splitting',
    question:
      'When First Fit allocates 212 KB into a 500 KB variable-sized hole, what happens to the remaining 288 KB?',
    diagram: [
      { label: 'P1 (Alloc)', size: 212, type: 'alloc' },
      { label: 'H2 rem', size: 288, type: 'hole' }
    ],
    context: null,
    options: [
      { key: 'A', label: 'It is wasted as internal fragmentation until P1 exits.' },
      { key: 'B', label: 'It remains available as a 288 KB free hole at the next contiguous address.' },
      { key: 'C', label: 'It is immediately merged into H1.' },
      { key: 'D', label: 'It cannot be used by any future process.' }
    ],
    correctIndex: 1,
    explanation:
      'Variable-sized partitioning splits the hole cleanly into an allocated block (212 KB) and a new free hole (288 KB) directly following it, avoiding internal fragmentation.'
  },
  {
    id: 'q3',
    difficulty: 'Intermediate',
    type: 'Predict Next Allocation',
    question:
      'P1 (212 KB) is already placed in H2, leaving 288 KB. Now P2 (100 KB) arrives. Which partition receives P2?',
    diagram: [
      { label: 'H1', size: 100, type: 'hole' },
      { label: 'P1', size: 212, type: 'alloc' },
      { label: 'H2 rem', size: 288, type: 'hole' },
      { label: 'H3', size: 200, type: 'hole' },
      { label: 'H4', size: 300, type: 'hole' }
    ],
    context: 'Incoming Process: P2 = 100 KB',
    options: [
      { key: 'A', label: 'H1 (100 KB) — exact fit, leaving 0 KB free' },
      { key: 'B', label: 'H2 remainder (288 KB)' },
      { key: 'C', label: 'H3 (200 KB)' },
      { key: 'D', label: 'H4 (300 KB)' }
    ],
    correctIndex: 0,
    explanation:
      'Every First Fit search restarts from the lowest memory address (H1). Because H1 (100 KB) is still free and >= 100 KB, P2 takes H1 completely and H1 is removed from the free list.'
  },
  {
    id: 'q4',
    difficulty: 'Intermediate',
    type: 'Fragmentation Analysis',
    question:
      'Total free memory is 676 KB across three holes (176 KB, 200 KB, 300 KB), and P3 requests 417 KB. Why does allocation fail?',
    diagram: [
      { label: 'P2', size: 100, type: 'alloc' },
      { label: 'P1', size: 212, type: 'alloc' },
      { label: 'P4', size: 112, type: 'alloc' },
      { label: 'H2 rem', size: 176, type: 'hole' },
      { label: 'H3', size: 200, type: 'hole' },
      { label: 'H4', size: 300, type: 'hole' }
    ],
    context: 'Incoming Process: P3 = 417 KB | Total Free = 676 KB',
    options: [
      { key: 'A', label: 'Internal fragmentation filled the holes.' },
      { key: 'B', label: 'External fragmentation: no single contiguous hole is >= 417 KB.' },
      { key: 'C', label: 'First Fit stops after inspecting two holes.' },
      { key: 'D', label: 'Allocated blocks cannot sit beside free holes.' }
    ],
    correctIndex: 1,
    explanation:
      'Contiguous allocation requires a single unbroken free hole of at least 417 KB. Scattered free holes totaling 676 KB cannot satisfy it — this is external fragmentation.'
  },
  {
    id: 'q5',
    difficulty: 'Challenge',
    type: 'Complexity & Coalescing',
    question:
      'What is the worst-case search complexity of First Fit for P processes and H free holes, and what happens when two adjacent allocated processes terminate?',
    diagram: null,
    context: null,
    options: [
      { key: 'A', label: 'O(P + H); freed regions stay permanently separate.' },
      { key: 'B', label: 'O(P × H); adjacent freed holes coalesce into one larger contiguous hole.' },
      { key: 'C', label: 'O(1); the OS compacts RAM on every deallocation.' },
      { key: 'D', label: 'O(H log H); freed regions trigger internal fragmentation.' }
    ],
    correctIndex: 1,
    explanation:
      'Each of the P processes can inspect up to H holes in the worst case -> O(P × H). On deallocation, adjacent free regions coalesce immediately to reduce external fragmentation.'
  },
  {
    id: 'q6',
    difficulty: 'Challenge',
    type: 'Predict Next Allocation',
    question:
      'After P1 (100 KB), P2 (250 KB), and P3 (120 KB) are allocated in [150, 300, 120], P2 exits and releases 250 KB next to an existing 50 KB hole. What is the largest request First Fit can now satisfy?',
    diagram: [
      { label: 'P1', size: 100, type: 'alloc' },
      { label: 'H1 rem', size: 50, type: 'hole' },
      { label: 'Freed P2', size: 250, type: 'hole' },
      { label: 'P3', size: 120, type: 'alloc' }
    ],
    context: 'Adjacent free holes: 50 KB + 250 KB (coalesced)',
    options: [
      { key: 'A', label: '250 KB' },
      { key: 'B', label: '300 KB' },
      { key: 'C', label: '50 KB' },
      { key: 'D', label: '420 KB' }
    ],
    correctIndex: 1,
    explanation:
      'Because the 50 KB remainder from H1 and the 250 KB released by P2 are contiguous, coalescing merges them into a single 300 KB free hole.'
  }
];

export function renderQuizPage(outlet) {
  outlet.innerHTML = `
    <section class="page-shell">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 06 // QUIZ AND CHALLENGES (/quiz)</span>
            <h1 class="page-title">First Fit Knowledge Challenges</h1>
            <p class="page-subtitle">
              Test your intuition across difficulty tiers with interactive proportional memory
              diagrams, predict-the-next-allocation problems, and instant explanations.
            </p>
          </div>
          <div class="page-header-actions">
            <a href="/simulator" class="btn btn-secondary" data-route="/simulator">
              <span>Test in Simulator</span>
            </a>
          </div>
        </header>

        <div class="quiz-filter-bar" role="group" aria-label="Filter by Difficulty">
          <span class="readout-label">Difficulty:</span>
          <button type="button" class="learn-proc-btn is-active" data-difficulty="All">All Levels (6)</button>
          <button type="button" class="learn-proc-btn" data-difficulty="Foundations">Foundations</button>
          <button type="button" class="learn-proc-btn" data-difficulty="Intermediate">Intermediate</button>
          <button type="button" class="learn-proc-btn" data-difficulty="Challenge">Challenge</button>
        </div>

        <div class="quiz-shell">
          <div class="panel quiz-card" id="quiz-card"></div>

          <aside class="panel quiz-sidebar crystal-card">
            <h2 class="theory-card-title">Challenge Scoreboard</h2>
            <p class="theory-card-body">
              Select answers to receive immediate feedback. Incorrect answers explain the exact
              address scan or fragmentation rule.
            </p>
            <div class="readout-cell">
              <span class="readout-label">Active Tier</span>
              <span class="readout-value" id="quiz-tier-label">All Levels</span>
            </div>
            <div class="readout-cell">
              <span class="readout-label">Current Score</span>
              <span class="readout-value tabular" id="quiz-sidebar-score">0 / 6 (0%)</span>
            </div>
            <div class="readout-cell">
              <span class="readout-label">Best Recorded Score</span>
              <span class="readout-value tabular" id="quiz-best-score">0 / 6</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const quizCard = document.getElementById('quiz-card');
  const diffButtons = Array.from(outlet.querySelectorAll('button[data-difficulty]'));
  const tierLabel = document.getElementById('quiz-tier-label');
  const sidebarScore = document.getElementById('quiz-sidebar-score');
  const bestScoreEl = document.getElementById('quiz-best-score');

  let activeDifficulty = 'All';
  let filteredQuestions = [...QUESTIONS];
  let currentIdx = 0;
  let answers = new Array(filteredQuestions.length).fill(null);
  let showFinalResults = false;
  let storedProgress = loadQuizProgress();

  const getScore = () =>
    answers.reduce((acc, ans, idx) => (ans === filteredQuestions[idx]?.correctIndex ? acc + 1 : acc), 0);

  const setDifficulty = (tier) => {
    activeDifficulty = tier;
    filteredQuestions =
      tier === 'All' ? [...QUESTIONS] : QUESTIONS.filter((q) => q.difficulty === tier);
    currentIdx = 0;
    answers = new Array(filteredQuestions.length).fill(null);
    showFinalResults = false;

    diffButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === tier));
    if (tierLabel) tierLabel.textContent = tier === 'All' ? 'All Levels' : tier;
    render();
  };

  const renderDiagram = (diagram) => {
    if (!diagram || diagram.length === 0) return '';
    const total = diagram.reduce((sum, b) => sum + b.size, 0) || 1;
    const blocksHtml = diagram
      .map((b) => {
        const pct = Math.max(8, (b.size / total) * 100);
        return `<div class="quiz-diagram-block ${b.type === 'alloc' ? 'is-alloc' : 'is-hole'}" style="width: ${pct.toFixed(1)}%">
          <strong>${b.label}</strong>
          <span>${b.size} KB</span>
        </div>`;
      })
      .join('');
    return `<div class="quiz-diagram-strip" aria-label="Interactive memory state diagram">${blocksHtml}</div>`;
  };

  const render = () => {
    const total = filteredQuestions.length;
    const score = getScore();

    if (score > (storedProgress.bestScore || 0)) {
      storedProgress = { bestScore: score, totalQuestions: QUESTIONS.length };
      saveQuizProgress(storedProgress);
    }

    if (sidebarScore) {
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      sidebarScore.textContent = `${score} / ${total} (${pct}%)`;
    }
    if (bestScoreEl) {
      bestScoreEl.textContent = `${storedProgress.bestScore || 0} / ${QUESTIONS.length}`;
    }

    if (showFinalResults) {
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      const verdict =
        pct === 100
          ? 'Mastery Achieved — Perfect First Fit intuition.'
          : pct >= 70
            ? 'Strong Understanding — Review any missed fragmentation cases.'
            : 'Keep Exploring — Try stepping through the 3D Simulator and retaking.';

      quizCard.innerHTML = `
        <div class="quiz-result-screen">
          <span class="badge badge-cyan">${activeDifficulty} Complete</span>
          <h2 class="page-title" style="font-size: var(--text-h1);">${score} / ${total} (${pct}%)</h2>
          <p class="theory-card-body" style="max-width: 48ch;">${verdict}</p>
          <div class="hero-cta-row">
            <button type="button" class="btn btn-primary" id="quiz-retake-btn">
              <i data-lucide="rotate-ccw" aria-hidden="true"></i>
              <span>Retake Challenge</span>
            </button>
            <a href="/simulator" class="btn btn-secondary" data-route="/simulator">
              <span>Launch 3D Simulator</span>
            </a>
          </div>
        </div>
      `;
      createIcons({ icons, root: quizCard });
      document.getElementById('quiz-retake-btn')?.addEventListener('click', () => {
        setDifficulty(activeDifficulty);
      });
      return;
    }

    const q = filteredQuestions[currentIdx];
    const selected = answers[currentIdx];
    const allAnswered = answers.every((a) => a !== null);

    quizCard.innerHTML = `
      <div class="config-group-header">
        <div class="nav-actions">
          <span class="badge badge-cyan tabular">Question ${currentIdx + 1} / ${total}</span>
          <span class="badge badge-purple">${q.difficulty} · ${q.type}</span>
        </div>
        <span class="badge badge-green tabular">Score: ${score} / ${total}</span>
      </div>

      <h2 class="quiz-question">${q.question}</h2>
      ${renderDiagram(q.diagram)}
      ${q.context ? `<div class="quiz-context-code">${q.context}</div>` : ''}

      <div class="quiz-options" role="radiogroup" aria-label="Quiz options">
        ${q.options
          .map((opt, idx) => {
            let stateCls = '';
            if (selected !== null) {
              if (idx === q.correctIndex) stateCls = 'is-correct';
              else if (idx === selected) stateCls = 'is-wrong';
            }
            return `
              <button
                type="button"
                class="quiz-option ${stateCls}"
                data-opt-index="${idx}"
                ${selected !== null ? 'disabled' : ''}
              >
                <span class="quiz-option-key">${opt.key}</span>
                <span>${opt.label}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        selected !== null
          ? `<div class="quiz-feedback ${selected === q.correctIndex ? 'is-correct' : 'is-wrong'}" aria-live="polite">
              <strong>${selected === q.correctIndex ? 'Correct!' : 'Incorrect.'}</strong> ${q.explanation}
            </div>`
          : ''
      }

      <div class="config-group-header">
        <button type="button" class="btn btn-secondary" id="quiz-prev-btn" ${currentIdx === 0 ? 'disabled' : ''}>
          <span>Previous</span>
        </button>
        <div class="nav-actions">
          <button type="button" class="btn btn-ghost" id="quiz-restart-btn">
            <i data-lucide="rotate-ccw" aria-hidden="true"></i>
            <span>Restart</span>
          </button>
          <button type="button" class="btn btn-primary" id="quiz-next-btn">
            <span>${currentIdx === total - 1 ? (allAnswered ? 'View Results' : 'Finish Quiz') : 'Next Question'}</span>
          </button>
        </div>
      </div>
    `;

    createIcons({ icons, root: quizCard });

    quizCard.querySelectorAll('button[data-opt-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[currentIdx] = Number(btn.dataset.optIndex);
        render();
      });
    });

    document.getElementById('quiz-prev-btn')?.addEventListener('click', () => {
      if (currentIdx > 0) {
        currentIdx -= 1;
        render();
      }
    });

    document.getElementById('quiz-next-btn')?.addEventListener('click', () => {
      if (currentIdx < total - 1) {
        currentIdx += 1;
        render();
      } else {
        showFinalResults = true;
        render();
      }
    });

    document.getElementById('quiz-restart-btn')?.addEventListener('click', () => {
      setDifficulty(activeDifficulty);
    });
  };

  diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => setDifficulty(btn.dataset.difficulty));
  });

  render();

  return () => {};
}
