import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CASES } from '../data/cases';
import { calculateClaim, parseCurrencyInput } from '../utils/calculations';
import { Check } from 'lucide-react';

const STAGES = [
  { label: '채권 계산 중' },
  { label: '양식 적용 중' },
  { label: '검증 완료' },
];

export default function Generating() {
  const { currentCaseId, formData, setClaimCalc } = useApp();
  const navigate = useNavigate();
  const [stageIdx, setStageIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (formData && formData.principal) {
      const principal = parseCurrencyInput(formData.principal as string);
      const interestRate = parseFloat(formData.interestRate as string) || 0;
      const delayRate = parseFloat(formData.delayRate as string) || 15;
      const loanDate = new Date(formData.loanDate as string || Date.now() - 365 * 86400000);
      const defaultDate = new Date(formData.defaultDate as string || Date.now() - 90 * 86400000);
      const calc = calculateClaim(principal, interestRate, delayRate, loanDate, defaultDate);
      setClaimCalc(calc);
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) { clearInterval(interval); return 100; }
        return prev + 2;
      });
    }, 50);

    const t1 = setTimeout(() => setStageIdx(1), 900);
    const t2 = setTimeout(() => setStageIdx(2), 1800);
    const t3 = setTimeout(() => navigate('/consult/preview'), 2800);

    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const caseData = currentCaseId ? CASES[currentCaseId] : null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white border border-border rounded-lg p-8 text-center" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
        {/* Spinner */}
        <div className="w-10 h-10 mx-auto mb-6">
          <div className="w-10 h-10 rounded-full border-2 border-border border-t-accent animate-spin" />
        </div>

        <h2 className="text-base font-semibold text-gray-900 mb-1">AI 초안 생성 중</h2>
        <p className="text-sm text-gray-500 mb-6">
          {caseData?.name ?? '서류'}를 작성하고 있습니다.
        </p>

        {/* Progress bar */}
        <div className="w-full bg-gray-100 rounded-full h-1 mb-6">
          <div
            className="bg-accent h-1 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Stages */}
        <div className="space-y-2 text-left">
          {STAGES.map((stage, idx) => (
            <div
              key={stage.label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md border transition-all ${
                idx < stageIdx
                  ? 'border-green-100 bg-green-50'
                  : idx === stageIdx
                  ? 'border-blue-100 bg-blue-50'
                  : 'border-border bg-gray-50'
              }`}
            >
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                idx < stageIdx
                  ? 'bg-success text-white'
                  : idx === stageIdx
                  ? 'bg-accent text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}>
                {idx < stageIdx ? <Check size={11} /> : idx + 1}
              </div>
              <span className={`text-sm transition-colors ${
                idx < stageIdx
                  ? 'text-success'
                  : idx === stageIdx
                  ? 'text-accent font-medium'
                  : 'text-gray-400'
              }`}>
                {stage.label}
              </span>
              {idx === stageIdx && (
                <span className="ml-auto text-xs text-gray-400 animate-pulse">진행 중</span>
              )}
              {idx < stageIdx && (
                <span className="ml-auto text-xs text-success">완료</span>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400 mt-5">잠시만 기다려주세요...</p>
      </div>
    </div>
  );
}
