import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CASES } from '../data/cases';
import { storage } from '../utils/storage';
import type { ConsultHistory } from '../types';
import { CheckCircle, Check, Circle } from 'lucide-react';

export default function Complete() {
  const { user, currentCaseId, formData, claimCalc, setCurrentCaseId } = useApp();
  const navigate = useNavigate();

  const caseData = currentCaseId ? CASES[currentCaseId] : null;

  useEffect(() => {
    if (!currentCaseId || !caseData) return;

    const entry: ConsultHistory = {
      id: `consult_${Date.now()}`,
      date: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '-').replace('.', ''),
      caseType: currentCaseId,
      caseName: caseData.name,
      status: 'completed',
      formData: formData as any,
      claimCalc: claimCalc ?? undefined
    };
    storage.addHistory(entry);
  }, []);

  const handleNewConsult = () => {
    storage.clearCurrentSession();
    setCurrentCaseId(null);
    navigate('/consult');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Success Card */}
        <div className="bg-white border border-border rounded-lg p-8 text-center mb-4" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={24} color="#059669" strokeWidth={2} />
          </div>
          <h1 className="text-lg font-semibold text-gray-900 mb-2">서류 생성 완료</h1>
          <p className="text-sm text-gray-500">
            {user?.name}님, {caseData?.name ?? '서류'} 초안이 성공적으로 생성되었습니다.
          </p>
        </div>

        {/* Document List */}
        {caseData && (
          <div className="bg-white border border-border rounded-lg p-5 mb-4" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
            <h2 className="text-sm font-medium text-gray-500 mb-3">생성된 서류</h2>
            <div className="space-y-0">
              {caseData.documents
                .filter(d => d.type === 'auto')
                .map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                    <div className="w-5 h-5 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                      <Check size={10} color="#059669" strokeWidth={3} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                      <div className="text-xs text-gray-400">AI 자동 생성 완료</div>
                    </div>
                  </div>
                ))}
              {caseData.documents
                .filter(d => d.type !== 'auto')
                .map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                    <div className="w-5 h-5 rounded-full border border-border flex items-center justify-center flex-shrink-0">
                      <Circle size={8} className="text-gray-400" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">{doc.name}</div>
                      <div className="text-xs text-gray-400">별도 발급 필요</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-white border border-border rounded-lg p-5 mb-6" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <h2 className="text-sm font-medium text-gray-500 mb-3">다음 단계</h2>
          <ol className="text-sm text-gray-600 space-y-2">
            <li className="flex gap-2">
              <span className="text-gray-300 flex-shrink-0">1.</span>
              생성된 초안을 법무팀 또는 외부 변호사에게 검토 요청
            </li>
            <li className="flex gap-2">
              <span className="text-gray-300 flex-shrink-0">2.</span>
              별도 발급이 필요한 서류를 준비하세요
            </li>
            <li className="flex gap-2">
              <span className="text-gray-300 flex-shrink-0">3.</span>
              모든 서류 준비 완료 후 법원 접수를 진행하세요
            </li>
          </ol>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-white border border-border text-gray-700 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            대시보드
          </button>
          <button
            onClick={handleNewConsult}
            className="flex-1 bg-accent text-white py-2.5 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            새 상담
          </button>
        </div>
      </div>
    </div>
  );
}
