import { useState } from 'react';
import { getQuizForDay, PS_QUIZ_BANK } from '../data/psQuizData';
import useCourseProgress from '../hooks/useCourseProgress';

export default function PowerShellQuiz({ dayNumber = null }) {
  const { quizAnswers, recordQuizAnswer, quizCorrectCount } = useCourseProgress();
  const [practiceIndex, setPracticeIndex] = useState(0);

  const questions = dayNumber
    ? getQuizForDay(dayNumber)
    : [PS_QUIZ_BANK[practiceIndex % PS_QUIZ_BANK.length]];

  const dayCorrect = questions.filter((q) => quizAnswers[q.id]?.isCorrect).length;

  return (
    <section
      id="ps-quiz"
      className="panel ps-quiz-card"
      aria-label="PowerShell Practice Quiz"
    >
      <div className="ps-quiz-head">
        <div>
          <p className="eyebrow">
            {dayNumber ? `DAY ${dayNumber} KNOWLEDGE CHECK` : '30-DAY PRACTICE QUIZ ARENA'}
          </p>
          <h2>
            {dayNumber
              ? `Verify Day ${dayNumber} Concepts (+15 XP each)`
              : 'Interactive PowerShell Mastery Quiz'}
          </h2>
        </div>

        <div className="ps-quiz-meta">
          <span className="ps-quiz-score">
            {dayNumber
              ? `${dayCorrect}/${questions.length} Correct`
              : `${quizCorrectCount}/${PS_QUIZ_BANK.length} Mastered`}
          </span>
          {!dayNumber && (
            <div className="ps-quiz-nav">
              <button
                type="button"
                className="btn btn-ghost ps-quiz-step-btn"
                onClick={() =>
                  setPracticeIndex((i) => (i - 1 + PS_QUIZ_BANK.length) % PS_QUIZ_BANK.length)
                }
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn ps-quiz-step-btn"
                onClick={() => setPracticeIndex((i) => (i + 1) % PS_QUIZ_BANK.length)}
              >
                Next ({(practiceIndex % PS_QUIZ_BANK.length) + 1}/{PS_QUIZ_BANK.length}) →
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="ps-quiz-list">
        {questions.map((q, qIdx) => {
          const saved = quizAnswers[q.id];
          const answered = saved !== undefined;
          const isCorrect = Boolean(saved?.isCorrect);

          return (
            <article key={q.id} className="ps-quiz-item">
              <p className="ps-quiz-question">
                <span className="ps-quiz-tag">
                  {dayNumber ? `Q${qIdx + 1}` : `Day ${q.day}`}
                </span>
                {q.question}
              </p>

              <div className="ps-quiz-options">
                {q.options.map((opt, oIdx) => {
                  const chosen = saved?.optionIndex === oIdx;
                  const rightOpt = oIdx === q.correctIndex;
                  let stateCls = '';
                  if (answered) {
                    if (rightOpt) stateCls = 'is-right';
                    else if (chosen) stateCls = 'is-wrong';
                    else stateCls = 'is-dim';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => recordQuizAnswer(q.id, oIdx, rightOpt)}
                      className={`ps-quiz-opt ${stateCls}`}
                    >
                      <span className="ps-opt-letter">
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="ps-opt-text">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <p className={`ps-quiz-feedback ${isCorrect ? 'is-ok' : 'is-warn'}`}>
                  <strong>{isCorrect ? '✓ Correct (+15 XP):' : 'Not quite:'}</strong>{' '}
                  {q.explanation}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
