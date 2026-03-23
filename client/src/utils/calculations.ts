import type { ClaimCalculation } from '../types';

export function daysBetween(dateA: Date, dateB: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.floor((dateB.getTime() - dateA.getTime()) / msPerDay));
}

export function calculateStampDuty(total: number): number {
  // 인지대 계산 (민사소송 등 인지법 기준)
  if (total < 1_000_000) return 1000;
  if (total < 10_000_000) return Math.round(total * 0.0005);
  if (total < 100_000_000) return Math.round(total * 0.0004) + 5000;
  if (total < 1_000_000_000) return Math.round(total * 0.00035) + 55000;
  return Math.round(total * 0.0003) + 405000;
}

export function calculateServiceFee(parties: number): number {
  // 송달료: 당사자 수 × 10회분 × 5,200원 (2024년 기준)
  return parties * 10 * 5200;
}

export function calculateClaim(
  principal: number,
  interestRate: number,
  delayRate: number,
  loanDate: Date,
  defaultDate: Date
): ClaimCalculation {
  const today = new Date();
  const normalDays = daysBetween(loanDate, defaultDate);
  const delayDays = daysBetween(defaultDate, today);
  const interest = Math.round(principal * (interestRate / 100) * normalDays / 365);
  const delayDamage = Math.round(principal * (delayRate / 100) * delayDays / 365);
  const total = principal + interest + delayDamage;
  const stampDuty = calculateStampDuty(total);
  const serviceFee = calculateServiceFee(2);

  return { principal, interest, delayDamage, total, stampDuty, serviceFee, normalDays, delayDays };
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('ko-KR');
}

export function formatCurrencyInput(value: string): string {
  const num = value.replace(/[^0-9]/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('ko-KR');
}

export function parseCurrencyInput(value: string): number {
  return Number(value.replace(/[^0-9]/g, ''));
}
