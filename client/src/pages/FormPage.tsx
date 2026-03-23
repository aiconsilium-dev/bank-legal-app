import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { consultApi, FormField } from '../api/consult';
import Sidebar from '../components/Sidebar';
import StepBar from '../components/StepBar';
import Tooltip from '../components/Tooltip';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatNumber } from '../utils/format';

const FormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (id) loadForm();
  }, [id]);

  const loadForm = async () => {
    if (!id) return;
    try {
      const result = await consultApi.getForm(id);
      setFormFields(result.formFields);
      if (result.savedData) {
        setFormData(result.savedData);
      }
    } catch (err) {
      console.error('Form load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (fieldId: string, value: string, format?: string) => {
    let processedValue = value;

    if (format === 'comma') {
      const numericValue = value.replace(/,/g, '');
      if (numericValue === '' || !isNaN(Number(numericValue))) {
        processedValue = numericValue === '' ? '' : formatNumber(numericValue);
      } else {
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [fieldId]: processedValue }));
    if (errors[fieldId]) {
      setErrors((prev) => ({ ...prev, [fieldId]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    formFields.forEach((field) => {
      if (field.required && !formData[field.id]) {
        newErrors[field.id] = `${field.label}을(를) 입력해주세요.`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !id) return;

    setIsSubmitting(true);
    try {
      // 콤마 제거해서 전송
      const cleanData: Record<string, string> = {};
      formFields.forEach((field) => {
        const value = formData[field.id] || '';
        cleanData[field.id] = field.format === 'comma' ? value.replace(/,/g, '') : value;
      });

      await consultApi.submitForm(id, cleanData);
      navigate(`/consult/${id}/generating`);
    } catch (err) {
      console.error('Form submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { label: '상담', status: 'done' as const },
    { label: '서류 안내', status: 'done' as const },
    { label: '정보 입력', status: 'active' as const },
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <StepBar steps={steps} />
          </div>

          <div className="card">
            <h1 className="text-xl font-bold text-primary-900 mb-2">정보 입력</h1>
            <p className="text-gray-500 text-sm mb-6">AI 서류 초안 생성에 필요한 정보를 입력해주세요.</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {formFields.map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <Tooltip text={field.tooltip || ''}>
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Tooltip>
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={formData[field.id] || ''}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className={`input-field ${errors[field.id] ? 'border-red-400 focus:ring-red-200' : ''}`}
                    >
                      <option value="">선택하세요</option>
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      value={formData[field.id] || ''}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      placeholder={field.placeholder}
                      rows={4}
                      className={`input-field resize-none ${errors[field.id] ? 'border-red-400 focus:ring-red-200' : ''}`}
                    />
                  ) : (
                    <div className="relative">
                      <input
                        type={field.type === 'number' && field.format !== 'comma' ? 'number' : 'text'}
                        value={formData[field.id] || ''}
                        onChange={(e) => handleChange(field.id, e.target.value, field.format)}
                        placeholder={field.placeholder}
                        className={`input-field ${field.format === 'percent' ? 'pr-8' : ''} ${errors[field.id] ? 'border-red-400 focus:ring-red-200' : ''}`}
                        step={field.type === 'number' ? '0.01' : undefined}
                        min={field.type === 'number' ? '0' : undefined}
                      />
                      {field.format === 'percent' && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                      )}
                      {field.format === 'comma' && formData[field.id] && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">원</span>
                      )}
                    </div>
                  )}

                  {errors[field.id] && (
                    <p className="text-xs text-red-500 mt-1">{errors[field.id]}</p>
                  )}
                </div>
              ))}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => navigate(`/consult/${id}/documents`)}
                  className="btn-secondary flex-1"
                >
                  ← 서류 안내
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <LoadingSpinner size="sm" />
                      저장 중...
                    </>
                  ) : (
                    '🤖 AI 초안 생성'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FormPage;
