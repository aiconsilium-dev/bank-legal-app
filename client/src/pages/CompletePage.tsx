import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi, GeneratedDocument } from '../api/consult';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';

const CompletePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [caseName, setCaseName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isDownloading, setIsDownloading] = useState<number | null>(null);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    try {
      const result = await consultApi.getPreview(id);
      setDocuments(result.documents);
      setCaseName(result.caseName);
    } catch (err) {
      console.error('Load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (saveRef: boolean) => {
    if (!id) return;
    setIsSaving(true);
    try {
      await consultApi.complete(id, saveRef);
      setIsCompleted(true);
      if (saveRef) setIsSaved(true);
    } catch (err) {
      console.error('Complete error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async (docIndex: number) => {
    if (!id) return;
    setIsDownloading(docIndex);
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
      setIsDownloading(null);
    }
  };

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

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-2xl mx-auto">
          {/* 성공 메시지 */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
              <span className="text-4xl">{isCompleted ? '🎉' : '📋'}</span>
            </div>
            <h1 className="text-2xl font-bold text-primary-900 mb-2">
              {isCompleted ? '처리 완료!' : 'AI 초안 생성 완료'}
            </h1>
            <p className="text-gray-500">
              {isCompleted
                ? `${caseName} 처리가 완료되었습니다.`
                : `${caseName} AI 초안이 준비되었습니다.`}
            </p>
          </div>

          {/* 생성된 서류 목록 */}
          <div className="card mb-6">
            <h2 className="font-semibold text-primary-900 mb-4">📄 생성된 서류</h2>
            <div className="space-y-3">
              {documents.map((doc, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="text-sm font-medium text-primary-900">{doc.name}</p>
                      <p className="text-xs text-gray-400">AI 자동 생성</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(index)}
                    disabled={isDownloading === index}
                    className="flex items-center gap-1.5 text-sm text-accent font-medium hover:underline disabled:opacity-50"
                  >
                    {isDownloading === index ? <LoadingSpinner size="sm" /> : '📥'}
                    다운로드
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 레퍼런스 저장 */}
          {!isCompleted && (
            <div className="card mb-6">
              <h2 className="font-semibold text-primary-900 mb-2">📚 레퍼런스 저장</h2>
              <p className="text-sm text-gray-500 mb-4">
                이 상담을 레퍼런스로 저장하면 나중에 유사한 상황에서 참고할 수 있습니다.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleComplete(true)}
                  disabled={isSaving}
                  className="btn-primary flex items-center gap-2 flex-1 justify-center"
                >
                  {isSaving ? <LoadingSpinner size="sm" /> : '💾'}
                  레퍼런스 저장하고 완료
                </button>
                <button
                  onClick={() => handleComplete(false)}
                  disabled={isSaving}
                  className="btn-secondary flex-1"
                >
                  그냥 완료
                </button>
              </div>
            </div>
          )}

          {/* 변호사 수임 안내 */}
          <div className="bg-primary-50 border border-primary-100 rounded-2xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-2xl">👨‍⚖️</span>
              <div>
                <h3 className="font-semibold text-primary-900 mb-1">경매 대리가 필요하신가요?</h3>
                <p className="text-sm text-gray-600 mb-3">
                  복잡한 경매 절차나 법적 분쟁이 있는 경우, 전문 변호사의 도움을 받으시길 권장합니다.
                </p>
                <button className="btn-secondary text-sm py-2">
                  변호사 수임 요청 →
                </button>
              </div>
            </div>
          </div>

          {/* 완료 후 저장된 경우 표시 */}
          {isSaved && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-green-700">✅ 레퍼런스로 저장되었습니다.</p>
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="flex gap-3">
            <button
              onClick={async () => {
                const result = await consultApi.start();
                navigate(`/consult/${result.consultId}`);
              }}
              className="btn-primary flex-1"
            >
              ✏️ 새 상담 시작
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex-1"
            >
              🏠 대시보드
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompletePage;
