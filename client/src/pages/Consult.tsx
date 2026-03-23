import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { decisionTree, INITIAL_OPTIONS } from '../data/decisionTree';
import { CASES } from '../data/cases';
import type { ChatMessage, ResultCard, DecisionTreeNode } from '../types';

let msgIdCounter = 0;
function newId() { return `msg_${++msgIdCounter}`; }

function getNode(path: string[]): DecisionTreeNode | null {
  if (path.length === 0) return null;
  let node: DecisionTreeNode | null = decisionTree[path[0]] ?? null;
  for (let i = 1; i < path.length; i++) {
    if (!node || !('options' in node)) return null;
    node = node.options[path[i]] ?? null;
  }
  return node;
}

export default function Consult() {
  const { user, setCurrentCaseId } = useApp();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [path, setPath] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => {
      setMessages([{
        id: newId(),
        role: 'ai',
        content: `안녕하세요, ${user?.name ?? '담당자'}님. 어떤 상황이신가요?\n\n아래 항목 중 해당하는 상황을 선택해주세요.`,
        timestamp: new Date(),
        quickOptions: INITIAL_OPTIONS
      }]);
    }, 400);
  }, [user?.name]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleOption = (option: string) => {
    if (done) return;

    const newPath = path.length === 0 ? [option] : [...path, option];

    const userMsg: ChatMessage = {
      id: newId(),
      role: 'user',
      content: option,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    const node = getNode(newPath);
    if (!node) return;

    setTimeout(() => {
      if ('result' in node) {
        const caseData = CASES[node.result];
        if (!caseData) return;
        setCurrentCaseId(node.result);

        const resultCard: ResultCard = {
          caseId: node.result,
          caseName: caseData.name,
          documentCount: caseData.documents.length,
          estimatedTime: caseData.estimatedTime
        };

        const aiMsg: ChatMessage = {
          id: newId(),
          role: 'ai',
          content: '분석이 완료되었습니다. 아래 절차를 추천드립니다.',
          timestamp: new Date(),
          resultCard
        };
        setMessages(prev => [...prev, aiMsg]);
        setDone(true);
      } else {
        const aiMsg: ChatMessage = {
          id: newId(),
          role: 'ai',
          content: node.question,
          timestamp: new Date(),
          quickOptions: Object.keys(node.options)
        };
        setMessages(prev => [...prev, aiMsg]);
        setPath(newPath);
      }
    }, 600);
  };

  const handleViewDocuments = () => {
    navigate('/consult/documents');
  };

  const handleRestart = () => {
    setMessages([]);
    setPath([]);
    setDone(false);
    setCurrentCaseId(null);
    setTimeout(() => {
      setMessages([{
        id: newId(),
        role: 'ai',
        content: `안녕하세요, ${user?.name ?? '담당자'}님. 어떤 상황이신가요?\n\n아래 항목 중 해당하는 상황을 선택해주세요.`,
        timestamp: new Date(),
        quickOptions: INITIAL_OPTIONS
      }]);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gray-700 p-1 transition-colors text-lg leading-none"
          >
            ←
          </button>
          <div>
            <div className="text-sm font-medium text-gray-900">AI 법무 상담</div>
            <div className="text-xs text-success flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-success rounded-full inline-block"></span>
              온라인
            </div>
          </div>
        </div>
        <button onClick={handleRestart} className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
          다시 시작
        </button>
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5 max-w-2xl mx-auto w-full">
        {messages.map(msg => (
          <div key={msg.id}>
            <div className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {msg.role === 'ai' && (
                <div className="w-7 h-7 bg-sidebar-bg rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-0.5">
                  AI
                </div>
              )}
              <div className={`max-w-xs lg:max-w-md ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-3 rounded-lg text-sm whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-accent text-white'
                    : 'bg-white text-gray-800 border border-border'
                }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400">
                  {msg.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Quick options */}
            {msg.quickOptions && msg.role === 'ai' && !done && (
              <div className="mt-3 flex flex-wrap gap-2 ml-10">
                {msg.quickOptions.map(opt => (
                  <button
                    key={opt}
                    onClick={() => handleOption(opt)}
                    className="px-3 py-1.5 bg-white border border-border text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Result card */}
            {msg.resultCard && (
              <div className="mt-3 ml-10">
                <div className="bg-white border border-border rounded-lg p-5 max-w-sm" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
                  <div className="mb-3">
                    <div className="text-xs text-gray-500 mb-0.5">추천 절차</div>
                    <div className="font-semibold text-gray-900 text-sm">{msg.resultCard.caseName}</div>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-500 mb-4">
                    <span>서류 {msg.resultCard.documentCount}건</span>
                    <span>약 {msg.resultCard.estimatedTime}</span>
                  </div>
                  <button
                    onClick={handleViewDocuments}
                    className="w-full bg-accent text-white py-2 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
                  >
                    서류 안내 보기
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {messages.length === 0 && (
          <div className="flex gap-3">
            <div className="w-7 h-7 bg-sidebar-bg rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">AI</div>
            <div className="bg-white rounded-lg px-4 py-3 border border-border">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
