
import React, { useState, useEffect, useCallback } from 'react';
import { PricingInput, CalculationResult, AiStrategyResponse } from './types';
import { calculatePricing } from './services/pricingEngine';
import { getExportAdvice } from './services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell 
} from 'recharts';

// --- Sub-components ---

const InputField: React.FC<{
  label: string;
  value: number;
  name: keyof PricingInput;
  onChange: (name: keyof PricingInput, value: number) => void;
  suffix?: string;
  step?: string;
}> = ({ label, value, name, onChange, suffix, step = "1" }) => (
  <div className="mb-5">
    <label className="block text-sm font-medium text-[#4e5968] mb-1.5 ml-1">{label}</label>
    <div className="relative">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(name, parseFloat(e.target.value) || 0)}
        step={step}
        className="w-full px-4 py-3 bg-[#f9fafb] border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-[#3182f6] focus:border-transparent outline-none transition-all text-[#191f28] font-medium"
      />
      {suffix && (
        <span className="absolute right-4 top-3.5 text-[#8b95a1] text-sm font-medium">{suffix}</span>
      )}
    </div>
  </div>
);

const PriceCard: React.FC<{ title: string; value: string; subValue?: string; active?: boolean }> = ({ title, value, subValue, active }) => (
  <div className={`p-6 rounded-2xl shadow-sm bg-white transition-all border-2 ${active ? 'border-[#3182f6]' : 'border-transparent'}`}>
    <h4 className="text-[13px] font-semibold text-[#8b95a1] mb-2">{title}</h4>
    <div className="text-xl font-bold text-[#191f28]">{value}</div>
    {subValue && <div className="text-[13px] text-[#4e5968] mt-1 opacity-80">{subValue}</div>}
  </div>
);

// --- Main Component ---

const App: React.FC = () => {
  const [input, setInput] = useState<PricingInput>({
    productCostKRW: 50000,
    manufacturerMarginPercent: 30,
    krwJpyRate: 0.11,
    krwUsdRate: 0.00075,
    inlandLogisticsKRW: 5000,
    exportClearanceKRW: 2000,
    seaAirFreightUSD: 15,
    insuranceUSD: 5,
    japanDutyPercent: 8,
    japanConsumptionTaxPercent: 10,
    japanLocalLogisticsJPY: 500,
    expectedRetailPriceJPY: 15000,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AiStrategyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (name: keyof PricingInput, value: number) => {
    setInput(prev => ({ ...prev, [name]: value }));
  };

  const handleSimulate = useCallback(async () => {
    const calcResult = calculatePricing(input);
    setResult(calcResult);
    setIsLoading(true);
    try {
      const advice = await getExportAdvice(input, calcResult);
      setAiAnalysis(advice);
    } catch (error) {
      console.error("AI 분석 실패", error);
    } finally {
      setIsLoading(false);
    }
  }, [input]);

  useEffect(() => {
    handleSimulate();
  }, []);

  const chartData = result ? [
    { name: '수입 원가', value: result.ddpJPY, fill: '#3182f6' },
    { name: '바이어 이익', value: result.buyerGrossProfitJPY, fill: '#00d082' }
  ] : [];

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white py-6 px-6 mb-8 border-b border-[#e5e8eb]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#3182f6] p-2 rounded-xl">
              <i className="fas fa-chart-pie text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#191f28]">수출 전략 프로</h1>
              <p className="text-[#8b95a1] text-xs font-medium">한일 무역 최적화 프라이싱 시뮬레이터</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="bg-[#e8f3ff] text-[#3182f6] px-3 py-1 rounded-full text-[11px] font-bold uppercase">Incoterms 2020</span>
            <span className="bg-[#f2f4f6] text-[#4e5968] px-3 py-1 rounded-full text-[11px] font-bold">KRW → JPY / USD</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar - Inputs */}
        <section className="lg:col-span-4 bg-white p-8 rounded-[30px] shadow-sm border border-[#e5e8eb] h-fit">
          <div className="flex items-center gap-2 mb-8">
            <h2 className="text-lg font-bold text-[#191f28]">시뮬레이션 조건</h2>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-[12px] font-bold text-[#8b95a1] uppercase mb-4 flex items-center gap-2 tracking-wide">
                <i className="fas fa-box text-[#3182f6]"></i> 제품 및 희망 마진
              </h3>
              <InputField label="제조 원가" value={input.productCostKRW} name="productCostKRW" onChange={handleInputChange} suffix="원" />
              <InputField label="희망 마진율" value={input.manufacturerMarginPercent} name="manufacturerMarginPercent" onChange={handleInputChange} suffix="%" />
            </div>

            <div className="border-t border-[#f2f4f6] pt-6">
              <h3 className="text-[12px] font-bold text-[#8b95a1] uppercase mb-4 flex items-center gap-2 tracking-wide">
                <i className="fas fa-coins text-[#3182f6]"></i> 적용 환율
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="KRW → JPY" value={input.krwJpyRate} name="krwJpyRate" onChange={handleInputChange} step="0.0001" />
                <InputField label="KRW → USD" value={input.krwUsdRate} name="krwUsdRate" onChange={handleInputChange} step="0.00001" />
              </div>
            </div>

            <div className="border-t border-[#f2f4f6] pt-6">
              <h3 className="text-[12px] font-bold text-[#8b95a1] uppercase mb-4 flex items-center gap-2 tracking-wide">
                <i className="fas fa-truck text-[#3182f6]"></i> 물류 및 통관 (수출)
              </h3>
              <InputField label="내륙 운송비" value={input.inlandLogisticsKRW} name="inlandLogisticsKRW" onChange={handleInputChange} suffix="원" />
              <InputField label="수출 통관료" value={input.exportClearanceKRW} name="exportClearanceKRW" onChange={handleInputChange} suffix="원" />
              <InputField label="국제 운임 (USD)" value={input.seaAirFreightUSD} name="seaAirFreightUSD" onChange={handleInputChange} suffix="$" />
            </div>

            <div className="border-t border-[#f2f4f6] pt-6">
              <h3 className="text-[12px] font-bold text-[#8b95a1] uppercase mb-4 flex items-center gap-2 tracking-wide">
                <i className="fas fa-map-marker-alt text-[#3182f6]"></i> 일본 현지 수입 조건
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="수입 관세" value={input.japanDutyPercent} name="japanDutyPercent" onChange={handleInputChange} suffix="%" />
                <InputField label="일본 소비세" value={input.japanConsumptionTaxPercent} name="japanConsumptionTaxPercent" onChange={handleInputChange} suffix="%" />
              </div>
              <InputField label="현지 예상 판매가" value={input.expectedRetailPriceJPY} name="expectedRetailPriceJPY" onChange={handleInputChange} suffix="엔" />
            </div>

            <button 
              onClick={handleSimulate}
              disabled={isLoading}
              className="w-full bg-[#3182f6] text-white py-4 rounded-2xl font-bold hover:bg-[#1b64da] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100 active:scale-[0.98] disabled:bg-[#8b95a1]"
            >
              {isLoading ? (
                <><i className="fas fa-circle-notch fa-spin"></i> 분석 중...</>
              ) : (
                <><i className="fas fa-sync-alt"></i> 시뮬레이션 업데이트</>
              )}
            </button>
          </div>
        </section>

        {/* Content - Analysis & Results */}
        <section className="lg:col-span-8 space-y-8">
          
          {result && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <PriceCard title="EXW 오퍼가" value={`${result.exwKRW.toLocaleString()} ₩`} subValue={`${result.exwJPY.toLocaleString()} ¥`} />
                <PriceCard title="FOB 오퍼가" value={`${result.fobUSD.toLocaleString()} $`} subValue={`${result.fobJPY.toLocaleString()} ¥`} />
                <PriceCard title="CIF 오퍼가" value={`${result.cifUSD.toLocaleString()} $`} subValue={`${result.cifJPY.toLocaleString()} ¥`} />
                <PriceCard title="DDP 일본" value={`${result.ddpJPY.toLocaleString()} ¥`} subValue="바이어 수입원가" active />
              </div>

              {/* Profitability Analysis */}
              <div className="bg-white p-10 rounded-[30px] shadow-sm border border-[#e5e8eb]">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#191f28]">바이어 수익성 리포트</h2>
                    <p className="text-[#8b95a1] text-sm mt-1">예상 판매가 대비 바이어 마진 시뮬레이션</p>
                  </div>
                  <div className="bg-[#e7f9f2] text-[#00d082] px-5 py-2.5 rounded-full font-bold flex items-center gap-2 text-sm border border-[#00d082]/10">
                    <i className="fas fa-smile"></i>
                    바이어 마진율: {result.buyerGrossProfitPercent}%
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} layout="vertical">
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 13, fontWeight: 600, fill: '#4e5968' }} axisLine={false} tickLine={false} />
                        <Tooltip 
                          formatter={(value: number) => [`${value.toLocaleString()} ¥`, '금액']}
                          contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                        />
                        <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={35}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex flex-col justify-center space-y-4">
                    <div className="flex justify-between items-center p-4 bg-[#f9fafb] rounded-2xl">
                      <span className="text-[#4e5968] font-medium text-sm">현지 예상 매출 (Retail)</span>
                      <span className="font-bold text-[#191f28]">{input.expectedRetailPriceJPY.toLocaleString()} ¥</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-[#f9fafb] rounded-2xl">
                      <span className="text-[#4e5968] font-medium text-sm">바이어 매입가 (DDP)</span>
                      <span className="font-bold text-rose-500">-{result.ddpJPY.toLocaleString()} ¥</span>
                    </div>
                    <div className="flex justify-between items-center p-5 bg-[#f0f6ff] rounded-2xl border border-[#3182f6]/10">
                      <span className="text-[#3182f6] font-bold text-sm">예상 매출 총이익</span>
                      <span className="text-[#3182f6] font-extrabold text-lg">{result.buyerGrossProfitJPY.toLocaleString()} ¥</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Strategy Insights */}
              <div className="bg-[#191f28] text-white p-10 rounded-[30px] shadow-xl relative overflow-hidden">
                <div className="absolute -top-10 -right-10 p-4 opacity-[0.03]">
                  <i className="fas fa-lightbulb text-[200px]"></i>
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="bg-[#3182f6] p-2 rounded-xl">
                      <i className="fas fa-robot text-white"></i>
                    </div>
                    <h2 className="text-xl font-bold">AI 전문가 전략 제언</h2>
                  </div>

                  {!aiAnalysis ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4">
                      <i className="fas fa-circle-notch fa-spin text-3xl text-[#3182f6]"></i>
                      <p className="text-[#8b95a1] font-medium">시장 데이터를 분석하고 있습니다...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div>
                        <h3 className="text-[#3182f6] text-xs font-bold uppercase mb-5 tracking-widest">일본 시장 공략 전략</h3>
                        <ul className="space-y-5">
                          {aiAnalysis.strategicAdvice.map((item, idx) => (
                            <li key={idx} className="flex gap-4 text-[14px] leading-relaxed text-[#adb5bd]">
                              <span className="text-[#3182f6] font-bold">0{idx + 1}.</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-white/10">
                        <h3 className="text-[#3182f6] text-xs font-bold uppercase mb-5 tracking-widest">바이어 협상 툴킷</h3>
                        <ul className="space-y-5">
                          {aiAnalysis.negotiationPoints.map((item, idx) => (
                            <li key={idx} className="flex gap-3 text-[14px] italic text-white/90">
                              <i className="fas fa-check-circle text-[#00d082] mt-1 text-xs"></i>
                              {item}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-8 pt-8 border-t border-white/10">
                          <p className="text-[11px] text-[#8b95a1] uppercase font-bold mb-3">종합 분석 결과</p>
                          <p className="text-sm opacity-90 leading-relaxed">{aiAnalysis.marketContext}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Calculation Steps Logic */}
              <div className="bg-white p-10 rounded-[30px] shadow-sm border border-[#e5e8eb]">
                <h2 className="text-lg font-bold text-[#191f28] mb-8 flex items-center gap-2">
                  <i className="fas fa-calculator text-[#8b95a1]"></i>
                  가격 산출 수식 상세
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#f2f4f6] text-[#8b95a1] text-[12px] uppercase font-bold tracking-widest">
                        <th className="pb-5 px-4">단계</th>
                        <th className="pb-5 px-4">계산 수식</th>
                        <th className="pb-5 px-4 text-right">최종 금액</th>
                      </tr>
                    </thead>
                    <tbody className="text-[14px] divide-y divide-[#f2f4f6]">
                      {result.stepDetails.map((step, idx) => (
                        <tr key={idx} className="hover:bg-[#f9fafb] transition-colors group">
                          <td className="py-6 px-4 font-bold text-[#4e5968] group-hover:text-[#3182f6]">{step.step}</td>
                          <td className="py-6 px-4 text-[#8b95a1] font-medium italic">{step.formula}</td>
                          <td className="py-6 px-4 text-right font-bold text-[#191f28]">{step.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-10 p-5 bg-[#f2f4f6] rounded-2xl flex gap-4 items-start">
                  <i className="fas fa-info-circle text-[#3182f6] mt-0.5"></i>
                  <div className="text-[12px] text-[#4e5968] leading-relaxed">
                    <strong>일본 시장 특이사항:</strong> 일본 수입 소비세는 통상적으로 (CIF 금액 + 관세)의 합계액을 과세표준으로 산출합니다. 본 시뮬레이터는 일본 관세청의 표준 landed cost 산출 방식을 따릅니다.
                  </div>
                </div>
              </div>
            </>
          )}

        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 mt-16 text-center">
        <div className="h-px bg-[#e5e8eb] w-full mb-8"></div>
        <p className="text-[#8b95a1] text-[12px] font-medium">
          &copy; 2024 Export Strategy Pro. 본 시뮬레이션 결과는 참고용이며, 실제 계약 전 전문 관세사 또는 물류사와의 확인이 필요합니다.
        </p>
      </footer>
    </div>
  );
};

export default App;
