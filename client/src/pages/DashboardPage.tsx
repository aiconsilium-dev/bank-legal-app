import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dashboardApi, ConsultItem, Notification } from '../api/dashboard';
import { consultApi } from '../api/consult';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, getStatusLabel, getStatusClass } from '../utils/format';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recentConsults, setRecentConsults] = useState<ConsultItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [usage, setUsage] = useState({ current: 0, limit: 50, period: '' });
  const [stats, setStats] = useState({ active: 0, completed: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await dashboardApi.getDashboard();
      setRecentConsults(data.recentConsults);
      setNotifications(data.notifications);
      setUsage(data.usage);
      setStats(data.stats);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConsult = async () => {
    setIsStarting(true);
    try {
      const result = await consultApi.start();
      navigate(`/consult/${result.consultId}`);
    } catch (err) {
      console.error('Start consult error:', err);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary-900">안녕하세요, {user?.userName}님 👋</h1>
          <p className="text-gray-500 mt-1">{user?.orgName} · {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6">
            {/* 새 상담 시작 버튼 */}
            <div className="col-span-12">
              <button
                onClick={handleNewConsult}
                disabled={isStarting}
                className="w-full bg-accent hover:bg-accent-dark text-white rounded-2xl p-8 flex items-center justify-center gap-4 transition-all duration-150 shadow-lg hover:shadow-xl disabled:opacity-50 group"
              >
                {isStarting ? (
                  <LoadingSpinner size="lg" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    ✏️
                  </div>
                )}
                <div className="text-left">
                  <p className="text-2xl font-bold">{isStarting ? '상담 시작 중...' : '새 상담 시작'}</p>
                  <p className="text-blue-100 mt-1">AI가 상황을 분석하고 필요한 서류를 안내합니다</p>
                </div>
              </button>
            </div>

            {/* 통계 카드 */}
            <div className="col-span-4">
              <div className="card text-center">
                <p className="text-3xl font-bold text-accent">{stats.total}</p>
                <p className="text-gray-500 text-sm mt-1">전체 상담</p>
              </div>
            </div>
            <div className="col-span-4">
              <div className="card text-center">
                <p className="text-3xl font-bold text-warning">{stats.active}</p>
                <p className="text-gray-500 text-sm mt-1">진행 중</p>
              </div>
            </div>
            <div className="col-span-4">
              <div className="card text-center">
                <p className="text-3xl font-bold text-success">{stats.completed}</p>
                <p className="text-gray-500 text-sm mt-1">완료</p>
              </div>
            </div>

            {/* 알림 */}
            {notifications.length > 0 && (
              <div className="col-span-12 lg:col-span-4">
                <div className="card">
                  <h2 className="font-semibold text-primary-900 mb-4">🔔 알림</h2>
                  <div className="space-y-3">
                    {notifications.map((notif) => (
                      <Link
                        key={notif.id}
                        to={`/consult/${notif.id}`}
                        className="flex items-start gap-3 p-3 bg-yellow-50 rounded-xl hover:bg-yellow-100 transition-colors"
                      >
                        <span className="text-yellow-500 mt-0.5">⚠️</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-primary-900 truncate">{notif.message}</p>
                          {notif.detail && (
                            <p className="text-xs text-gray-500 mt-0.5 truncate">{notif.detail}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">{notif.daysSince}일 전 시작</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 이번 달 사용량 */}
            <div className={`col-span-12 ${notifications.length > 0 ? 'lg:col-span-4' : 'lg:col-span-6'}`}>
              <div className="card">
                <h2 className="font-semibold text-primary-900 mb-4">📊 이번 달 사용량</h2>
                <div className="flex items-end justify-between mb-3">
                  <span className="text-gray-600 text-sm">AI 초안 생성</span>
                  <span className="font-bold text-primary-900">
                    {usage.current}<span className="text-gray-400 font-normal">/{usage.limit}건</span>
                  </span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      usage.current / usage.limit > 0.8 ? 'bg-danger' : 'bg-accent'
                    }`}
                    style={{ width: `${Math.min((usage.current / usage.limit) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">{usage.period} 기준</p>
              </div>
            </div>

            {/* 최근 상담 리스트 */}
            <div className="col-span-12">
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-primary-900">📋 최근 상담</h2>
                  <Link to="/dashboard?tab=active" className="text-sm text-accent hover:underline">
                    전체 보기
                  </Link>
                </div>

                {recentConsults.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <p className="text-4xl mb-3">📄</p>
                    <p>아직 상담 내역이 없습니다.</p>
                    <button
                      onClick={handleNewConsult}
                      className="mt-4 btn-ghost text-sm"
                    >
                      첫 상담 시작하기 →
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">날짜</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">케이스</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">상황 요약</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">상태</th>
                          <th className="py-3 px-4"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentConsults.map((consult) => (
                          <tr key={consult.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4 text-sm text-gray-500 whitespace-nowrap">
                              {formatDate(consult.created_at)}
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-sm font-medium text-primary-900">
                                {consult.case_name || '분석 중'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <p className="text-sm text-gray-600 truncate max-w-xs">
                                {consult.summary || '상황 분석 중...'}
                              </p>
                            </td>
                            <td className="py-4 px-4">
                              <span className={getStatusClass(consult.status)}>
                                {getStatusLabel(consult.status)}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <Link
                                to={
                                  consult.status === 'completed'
                                    ? `/consult/${consult.id}/complete`
                                    : consult.status === 'preview'
                                    ? `/consult/${consult.id}/preview`
                                    : `/consult/${consult.id}`
                                }
                                className="text-sm text-accent hover:underline font-medium"
                              >
                                보기 →
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
