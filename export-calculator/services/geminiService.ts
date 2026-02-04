
import { GoogleGenAI, Type } from "@google/genai";
import { PricingInput, CalculationResult, AiStrategyResponse } from "../types";

export const getExportAdvice = async (
  input: PricingInput,
  result: CalculationResult
): Promise<AiStrategyResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    당신은 한일 무역 및 글로벌 프라이싱 전략 전문가입니다. 다음 수출 시뮬레이션 데이터를 분석하여 한국어로 답변하세요:
    - 제품 원가: ${input.productCostKRW} KRW
    - 제조사 희망 마진: ${input.manufacturerMarginPercent}%
    - 산출된 일본 DDP 가격 (수입 원가): ${result.ddpJPY} JPY
    - 현지 예상 판매가: ${input.expectedRetailPriceJPY} JPY
    - 일본 바이어의 마진율: ${result.buyerGrossProfitPercent}%
    
    일본 시장 환경: 수입 관세 ${input.japanDutyPercent}%, 소비세 ${input.japanConsumptionTaxPercent}%.
    
    다음 정보를 포함한 JSON으로 응답하세요:
    1. 한국 수출업자가 일본 시장에서 성공하기 위한 3가지 전략적 제언 (strategicAdvice).
    2. 일본 바이어를 설득하기 위한 3가지 핵심 협상 포인트 (negotiationPoints).
    3. 현재 가격 구조의 시장 적합성 및 경쟁력 요약 (marketContext).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategicAdvice: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3가지 전략적 팁"
          },
          negotiationPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "바이어 협상 포인트"
          },
          marketContext: {
            type: Type.STRING,
            description: "시장 타당성 요약"
          }
        },
        required: ["strategicAdvice", "negotiationPoints", "marketContext"]
      }
    }
  });

  return JSON.parse(response.text);
};
