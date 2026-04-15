import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchBenefits(query: string, region?: string): Promise<SearchResult> {
  const regionContext = region ? ` в регионе: ${region}` : " на федеральном уровне и по всей России";
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Найди максимально подробную и актуальную информацию о льготах в РФ на 2026 год по запросу: "${query}"${regionContext}. 
    Обязательно включи информацию для всех категорий: семьи с детьми, пенсионеры, инвалиды, ветераны, многодетные семьи, студенты, работники.
    Если указан регион, обязательно найди специфические региональные выплаты и льготы, действующие именно там.
    Верни ответ в формате JSON, содержащий массив объектов льгот (benefits) и краткое резюме (summary).
    Каждая льгота ДОЛЖНА иметь: 
    - title (название)
    - category (одна из: families, pensioners, disabled, veterans, students, housing, medical, labor, other)
    - description (полное описание)
    - eligibility (массив условий получения)
    - amount (размер выплаты или суть льготы)
    - howToApply (как получить)
    - documents (массив необходимых документов)
    - legalReference (ссылка на постановление, закон или нормативный акт)
    - validUntil (срок действия или периодичность)
    
    Используй поиск Google для проверки актуальности на 2026 год.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          benefits: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                eligibility: { type: Type.ARRAY, items: { type: Type.STRING } },
                amount: { type: Type.STRING },
                howToApply: { type: Type.STRING },
                documents: { type: Type.ARRAY, items: { type: Type.STRING } },
                legalReference: { type: Type.STRING },
                validUntil: { type: Type.STRING }
              },
              required: ["title", "category", "description", "eligibility", "howToApply", "documents", "legalReference", "validUntil"]
            }
          }
        },
        required: ["summary", "benefits"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text);
    return {
      summary: data.summary,
      benefits: data.benefits.map((b: any, index: number) => ({
        ...b,
        id: `benefit-${index}-${Date.now()}`
      }))
    };
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Не удалось получить данные о льготах. Попробуйте позже.");
  }
}

export async function getGeneralBenefits(): Promise<SearchResult> {
  return searchBenefits("основные социальные льготы и выплаты в России в 2026 году");
}
