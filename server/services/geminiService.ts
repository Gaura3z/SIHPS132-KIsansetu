import { GoogleGenAI } from '@google/genai';
import { FarmerAssistantExtraction, ProduceCrop } from '../../src/types.js';

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

/**
 * Deterministic Regex/Keyword Fallback Parser
 * Operates when Gemini API key is unset, rate-limited, or network fails.
 * Understands both Marathi (मराठी) and English phrases.
 */
export function parseIntentWithFallback(text: string): FarmerAssistantExtraction {
  const lower = text.toLowerCase();
  let crop: ProduceCrop | undefined = undefined;
  let quantity: number | undefined = undefined;
  let district: string | undefined = undefined;
  let timeWindowDays: number | undefined = undefined;
  let requiresStorage: boolean | undefined = undefined;

  // Crop detection (Marathi & English)
  if (lower.includes('कांदा') || lower.includes('onion') || lower.includes('kanda')) {
    crop = 'Onion';
  } else if (lower.includes('टोमॅटो') || lower.includes('tomato') || lower.includes('tamatar')) {
    crop = 'Tomato';
  } else if (lower.includes('सोयाबीन') || lower.includes('soybean') || lower.includes('soyabean')) {
    crop = 'Soybean';
  } else if (lower.includes('कापूस') || lower.includes('cotton') || lower.includes('kapas')) {
    crop = 'Cotton';
  } else if (lower.includes('डाळिंब') || lower.includes('pomegranate') || lower.includes('dalimb')) {
    crop = 'Pomegranate';
  } else if (lower.includes('गहू') || lower.includes('wheat') || lower.includes('gehu')) {
    crop = 'Wheat';
  } else if (lower.includes('हरभरा') || lower.includes('चना') || lower.includes('gram') || lower.includes('chana')) {
    crop = 'Gram/Chana';
  } else if (lower.includes('तूर') || lower.includes('tur') || lower.includes('arhar')) {
    crop = 'Tur/Arhar';
  }

  // Quantity detection (e.g. "50 quintal", "५० क्विंटल", "20 ton", "15 quintals", "5 qtl")
  // Marathi numerals conversion:
  const marathiNumMap: Record<string, string> = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
  };
  let normalizedText = text;
  for (const [m, e] of Object.entries(marathiNumMap)) {
    normalizedText = normalizedText.split(m).join(e);
  }

  const qtyMatch = normalizedText.match(/(\d+(?:\.\d+)?)\s*(?:क्विंटल|quintal|quintals|qtl|ton|टन|बोरी|bags)/i);
  if (qtyMatch) {
    let rawNum = parseFloat(qtyMatch[1]);
    if (normalizedText.toLowerCase().includes('ton') || normalizedText.includes('टन')) {
      rawNum = rawNum * 10; // 1 ton = 10 quintals
    }
    quantity = Math.round(rawNum);
  } else {
    // Just a naked number if accompanied by produce words
    const simpleNum = normalizedText.match(/(\d+)\s*(?:आहे|विकायचा|sell)/i);
    if (simpleNum) {
      quantity = parseInt(simpleNum[1], 10);
    }
  }

  // District detection (Maharashtra key agricultural districts)
  const districtList = ['Nashik', 'Pune', 'Latur', 'Jalgaon', 'Solapur', 'Amravati', 'Nagpur', 'Ahmednagar', 'Kolhapur', 'Beed'];
  const marathiDistricts: Record<string, string> = {
    'नाशिक': 'Nashik', 'दिंडोरी': 'Nashik', 'पुणे': 'Pune', 'लातूर': 'Latur',
    'जळगाव': 'Jalgaon', 'सोलापूर': 'Solapur', 'अमरावती': 'Amravati',
    'नागपूर': 'Nagpur', 'अहमदनगर': 'Ahmednagar', 'कोल्हापूर': 'Kolhapur',
  };

  for (const [mDist, eDist] of Object.entries(marathiDistricts)) {
    if (text.includes(mDist)) {
      district = eDist;
      break;
    }
  }
  if (!district) {
    for (const d of districtList) {
      if (lower.includes(d.toLowerCase())) {
        district = d;
        break;
      }
    }
  }

  // Time window detection (e.g. "पुढच्या ७ दिवसांत", "7 days", "next week")
  const daysMatch = normalizedText.match(/(\d+)\s*(?:दिवस|दिवसांत|days|day)/i);
  if (daysMatch) {
    timeWindowDays = parseInt(daysMatch[1], 10);
  } else if (lower.includes('week') || lower.includes('आठवडा')) {
    timeWindowDays = 7;
  } else if (lower.includes('today') || lower.includes('आज') || lower.includes('urgent')) {
    timeWindowDays = 1;
  }

  // Storage inquiry
  if (lower.includes('साठवणूक') || lower.includes('storage') || lower.includes('warehouse') || lower.includes('वखार') || lower.includes('cold storage')) {
    requiresStorage = true;
  }

  const missingFields: string[] = [];
  if (!crop) missingFields.push('crop');
  if (!quantity) missingFields.push('quantity');
  if (!district) missingFields.push('district');

  let clarificationQuestion: string | undefined = undefined;
  if (!crop) {
    clarificationQuestion = 'तुम्हाला कोणता शेतमाल विकायचा आहे? (उदा. कांदा, सोयाबीन, टोमॅटो) / Which crop produce do you wish to sell?';
  } else if (!quantity) {
    clarificationQuestion = `तुमच्याकडे ${crop} किती क्विंटल उपलब्ध आहे? / How many quintals of ${crop} do you have?`;
  } else if (!district) {
    clarificationQuestion = 'तुमचा जिल्हा / तालुका कोणता आहे? (उदा. नाशिक, पुणे, लातूर) / In which district/taluka is your produce located?';
  }

  return {
    crop,
    quantityQuintals: quantity,
    district,
    timeWindowDays: timeWindowDays || 7,
    requiresStorage,
    missingFields,
    intent: 'SELL_PRODUCE',
    clarificationQuestion,
    isReadyForPipeline: missingFields.length === 0,
    usedFallbackParser: true,
  };
}

/**
 * Server-side Gemini Natural Language Extraction & Conversational Assistant
 * Strictly abides by:
 * - AI UNDERSTANDS LANGUAGE. DETERMINISTIC SERVICES DECIDE RESULTS.
 * - Gemini extracts structured parameters (crop, quantity, district, timeframe, storage).
 * - Gemini identifies missing fields and asks ONLY what is missing.
 * - Gemini NEVER invents prices, buyers, routes, or recommendations.
 */
export async function processFarmerQueryWithGemini(
  queryText: string,
  existingState?: Partial<FarmerAssistantExtraction>
): Promise<FarmerAssistantExtraction> {
  const ai = getGeminiClient();

  if (!ai) {
    // Graceful deterministic regex fallback if GEMINI_API_KEY is not configured
    return parseIntentWithFallback(queryText);
  }

  try {
    const prompt = `You are KisanSetu's Natural Language Extraction Engine for Maharashtra farmers.
You understand Marathi (मराठी) and English agricultural dialogue.

CRITICAL INSTRUCTIONS:
1. Extract structured fields from the user's input:
   - crop: One of ["Onion", "Tomato", "Soybean", "Cotton", "Pomegranate", "Wheat", "Gram/Chana", "Tur/Arhar"] or null if not mentioned.
   - quantityQuintals: Numeric quantity in quintals (convert tons to quintals: 1 ton = 10 quintals). null if unknown.
   - district: Maharashtra district name (e.g. Nashik, Pune, Latur, Solapur, Jalgaon, Ahmednagar) or null.
   - timeWindowDays: Selling deadline in days (e.g. 7 days, 3 days, 14 days). Default to 7 if implied or null.
   - requiresStorage: boolean if user asked about storage/holding/chawl/warehouse.
   - intent: One of ["SELL_PRODUCE", "PRICE_INQUIRY", "STORAGE_INQUIRY", "BUYER_SEARCH", "GENERAL_HELP"].

2. Ask ONLY for missing information. If crop is already known, do NOT ask for crop. If quantity is known, do NOT ask for quantity.
3. Respond ONLY with a valid JSON object strictly matching this schema:
{
  "crop": string | null,
  "quantityQuintals": number | null,
  "district": string | null,
  "timeWindowDays": number | null,
  "requiresStorage": boolean | null,
  "missingFields": string[],
  "intent": string,
  "clarificationQuestion": string | null,
  "isReadyForPipeline": boolean
}

User's prior context: ${JSON.stringify(existingState || {})}
User's message: "${queryText}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const outputText = response.text?.trim() || '';
    const parsed = JSON.parse(outputText);

    // Merge with existing state if user answered a clarification
    const finalCrop = parsed.crop || existingState?.crop;
    const finalQuantity = parsed.quantityQuintals || existingState?.quantityQuintals;
    const finalDistrict = parsed.district || existingState?.district;
    const finalDays = parsed.timeWindowDays || existingState?.timeWindowDays || 7;
    const finalStorage = parsed.requiresStorage ?? existingState?.requiresStorage ?? false;

    const missingFields: string[] = [];
    if (!finalCrop) missingFields.push('crop');
    if (!finalQuantity) missingFields.push('quantity');
    if (!finalDistrict) missingFields.push('district');

    let clarificationQuestion = parsed.clarificationQuestion;
    if (missingFields.length > 0 && !clarificationQuestion) {
      if (!finalCrop) {
        clarificationQuestion = 'तुम्हाला कोणता शेतमाल विकायचा आहे? (उदा. कांदा, सोयाबीन, टोमॅटो) / Which crop do you want to sell?';
      } else if (!finalQuantity) {
        clarificationQuestion = `तुमच्याकडे किती क्विंटल ${finalCrop} उपलब्ध आहे? / How many quintals do you have?`;
      } else if (!finalDistrict) {
        clarificationQuestion = 'तुमचा शेतमाल कोणत्या जिल्ह्यात / तालुक्यात आहे? / Which district is your produce located in?';
      }
    }

    return {
      crop: finalCrop,
      quantityQuintals: finalQuantity,
      district: finalDistrict,
      timeWindowDays: finalDays,
      requiresStorage: finalStorage,
      missingFields,
      intent: parsed.intent || 'SELL_PRODUCE',
      clarificationQuestion: missingFields.length === 0 ? undefined : clarificationQuestion,
      isReadyForPipeline: missingFields.length === 0,
      usedFallbackParser: false,
    };
  } catch (error) {
    // If Gemini encounters any network or parsing error, seamlessly engage deterministic fallback
    return parseIntentWithFallback(queryText);
  }
}
