import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi } from '../api/consult';

const STEPS = [
  { id: 1, label: '채권금액 계산 완료', duration: 1500 },
  { id: 2, label: '법원 양식 적용', duration: 2500 },
  { id: 3, label: 'AI 서류 초안 생성', duration: 4000 },
  { id: 4, label: '최종 검증 중...', duration: 1000 },
];

const GeneratingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    // API 호출 시작
    const generateDocuments = async () => {
      try {
        await consultApi.generate(id);
        // 완료 후 미리보기로 이동
        setTimeout(() => {
          navigate(`/consult/${id}/preview`);
        }, 500);
      } catch (err) {
        console.error('Generate error:', err);
        setError('서류 생성에 실패했습니다. 다시 시도해 주세요.');
      }
    };

    generateDocuments();

    // 진행 단계 애니메이션
    let stepIndex = 0;
    let totalElapsed = 0;
    const totalDuration = STEPS.reduce((sum, s) => sum + s.duration, 0);

    const advanceStep = () => {
      if (stepIndex < STEPS.length) {
        setCurrentStep(stepIndex + 1);
        totalElapsed += STEPS[stepIndex].duration;
        stepIndex++;

        if (stepIndex < STEPS.length) {
          setTimeout(advanceStep, STEPS[stepIndex - 1].duration);
        }
      }
    };

    setTimeout(advanceStep, STEPS[0].duration);

    // 진행바 애니메이션
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 1, 95));
    }, totalDuration / 95);

    return () => clearInterval(interval);
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">오류 발생</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={() => navigate(`/consult/${id}/form`)}
            className="btn-primary"
          >
            정보 입력으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-accent-dark flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 mb-4">
            <span className="text-4xl animate-spin-slow">⚖️</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">AI 초안 생성 중</h1>
          <p className="text-primary-200 text-sm">잠시만 기다려주세요...</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-6">
          {/* 진행바 */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-white/70 mb-2">
              <span>진행률</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 단계 목록 */}
          <div className="space-y-3">
            {STEPS.map((step, index) => {
              const isDone = currentStep > index;
              const isActive = currentStep === index;

              return (
                <div key={step.id} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-sm flex-shrink-0 transition-all
                      ${isDone ? 'bg-green-400 text-white' : ''}
                      ${isActive ? 'bg-white/30 text-white animate-pulse' : ''}
                      ${!isDone && !isActive ? 'bg-white/10 text-white/30' : ''}
                    `}
                  >
                    {isDone ? '✓' : isActive ? '◌' : '○'}
                  </div>
                  <span
                    className={`text-sm transition-all ${
                      isDone ? 'text-green-300 line-through' :
                      isActive ? 'text-white font-medium' :
                      'text-white/40'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-center text-white/50 text-xs">
          AI가 법률 서식에 맞게 서류를 작성하고 있습니다
        </p>
      </div>
    </div>
  );
};

export default GeneratingPage;
