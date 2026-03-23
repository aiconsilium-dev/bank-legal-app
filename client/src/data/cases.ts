import type { CaseData } from '../types';

export const CASES: Record<string, CaseData> = {
  foreclosure: {
    id: 'foreclosure',
    name: '담보 부동산 임의경매 신청',
    description: '담보로 제공된 부동산에 대해 임의경매를 신청하는 절차입니다.',
    estimatedTime: '15분',
    documents: [
      { id: 'd1', name: '임의경매신청서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '근저당권설정계약서 사본', description: '담보 설정 계약서 사본 필요', type: 'separate' },
      { id: 'd3', name: '부동산 등기사항전부증명서', description: '관할 등기소 발급 (인터넷 가능)', type: 'separate' },
      { id: 'd4', name: '채권계산서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd5', name: '주민등록표 초본 (채무자)', description: '주민센터 또는 정부24 발급', type: 'separate' },
      { id: 'd6', name: '법인등기사항전부증명서 (채권자)', description: '당사 법인 등기 서류', type: 'separate' },
      { id: 'd7', name: '위임장', description: '표준 양식으로 제공됩니다', type: 'standard' }
    ],
    formFields: [
      { id: 'debtorName', label: '채무자명', placeholder: '홍길동', help: '채무자의 성명을 입력하세요', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '대출 계좌번호를 입력하세요', type: 'text', required: true },
      { id: 'principal', label: '원금 (원)', placeholder: '100,000,000', help: '대출 원금 금액', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '대출 실행일', placeholder: '2022-01-01', help: '최초 대출 실행일자', type: 'date', required: true },
      { id: 'interestRate', label: '약정 이자율 (%)', placeholder: '4.5', help: '연 이자율을 입력하세요 (예: 4.5)', type: 'number', required: true },
      { id: 'defaultDate', label: '연체 시작일', placeholder: '2024-01-01', help: '최초 연체가 발생한 날짜', type: 'date', required: true },
      { id: 'delayRate', label: '지연손해금율 (%)', placeholder: '15', help: '약정된 지연손해금 이율 (통상 15%)', type: 'number', required: true },
      { id: 'registrationNumber', label: '근저당권 등기번호', placeholder: '제 12345 호', help: '등기사항전부증명서의 등기번호', type: 'text', required: true },
      { id: 'court', label: '관할 법원', placeholder: '서울중앙지방법원', help: '부동산 소재지 관할 법원', type: 'text', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '서류 준비', description: '필요 서류 발급 및 확인', duration: '1-2일' },
      { id: 's2', title: '법원 접수', description: '관할 법원 경매계 접수', duration: '1일' },
      { id: 's3', title: '경매 개시', description: '법원의 경매 개시결정', duration: '1-2주' },
      { id: 's4', title: '매각 절차', description: '감정평가 및 입찰', duration: '3-6개월' },
      { id: 's5', title: '배당', description: '낙찰 대금으로 채권 회수', duration: '1-2개월' }
    ],
    documentTemplate: `임 의 경 매 신 청 서

채 권 자: {institution} (법인)
채 무 자: {debtorName}

청 구 금 액: 금 {total}원

청 구 원 인:
채권자는 채무자에 대하여 다음과 같은 채권을 가지고 있습니다.

1. 대출 원금: 금 {principal}원
2. 이 자: 금 {interest}원
   (대출 실행일 {loanDate}부터 연체 시작일 {defaultDate}까지, 연 {interestRate}%)
3. 지연손해금: 금 {delayDamage}원
   (연체 시작일 {defaultDate}부터 현재까지, 연 {delayRate}%)

합 계: 금 {total}원

담보 목적물:
계좌번호: {accountNumber}
근저당권 등기번호: {registrationNumber}
관할 법원: {court}

위 청구금액을 변제받기 위하여 「민사집행법」 제264조에 의하여 
이 사건 임의경매 신청을 합니다.

{date}

위 채권자 {institution} (인)

{court} 귀중`
  },

  notice: {
    id: 'notice',
    name: '내용증명 발송',
    description: '채무자에게 법적 효력이 있는 내용증명 우편을 발송합니다.',
    estimatedTime: '10분',
    documents: [
      { id: 'd1', name: '내용증명서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '채권관계 확인서류', description: '대출 계약서 사본', type: 'separate' },
      { id: 'd3', name: '우편 발송 확인서', description: '우체국 발송 후 수령', type: 'standard' }
    ],
    formFields: [
      { id: 'debtorName', label: '채무자명', placeholder: '홍길동', help: '채무자의 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '대출 계좌번호', type: 'text', required: true },
      { id: 'principal', label: '원금 (원)', placeholder: '50,000,000', help: '대출 원금', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '대출 실행일', placeholder: '2022-01-01', help: '최초 대출 실행일자', type: 'date', required: true },
      { id: 'interestRate', label: '약정 이자율 (%)', placeholder: '4.5', help: '연 이자율', type: 'number', required: true },
      { id: 'defaultDate', label: '연체 시작일', placeholder: '2024-01-01', help: '연체 발생일', type: 'date', required: true },
      { id: 'delayRate', label: '지연손해금율 (%)', placeholder: '15', help: '지연손해금 이율', type: 'number', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '내용증명 작성', description: 'AI 초안 생성 및 검토', duration: '30분' },
      { id: 's2', title: '우체국 발송', description: '내용증명 우편 발송', duration: '1일' },
      { id: 's3', title: '수령 확인', description: '배달 확인서 수취', duration: '3-5일' },
      { id: 's4', title: '법적 조치', description: '미이행 시 추가 법적 조치', duration: '협의' }
    ],
    documentTemplate: `내  용  증  명

발 신 인: {institution}
수 신 인: {debtorName}

제  목: 대출금 상환 촉구

귀하에게 아래와 같이 통보합니다.

아 래

1. 대출 계좌번호: {accountNumber}
2. 대출 원금: 금 {principal}원
3. 미납 이자: 금 {interest}원
4. 지연손해금: 금 {delayDamage}원
5. 합  계: 금 {total}원

귀하는 {defaultDate}부터 위 대출원리금을 납입하지 아니하고 있는바,
이 내용증명 수령일로부터 7일 이내에 위 금액을 상환하여 주시기 바랍니다.

만약 위 기한 내에 상환이 이루어지지 않을 경우, 
법적 절차를 통해 강제집행할 예정임을 알려드립니다.

{date}

{institution} (인)`
  },

  seizure: {
    id: 'seizure',
    name: '채권압류 및 추심명령',
    description: '판결문 등 집행권원을 이용하여 채무자의 금융채권을 압류합니다.',
    estimatedTime: '12분',
    documents: [
      { id: 'd1', name: '채권압류 및 추심명령 신청서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '집행권원 (판결문/지급명령)', description: '법원 발급 원본 또는 사본', type: 'separate' },
      { id: 'd3', name: '송달증명원', description: '집행권원 송달 확인서', type: 'separate' },
      { id: 'd4', name: '확정증명원', description: '판결 확정 증명서', type: 'separate' },
      { id: 'd5', name: '채무자 금융거래 조회서', description: '제3채무자(은행) 정보', type: 'separate' }
    ],
    formFields: [
      { id: 'debtorName', label: '채무자명', placeholder: '홍길동', help: '채무자 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '채권 계좌번호', type: 'text', required: true },
      { id: 'principal', label: '원금 (원)', placeholder: '30,000,000', help: '청구 원금', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '판결 선고일', placeholder: '2023-06-15', help: '판결 또는 지급명령 선고일', type: 'date', required: true },
      { id: 'interestRate', label: '이자율 (%)', placeholder: '12', help: '판결에 명시된 이자율', type: 'number', required: true },
      { id: 'defaultDate', label: '연체 시작일', placeholder: '2023-07-01', help: '연체 발생일', type: 'date', required: true },
      { id: 'delayRate', label: '지연손해금율 (%)', placeholder: '12', help: '소송촉진 등에 관한 특례법상 이율', type: 'number', required: true },
      { id: 'court', label: '관할 법원', placeholder: '서울중앙지방법원', help: '압류명령 신청 법원', type: 'text', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '신청서 작성', description: '채권압류 신청서 준비', duration: '30분' },
      { id: 's2', title: '법원 접수', description: '관할 법원 접수', duration: '1일' },
      { id: 's3', title: '압류명령 발령', description: '법원의 압류명령 결정', duration: '1-2주' },
      { id: 's4', title: '제3채무자 송달', description: '은행 등 제3채무자에 송달', duration: '3-5일' },
      { id: 's5', title: '추심', description: '제3채무자로부터 추심', duration: '1개월' }
    ],
    documentTemplate: `채권압류 및 추심명령 신청서

채 권 자: {institution}
채 무 자: {debtorName}

청 구 채 권: 금 {total}원

내  역:
- 원 금: 금 {principal}원
- 이 자: 금 {interest}원
- 지연손해금: 금 {delayDamage}원

압류할 채권의 표시:
채무자가 제3채무자에 대하여 가지는 예금채권 및 기타 금전채권

위 청구채권의 변제에 충당하기 위하여 채권압류 및 추심명령을 
구합니다.

{date}
위 채권자 {institution} (인)

{court} 귀중`
  },

  payment_order: {
    id: 'payment_order',
    name: '지급명령 신청',
    description: '소송 없이 법원의 지급명령을 통해 집행권원을 확보합니다.',
    estimatedTime: '15분',
    documents: [
      { id: 'd1', name: '지급명령 신청서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '대출 계약서 사본', description: '원본 대조 사본', type: 'separate' },
      { id: 'd3', name: '거래내역서', description: '연체 현황 포함 거래 내역', type: 'separate' },
      { id: 'd4', name: '채권계산서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd5', name: '법인 인감증명서', description: '발급일로부터 3개월 이내', type: 'separate' }
    ],
    formFields: [
      { id: 'debtorName', label: '채무자명', placeholder: '홍길동', help: '채무자 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '대출 계좌번호', type: 'text', required: true },
      { id: 'principal', label: '원금 (원)', placeholder: '20,000,000', help: '대출 원금', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '대출 실행일', placeholder: '2022-01-01', help: '최초 대출 실행일', type: 'date', required: true },
      { id: 'interestRate', label: '이자율 (%)', placeholder: '4.5', help: '약정 이자율', type: 'number', required: true },
      { id: 'defaultDate', label: '연체 시작일', placeholder: '2024-01-01', help: '연체 발생일', type: 'date', required: true },
      { id: 'delayRate', label: '지연손해금율 (%)', placeholder: '15', help: '지연손해금 이율', type: 'number', required: true },
      { id: 'court', label: '관할 법원', placeholder: '서울중앙지방법원', help: '채무자 주소지 관할 법원', type: 'text', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '신청서 작성', description: '지급명령 신청서 준비', duration: '30분' },
      { id: 's2', title: '법원 접수', description: '인지대 납부 및 접수', duration: '1일' },
      { id: 's3', title: '지급명령 발령', description: '법원 검토 후 발령', duration: '1-2주' },
      { id: 's4', title: '채무자 이의 여부', description: '2주 이의신청 기간', duration: '2주' },
      { id: 's5', title: '확정 후 집행', description: '이의 없으면 강제집행 가능', duration: '1개월+' }
    ],
    documentTemplate: `지 급 명 령 신 청 서

채 권 자: {institution}
채 무 자: {debtorName}

청 구 취 지:
채무자는 채권자에게 금 {total}원 및 이에 대한 이 사건 
지급명령 정본 송달일 다음날부터 다 갚는 날까지 
연 12%의 비율로 계산한 지연손해금을 지급하라.
라는 지급명령을 구합니다.

청 구 원 인:
1. 원금: 금 {principal}원 (계좌번호: {accountNumber})
2. 이자: 금 {interest}원 (연 {interestRate}%, {loanDate}~{defaultDate})
3. 지연손해금: 금 {delayDamage}원 (연 {delayRate}%, {defaultDate}~현재)
합계: 금 {total}원

{date}

위 채권자 {institution} (인)

{court} 귀중`
  },

  fss_rate: {
    id: 'fss_rate',
    name: '금감원 금리인하요구 민원 대응',
    description: '금리인하요구권 관련 금융감독원 민원에 대한 답변서를 작성합니다.',
    estimatedTime: '12분',
    documents: [
      { id: 'd1', name: '민원 답변서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '금리인하요구 검토 결과서', description: '내부 검토 의사결정 근거', type: 'separate' },
      { id: 'd3', name: '여신금리 산정내역서', description: '원가 및 가산금리 내역', type: 'separate' }
    ],
    formFields: [
      { id: 'debtorName', label: '민원인명', placeholder: '홍길동', help: '민원을 제기한 고객 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '해당 대출 계좌번호', type: 'text', required: true },
      { id: 'principal', label: '대출 잔액 (원)', placeholder: '50,000,000', help: '현재 대출 잔액', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '대출 실행일', placeholder: '2022-01-01', help: '대출 최초 실행일', type: 'date', required: true },
      { id: 'interestRate', label: '현재 금리 (%)', placeholder: '5.2', help: '현재 적용 중인 이자율', type: 'number', required: true },
      { id: 'defaultDate', label: '요구서 접수일', placeholder: '2024-01-15', help: '고객의 금리인하요구서 접수일', type: 'date', required: true },
      { id: 'delayRate', label: '검토 결과 금리 (%)', placeholder: '4.8', help: '내부 검토 후 적용 가능한 금리', type: 'number', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '민원 접수', description: '금감원 민원 내용 확인', duration: '1일' },
      { id: 's2', title: '내부 검토', description: '여신 부서 금리 재산정', duration: '3-5일' },
      { id: 's3', title: '답변서 작성', description: 'AI 초안 검토 및 수정', duration: '30분' },
      { id: 's4', title: '금감원 제출', description: '민원 포털을 통한 답변 제출', duration: '1일' }
    ],
    documentTemplate: `금리인하요구 민원 답변서

수 신: 금융감독원 금융소비자보호처
발 신: {institution}
제 목: 금리인하요구 민원 답변

1. 민원 내용
  민원인 {debtorName}(계좌번호: {accountNumber})께서 대출금리 인하를 
  요구하셨습니다.

2. 검토 결과
  요구서 접수일: {defaultDate}
  현재 적용 금리: 연 {interestRate}%
  재산정 금리: 연 {delayRate}%
  대출 잔액: 금 {principal}원

3. 처리 내용
  내부 여신 심사 절차에 따라 고객의 신용상태, 담보상황,
  시장금리 동향 등을 종합적으로 검토한 결과,
  금리인하 적용 여부를 안내드렸습니다.

{date}
{institution} 준법감시인 (인)`
  },

  fss_misselling: {
    id: 'fss_misselling',
    name: '금감원 불완전판매 민원 대응',
    description: '금융상품 불완전판매 관련 금감원 민원에 대응합니다.',
    estimatedTime: '15분',
    documents: [
      { id: 'd1', name: '민원 답변서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '상품 설명서 제공 확인서', description: '고객 서명 원본', type: 'separate' },
      { id: 'd3', name: '설명의무 이행 체크리스트', description: '판매 시점 작성 서류', type: 'separate' },
      { id: 'd4', name: '녹취 또는 화상 상담 기록', description: '당시 상담 기록', type: 'separate' }
    ],
    formFields: [
      { id: 'debtorName', label: '민원인명', placeholder: '홍길동', help: '민원 고객 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌/상품번호', placeholder: '1234-56-7890123', help: '해당 금융상품 번호', type: 'text', required: true },
      { id: 'principal', label: '상품 금액 (원)', placeholder: '50,000,000', help: '해당 금융상품 금액', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '판매일', placeholder: '2022-06-01', help: '상품 판매/계약일', type: 'date', required: true },
      { id: 'interestRate', label: '상품 수익률 (%)', placeholder: '3.5', help: '판매 당시 안내한 수익률', type: 'number', required: true },
      { id: 'defaultDate', label: '민원 접수일', placeholder: '2024-01-15', help: '금감원 민원 접수일', type: 'date', required: true },
      { id: 'delayRate', label: '실제 수익률 (%)', placeholder: '2.1', help: '실현된 수익률', type: 'number', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '민원 분석', description: '불완전판매 여부 검토', duration: '1-2일' },
      { id: 's2', title: '판매 기록 검토', description: '당시 설명의무 이행 확인', duration: '2-3일' },
      { id: 's3', title: '답변서 작성', description: 'AI 초안 작성 및 검토', duration: '30분' },
      { id: 's4', title: '제출', description: '금감원 민원 포털 답변', duration: '1일' }
    ],
    documentTemplate: `불완전판매 민원 답변서

수 신: 금융감독원
발 신: {institution}
제 목: 불완전판매 관련 민원 답변

1. 민원 개요
  민원인: {debtorName}
  상품번호: {accountNumber}
  판매일: {loanDate}
  상품금액: 금 {principal}원

2. 설명의무 이행 내역
  판매 당시 상품설명서를 제공하고 주요 내용을 설명하였으며,
  고객의 자필 서명을 득하였습니다.
  안내 수익률: {interestRate}% / 실현 수익률: {delayRate}%

3. 처리 의견
  당사의 판매 절차는 금융소비자보호법에 따라 적법하게 이행되었으나,
  고객 불만 해소를 위해 추가 협의를 진행하겠습니다.

{date}
{institution} 준법감시인 (인)`
  },

  inheritance: {
    id: 'inheritance',
    name: '채무자 사망 상속인 대상 채권 추심',
    description: '채무자 사망 시 상속인에 대한 채권 추심 절차를 진행합니다.',
    estimatedTime: '20분',
    documents: [
      { id: 'd1', name: '상속인 통지서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd2', name: '가족관계증명서 (채무자)', description: '주민센터 발급', type: 'separate' },
      { id: 'd3', name: '기본증명서 (채무자)', description: '사망 사실 확인', type: 'separate' },
      { id: 'd4', name: '채권계산서', description: 'AI가 자동으로 작성합니다', type: 'auto' },
      { id: 'd5', name: '상속인 관계 확인서', description: '상속인 특정 서류', type: 'separate' },
      { id: 'd6', name: '내용증명 (상속인 앞)', description: 'AI가 자동으로 작성합니다', type: 'auto' }
    ],
    formFields: [
      { id: 'debtorName', label: '망인(채무자)명', placeholder: '홍길동', help: '사망한 채무자의 성명', type: 'text', required: true },
      { id: 'accountNumber', label: '계좌번호', placeholder: '1234-56-7890123', help: '대출 계좌번호', type: 'text', required: true },
      { id: 'principal', label: '원금 (원)', placeholder: '50,000,000', help: '채권 원금', type: 'number', format: 'currency', required: true },
      { id: 'loanDate', label: '대출 실행일', placeholder: '2021-03-01', help: '최초 대출일', type: 'date', required: true },
      { id: 'interestRate', label: '이자율 (%)', placeholder: '4.5', help: '약정 이자율', type: 'number', required: true },
      { id: 'defaultDate', label: '사망일 (확인된 경우)', placeholder: '2024-01-10', help: '채무자 사망일', type: 'date', required: true },
      { id: 'delayRate', label: '지연손해금율 (%)', placeholder: '15', help: '지연손해금 이율', type: 'number', required: true }
    ],
    procedureSteps: [
      { id: 's1', title: '사망 확인', description: '사망 및 상속인 파악', duration: '1-3일' },
      { id: 's2', title: '상속인 통지', description: '상속인에게 채무 통보', duration: '1일' },
      { id: 's3', title: '상속 포기 여부 확인', description: '3개월 이내 포기 가능', duration: '3개월' },
      { id: 's4', title: '상속인 대상 추심', description: '상속인 상대로 채권 추심', duration: '협의' }
    ],
    documentTemplate: `상속인 대상 채무 통지서

수 신: 망 {debtorName}의 상속인 귀중
발 신: {institution}

안녕하십니까.

망인 {debtorName}(사망일: {defaultDate})께서 당 기관에 대하여 
아래와 같은 채무를 부담하고 있었음을 알려드립니다.

채무 내역 (계좌번호: {accountNumber}):
- 원금: 금 {principal}원
- 이자: 금 {interest}원
- 지연손해금: 금 {delayDamage}원
- 합계: 금 {total}원

귀하께서는 민법 제1019조에 따라 상속 개시를 안 날로부터 
3개월 이내에 단순승인, 한정승인 또는 포기를 선택하실 수 있습니다.

기한 내 상속 처리 여부를 알려주시기 바랍니다.

{date}
{institution} (인)`
  }
};
