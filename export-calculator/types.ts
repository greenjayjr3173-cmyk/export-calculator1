
export interface PricingInput {
  productCostKRW: number;
  manufacturerMarginPercent: number;
  krwJpyRate: number; // e.g., 0.11 (1 KRW = 0.11 JPY)
  krwUsdRate: number; // e.g., 0.00075 (1 KRW = 0.00075 USD)
  inlandLogisticsKRW: number;
  exportClearanceKRW: number;
  seaAirFreightUSD: number;
  insuranceUSD: number;
  japanDutyPercent: number;
  japanConsumptionTaxPercent: number;
  japanLocalLogisticsJPY: number;
  expectedRetailPriceJPY: number;
}

export interface CalculationResult {
  exwKRW: number;
  exwJPY: number;
  fobUSD: number;
  fobJPY: number;
  cifUSD: number;
  cifJPY: number;
  ddpJPY: number;
  buyerPurchaseCostJPY: number;
  buyerGrossProfitJPY: number;
  buyerGrossProfitPercent: number;
  stepDetails: StepDetail[];
}

export interface StepDetail {
  step: string;
  formula: string;
  value: string;
}

export interface AiStrategyResponse {
  strategicAdvice: string[];
  negotiationPoints: string[];
  marketContext: string;
}
