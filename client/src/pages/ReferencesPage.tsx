import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/dashboard';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import { getCaseTypeName } from '../utils/format';

const ReferencesPage: React.FC = () => {
  const [references, setReferences] = useState<Array<{
    id: string;
    title: string;
    case_type: string;
    summary: string;
    created_at: string;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReferences();
  }, []);

  const loadReferences = async () => {
    try {
      const result = await dashboardApi.getReferences();
      setReferences(result.references);
    } catch (err) {
      console.error('References load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary-900">📚 레퍼런스 라이브러리</h1>
          <p className="text-gray-500 mt-1">완료된 상담 중 저장된 레퍼런스</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : references.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-4xl mb-4">📚</p>
            <p className="text-gray-400 mb-2">저장된 레퍼런스가 없습니다.</p>
            <p className="text-gray-400 text-sm">상담 완료 후 레퍼런스를 저장하면 여기에 표시됩니다.</p>
            <Link to="/consult/new" className="btn-primary inline-block mt-6 text-sm">
              새 상담 시작
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {references.map((ref) => (
              <div key={ref.id} className="card hover:shadow-card-hover transition-shadow cursor-pointer">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-xl flex-shrink-0">
                    ⚖️
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary-900 text-sm">{ref.title}</h3>
                    <p className="text-xs text-accent mt-0.5">{getCaseTypeName(ref.case_type)}</p>
                  </div>
                </div>
                {ref.summary && (
                  <p className="text-xs text-gray-500 leading-relaxed">{ref.summary}</p>
                )}
                <p className="text-xs text-gray-400 mt-3">
                  {new Date(ref.created_at).toLocaleDateString('ko-KR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ReferencesPage;
