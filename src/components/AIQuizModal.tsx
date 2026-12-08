import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useCampus } from '../context/CampusContext';
import { generateAIQuizWithMeta } from '../services/aiQuizService';
import { QuizQuestion } from '../types';
import {
  Sparkles,
  X,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Coins,
  TrendingUp,
} from 'lucide-react';

export const AIQuizModal: React.FC = () => {
  const { activeQuizTopic, setActiveModal, recordQuizAttempt } = useCampus();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [sourceNotice, setSourceNotice] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [scoreReport, setScoreReport] = useState<{
    score: number;
    xp: number;
    coins: number;
    passedTrack: boolean;
  } | null>(null);

  const topic = activeQuizTopic?.topic || 'General Science & Computer Science';

  useEffect(() => {
    let isMounted = true;
    async function loadQuiz() {
      setLoading(true);
      setError(null);
      try {
        const result = await generateAIQuizWithMeta({
          topic,
          contentText: activeQuizTopic?.contentText,
          questionCount: 4,
        });
        if (isMounted) {
          setQuestions(result.questions);
          setSourceNotice(
            result.notice ||
              (result.source === 'personal_key'
                ? 'Generated using your personal browser Gemini key'
                : null)
          );
          setSelectedAnswers(new Array(result.questions.length).fill(-1));
          setCurrentIndex(0);
          setQuizFinished(false);
          setScoreReport(null);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to load AI quiz. Please try again.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadQuiz();

    return () => {
      isMounted = false;
    };
  }, [activeQuizTopic]);

  const handleSelectOption = (optionIndex: number) => {
    if (selectedAnswers[currentIndex] !== -1) return; // already answered this question

    const updated = [...selectedAnswers];
    updated[currentIndex] = optionIndex;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate final score
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctIndex) {
          correctCount++;
        }
      });

      const total = questions.length;
      const ratio = correctCount / total;
      // Gamified rewards:
      // Base XP = 50, perfect score = 100 XP + 40 coins
      const xpEarned = Math.round(50 + ratio * 50);
      const coinsEarned = Math.round(15 + ratio * 25);

      const passedTrack = Boolean(activeQuizTopic?.trackId) && ratio >= 0.8;

      void recordQuizAttempt({
        trackId: activeQuizTopic?.trackId,
        contentId: activeQuizTopic?.contentId,
        contentTitle: activeQuizTopic?.contentTitle,
        subjectTag: topic,
        score: correctCount,
        totalQuestions: total,
        xpEarned,
        coinsEarned,
        passed: ratio >= 0.8,
      });

      setScoreReport({ score: correctCount, xp: xpEarned, coins: coinsEarned, passedTrack });
      setQuizFinished(true);

      // Trigger celebratory confetti if score >= 70%
      if (ratio >= 0.7) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#6366f1', '#a855f7', '#fbbf24', '#10b981'],
          });
        } catch (e) {
          // ignore
        }
      }
    }
  };

  const currentQ = questions[currentIndex];
  const hasAnsweredCurrent = selectedAnswers[currentIndex] !== -1;
  const isCorrectCurrent = hasAnsweredCurrent && selectedAnswers[currentIndex] === currentQ?.correctIndex;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-6 sm:p-8 text-slate-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>AI Teacher Quiz Kiosk</span>
                <span className="text-xs font-normal text-amber-300 bg-amber-950/70 border border-amber-800/80 px-2 py-0.5 rounded-md">
                  Prof. Turing
                </span>
              </h2>
              <p className="text-xs text-slate-400 truncate max-w-md">
                Testing knowledge on: <span className="text-slate-200 font-medium">{topic}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal('none')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!loading && sourceNotice && (
          <div className="mt-3 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300">
            {sourceNotice}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center space-y-4">
            <div className="w-12 h-12 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-200">
                Professor Turing is preparing your exam questions...
              </p>
              <p className="text-xs text-slate-500">Formulating deep recall concepts using Gemini AI</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="py-12 text-center space-y-4">
            <p className="text-sm text-rose-400">{error}</p>
            <button
              onClick={() => setActiveModal('none')}
              className="px-4 py-2 text-xs rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        )}

        {/* Finished / Score Report Screen */}
        {!loading && quizFinished && scoreReport && (
          <div className="py-8 text-center space-y-6 animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center mx-auto text-slate-950 shadow-xl shadow-amber-500/20">
              <Award className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-white">
                {scoreReport.passedTrack ? 'Track Completed!' : 'Quiz Completed!'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {scoreReport.passedTrack
                  ? 'You scored 80%+ and mastered this learning Track!'
                  : 'Great job testing your conceptual understanding!'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-[11px] text-slate-400 font-medium">Score</p>
                <p className="text-xl font-extrabold text-white mt-1">
                  {scoreReport.score} / {questions.length}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-[11px] text-slate-400 font-medium">XP Gained</p>
                <p className="text-xl font-extrabold text-indigo-400 mt-1 flex items-center justify-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  +{scoreReport.xp}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-[11px] text-slate-400 font-medium">Coins Earned</p>
                <p className="text-xl font-extrabold text-amber-400 mt-1 flex items-center justify-center gap-1">
                  <Coins className="w-4 h-4" />
                  +{scoreReport.coins}
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <button
                onClick={() => {
                  setSelectedAnswers(new Array(questions.length).fill(-1));
                  setCurrentIndex(0);
                  setQuizFinished(false);
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>

              <button
                onClick={() => setActiveModal('shop')}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>Spend Coins in Shop</span>
              </button>

              <button
                onClick={() => setActiveModal('none')}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Back to Classroom
              </button>
            </div>
          </div>
        )}

        {/* Active Question Runner */}
        {!loading && !quizFinished && currentQ && (
          <div className="mt-6 space-y-6">
            {/* Progress Bar & Counter */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span>
                  Accuracy:{' '}
                  {selectedAnswers.filter((a, i) => a !== -1 && a === questions[i].correctIndex).length} correct
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                {currentQ.question}
              </h3>
            </div>

            {/* Multiple Choice Options */}
            <div className="space-y-2.5">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentIndex] === optIdx;
                const isCorrect = currentQ.correctIndex === optIdx;

                let btnStyles = 'border-slate-800 bg-slate-950/80 hover:border-slate-600 text-slate-200';
                if (hasAnsweredCurrent) {
                  if (isCorrect) {
                    btnStyles = 'border-emerald-500 bg-emerald-950/70 text-emerald-200 font-medium';
                  } else if (isSelected) {
                    btnStyles = 'border-rose-500 bg-rose-950/70 text-rose-200';
                  } else {
                    btnStyles = 'border-slate-800 bg-slate-950/30 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full text-left p-3 sm:p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all ${btnStyles}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-800/80 flex items-center justify-center font-mono text-xs text-slate-300 shrink-0 mt-0.5">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="flex-1 leading-relaxed">{option}</span>
                    {hasAnsweredCurrent && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Explanation Feedback */}
            {hasAnsweredCurrent && (
              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed animate-in fade-in ${
                  isCorrectCurrent
                    ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  {isCorrectCurrent ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Correct Answer!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-400" />
                      <span>Incorrect Choice</span>
                    </>
                  )}
                </div>
                <p className="text-slate-300">{currentQ.explanation}</p>
              </div>
            )}

            {/* Footer Navigation */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                {hasAnsweredCurrent ? 'Review explanation and continue' : 'Select the best option above'}
              </span>

              {hasAnsweredCurrent && (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/20 transition active:scale-95"
                >
                  <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
