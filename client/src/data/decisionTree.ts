import type { DecisionTreeNode } from '../types';

export const decisionTree: Record<string, DecisionTreeNode> = {
  "채무자 연체": {
    question: "담보가 있나요?",
    options: {
      "네, 부동산 담보가 있어요": {
        question: "연체 기간이 얼마나 됐나요?",
        options: {
          "3개월 이상": { result: "foreclosure" },
          "3개월 미만": { result: "notice" }
        }
      },
      "담보 없어요": {
        question: "판결문이나 지급명령이 있나요?",
        options: {
          "있어요": { result: "seizure" },
          "없어요": { result: "payment_order" }
        }
      }
    }
  },
  "소멸시효 걱정": { result: "notice" },
  "금감원 민원": {
    question: "어떤 유형의 민원인가요?",
    options: {
      "금리인하요구 거부": { result: "fss_rate" },
      "불완전판매": { result: "fss_misselling" },
      "기타": { result: "fss_rate" }
    }
  },
  "채무자 사망": { result: "inheritance" },
  "기타 상황": { result: "notice" }
};

export const INITIAL_OPTIONS = [
  "채무자 연체",
  "소멸시효 걱정",
  "금감원 민원",
  "채무자 사망",
  "기타 상황"
];
