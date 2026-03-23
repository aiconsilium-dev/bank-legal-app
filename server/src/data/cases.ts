export interface DocumentItem {
  id: string;
  name: string;
  description: string;
  type: 'ai_auto' | 'manual'; // AI 자동생성 or 별도발급
  required: boolean;
  template?: string;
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

export interface CaseDefinition {
  id: string;
  name: string;
  description: string;
  estimatedTime: number; // minutes
  procedureSteps: string[];
  documents: DocumentItem[];
  formFields: FormField[];
}

export const COURTS = [
  { value: 'seoul_central', label: '서울중앙지방법원' },
  { value: 'seoul_east', label: '서울동부지방법원' },
  { value: 'seoul_west', label: '서울서부지방법원' },
  { value: 'seoul_south', label: '서울남부지방법원' },
  { value: 'seoul_north', label: '서울북부지방법원' },
  { value: 'incheon', label: '인천지방법원' },
  { value: 'suwon', label: '수원지방법원' },
  { value: 'daejeon', label: '대전지방법원' },
  { value: 'daegu', label: '대구지방법원' },
  { value: 'busan', label: '부산지방법원' },
  { value: 'gwangju', label: '광주지방법원' },
];

export const CASES: Record<string, CaseDefinition> = {
  case1_auction: {
    id: 'case1_auction',
    name: '임의경매 신청',
    description: '담보 부동산에 대한 임의경매 신청',
    estimatedTime: 15,
    procedureSteps: [
      '채권금액 산정 및 서류 준비',
      '임의경매 신청서 작성',
      '관할 법원 접수',
      '법원 경매개시결정',
      '배당 절차 진행',
    ],
    documents: [
      {
        id: 'auction_application',
        name: '임의경매신청서',
        description: '법원 양식에 따른 경매 신청서',
        type: 'ai_auto',
        required: true,
        template: 'auction_application',
      },
      {
        id: 'loan_contract',
        name: '여신거래기본약정서 사본',
        description: '대출 계약서 사본',
        type: 'manual',
        required: true,
      },
      {
        id: 'mortgage_register',
        name: '근저당권설정계약서',
        description: '담보물 근저당 설정 계약서',
        type: 'manual',
        required: true,
      },
      {
        id: 'property_register',
        name: '부동산등기부등본',
        description: '경매 대상 부동산 등기부등본 (최근 1개월 이내)',
        type: 'manual',
        required: true,
      },
      {
        id: 'debt_certificate',
        name: '채권계산서',
        description: '원금, 이자, 지연손해금 상세 계산서',
        type: 'ai_auto',
        required: true,
        template: 'debt_certificate',
      },
      {
        id: 'stamp_receipt',
        name: '인지 납부 영수증',
        description: '법원 인지대 납부 영수증',
        type: 'manual',
        required: true,
      },
      {
        id: 'delivery_fee_receipt',
        name: '송달료 납부 영수증',
        description: '송달료 납부 확인서',
        type: 'manual',
        required: true,
      },
    ],
    formFields: [
      {
        id: 'debtorName',
        label: '채무자명',
        type: 'text',
        required: true,
        placeholder: '홍길동',
        tooltip: '채무자의 성명을 입력하세요',
      },
      {
        id: 'debtorId',
        label: '채무자 주민등록번호',
        type: 'text',
        required: true,
        placeholder: '000000-0000000',
        tooltip: '채무자 신원 확인용',
      },
      {
        id: 'accountNumber',
        label: '여신 계좌번호',
        type: 'text',
        required: true,
        placeholder: '123-456-789012',
        tooltip: '대출 계좌번호를 입력하세요',
      },
      {
        id: 'principal',
        label: '대출 원금',
        type: 'number',
        required: true,
        placeholder: '100,000,000',
        tooltip: '대출 원금 금액 (원)',
        format: 'comma',
      },
      {
        id: 'interestRate',
        label: '약정 이자율',
        type: 'number',
        required: true,
        placeholder: '5.5',
        tooltip: '연이자율 (%)',
        format: 'percent',
      },
      {
        id: 'loanDate',
        label: '대출 실행일',
        type: 'date',
        required: true,
        tooltip: '대출이 실행된 날짜',
      },
      {
        id: 'overdueStartDate',
        label: '연체 시작일',
        type: 'date',
        required: true,
        tooltip: '최초 연체가 시작된 날짜',
      },
      {
        id: 'penaltyRate',
        label: '지연 손해금율',
        type: 'number',
        required: true,
        placeholder: '15',
        tooltip: '연체 시 적용되는 지연손해금 연율 (%)',
        format: 'percent',
      },
      {
        id: 'propertyRegisterNumber',
        label: '담보물 등기번호',
        type: 'text',
        required: true,
        placeholder: '서울특별시 강남구 역삼동 123-45',
        tooltip: '담보 부동산의 등기부 고유번호 또는 주소',
      },
      {
        id: 'court',
        label: '관할 법원',
        type: 'select',
        required: true,
        tooltip: '경매 신청할 법원을 선택하세요',
        options: COURTS,
      },
    ],
  },

  case2_certified_mail: {
    id: 'case2_certified_mail',
    name: '내용증명 발송',
    description: '소멸시효 중단 또는 채무이행 촉구 내용증명',
    estimatedTime: 10,
    procedureSteps: ['내용증명 작성', '우체국 발송', '등기우편 수령 확인', '소멸시효 중단 효력 발생'],
    documents: [
      {
        id: 'certified_mail',
        name: '내용증명서',
        description: '채무이행 촉구 내용증명',
        type: 'ai_auto',
        required: true,
        template: 'certified_mail',
      },
      {
        id: 'loan_summary',
        name: '여신 현황 요약서',
        description: '현재 대출 상태 요약 (참고용)',
        type: 'ai_auto',
        required: false,
        template: 'loan_summary',
      },
    ],
    formFields: [
      {
        id: 'debtorName',
        label: '채무자명',
        type: 'text',
        required: true,
        placeholder: '홍길동',
      },
      {
        id: 'debtorAddress',
        label: '채무자 주소',
        type: 'text',
        required: true,
        placeholder: '서울시 강남구 테헤란로 123',
        tooltip: '내용증명 발송 주소',
      },
      {
        id: 'accountNumber',
        label: '여신 계좌번호',
        type: 'text',
        required: true,
        placeholder: '123-456-789012',
      },
      {
        id: 'principal',
        label: '대출 원금',
        type: 'number',
        required: true,
        placeholder: '100,000,000',
        format: 'comma',
      },
      {
        id: 'totalDebt',
        label: '현재 채무 총액',
        type: 'number',
        required: true,
        placeholder: '115,000,000',
        format: 'comma',
        tooltip: '원금 + 이자 + 연체이자 합계',
      },
      {
        id: 'overdueStartDate',
        label: '연체 시작일',
        type: 'date',
        required: true,
      },
      {
        id: 'paymentDeadline',
        label: '이행 촉구 기한',
        type: 'date',
        required: true,
        tooltip: '내용증명 발송일로부터 통상 14~30일',
      },
    ],
  },

  case3_payment_order: {
    id: 'case3_payment_order',
    name: '지급명령 신청',
    description: '집행권원 없는 채권에 대한 지급명령',
    estimatedTime: 20,
    procedureSteps: [
      '지급명령 신청서 작성',
      '법원 접수',
      '채무자 이의 기간 (2주)',
      '확정 또는 소송 이행',
      '강제집행 신청',
    ],
    documents: [
      {
        id: 'payment_order_application',
        name: '지급명령신청서',
        description: '법원 지급명령 신청서',
        type: 'ai_auto',
        required: true,
        template: 'payment_order',
      },
      {
        id: 'debt_certificate',
        name: '채권계산서',
        description: '원금, 이자 상세 계산서',
        type: 'ai_auto',
        required: true,
        template: 'debt_certificate',
      },
      {
        id: 'loan_contract_copy',
        name: '여신거래약정서 사본',
        description: '대출 계약서 사본',
        type: 'manual',
        required: true,
      },
    ],
    formFields: [
      {
        id: 'debtorName',
        label: '채무자명',
        type: 'text',
        required: true,
        placeholder: '홍길동',
      },
      {
        id: 'debtorAddress',
        label: '채무자 주소',
        type: 'text',
        required: true,
        placeholder: '서울시 강남구 테헤란로 123',
      },
      {
        id: 'accountNumber',
        label: '여신 계좌번호',
        type: 'text',
        required: true,
      },
      {
        id: 'principal',
        label: '대출 원금',
        type: 'number',
        required: true,
        format: 'comma',
      },
      {
        id: 'interestRate',
        label: '약정 이자율',
        type: 'number',
        required: true,
        format: 'percent',
      },
      {
        id: 'overdueStartDate',
        label: '연체 시작일',
        type: 'date',
        required: true,
      },
      {
        id: 'court',
        label: '관할 법원',
        type: 'select',
        required: true,
        options: COURTS,
      },
    ],
  },

  case4_attachment: {
    id: 'case4_attachment',
    name: '채권 압류 및 전부명령',
    description: '집행권원 보유 시 채권 압류 및 전부명령 신청',
    estimatedTime: 25,
    procedureSteps: [
      '압류 및 전부명령 신청서 작성',
      '법원 접수',
      '제3채무자 송달',
      '전부명령 확정',
      '추심 또는 전부금 수령',
    ],
    documents: [
      {
        id: 'attachment_application',
        name: '채권압류 및 전부명령신청서',
        description: '법원 압류 및 전부명령 신청서',
        type: 'ai_auto',
        required: true,
        template: 'attachment',
      },
      {
        id: 'execution_title',
        name: '집행권원 사본',
        description: '판결문, 지급명령 등 집행권원',
        type: 'manual',
        required: true,
      },
      {
        id: 'debt_certificate',
        name: '채권계산서',
        description: '압류 채권 상세 계산서',
        type: 'ai_auto',
        required: true,
        template: 'debt_certificate',
      },
    ],
    formFields: [
      {
        id: 'debtorName',
        label: '채무자명',
        type: 'text',
        required: true,
      },
      {
        id: 'thirdPartyName',
        label: '제3채무자명 (압류 대상 기관)',
        type: 'text',
        required: true,
        placeholder: '국민은행',
        tooltip: '채무자가 예금 등을 보유한 기관',
      },
      {
        id: 'executionTitleType',
        label: '집행권원 종류',
        type: 'select',
        required: true,
        options: [
          { value: 'judgment', label: '확정판결' },
          { value: 'payment_order', label: '확정지급명령' },
          { value: 'notarized', label: '공정증서' },
        ],
      },
      {
        id: 'claimAmount',
        label: '청구 금액',
        type: 'number',
        required: true,
        format: 'comma',
      },
      {
        id: 'court',
        label: '관할 법원',
        type: 'select',
        required: true,
        options: COURTS,
      },
    ],
  },

  case5a_fss_interest: {
    id: 'case5a_fss_interest',
    name: '금감원 답변서 — 금리인하',
    description: '금감원 금리인하 민원에 대한 답변서 작성',
    estimatedTime: 30,
    procedureSteps: ['민원 접수 확인', '금리 적정성 검토', '답변서 작성', '금감원 제출', '민원인 통보'],
    documents: [
      {
        id: 'fss_response_interest',
        name: '금감원 민원 답변서',
        description: '금리인하 요구 민원에 대한 공식 답변서',
        type: 'ai_auto',
        required: true,
        template: 'fss_response',
      },
      {
        id: 'interest_rate_review',
        name: '금리 적정성 검토 보고서',
        description: '내부 금리 산정 근거 및 검토 보고서',
        type: 'ai_auto',
        required: true,
        template: 'interest_review',
      },
    ],
    formFields: [
      {
        id: 'complaintNumber',
        label: '민원 접수 번호',
        type: 'text',
        required: true,
        placeholder: 'FSS-2024-12345',
      },
      {
        id: 'customerName',
        label: '민원인 성명',
        type: 'text',
        required: true,
      },
      {
        id: 'productName',
        label: '금융 상품명',
        type: 'text',
        required: true,
        placeholder: '주택담보대출',
      },
      {
        id: 'currentRate',
        label: '현행 이자율 (%)',
        type: 'number',
        required: true,
        format: 'percent',
      },
      {
        id: 'requestedRate',
        label: '민원인 요구 이자율 (%)',
        type: 'number',
        required: true,
        format: 'percent',
      },
      {
        id: 'reviewReason',
        label: '금리 유지 사유',
        type: 'textarea',
        required: true,
        placeholder: '신용등급, 담보가치, 시장금리 등 고려 사항을 입력하세요',
      },
    ],
  },

  case5b_fss_misselling: {
    id: 'case5b_fss_misselling',
    name: '금감원 답변서 — 불완전판매',
    description: '금감원 불완전판매 민원에 대한 답변서',
    estimatedTime: 40,
    procedureSteps: [
      '민원 접수 확인',
      '판매 과정 녹취 및 서류 검토',
      '불완전판매 여부 판단',
      '답변서 작성',
      '금감원 제출',
    ],
    documents: [
      {
        id: 'fss_response_misselling',
        name: '금감원 민원 답변서',
        description: '불완전판매 민원에 대한 공식 답변서',
        type: 'ai_auto',
        required: true,
        template: 'fss_response_misselling',
      },
      {
        id: 'sales_process_review',
        name: '판매 과정 검토서',
        description: '금융상품 설명 및 판매 과정 검토 결과',
        type: 'ai_auto',
        required: true,
      },
      {
        id: 'sales_records',
        name: '판매 관련 서류 사본',
        description: '가입신청서, 상품설명서 교부 확인서 등',
        type: 'manual',
        required: true,
      },
    ],
    formFields: [
      {
        id: 'complaintNumber',
        label: '민원 접수 번호',
        type: 'text',
        required: true,
      },
      {
        id: 'customerName',
        label: '민원인 성명',
        type: 'text',
        required: true,
      },
      {
        id: 'productName',
        label: '금융 상품명',
        type: 'text',
        required: true,
      },
      {
        id: 'saleDate',
        label: '판매 일자',
        type: 'date',
        required: true,
      },
      {
        id: 'complaintContent',
        label: '민원 내용 요약',
        type: 'textarea',
        required: true,
        placeholder: '민원인이 제기한 불완전판매 주장 내용',
      },
      {
        id: 'bankPosition',
        label: '은행 입장',
        type: 'select',
        required: true,
        options: [
          { value: 'reject', label: '민원 기각 (적법한 판매)' },
          { value: 'partial', label: '일부 인정 (부분 보상)' },
          { value: 'accept', label: '민원 인정 (전액 배상)' },
        ],
      },
    ],
  },

  case7_inheritance: {
    id: 'case7_inheritance',
    name: '상속 채권 처리',
    description: '채무자 사망 시 상속인에 대한 채권 처리',
    estimatedTime: 35,
    procedureSteps: [
      '채무자 사망 확인',
      '상속인 조사',
      '상속포기/한정승인 여부 확인',
      '상속인 채무이행 촉구',
      '법적 절차 진행',
    ],
    documents: [
      {
        id: 'inheritance_notice',
        name: '상속인 채무이행 촉구서',
        description: '상속인에 대한 채무이행 요구 내용증명',
        type: 'ai_auto',
        required: true,
        template: 'inheritance_notice',
      },
      {
        id: 'death_certificate',
        name: '채무자 사망 확인서',
        description: '가족관계증명서 또는 사망진단서',
        type: 'manual',
        required: true,
      },
      {
        id: 'heir_investigation',
        name: '상속인 조사 보고서',
        description: '법정 상속인 현황 파악 보고서',
        type: 'ai_auto',
        required: true,
      },
    ],
    formFields: [
      {
        id: 'deceasedName',
        label: '사망 채무자명',
        type: 'text',
        required: true,
      },
      {
        id: 'deceasedDate',
        label: '사망일',
        type: 'date',
        required: true,
      },
      {
        id: 'heirName',
        label: '상속인 성명',
        type: 'text',
        required: true,
        tooltip: '주요 상속인 또는 상속대표자',
      },
      {
        id: 'heirRelation',
        label: '상속인 관계',
        type: 'select',
        required: true,
        options: [
          { value: 'spouse', label: '배우자' },
          { value: 'child', label: '자녀' },
          { value: 'parent', label: '부모' },
          { value: 'sibling', label: '형제/자매' },
        ],
      },
      {
        id: 'principal',
        label: '채권 원금',
        type: 'number',
        required: true,
        format: 'comma',
      },
      {
        id: 'totalDebt',
        label: '채무 총액',
        type: 'number',
        required: true,
        format: 'comma',
      },
    ],
  },
};
