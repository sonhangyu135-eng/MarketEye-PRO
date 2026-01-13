
import { GoogleGenAI, Type } from "@google/genai";
import { SectorAnalysis, StockRecommendation } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSectorRecommendations = async (sector: string): Promise<SectorAnalysis | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `"${sector}" 섹터와 관련된 최신 뉴스 및 시장 상황을 구글 검색을 통해 분석하고 유망 주식 3개를 추천하세요. 실시간 가격정보를 반드시 포함하세요.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sectorName: { type: Type.STRING },
            description: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ticker: { type: Type.STRING },
                  companyName: { type: Type.STRING },
                  currentPrice: { type: Type.STRING },
                  rating: { type: Type.STRING, enum: ['Buy', 'Hold', 'Sell'] },
                  recommendationReason: { type: Type.STRING },
                  targetPrice: { type: Type.STRING },
                  keyInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
                  risks: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sentimentScore: { type: Type.NUMBER }
                },
                required: ['ticker', 'companyName', 'currentPrice', 'rating', 'recommendationReason']
              }
            }
          },
          required: ['sectorName', 'description', 'recommendations']
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Sector Analysis Error:", error);
    return null;
  }
};

export const getStockAnalysis = async (query: string): Promise<StockRecommendation | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `주식 종목 "${query}"에 대한 분석 리포트를 작성하세요. 
      
      **차트 데이터 구성 (필수)**:
      1. 'history': 7일 전부터 어제까지의 일별 주가 흐름 (7개 포인트, MM/DD 형식).
      2. 'currentPrice': 오늘 현재의 실시간 검색 기반 주가.
      3. 'forecast': **내일부터 정확히 7일(1주일) 뒤까지**의 일별 AI 예상 주가 흐름 (7개 포인트, MM/DD 형식).
      
      **지침**:
      - 'forecast'의 마지막 데이터 포인트는 반드시 오늘로부터 1주일 뒤의 날짜와 예상 가격이어야 합니다.
      - 모든 주가 데이터는 숫자(Number)로 제공하세요.
      - 한국어로 상세한 추천 사유와 리스크를 작성하세요.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ticker: { type: Type.STRING },
            companyName: { type: Type.STRING },
            currentPrice: { type: Type.STRING },
            rating: { type: Type.STRING, enum: ['Buy', 'Hold', 'Sell'] },
            recommendationReason: { type: Type.STRING },
            targetPrice: { type: Type.STRING },
            keyInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            sentimentScore: { type: Type.NUMBER },
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                },
                required: ['date', 'price']
              }
            },
            forecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                },
                required: ['date', 'price']
              }
            }
          },
          required: ['ticker', 'companyName', 'currentPrice', 'rating', 'recommendationReason', 'history', 'forecast']
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Stock Search Error:", error);
    return null;
  }
};
