import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CASES } from '../data/cases';
import { formatCurrencyInput } from '../utils/calculations';
import { Check } from 'lucide-react';

const STEPS = ['기본정보', '채무정보', '금액정보', '추가정보', '확인'];

export default function Form() {
  const { currentCaseId, formData, setFormData } = useApp();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!currentCaseId || !CASES[currentCaseId]) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-gray-500 mb-4 text-sm">상담을 먼저 진행해주세요.</p>
          <button onClick={() => navigate('/consult')} className="btn-primary">상담 시작</button>
        </div>
      </div>
    );
  }

  const caseData = CASES[currentCaseId];
  const fields = caseData.formFields;
  const fieldsPerStep = Math.ceil(fields.length / (STEPS.length - 1));
  const currentFields = currentStep < STEPS.length - 1
    ? fields.slice(currentStep * fieldsPerStep, (currentStep + 1) * fieldsPerStep)
    : [];

  const handleChange = (fieldId: string, value: string, isCurrency: boolean) => {
    const formatted = isCurrency ? formatCurrencyInput(value) : value;
    setFormData({ ...formData, [fieldId]: formatted });
    setErrors(prev => ({ ...prev, [fieldId]: '' }));
  };

  const validateCurrentStep = () => {
    const newErrors: Record<string, string> = {};
    if (currentStep < STEPS.length - 1) {
      for (const field of currentFields) {
        if (field.required && !formData[field.id as keyof typeof formData]) {
          newErrors[field.id] = '필수 항목입니다.';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSubmit = () => {
    navigate('/consult/generating');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/consult/documents')} className="text-gray-400 hover:text-gray-700 p-1 transition-colors text-lg leading-none">←</button>
        <div>
          <h1 className="text-sm font-medium text-gray-900">정보 입력</h1>
          <p className="text-xs text-gray-500">{caseData.name}</p>
        </div>
      </div>

      {/* Step bar */}
      <div className="bg-white border-b border-border px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center">
            {STEPS.map((step, idx) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center w-full">
                  <div className={`w-7 h-7 rounded-full text-xs flex items-center justify-center font-medium transition-colors ${
                    idx < currentStep
                      ? 'bg-success text-white'
                      : idx === currentStep
                      ? 'bg-accent text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {idx < currentStep ? <Check size={12} /> : idx + 1}
                  </div>
                  <div className={`text-xs mt-1 hidden sm:block transition-colors ${
                    idx === currentStep ? 'text-gray-900 font-medium' : 'text-gray-400'
                  }`}>
                    {step}
                  </div>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`h-px flex-1 mx-1 transition-colors ${idx < currentStep ? 'bg-success' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6">
        {currentStep < STEPS.length - 1 ? (
          <div className="bg-white border border-border rounded-lg p-6" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
            <h2 className="text-sm font-medium text-gray-500 mb-6">
              {STEPS[currentStep]} 입력
            </h2>
            <div className="space-y-5">
              {currentFields.map(field => {
                const isCurrency = field.format === 'currency';
                const value = (formData[field.id as keyof typeof formData] as string) || '';

                return (
                  <div key={field.id}>
                    <label className="label">
                      {field.label}
                      {field.required && <span className="text-danger ml-1">*</span>}
                    </label>
                    {field.type === 'select' && field.options ? (
                      <select
                        value={value}
                        onChange={e => handleChange(field.id, e.target.value, false)}
                        className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                          errors[field.id] ? 'border-danger' : 'border-gray-300'
                        }`}
                      >
                        <option value="">선택하세요</option>
                        {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        type={isCurrency ? 'text' : field.type}
                        value={value}
                        onChange={e => handleChange(field.id, e.target.value, isCurrency)}
                        placeholder={field.placeholder}
                        inputMode={field.type === 'number' ? 'numeric' : undefined}
                        className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors placeholder-gray-400 ${
                          errors[field.id] ? 'border-danger' : 'border-gray-300'
                        }`}
                      />
                    )}
                    {errors[field.id] ? (
                      <p className="text-xs text-danger mt-1">{errors[field.id]}</p>
                    ) : (
                      <p className="text-xs text-gray-400 mt-1.5">{field.help}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 mt-8">
              {currentStep > 0 && (
                <button
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="flex-1 btn-secondary py-2.5 h-auto"
                >
                  이전
                </button>
              )}
              <button
                onClick={handleNext}
                className="flex-1 bg-accent text-white py-2.5 rounded-md text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                다음
              </button>
            </div>
          </div>
        ) : (
          /* Confirmation step */
          <div className="bg-white border border-border rounded-lg p-6" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.05)' }}>
            <h2 className="text-sm font-medium text-gray-500 mb-6">입력 정보 확인</h2>
            <div className="space-y-0">
              {fields.map(field => {
                const value = (formData[field.id as keyof typeof formData] as string) || '-';
                return (
                  <div key={field.id} className="flex justify-between py-3 border-b border-border last:border-0">
                    <span className="text-sm text-gray-500">{field.label}</span>
                    <span className="text-sm font-medium text-gray-900">
                      {value}{field.format === 'currency' && value !== '-' ? '원' : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 p-4 bg-gray-50 rounded-md border border-border">
              <p className="text-xs text-gray-500">
                입력하신 정보를 바탕으로 AI가 서류 초안을 생성합니다.
                내용을 확인 후 변호사 검토를 받으세요.
              </p>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="flex-1 btn-secondary py-2.5 h-auto"
              >
                수정
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-accent text-white py-2.5 rounded-md font-medium text-sm hover:bg-accent-hover transition-colors"
              >
                AI 초안 생성
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
