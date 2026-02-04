
import { PricingInput, CalculationResult, StepDetail } from '../types';

export const calculatePricing = (input: PricingInput): CalculationResult => {
  const round = (val: number) => Math.round(val * 100) / 100;

  // 1. EXW (공장 인도 조건)
  const exwKRW = input.productCostKRW * (1 + input.manufacturerMarginPercent / 100);
  const exwJPY = exwKRW * input.krwJpyRate;

  // 2. FOB (본선 인도 조건)
  const fobKRW = exwKRW + input.inlandLogisticsKRW + input.exportClearanceKRW;
  const fobUSD = fobKRW * input.krwUsdRate;
  const fobJPY = fobKRW * input.krwJpyRate;

  // 3. CIF (운임·보험료 포함 조건)
  const cifUSD = fobUSD + input.seaAirFreightUSD + input.insuranceUSD;
  const cifJPY = cifUSD * (input.krwJpyRate / input.krwUsdRate);

  // 4. DDP (관세지급 인도 조건) - 일본
  const dutyJPY = cifJPY * (input.japanDutyPercent / 100);
  const consumptionTaxJPY = (cifJPY + dutyJPY) * (input.japanConsumptionTaxPercent / 100);
  const ddpJPY = cifJPY + dutyJPY + consumptionTaxJPY + input.japanLocalLogisticsJPY;

  // 5. 바이어 수익성
  const buyerGrossProfitJPY = input.expectedRetailPriceJPY - ddpJPY;
  const buyerGrossProfitPercent = (buyerGrossProfitJPY / input.expectedRetailPriceJPY) * 100;

  const steps: StepDetail[] = [
    {
      step: 'EXW 산출',
      formula: `제조원가 (${input.productCostKRW.toLocaleString()}원) × (1 + 마진 ${input.manufacturerMarginPercent}%)`,
      value: `${exwKRW.toLocaleString()} KRW / ${round(exwJPY).toLocaleString()} JPY`
    },
    {
      step: 'FOB 산출',
      formula: `(EXW + 내륙운송 ${input.inlandLogisticsKRW.toLocaleString()} + 수출통관 ${input.exportClearanceKRW.toLocaleString()}) × 환율`,
      value: `${round(fobUSD).toLocaleString()} USD / ${round(fobJPY).toLocaleString()} JPY`
    },
    {
      step: 'CIF 산출',
      formula: `FOB USD + 국제운송료 ${input.seaAirFreightUSD.toLocaleString()} + 적하보험료 ${input.insuranceUSD.toLocaleString()}`,
      value: `${round(cifUSD).toLocaleString()} USD / ${round(cifJPY).toLocaleString()} JPY`
    },
    {
      step: 'DDP 산출',
      formula: `CIF JPY + 수입관세 (${input.japanDutyPercent}%) + 소비세 (${input.japanConsumptionTaxPercent}%) + 일본 내 물류비`,
      value: `${round(ddpJPY).toLocaleString()} JPY`
    }
  ];

  return {
    exwKRW: round(exwKRW),
    exwJPY: round(exwJPY),
    fobUSD: round(fobUSD),
    fobJPY: round(fobJPY),
    cifUSD: round(cifUSD),
    cifJPY: round(cifJPY),
    ddpJPY: round(ddpJPY),
    buyerPurchaseCostJPY: round(ddpJPY),
    buyerGrossProfitJPY: round(buyerGrossProfitJPY),
    buyerGrossProfitPercent: round(buyerGrossProfitPercent),
    stepDetails: steps
  };
};
