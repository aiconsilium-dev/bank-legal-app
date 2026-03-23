/**
 * 채권 계산 서비스
 */

export interface DebtCalculation {
  principal: number;
  interest: number;
  penaltyInterest: number;
  totalClaim: number;
  stampDuty: number;
  deliveryFee: number;
  interestDays: number;
  penaltyDays: number;
}

/**
 * 이자 계산
 * 이자 = 원금 × 이자율 × 경과일수 / 365
 */
export function calculateInterest(principal: number, annualRate: number, days: number): number {
  return Math.floor((principal * (annualRate / 100) * days) / 365);
}

/**
 * 지연손해금 계산
 * 지연손해금 = 원금 × 지연손해금율 × 연체일수 / 365
 */
export function calculatePenaltyInterest(principal: number, penaltyRate: number, overdueDays: number): number {
  return Math.floor((principal * (penaltyRate / 100) * overdueDays) / 365);
}

/**
 * 날짜 간 일수 계산
 */
export function daysBetween(startDate: string, endDate: string = new Date().toISOString().split('T')[0]): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * 인지대 계산 (소장/신청서 인지액 산정표)
 * 청구금액 기준
 */
export function calculateStampDuty(claimAmount: number): number {
  if (claimAmount <= 10_000_000) {
    return Math.max(1000, Math.floor(claimAmount * 0.005));
  } else if (claimAmount <= 100_000_000) {
    return Math.floor(claimAmount * 0.0045) + 5000;
  } else if (claimAmount <= 1_000_000_000) {
    return Math.floor(claimAmount * 0.004) + 55000;
  } else {
    return Math.min(Math.floor(claimAmount * 0.0035) + 555000, 5_000_000);
  }
}

/**
 * 송달료 계산
 * 당사자 수 × 회수 × 단가 (1회 = 4,500원)
 */
export function calculateDeliveryFee(partyCount: number = 2, rounds: number = 5): number {
  const unitCost = 4500;
  return partyCount * rounds * unitCost;
}

/**
 * 전체 채권 계산
 */
export function calculateDebt(params: {
  principal: number;
  interestRate: number;
  penaltyRate: number;
  loanDate?: string;
  overdueStartDate: string;
  currentDate?: string;
  partyCount?: number;
}): DebtCalculation {
  const {
    principal,
    interestRate,
    penaltyRate,
    loanDate,
    overdueStartDate,
    currentDate = new Date().toISOString().split('T')[0],
    partyCount = 2,
  } = params;

  // 이자 계산 기간: 대출일 ~ 연체시작일
  const interestDays = loanDate ? daysBetween(loanDate, overdueStartDate) : 0;
  // 지연손해금 계산 기간: 연체시작일 ~ 현재
  const penaltyDays = daysBetween(overdueStartDate, currentDate);

  const interest = calculateInterest(principal, interestRate, interestDays);
  const penaltyInterest = calculatePenaltyInterest(principal, penaltyRate, penaltyDays);
  const totalClaim = principal + interest + penaltyInterest;

  const stampDuty = calculateStampDuty(totalClaim);
  const deliveryFee = calculateDeliveryFee(partyCount);

  return {
    principal,
    interest,
    penaltyInterest,
    totalClaim,
    stampDuty,
    deliveryFee,
    interestDays,
    penaltyDays,
  };
}

/**
 * 금액 포맷 (한국어)
 */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
}

/**
 * 금액을 한국어 문자로 표현
 */
export function amountToKorean(amount: number): string {
  const units = ['', '만', '억', '조'];
  let result = '';
  let remaining = amount;

  for (let i = units.length - 1; i >= 0; i--) {
    const unitValue = Math.pow(10000, i);
    if (remaining >= unitValue) {
      const quotient = Math.floor(remaining / unitValue);
      result += quotient + units[i] + ' ';
      remaining %= unitValue;
    }
  }

  return result.trim() + '원';
}
