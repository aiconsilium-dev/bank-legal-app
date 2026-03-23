import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi, GeneratedDocument, Calculations } from '../api/consult';
import Sidebar from '../components/Sidebar';
import StepBar from '../components/StepBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

const PreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [calculations, setCalculations] = useState<Calculations | null>(null);
  const [caseName, setCaseName] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (id) loadPreview();
  }, [id]);

  const loadPreview = async () => {
    if (!id) return;
    try {
      const result = await consultApi.getPreview(id);
      setDocuments(result.documents);
      setCalculations(result.calculations);
      setCaseName(result.caseName);
    } catch (err) {
      console.error('Preview load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (docIndex: number) => {
    if (!id) return;
    setIsDownloading(true);
    try {
      const response = await consultApi.download(id, docIndex);
      const blob = new Blob([response.data], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${documents[docIndex]?.name || '서류'}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleComplete = () => {
    navigate(`/consult/${id}/complete`);
  };

  const steps = [
    { label: '상담', status: 'done' as const },
    { label: '서류 안내', status: 'done' as const },
    { label: '정보 입력', status: 'done' as const },
    { label: 'AI 초안', status: 'done' as const },
    { label: '다운로드', status: 'active' as const },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* 헤더 */}
        <div className="bg-white border-b border-gray-100 px-8 py-4 flex-shrink-0">
          <div className="mb-4">
            <StepBar steps={steps} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-primary-900 text-lg">{caseName} — AI 초안 미리보기</h1>
              <p className="text-gray-400 text-xs mt-1">제출 전 반드시 검토하세요</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleDownload(selectedDoc)}
                disabled={isDownloading}
                className="btn-secondary flex items-center gap-2 text-sm py-2"
              >
                {isDownloading ? <LoadingSpinner size="sm" /> : '📥'}
                다운로드
              </button>
              <button
                onClick={handleComplete}
                className="btn-primary flex items-center gap-2 text-sm py-2"
              >
                ✅ 완료 처리
              </button>
            </div>
          </div>
        </div>

        {/* 경고 배너 */}
        <div className="bg-yellow-50 border-b border-yellow-200 px-8 py-3 flex-shrink-0">
          <p className="text-sm text-yellow-700">
            ⚠️ <strong>자동 생성 초안입니다.</strong> 실제 제출 전에 내용을 반드시 검토하고 법률 전문가의 확인을 받으세요.
          </p>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* 서류 목록 탭 */}
          <div className="w-56 bg-white border-r border-gray-100 flex-shrink-0 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">생성된 서류</h3>
              <ul className="space-y-1">
                {documents.map((doc, index) => (
                  <li key={index}>
                    <button
                      onClick={() => setSelectedDoc(index)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${
                        selectedDoc === index
                          ? 'bg-accent text-white font-medium'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className="block truncate">{doc.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 서류 미리보기 */}
          <div className="flex-1 overflow-auto p-8 bg-gray-100">
            {documents[selectedDoc] && (
              <div
                className="document-preview mx-auto"
                style={{
                  maxWidth: '794px', // A4 width in px at 96dpi
                }}
              >
                <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800">
                  {documents[selectedDoc].content}
                </pre>
              </div>
            )}
          </div>

          {/* 우측 정보 패널 */}
          {calculations && (
            <div className="w-72 bg-white border-l border-gray-100 p-6 flex-shrink-0 overflow-y-auto">
              <h3 className="font-semibold text-primary-900 mb-4">💰 청구금액 산정</h3>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">대출 원금</span>
                  <span className="font-medium">{formatCurrency(calculations.principal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    약정이자
                    <span className="text-xs text-gray-400 ml-1">({calculations.interestDays}일)</span>
                  </span>
                  <span className="font-medium">{formatCurrency(calculations.interest)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    지연손해금
                    <span className="text-xs text-gray-400 ml-1">({calculations.penaltyDays}일)</span>
                  </span>
                  <span className="font-medium text-danger">{formatCurrency(calculations.penaltyInterest)}</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between text-sm font-bold">
                  <span>청구 합계</span>
                  <span className="text-accent">{formatCurrency(calculations.totalClaim)}</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="font-semibold text-primary-900 mb-3">📋 납부 예상액</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">인지대</span>
                    <span className="font-medium">{formatCurrency(calculations.stampDuty)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">송달료</span>
                    <span className="font-medium">{formatCurrency(calculations.deliveryFee)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  onClick={() => handleDownload(selectedDoc)}
                  disabled={isDownloading}
                  className="w-full btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
                >
                  {isDownloading ? <LoadingSpinner size="sm" /> : '📥'}
                  PDF 다운로드
                </button>
                <button className="w-full btn-secondary text-sm py-2.5">
                  👨‍⚖️ 변호사 검토 요청
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PreviewPage;
