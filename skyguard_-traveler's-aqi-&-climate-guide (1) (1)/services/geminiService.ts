
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { CityEnvironment, AqiData, WeatherInfo, HistoricalDataPoint, TravelAdvice } from "../types";

/**
 * Utility for exponential backoff retries
 */
const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    const isRetryable = error?.status === 429 || (error?.status >= 500 && error?.status < 600);
    if (retries > 0 && isRetryable) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

/**
 * Generates a minimalist line-art doodle of a landmark.
 */
export const generateLandmarkDoodle = async (landmark: string, city: string): Promise<string | null> => {
  return withRetry(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: `A very minimalist, elegant single-line art doodle of the ${landmark} in ${city}. Black lines on a pure white background. Minimal detail, clean, sophisticated architectural sketch. High contrast, no shading, no text, no colors.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          },
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Doodle generation failed:", error);
      return null;
    }
  });
};

export interface CoreEnvironment {
  city: string;
  country: string;
  landmark: string;
  aqi: AqiData;
  weather: WeatherInfo;
  history: HistoricalDataPoint[];
  sources: { title: string; uri: string }[];
  sourceUrl?: string;
}

export const fetchCoreEnvironment = async (location: string): Promise<CoreEnvironment> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `CRITICAL: You MUST provide the EXACT real-time AQI data for ${location} as shown on https://www.aqi.in/in. 
      Do not use any other source for the AQI value. 
      Also get specific pollutant levels, current weather, and predicted AQI/weather for exactly four periods of the day (Morning, Afternoon, Evening, Night) for ${location}. 
      Additionally, find the daily average AQI and daily average temperature for each of the last 7 days in ${location}. 
      Identify the most iconic architectural landmark for this city.
      
      You MUST use the search tool to find the SPECIFIC URL for this city on aqi.in (e.g., https://www.aqi.in/in/dashboard/india/maharashtra/mumbai).
      
      Structure the response as JSON.`,
      config: {
        tools: [{ googleSearch: {} }, { urlContext: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            city: { type: Type.STRING },
            country: { type: Type.STRING },
            landmark: { type: Type.STRING },
            sourceUrl: { type: Type.STRING, description: "The specific URL for this city on aqi.in" },
            aqi: {
              type: Type.OBJECT,
              properties: {
                aqiValue: { type: Type.NUMBER },
                level: { type: Type.STRING },
                dominantPollutant: { type: Type.STRING },
                pollutants: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      value: { type: Type.NUMBER },
                      unit: { type: Type.STRING },
                      status: { type: Type.STRING },
                      description: { type: Type.STRING }
                    },
                    required: ["name", "value", "unit", "status", "description"]
                  }
                },
                forecast: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      time: { type: Type.STRING, enum: ['Morning', 'Afternoon', 'Evening', 'Night'] },
                      value: { type: Type.NUMBER },
                      level: { type: Type.STRING },
                      temp: { type: Type.NUMBER },
                      condition: { type: Type.STRING }
                    },
                    required: ["time", "value", "level", "temp", "condition"]
                  }
                },
                description: { type: Type.STRING }
              },
              required: ["aqiValue", "level", "pollutants", "forecast", "description"]
            },
            weather: {
              type: Type.OBJECT,
              properties: {
                temp: { type: Type.NUMBER },
                condition: { type: Type.STRING },
                humidity: { type: Type.NUMBER },
                visibility: { type: Type.STRING },
                uvIndex: { type: Type.NUMBER }
              },
              required: ["temp", "condition", "humidity", "uvIndex"]
            },
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  aqi: { type: Type.NUMBER },
                  temp: { type: Type.NUMBER }
                },
                required: ["date", "aqi", "temp"]
              }
            }
          },
          required: ["city", "country", "landmark", "sourceUrl", "aqi", "weather", "history"]
        }
      },
    });

    const structuredData = JSON.parse(response.text.trim());

    // Enhanced source extraction
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources = (groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title || chunk.maps?.title || 'Source',
        uri: chunk.web?.uri || chunk.maps?.uri || ''
      }))
      .filter(source => source.uri);

    const sourceUrl = structuredData.sourceUrl || sources.find(s => s.uri.includes('aqi.in'))?.uri || 'https://www.aqi.in/in';

    // Always ensure aqi.in is in the sources as requested
    if (!sources.find(s => s.uri.includes('aqi.in'))) {
      sources.unshift({
        title: `AQI.in - Real-time Air Quality in ${location}`,
        uri: sourceUrl
      });
    }

    return { ...structuredData, sources, sourceUrl };
  });
};

export const fetchTravelAdvice = async (location: string, aqi: number, weather: string): Promise<{ advice: TravelAdvice; sources: { title: string; uri: string }[] }> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide travel advice for ${location} given an AQI of ${aqi} and weather condition "${weather}".
      Suggest 3 specific local places or activities, providing a valid FontAwesome 6 icon class name (e.g., 'fa-landmark', 'fa-tree', 'fa-museum', 'fa-umbrella-beach') for each.
      Use the search tool to find real-time recommendations for this city.
      Structure the response as JSON.`,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            essentialGear: { type: Type.ARRAY, items: { type: Type.STRING } },
            healthPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
            clothingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            travelSummary: { type: Type.STRING },
            destinationTips: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['Outdoor', 'Indoor', 'Cultural', 'Relaxation'] },
                  reason: { type: Type.STRING },
                  icon: { type: Type.STRING }
                },
                required: ["name", "type", "reason", "icon"]
              }
            }
          },
          required: ["essentialGear", "healthPrecautions", "clothingSuggestions", "travelSummary", "destinationTips"]
        }
      },
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources = (groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title || chunk.maps?.title || 'Source',
        uri: chunk.web?.uri || chunk.maps?.uri || ''
      }))
      .filter(source => source.uri);

    return { advice: JSON.parse(response.text.trim()), sources };
  });
};

export const fetchCityEnvironment = async (location: string): Promise<CityEnvironment> => {
  const core = await fetchCoreEnvironment(location);
  const { advice, sources: adviceSources } = await fetchTravelAdvice(location, core.aqi.aqiValue, core.weather.condition);
  
  // Merge unique sources
  const allSources = [...core.sources];
  adviceSources.forEach(as => {
    if (!allSources.find(s => s.uri === as.uri)) {
      allSources.push(as);
    }
  });

  return { ...core, advice, sources: allSources };
};

export const getReverseGeocode = async (lat: number, lng: number): Promise<string> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `What is the nearest major city and country for: lat ${lat}, lng ${lng}? Respond "City, Country".`,
    });
    return response.text.trim();
  });
};

export const getCitySuggestions = async (input: string): Promise<string[]> => {
  if (input.length < 2) return [];
  return withRetry(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `List up to 5 major global cities that start with or contain "${input}". 
        Each entry MUST be in the format "City, Country". 
        Prioritize well-known cities. 
        Return a JSON array of strings only.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      return [];
    }
  });
};
