import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi, DocumentsResponse } from '../api/consult';
import Sidebar from '../components/Sidebar';
import StepBar from '../components/StepBar';
import LoadingSpinner from '../components/LoadingSpinner';

const DocumentsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<DocumentsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) loadDocuments();
  }, [id]);

  const loadDocuments = async () => {
    if (!id) return;
    try {
      const result = await consultApi.getDocuments(id);
      setData(result);
    } catch (err) {
      console.error('Documents load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartForm = () => {
    navigate(`/consult/${id}/form`);
  };

  const steps = [
    { label: '상담', status: 'done' as const },
    { label: '서류 안내', status: 'active' as const },
    { label: '정보 입력', status: 'pending' as const },
    { label: 'AI 초안', status: 'pending' as const },
    { label: '다운로드', status: 'pending' as const },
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

  if (!data) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">상담 정보를 불러올 수 없습니다.</p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary">
              대시보드로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* 스텝 바 */}
        <div className="mb-8">
          <StepBar steps={steps} />
        </div>

        {/* 상황 요약 */}
        <div className="card mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-2xl flex-shrink-0">
              📊
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary-900">{data.caseName}</h1>
              <p className="text-gray-500 mt-1">{data.summary}</p>
              <p className="text-sm text-accent font-medium mt-2">AI 판단: {data.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* 절차 타임라인 */}
          <div className="col-span-12 lg:col-span-4">
            <div className="card">
              <h2 className="font-semibold text-primary-900 mb-4">📅 처리 절차</h2>
              <div className="space-y-4">
                {data.procedureSteps.map((step, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-7 h-7 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {index + 1}
                      </div>
                      {index < data.procedureSteps.length - 1 && (
                        <div className="w-0.5 flex-1 bg-gray-200 my-1" />
                      )}
                    </div>
                    <p className="text-sm text-gray-700 pt-1 pb-4">{step}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  ⏱ 예상 소요 시간: <strong className="text-gray-600">{data.estimatedTime}분</strong>
                </p>
              </div>
            </div>
          </div>

          {/* 서류 체크리스트 */}
          <div className="col-span-12 lg:col-span-8">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-primary-900">📋 필요 서류 목록</h2>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-accent" />
                    AI 자동 생성
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-gray-300" />
                    별도 발급 필요
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {data.documents.map((doc, index) => (
                  <div
                    key={doc.id}
                    className={`flex items-start gap-4 p-4 rounded-xl border ${
                      doc.type === 'ai_auto'
                        ? 'bg-blue-50 border-blue-100'
                        : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
                        doc.type === 'ai_auto' ? 'bg-accent/20' : 'bg-gray-200'
                      }`}
                    >
                      {doc.type === 'ai_auto' ? '🤖' : '📄'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-primary-900">{index + 1}. {doc.name}</span>
                        {doc.required && (
                          <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">필수</span>
                        )}
                        {doc.type === 'ai_auto' && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-medium">AI 자동</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{doc.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleStartForm}
                  className="btn-primary flex items-center gap-2"
                >
                  서류 작성 시작 →
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DocumentsPage;
