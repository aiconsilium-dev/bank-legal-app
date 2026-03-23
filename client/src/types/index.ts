export interface User {
  institution: string;
  name: string;
}

export interface ConsultHistory {
  id: string;
  date: string;
  caseType: string;
  caseName: string;
  status: 'completed' | 'in-progress';
  formData?: FormData;
  claimCalc?: ClaimCalculation;
}

export interface FormData {
  debtorName: string;
  accountNumber: string;
  principal: string;
  interestRate: string;
  defaultDate: string;
  delayRate: string;
  registrationNumber: string;
  court: string;
  loanDate: string;
  [key: string]: string;
}

export interface ClaimCalculation {
  principal: number;
  interest: number;
  delayDamage: number;
  total: number;
  stampDuty: number;
  serviceFee: number;
  normalDays: number;
  delayDays: number;
}

export interface Document {
  id: string;
  name: string;
  description: string;
  type: 'auto' | 'separate' | 'standard';
}

export interface FormField {
  id: string;
  label: string;
  placeholder: string;
  help: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: string[];
  format?: 'currency';
  required: boolean;
}

export interface ProcedureStep {
  id: string;
  title: string;
  description: string;
  duration: string;
}

export interface CaseData {
  id: string;
  name: string;
  description: string;
  estimatedTime: string;
  documents: Document[];
  formFields: FormField[];
  procedureSteps: ProcedureStep[];
  documentTemplate: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  quickOptions?: string[];
  resultCard?: ResultCard;
}

export interface ResultCard {
  caseId: string;
  caseName: string;
  documentCount: number;
  estimatedTime: string;
}

export type DecisionTreeNode =
  | { result: string }
  | { question: string; options: Record<string, DecisionTreeNode> };
