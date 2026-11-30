import { FormEvent, useState } from 'react';
import { Check, Star, X } from 'lucide-react';
import { PilotFeedbackEntry, StudentProfile, WillingnessOption } from '../types/playgrid';

interface PilotFeedbackModalProps {
  isOpen: boolean;
  activeStudent: StudentProfile;
  onClose: () => void;
  onSubmitFeedback: (entry: PilotFeedbackEntry) => void;
}

const WILLINGNESS_OPTIONS: WillingnessOption[] = [
  'Yes, definitely',
  'Maybe',
  'Probably not',
];

export function PilotFeedbackModal({
  isOpen,
  activeStudent,
  onClose,
  onSubmitFeedback,
}: PilotFeedbackModalProps) {
  const [willingness, setWillingness] = useState<WillingnessOption>('Yes, definitely');
  const [easeRating, setEaseRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitFeedback({
      id: `fb-${Date.now()}`,
      playerName: activeStudent.name,
      email: activeStudent.email,
      willingness,
      easeRating,
      comment: comment.trim(),
      submittedAt: new Date().toISOString(),
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setComment('');
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-feedback-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-700">PlayGrid Pilot</p>
            <h2
              id="pilot-feedback-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Quick Student Reaction
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Close feedback modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-2">
            <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <p className="font-display text-lg font-semibold text-slate-900">
              Thanks, {activeStudent.name.split(' ')[0]}!
            </p>
            <p className="text-sm text-slate-600">
              Your campus test feedback has been saved.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                Would you use PlayGrid again instead of coordinating on WhatsApp groups?
              </p>
              <div className="grid grid-cols-1 gap-2">
                {WILLINGNESS_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setWillingness(option)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-left text-sm font-medium transition-colors flex items-center justify-between ${
                      willingness === option
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{option}</span>
                    {willingness === option && (
                      <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                How easy was it to find or post a game?
              </p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setEaseRating(rating)}
                    className={`flex-1 min-h-[44px] rounded-xl border text-sm font-semibold flex items-center justify-center gap-1 transition-colors tabular-nums ${
                      easeRating >= rating
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                    aria-label={`Rate ${rating} out of 5`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        easeRating >= rating ? 'fill-amber-500 text-amber-500' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {rating}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pilot-comment"
                className="block text-sm font-semibold text-slate-900"
              >
                One-line reaction <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                id="pilot-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What helped most, or what felt missing?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Submit Pilot Reaction
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
