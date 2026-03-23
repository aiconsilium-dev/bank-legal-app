import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi, DiagnosisResult } from '../api/consult';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  quickOptions?: string[];
  diagnosis?: DiagnosisResult;
  timestamp: Date;
}

const QUICK_OPTIONS_MAP: Record<string, string> = {
  '채무자 연체': '채무자연체',
  '시효 만료 걱정': '시효만료',
  '금감원 민원': '금감원민원',
  '채무자 사망': '채무자사망',
  '기타': '기타',
};

const ConsultChatPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [consultId, setConsultId] = useState<string | null>(id || null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [quickOptions, setQuickOptions] = useState<string[]>(['채무자 연체', '시효 만료 걱정', '금감원 민원', '채무자 사망', '기타']);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (id) {
      // 기존 상담 — 초기 메시지만 표시
      setConsultId(id);
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: '안녕하세요! 뱅크법률집사입니다. 어떤 상황이신가요? 아래 버튼을 선택하거나 직접 상황을 설명해 주세요.',
          quickOptions: ['채무자 연체', '시효 만료 걱정', '금감원 민원', '채무자 사망', '기타'],
          timestamp: new Date(),
        },
      ]);
      setIsInitializing(false);
    } else {
      // 새 상담 시작
      startNewConsult();
    }
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startNewConsult = async () => {
    try {
      const result = await consultApi.start();
      setConsultId(result.consultId);
      navigate(`/consult/${result.consultId}`, { replace: true });
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: result.welcomeMessage,
          quickOptions: result.quickOptions,
          timestamp: new Date(),
        },
      ]);
      setQuickOptions(result.quickOptions);
    } catch (err) {
      console.error('Start error:', err);
    } finally {
      setIsInitializing(false);
    }
  };

  const sendMessage = async (text: string, quickSelectKey?: string) => {
    if (!consultId || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setQuickOptions([]);
    setIsLoading(true);

    try {
      const response = await consultApi.sendMessage(consultId, text, quickSelectKey);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.aiMessage,
        quickOptions: response.quickOptions,
        diagnosis: response.diagnosis,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (response.quickOptions?.length) {
        setQuickOptions(response.quickOptions);
      }

      if (response.diagnosis) {
        setDiagnosis(response.diagnosis);
      }
    } catch (err) {
      console.error('Send message error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: '죄송합니다. 응답을 처리하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleQuickSelect = (option: string) => {
    const key = QUICK_OPTIONS_MAP[option] || option;
    sendMessage(option, key);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      sendMessage(inputValue.trim());
    }
  };

  const handleViewDocuments = () => {
    if (consultId) {
      navigate(`/consult/${consultId}/documents`);
    }
  };

  if (isInitializing) {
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

      <div className="flex-1 flex flex-col max-h-screen">
        {/* 헤더 */}
        <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="font-bold text-primary-900 text-lg">AI 상담</h1>
            <p className="text-gray-400 text-xs">상황을 설명하면 AI가 분석합니다</p>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            AI 연결됨
          </span>
        </div>

        {/* 메시지 영역 */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message-appear flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[70%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                {message.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-xs text-white">⚖️</div>
                    <span className="text-xs font-medium text-gray-500">뱅크법률집사</span>
                  </div>
                )}

                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-accent text-white rounded-tr-sm'
                      : 'bg-white shadow-card text-gray-800 rounded-tl-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </div>

                {/* 빠른 선택 버튼 */}
                {message.role === 'assistant' && message.quickOptions && message.quickOptions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {message.quickOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleQuickSelect(option)}
                        disabled={isLoading}
                        className="px-3 py-1.5 bg-white border border-accent/30 text-accent rounded-full text-xs font-medium hover:bg-accent hover:text-white transition-colors duration-150 disabled:opacity-50"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {/* 진단 결과 카드 */}
                {message.role === 'assistant' && message.diagnosis && (
                  <div className="mt-3 bg-accent/5 border border-accent/20 rounded-2xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">📋</div>
                      <div className="flex-1">
                        <p className="font-bold text-primary-900">{message.diagnosis.caseName}</p>
                        <p className="text-xs text-gray-500 mt-1">{message.diagnosis.summary}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-gray-500">
                            서류 {message.diagnosis.documents.length}건
                          </span>
                          <span className="text-xs text-gray-500">
                            예상 {message.diagnosis.estimatedTime}분
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleViewDocuments}
                      className="w-full mt-3 bg-accent text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-accent-dark transition-colors"
                    >
                      서류 안내 보기 →
                    </button>
                  </div>
                )}

                <p className={`text-xs text-gray-400 mt-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                  {message.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {/* 로딩 버블 */}
          {isLoading && (
            <div className="flex justify-start message-appear">
              <div className="max-w-[70%]">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-xs text-white">⚖️</div>
                  <span className="text-xs font-medium text-gray-500">뱅크법률집사</span>
                </div>
                <div className="bg-white shadow-card rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 하단 진단 결과 고정 배너 */}
        {diagnosis && (
          <div className="bg-accent/5 border-t border-accent/20 px-6 py-3 flex items-center justify-between flex-shrink-0">
            <div>
              <span className="text-xs font-semibold text-accent">진단 완료</span>
              <span className="text-xs text-gray-600 ml-2">{diagnosis.caseName} · 서류 {diagnosis.documents.length}건</span>
            </div>
            <button
              onClick={handleViewDocuments}
              className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-accent-dark transition-colors"
            >
              서류 안내 보기 →
            </button>
          </div>
        )}

        {/* 입력 영역 */}
        <div className="bg-white border-t border-gray-100 px-6 py-4 flex-shrink-0">
          {/* 빠른 선택 버튼 (첫 상태) */}
          {quickOptions.length > 0 && messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {quickOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => handleQuickSelect(option)}
                  disabled={isLoading}
                  className="px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-full text-sm font-medium hover:bg-accent hover:text-white transition-colors duration-150 disabled:opacity-50"
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="상황을 직접 입력하세요..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all duration-150 disabled:opacity-50 text-sm"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="w-12 h-12 bg-accent text-white rounded-xl flex items-center justify-center hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              {isLoading ? <LoadingSpinner size="sm" /> : <span className="text-lg">↑</span>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ConsultChatPage;
