import apiClient from './client';

export interface DiagnosisResult {
  caseType: string;
  caseName: string;
  description: string;
  documents: string[];
  estimatedTime: number;
  summary: string;
}

export interface MessageResponse {
  aiMessage: string;
  quickOptions?: string[];
  diagnosis?: DiagnosisResult;
}

export interface DocumentItem {
  id: string;
  name: string;
  description: string;
  type: 'ai_auto' | 'manual';
  required: boolean;
}

export interface DocumentsResponse {
  caseType: string;
  caseName: string;
  summary: string;
  description: string;
  estimatedTime: number;
  procedureSteps: string[];
  documents: DocumentItem[];
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea';
  required: boolean;
  placeholder?: string;
  tooltip?: string;
  options?: { value: string; label: string }[];
  format?: 'comma' | 'percent' | 'none';
}

export interface FormResponse {
  caseType: string;
  formFields: FormField[];
  savedData: Record<string, string> | null;
}

export interface Calculations {
  principal: number;
  interest: number;
  penaltyInterest: number;
  totalClaim: number;
  stampDuty: number;
  deliveryFee: number;
  interestDays: number;
  penaltyDays: number;
}

export interface GeneratedDocument {
  name: string;
  content: string;
}

export const consultApi = {
  start: async () => {
    const res = await apiClient.post('/consult/start');
    return res.data as {
      consultId: string;
      welcomeMessage: string;
      quickOptions: string[];
    };
  },

  sendMessage: async (id: string, message: string, quickSelect?: string): Promise<MessageResponse> => {
    const res = await apiClient.post(`/consult/${id}/message`, { message, quickSelect });
    return res.data;
  },

  getDocuments: async (id: string): Promise<DocumentsResponse> => {
    const res = await apiClient.get(`/consult/${id}/documents`);
    return res.data;
  },

  getForm: async (id: string): Promise<FormResponse> => {
    const res = await apiClient.get(`/consult/${id}/form`);
    return res.data;
  },

  submitForm: async (id: string, formData: Record<string, string>): Promise<{ success: boolean; calculations: Calculations }> => {
    const res = await apiClient.post(`/consult/${id}/form`, { formData });
    return res.data;
  },

  generate: async (id: string): Promise<{ documents: GeneratedDocument[] }> => {
    const res = await apiClient.post(`/consult/${id}/generate`);
    return res.data;
  },

  getPreview: async (id: string) => {
    const res = await apiClient.get(`/consult/${id}/preview`);
    return res.data as {
      caseType: string;
      caseName: string;
      summary: string;
      formData: Record<string, string> | null;
      calculations: Calculations | null;
      documents: GeneratedDocument[];
    };
  },

  download: async (id: string, documentIndex: number) => {
    const res = await apiClient.post(`/consult/${id}/download`, { documentIndex }, { responseType: 'blob' });
    return res;
  },

  complete: async (id: string, saveReference: boolean = true) => {
    const res = await apiClient.post(`/consult/${id}/complete`, { saveReference });
    return res.data;
  },
};
