import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { setUser } = useApp();
  const navigate = useNavigate();
  const [institution, setInstitution] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !name.trim()) {
      setError('기관명과 이름을 모두 입력해주세요.');
      return;
    }
    setUser({ institution: institution.trim(), name: name.trim() });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        <div className="bg-white border border-border rounded-lg p-10" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
          <div className="mb-8">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">뱅크법률집사</h1>
            <p className="text-sm text-gray-500">금융권 법률 서류 자동화 플랫폼</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">
                기관명 <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={institution}
                onChange={e => { setInstitution(e.target.value); setError(''); }}
                placeholder="예: 한국저축은행"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">
                담당자 이름 <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); setError(''); }}
                placeholder="예: 김행원"
                className="input-field"
              />
            </div>

            {error && (
              <p className="text-sm text-danger bg-red-50 px-3 py-2 rounded-md border border-red-100">{error}</p>
            )}

            <button
              type="submit"
              className="w-full bg-accent text-white py-2.5 rounded-md font-medium hover:bg-accent-hover transition-colors text-sm mt-2"
            >
              시작하기
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-xs text-gray-400 text-center">
              이 플랫폼은 법무 자동화 데모용입니다.<br />
              생성된 서류는 변호사 검토 후 사용하세요.
            </p>
          </div>
        </div>

        <p className="text-center text-gray-400 text-xs mt-4">
          2024 뱅크법률집사
        </p>
      </div>
    </div>
  );
}
