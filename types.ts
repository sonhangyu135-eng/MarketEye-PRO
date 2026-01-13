
export interface StockRecommendation {
  ticker: string;
  companyName: string;
  currentPrice: string;
  rating: 'Buy' | 'Hold' | 'Sell';
  recommendationReason: string;
  targetPrice: string;
  keyInsights: string[];
  risks: string[];
  sentimentScore: number;
  history?: ChartDataPoint[]; // 과거 데이터
  forecast?: ChartDataPoint[]; // AI 예측 데이터
}

export interface SectorAnalysis {
  sectorName: string;
  description: string;
  recommendations: StockRecommendation[];
}

export interface ChartDataPoint {
  date: string;
  price: number;
  isForecast?: boolean;
}
