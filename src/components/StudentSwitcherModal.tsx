import { Check, LogOut, Settings2, X } from 'lucide-react';
import { StudentProfile } from '../types/playgrid';
import { getInitials } from '../utils/matching';

interface StudentSwitcherModalProps {
  isOpen: boolean;
  students: StudentProfile[];
  activeStudent: StudentProfile;
  onSelectStudent: (id: string) => void;
  onOpenProfileEditor: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function StudentSwitcherModal({
  isOpen,
  students,
  activeStudent,
  onSelectStudent,
  onOpenProfileEditor,
  onSignOut,
  onClose,
}: StudentSwitcherModalProps) {
  if (!isOpen) return null;

  const isDemoMode = activeStudent.authProvider === 'demo-google';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="switcher-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-emerald-700">
              {isDemoMode ? 'Demo Google Account' : 'Signed in with Google'}
            </p>
            <h2 id="switcher-title" className="font-display text-lg font-bold text-slate-900 truncate">
              {activeStudent.name}
            </h2>
            <p className="text-xs text-slate-500 truncate">{activeStudent.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0"
            aria-label="Close account menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDemoMode && (
          <div className="p-4 space-y-2 max-h-[50vh] overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 px-1">
              Switch Demo Google Account
            </p>
            {students.map((student) => {
              const isSelected = student.id === activeStudent.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectStudent(student.id);
                  }}
                  className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-600'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {getInitials(student.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {student.email} · {student.preferredSports[0]}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfileEditor();
            }}
            className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Settings2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Edit Sports Profile
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out / Switch
          </button>
        </div>
      </div>
    </div>
  );
}
