/**
 * 숫자를 한국식 통화 포맷으로 변환
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
}

/**
 * 숫자에 콤마 추가
 */
export function formatNumber(value: string | number): string {
  const num = typeof value === 'string' ? value.replace(/,/g, '') : String(value);
  if (!num || isNaN(Number(num))) return '';
  return Number(num).toLocaleString('ko-KR');
}

/**
 * 콤마 제거 후 숫자로 변환
 */
export function parseFormattedNumber(value: string): number {
  return parseInt(value.replace(/,/g, ''), 10) || 0;
}

/**
 * 날짜 포맷 (YYYY-MM-DD → YYYY년 MM월 DD일)
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * 상태 배지 텍스트
 */
export function getStatusLabel(status: string): string {
  switch (status) {
    case 'active': return '진행 중';
    case 'preview': return '초안 생성';
    case 'completed': return '완료';
    default: return status;
  }
}

/**
 * 상태 배지 클래스
 */
export function getStatusClass(status: string): string {
  switch (status) {
    case 'active': return 'badge-active';
    case 'preview': return 'badge-active';
    case 'completed': return 'badge-completed';
    default: return 'badge bg-gray-100 text-gray-800';
  }
}

/**
 * 케이스 타입 한국어 이름
 */
export function getCaseTypeName(caseType: string): string {
  const names: Record<string, string> = {
    case1_auction: '임의경매 신청',
    case2_certified_mail: '내용증명 발송',
    case3_payment_order: '지급명령 신청',
    case4_attachment: '채권압류 및 전부명령',
    case5a_fss_interest: '금감원 답변서 (금리인하)',
    case5b_fss_misselling: '금감원 답변서 (불완전판매)',
    case7_inheritance: '상속 채권 처리',
  };
  return names[caseType] || caseType;
}
