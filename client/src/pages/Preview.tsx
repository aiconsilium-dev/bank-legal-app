import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CASES } from '../data/cases';
import { formatCurrency } from '../utils/calculations';
import type { FormData } from '../types';
import { Download } from 'lucide-react';

function renderTemplate(template: string, data: Record<string, string>, user: { institution: string; name: string } | null, calc: { principal: number; interest: number; delayDamage: number; total: number } | null): string {
  const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  const replacements: Record<string, string> = {
    institution: user?.institution ?? '',
    date: today,
    principal: calc ? `${formatCurrency(calc.principal)}` : (data.principal ?? ''),
    interest: calc ? `${formatCurrency(calc.interest)}` : '0',
    delayDamage: calc ? `${formatCurrency(calc.delayDamage)}` : '0',
    total: calc ? `${formatCurrency(calc.total)}` : '0',
    ...data
  };
  let result = template;
  for (const [key, val] of Object.entries(replacements)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), val ?? '');
  }
  return result;
}

export default function Preview() {
  const { user, currentCaseId, formData, claimCalc } = useApp();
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
  const docText = renderTemplate(
    caseData.documentTemplate,
    formData as Record<string, string>,
    user,
    claimCalc
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/consult/form')} className="text-gray-400 hover:text-gray-700 p-1 transition-colors text-lg leading-none">←</button>
          <div>
            <h1 className="text-sm font-medium text-gray-900">서류 미리보기</h1>
            <p className="text-xs text-gray-500">{caseData.name}</p>
          </div>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-gray-50 border-b border-border px-4 py-2 no-print">
        <p className="text-xs text-gray-500 text-center">
          AI가 생성한 초안입니다. 법적 효력을 위해 반드시 변호사·법무사의 검토를 받으세요.
        </p>
      </div>

      <div className="max-w-[960px] mx-auto px-6 py-6">
        <div className="flex gap-6 flex-col lg:flex-row">
          {/* Document Preview — A4 style */}
          <div className="flex-1">
            <div
              id="print-area"
              className="bg-white border border-border rounded-lg"
              style={{ minHeight: '297mm', boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}
            >
              <div className="p-12 min-h-full">
                <pre
                  className="text-gray-800 whitespace-pre-wrap"
                  style={{
                    fontFamily: '"Malgun Gothic", "맑은 고딕", monospace',
                    fontSize: '12px',
                    lineHeight: '1.9'
                  }}
                >
                  {docText}
                </pre>
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:w-72 space-y-4 no-print">
            {/* Claim Summary */}
            {claimCalc && (
              <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
                <h3 className="text-sm font-medium text-gray-500 mb-4">금액 요약</h3>
                <div className="space-y-3">
                  {[
                    { label: '원금', value: claimCalc.principal, sub: null },
                    { label: '이자', value: claimCalc.interest, sub: `(${(formData as FormData).interestRate ?? 0}%, ${claimCalc.normalDays}일)` },
                    { label: '지연손해금', value: claimCalc.delayDamage, sub: `(${(formData as FormData).delayRate ?? 0}%, ${claimCalc.delayDays}일)` },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-start">
                      <div>
                        <span className="text-sm text-gray-600">{item.label}</span>
                        {item.sub && <div className="text-xs text-gray-400">{item.sub}</div>}
                      </div>
                      <span className="text-sm text-gray-900 font-medium">{formatCurrency(item.value)}원</span>
                    </div>
                  ))}
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-medium text-gray-900 text-sm">합계</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(claimCalc.total)}원</span>
                  </div>
                  <div className="border-t border-border pt-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">인지대</span>
                      <span className="text-gray-700">{formatCurrency(claimCalc.stampDuty)}원</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">송달료</span>
                      <span className="text-gray-700">{formatCurrency(claimCalc.serviceFee)}원</span>
                    </div>
                    <div className="flex justify-between text-xs font-medium border-t border-border pt-2">
                      <span className="text-gray-600">납부 비용</span>
                      <span className="text-gray-900">{formatCurrency(claimCalc.stampDuty + claimCalc.serviceFee)}원</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="bg-white border border-border rounded-lg p-5 space-y-3" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
              <h3 className="text-sm font-medium text-gray-500 mb-2">내보내기</h3>
              <button
                onClick={handlePrint}
                className="w-full bg-accent text-white py-2.5 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
              >
                <Download size={15} />
                PDF 다운로드
              </button>
              <button
                onClick={() => navigate('/consult/complete')}
                className="w-full bg-white border border-border text-gray-700 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                서류 생성 완료
              </button>
            </div>

            {/* Warning */}
            <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
              <h3 className="text-sm font-medium text-gray-900 mb-2">주의사항</h3>
              <ul className="text-xs text-gray-500 space-y-1.5">
                <li>AI 초안이므로 법적 검토 필요</li>
                <li>금액 계산은 참고용이며 정확한 계산은 법원 확인 필요</li>
                <li>인지대는 수입인지 또는 현금으로 납부</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
