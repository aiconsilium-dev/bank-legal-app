import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { storage } from '../utils/storage';
import type { ConsultHistory } from '../types';

const DEMO_NOTIFICATIONS = [
  { id: 1, type: 'danger',  title: '소멸시효 임박', body: '홍길동 계좌 (1234-56-789) 소멸시효 30일 이내', time: '방금 전' },
  { id: 2, type: 'default', title: '경매 진행 중',  body: '김철수 임의경매 매각기일 2024-02-15 지정',    time: '1시간 전' },
  { id: 3, type: 'success', title: '지급명령 확정', body: '이영희 지급명령 이의 없이 확정',               time: '어제' },
];

const CASE_TYPE_LABELS: Record<string, string> = {
  foreclosure:     '임의경매 신청',
  notice:          '내용증명',
  seizure:         '채권압류',
  payment_order:   '지급명령',
  fss_rate:        '금감원 민원',
  fss_misselling:  '금감원 민원',
  inheritance:     '상속인 추심',
};

export default function Dashboard() {
  const { user, setUser } = useApp();
  const navigate = useNavigate();
  const history: ConsultHistory[] = storage.getHistory();

  const handleNewConsult = () => {
    storage.clearCurrentSession();
    navigate('/consult');
  };

  const handleLogout = () => {
    setUser(null);
    navigate('/login');
  };

  const thisMonth = new Date().toISOString().slice(0, 7);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-[200px] bg-sidebar-bg flex-col hidden md:flex flex-shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="text-sm font-semibold text-white">뱅크법률집사</div>
          <div className="text-xs text-sidebar-text/50 mt-0.5">{user?.institution}</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <button
            onClick={handleNewConsult}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md bg-white/10 text-white text-sm font-medium transition-colors"
          >
            새 상담
          </button>
          <button
            onClick={() => {}}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sidebar-text/60 text-sm hover:bg-white/10 hover:text-white transition-colors"
          >
            상담 이력
          </button>
          <button
            onClick={() => {}}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sidebar-text/60 text-sm hover:bg-white/10 hover:text-white transition-colors"
          >
            레퍼런스
          </button>
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="text-sm font-medium text-white">{user?.name}</div>
          <div className="text-xs text-sidebar-text/50 mt-0.5">{user?.institution}</div>
          <button
            onClick={handleLogout}
            className="mt-2 text-xs text-sidebar-text/40 hover:text-white/70 transition-colors"
          >
            로그아웃
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="bg-white border-b border-border px-6 py-3 flex items-center justify-between">
          <div className="md:hidden text-sm font-semibold text-gray-900">뱅크법률집사</div>
          <div className="hidden md:block" />
          <div className="text-sm text-gray-500">
            <span className="text-gray-900 font-medium">{user?.institution}</span>
            <span className="mx-2 text-gray-300">|</span>
            <span>{user?.name}</span>
          </div>
        </div>

        <div className="px-8 py-8 max-w-[960px] mx-auto">
          {/* Welcome */}
          <div className="mb-8">
            <h1 className="text-lg font-semibold text-gray-900 mb-1">
              안녕하세요, {user?.name}님
            </h1>
            <p className="text-sm text-gray-500">오늘도 효율적인 법무 업무를 시작하세요.</p>
          </div>

          {/* CTA */}
          <div className="bg-white border border-border rounded-lg px-6 py-5 mb-8 flex items-center justify-between" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-1">새 상담 시작하기</h2>
              <p className="text-sm text-gray-500">
                AI가 상황을 분석하고 맞춤 서류를 자동으로 생성합니다.
              </p>
            </div>
            <button
              onClick={handleNewConsult}
              className="bg-accent text-white px-5 py-2 rounded-md font-medium text-sm hover:bg-accent-hover transition-colors flex-shrink-0"
            >
              새 상담
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: '이번 달 상담', value: history.filter(h => h.date.startsWith(thisMonth)).length.toString() },
              { label: '완료된 서류', value: history.filter(h => h.status === 'completed').length.toString() },
              { label: '총 상담 건수', value: history.length.toString() },
            ].map(stat => (
              <div key={stat.label} className="bg-white border border-border rounded-lg px-4 py-4" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
                <div className="text-xs font-medium text-gray-500 mb-1">{stat.label}</div>
                <div className="text-2xl font-semibold text-gray-900">{stat.value}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Recent History */}
            <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
              <h3 className="text-sm font-medium text-gray-500 mb-4">최근 상담 이력</h3>
              {history.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-gray-400">아직 상담 이력이 없습니다.</p>
                  <button
                    onClick={handleNewConsult}
                    className="mt-3 text-accent text-sm hover:underline"
                  >
                    첫 상담 시작하기
                  </button>
                </div>
              ) : (
                <div className="space-y-0">
                  {history.slice(0, 5).map(item => (
                    <div key={item.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-900 truncate">
                          {CASE_TYPE_LABELS[item.caseType] || item.caseType}
                        </div>
                        <div className="text-xs text-gray-400">{item.date}</div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded flex-shrink-0 ${
                        item.status === 'completed'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-blue-50 text-blue-700'
                      }`}>
                        {item.status === 'completed' ? '완료' : '진행중'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="bg-white border border-border rounded-lg p-5" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
              <h3 className="text-sm font-medium text-gray-500 mb-4">알림</h3>
              <div className="space-y-2">
                {DEMO_NOTIFICATIONS.map(n => (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 px-3 py-3 rounded-md border border-border"
                  >
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      n.type === 'danger' ? 'bg-danger' :
                      n.type === 'success' ? 'bg-success' :
                      'bg-gray-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">{n.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{n.body}</div>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
