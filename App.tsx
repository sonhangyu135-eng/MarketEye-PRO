
import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, Info, AlertTriangle, RefreshCw, BarChart3, PieChart, Lightbulb, Cpu, Stethoscope, Zap, BrainCircuit, Search, ArrowRight, X, Activity, Circle, TrendingDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot } from 'recharts';
import { getSectorRecommendations, getStockAnalysis } from './geminiService';
import { SectorAnalysis, StockRecommendation, ChartDataPoint } from './types';

const SECTORS = [
  { id: '반도체', name: '반도체/HBM', icon: <Cpu className="w-4 h-4" /> },
  { id: '의료', name: '의료/바이오', icon: <Stethoscope className="w-4 h-4" /> },
  { id: 'AI', name: 'AI/SW', icon: <BrainCircuit className="w-4 h-4" /> },
  { id: '에너지', name: '2차전지/에너지', icon: <Zap className="w-4 h-4" /> },
];

const Header = () => (
  <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
        <TrendingUp className="text-white w-6 h-6" />
      </div>
      <div>
        <h1 className="text-xl font-black text-slate-900 leading-none tracking-tight">MarketEye <span className="text-blue-600">Pro</span></h1>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">AI-Driven Predictive Analytics</p>
      </div>
    </div>
    <div className="flex items-center gap-4">
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
        <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">Live Market Data Active</span>
      </div>
    </div>
  </header>
);

const App: React.FC = () => {
  const [selectedSector, setSelectedSector] = useState(SECTORS[0].id);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [data, setData] = useState<SectorAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<StockRecommendation | null>(null);
  
  const sectorCache = useRef<Record<string, SectorAnalysis>>({});

  const fetchRecommendations = async (sectorId: string) => {
    if (sectorCache.current[sectorId]) {
      setData(sectorCache.current[sectorId]);
      return;
    }

    setIsLoading(true);
    const result = await getSectorRecommendations(sectorId);
    if (result) {
      sectorCache.current[sectorId] = result;
      setData(result);
    }
    setIsLoading(false);
  };

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    e?.preventDefault();
    const query = overrideQuery || searchQuery;
    if (!query.trim()) return;

    setIsSearching(true);
    const result = await getStockAnalysis(query);
    if (result) {
      setSearchResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsSearching(false);
  };

  const prepareChartData = (stock: StockRecommendation) => {
    if (!stock.history) return [];
    const currentPriceNum = parseFloat(stock.currentPrice.replace(/[^0-9.]/g, ''));
    const history = stock.history.map(d => ({ ...d, type: 'actual' }));
    const todayPoint = { 
      date: '오늘', 
      price: isNaN(currentPriceNum) ? history[history.length-1]?.price : currentPriceNum, 
      type: 'current' 
    };
    const forecast = stock.forecast ? stock.forecast.map(d => ({ ...d, type: 'forecast' })) : [];
    return [...history, todayPoint, ...forecast];
  };

  useEffect(() => {
    fetchRecommendations(selectedSector);
  }, [selectedSector]);

  const RatingBadge = ({ rating }: { rating: string }) => {
    const config = {
      Buy: { label: '강력 매수', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
      Hold: { label: '보유 관망', color: 'bg-amber-50 text-amber-700 border-amber-100' },
      Sell: { label: '비중 축소', color: 'bg-rose-50 text-rose-700 border-rose-100' },
    };
    const c = config[rating as keyof typeof config] || config.Hold;
    return (
      <span className={`px-4 py-1.5 rounded-full text-[11px] font-black border uppercase tracking-wider shadow-sm ${c.color}`}>
        {c.label}
      </span>
    );
  };

  const chartData = searchResult ? prepareChartData(searchResult) : [];
  const nextWeekPrice = searchResult?.forecast?.[searchResult.forecast.length - 1]?.price;
  const currentPriceNum = searchResult ? parseFloat(searchResult.currentPrice.replace(/[^0-9.]/g, '')) : 0;
  const expectedReturn = searchResult && nextWeekPrice ? ((nextWeekPrice - currentPriceNum) / currentPriceNum * 100).toFixed(2) : '0.00';

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Header />
      
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12 md:px-6">
        
        {/* Search Input */}
        <div className="max-w-2xl mx-auto mb-16">
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              placeholder="분석하고 싶은 종목명을 입력하세요 (예: 삼성전자, 테슬라)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-16 pr-32 py-6 bg-white border-2 border-slate-200 rounded-[2.5rem] text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-8 focus:ring-blue-50 shadow-2xl transition-all placeholder:text-slate-300 text-lg"
            />
            <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors w-6 h-6" />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-8 py-3 rounded-[1.8rem] text-sm font-black hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
            >
              {isSearching ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
              {isSearching ? '분석 중' : 'Deep Analysis'}
            </button>
          </form>
        </div>

        {/* AI Analysis Result */}
        {searchResult && (
          <div className={`mb-24 transition-all duration-700 ${isSearching ? 'blur-md opacity-30 scale-95' : 'blur-0 opacity-100 scale-100'}`}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-[1.5rem] bg-slate-900 flex items-center justify-center shadow-xl shadow-slate-200">
                  <Activity className="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none">AI 통합 마켓 리포트</h3>
                  <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mt-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    1주일 과거 시세 및 1주일 AI 미래 예측 포함
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => handleSearch(undefined, searchResult.ticker)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-[11px] font-black text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm">
                  <RefreshCw className={`w-3.5 h-3.5 ${isSearching ? 'animate-spin' : ''}`} /> 실시간 업데이트
                </button>
                <button onClick={() => setSearchResult(null)} className="p-2.5 hover:bg-white rounded-2xl text-slate-400 border border-transparent hover:border-slate-200 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Panel: Stats */}
                <div className="lg:col-span-4 bg-slate-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-12">
                      <span className="px-4 py-1.5 bg-white/10 border border-white/10 rounded-xl text-[10px] font-black tracking-widest uppercase text-blue-300">Market Profile</span>
                      <RatingBadge rating={searchResult.rating} />
                    </div>
                    <h4 className="text-4xl font-black mb-1 leading-none tracking-tighter">{searchResult.companyName}</h4>
                    <p className="text-slate-500 font-black text-xl uppercase tracking-[0.3em] mt-3">{searchResult.ticker}</p>
                    
                    <div className="mt-20 space-y-10">
                      <div>
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">현재 거래가 (실시간)</span>
                        <div className="flex items-baseline gap-3">
                          <span className="text-5xl font-black text-blue-400 tabular-nums">{searchResult.currentPrice}</span>
                          <span className="text-[11px] font-black text-emerald-400 uppercase tracking-tighter">Live Sync</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">1주일 뒤 AI 예상 주가</span>
                        <div className="flex items-baseline gap-3">
                          <span className="text-3xl font-black text-amber-400 tabular-nums">${nextWeekPrice?.toLocaleString()}</span>
                          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-black ${Number(expectedReturn) >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                            {Number(expectedReturn) >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {expectedReturn}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-20 p-8 bg-white/5 rounded-[2.5rem] border border-white/10 backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Market Sentiment Index</span>
                      <span className="text-2xl font-black text-blue-400">{searchResult.sentimentScore}%</span>
                    </div>
                    <div className="w-full h-3.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.6)] transition-all duration-1000 ease-out" style={{ width: `${searchResult.sentimentScore}%` }}></div>
                    </div>
                  </div>
                </div>
                
                {/* Right Panel: Chart & Insights */}
                <div className="lg:col-span-8 p-12 bg-white flex flex-col">
                  {/* Chart Card */}
                  <div className="mb-14 p-8 rounded-[3rem] bg-slate-50 border border-slate-100 shadow-sm relative group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                      <div className="space-y-1.5">
                        <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                          Price Tracking & AI Projection
                        </h5>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">지난 1주일 흐름 및 향후 1주일 예상</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-8">
                        <div className="flex items-center gap-2.5">
                          <div className="w-3.5 h-3.5 bg-blue-600 rounded shadow-sm"></div>
                          <span className="text-[11px] font-black text-slate-500 uppercase">지난 7일 실적</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="w-3.5 h-3.5 bg-amber-500 rounded shadow-sm"></div>
                          <span className="text-[11px] font-black text-slate-500 uppercase">미래 7일 예측</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis 
                            dataKey="date" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 10, fontWeight: 900, fill: '#94a3b8'}}
                            dy={15}
                          />
                          <YAxis hide domain={['auto', 'auto']} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', fontSize: '12px', fontWeight: 900, padding: '16px' }}
                            formatter={(value, name, props) => {
                              const type = props.payload.type;
                              const label = type === 'forecast' ? 'AI 예측가' : (type === 'current' ? '오늘 현재가' : '과거 주가');
                              return [`$${value.toLocaleString()}`, label];
                            }}
                          />
                          {/* Past Area */}
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#2563eb" 
                            strokeWidth={5}
                            fill="url(#colorActual)"
                            connectNulls
                            data={chartData.filter(d => d.type === 'actual' || d.type === 'current')}
                          />
                          {/* Future Area */}
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#f59e0b" 
                            strokeWidth={5}
                            strokeDasharray="10 10"
                            fill="url(#colorForecast)"
                            connectNulls
                            data={chartData.filter(d => d.type === 'forecast' || d.type === 'current')}
                          />
                          <ReferenceDot 
                            x="오늘" 
                            y={chartData.find(d => d.type === 'current')?.price} 
                            r={8} 
                            fill="#2563eb" 
                            stroke="#fff" 
                            strokeWidth={4}
                            shadow="0 0 10px rgba(37,99,235,0.5)"
                          />
                          <ReferenceLine x="오늘" stroke="#cbd5e1" strokeWidth={2} label={{ position: 'top', value: 'CURRENT', fill: '#2563eb', fontSize: 11, fontWeight: 900, dy: -12 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Summary & Insights */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 flex flex-col">
                      <h5 className="text-[11px] font-black text-slate-900 mb-6 uppercase tracking-[0.25em] flex items-center gap-2.5">
                        <Lightbulb className="w-4 h-4 text-blue-500" /> AI 전략적 판단
                      </h5>
                      <p className="text-sm text-slate-600 leading-relaxed font-bold italic border-l-4 border-blue-200 pl-5">
                        "{searchResult.recommendationReason}"
                      </p>
                    </div>
                    
                    <div className="space-y-10">
                      <div>
                        <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-5">핵심 투자 모멘텀</h5>
                        <ul className="space-y-4">
                          {searchResult.keyInsights.map((insight, i) => (
                            <li key={i} className="flex items-start gap-4 text-[13px] font-bold text-slate-700">
                              <div className="w-6 h-6 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 text-[11px] font-black shadow-sm">✓</div>
                              {insight}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-500" /> 리스크 모니터링
                        </h5>
                        <div className="flex flex-wrap gap-3">
                          {searchResult.risks.map((risk, i) => (
                            <span key={i} className="text-[11px] font-black text-rose-600 bg-rose-50 px-4 py-2 rounded-full border border-rose-100 shadow-sm">
                              {risk}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sector Navigation Section */}
        <div className="pt-16 border-t border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-14">
            <div className="max-w-xl">
              <h2 className="text-4xl font-black text-slate-900 mb-5 tracking-tight leading-none">시장 주도 섹터 Top Picks</h2>
              <p className="text-slate-500 font-bold text-lg">AI가 분석한 글로벌 거시 환경 기반 유망 섹터별 핵심 종목입니다.</p>
            </div>
            
            <div className="flex flex-wrap gap-2.5 p-2 bg-slate-100 rounded-[2rem] border border-slate-200 shadow-inner">
              {SECTORS.map((sector) => (
                <button
                  key={sector.id}
                  onClick={() => setSelectedSector(sector.id)}
                  className={`flex items-center gap-2.5 px-8 py-3 rounded-2xl text-xs font-black transition-all ${
                    selectedSector === sector.id
                      ? 'bg-white text-blue-600 shadow-xl shadow-slate-200 scale-100'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'
                  }`}
                >
                  {sector.icon}
                  {sector.name}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-40 bg-white rounded-[4rem] border border-dashed border-slate-200 shadow-sm">
              <div className="w-24 h-24 relative mb-10">
                <div className="absolute inset-0 border-[8px] border-blue-50 rounded-full"></div>
                <div className="absolute inset-0 border-[8px] border-blue-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Market Intelligence Syncing</h3>
              <p className="text-slate-400 font-bold text-base">글로벌 마켓 소식과 재무 지표를 실시간 스캔 중...</p>
            </div>
          ) : data ? (
            <div className="space-y-14 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              {/* Sector Insight Card */}
              <div className="bg-gradient-to-br from-blue-600 via-blue-800 to-slate-900 rounded-[4rem] p-16 text-white shadow-3xl relative overflow-hidden group">
                <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full blur-[100px] pointer-events-none group-hover:scale-150 transition-transform duration-1000"></div>
                <div className="relative z-10 max-w-4xl">
                  <div className="inline-flex items-center gap-2.5 px-5 py-2 bg-white/10 rounded-2xl text-blue-200 text-[11px] font-black mb-10 border border-white/10 uppercase tracking-[0.2em]">
                    Trend Intelligence: {data.sectorName}
                  </div>
                  <h3 className="text-5xl font-black mb-10 leading-[1.1] tracking-tighter">실시간 시장 트렌드 및 향후 전망</h3>
                  <p className="text-blue-100 text-2xl leading-relaxed font-bold max-w-3xl">
                    {data.description}
                  </p>
                </div>
              </div>

              {/* Recommendations Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {data.recommendations.map((stock, idx) => (
                  <div key={idx} className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm hover:shadow-3xl hover:-translate-y-4 transition-all duration-700 overflow-hidden flex flex-col group/card">
                    <div className="p-12 border-b border-slate-50 bg-slate-50/50 group-hover/card:bg-white transition-all">
                      <div className="flex items-start justify-between mb-8">
                        <button 
                          onClick={() => {
                            setSearchQuery(stock.ticker);
                            handleSearch(undefined, stock.ticker);
                          }}
                          className="text-[11px] font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          {stock.ticker}
                        </button>
                        <RatingBadge rating={stock.rating} />
                      </div>
                      
                      <h4 className="text-3xl font-black text-slate-900 mb-3 tracking-tighter leading-none">{stock.companyName}</h4>
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-black text-slate-900 tabular-nums">{stock.currentPrice}</span>
                        <span className="text-[11px] font-black text-emerald-600 px-2 py-1 bg-emerald-50 rounded-xl">ACTIVE</span>
                      </div>
                      <p className="text-[12px] font-black text-slate-400 mt-3 uppercase tracking-widest">Expected Target: <span className="text-blue-600">{stock.targetPrice}</span></p>
                    </div>

                    <div className="p-12 flex-1 flex flex-col bg-white">
                      <p className="text-[15px] text-slate-500 leading-relaxed font-bold mb-12 border-l-4 border-slate-200 pl-6 group-hover/card:border-blue-500 transition-colors">
                        {stock.recommendationReason}
                      </p>

                      <div className="mt-auto pt-10 border-t border-slate-50">
                        <button 
                          onClick={() => {
                            setSearchQuery(stock.companyName);
                            handleSearch(undefined, stock.companyName);
                          }}
                          className="w-full py-5 bg-slate-900 text-white rounded-[2rem] text-[12px] font-black hover:bg-blue-600 hover:shadow-2xl hover:shadow-blue-200 transition-all flex items-center justify-center gap-3 group/btn shadow-xl"
                        >
                          <BarChart3 className="w-5 h-5 group-hover/btn:scale-125 transition-transform" /> 
                          AI 1주일 차트 분석 리포트
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-24 px-6 mt-32 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-20"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="bg-slate-900 p-2 rounded-xl shadow-xl shadow-slate-200">
              <TrendingUp className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter">MarketEye <span className="text-blue-600">PRO</span></span>
          </div>
          <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.5em] mb-8">
            Predictive AI Intelligence • Live Market Sync • Gemini Flash 3
          </p>
          <div className="max-w-2xl mx-auto space-y-5">
            <p className="text-[11px] text-slate-400 font-bold leading-relaxed">
              본 서비스의 모든 데이터와 예상 주가는 구글 Gemini AI 모델이 실시간 시장 지표를 분석하여 생성한 '예측치'입니다. 
              투자 결정은 과거의 성과가 미래를 보장하지 않음을 이해하고 신중하게 내리시기 바랍니다.
            </p>
          </div>
          <div className="mt-16 flex justify-center gap-10">
             <div className="w-2 h-2 rounded-full bg-slate-200"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)] animate-pulse"></div>
             <div className="w-2 h-2 rounded-full bg-slate-200"></div>
          </div>
          <p className="mt-12 text-[10px] font-bold text-slate-300">© 2025 MarketEye PRO. Powered by Google AI.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
