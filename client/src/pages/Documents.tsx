import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CASES } from '../data/cases';

const DOC_TYPE_CONFIG = {
  auto:     { label: 'AI 자동',  className: 'bg-blue-50 text-blue-700'   },
  separate: { label: '별도 발급', className: 'bg-gray-100 text-gray-600'  },
  standard: { label: '표준양식',  className: 'bg-green-50 text-green-800' },
};

export default function Documents() {
  const { currentCaseId } = useApp();
  const navigate = useNavigate();

  if (!currentCaseId || !CASES[currentCaseId]) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-gray-500 mb-4 text-sm">상담을 먼저 진행해주세요.</p>
          <button onClick={() => navigate('/consult')} className="btn-primary">상담 시작</button>
        </div>
      </div>
    );
  }

  const caseData = CASES[currentCaseId];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/consult')} className="text-gray-400 hover:text-gray-700 p-1 transition-colors text-lg leading-none">←</button>
        <div>
          <h1 className="text-sm font-medium text-gray-900">서류 안내</h1>
          <p className="text-xs text-gray-500">{caseData.name}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">
        {/* Summary */}
        <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <div className="text-xs text-gray-500 mb-0.5">AI 추천 절차</div>
          <div className="font-semibold text-gray-900 text-base mb-2">{caseData.name}</div>
          <p className="text-sm text-gray-600">{caseData.description}</p>
          <div className="flex gap-4 mt-3 text-xs text-gray-400">
            <span>서류 {caseData.documents.length}건</span>
            <span>예상 시간 {caseData.estimatedTime}</span>
          </div>
        </div>

        {/* Procedure Timeline */}
        <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <h2 className="text-sm font-medium text-gray-500 mb-4">절차 안내</h2>
          <div className="flex overflow-x-auto gap-0 pb-1">
            {caseData.procedureSteps.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center w-24">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
                    idx === 0
                      ? 'bg-accent text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className={`text-xs font-medium mt-1.5 text-center ${idx === 0 ? 'text-gray-900' : 'text-gray-400'}`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-400 text-center">{step.duration}</div>
                </div>
                {idx < caseData.procedureSteps.length - 1 && (
                  <div className="w-8 h-px bg-border flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Document Checklist */}
        <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <h2 className="text-sm font-medium text-gray-500 mb-4">
            필요 서류 ({caseData.documents.length}건)
          </h2>
          <div className="space-y-2">
            {caseData.documents.map((doc, idx) => {
              const cfg = DOC_TYPE_CONFIG[doc.type];
              return (
                <div key={doc.id} className="flex items-start gap-3 px-3 py-3 rounded-md border border-border">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-gray-900">
                        {idx + 1}. {doc.name}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${cfg.className}`}>
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{doc.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate('/consult/form')}
          className="w-full bg-accent text-white py-2.5 rounded-md font-medium text-sm hover:bg-accent-hover transition-colors"
        >
          서류 작성 시작
        </button>
      </div>
    </div>
  );
}
