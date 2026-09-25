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

/**
 * AI-powered explanation of the Weather & Transit Advisory in simple, friendly farmer language (Marathi/English)
 */
export async function explainTransitWeatherAdvisory(params: {
  crop: string;
  district: string;
  condition: string;
  temperatureC: number;
  precipitationRiskPct: number;
  advisoryText: string;
  language?: 'mr' | 'en';
}): Promise<{
  simpleExplanation: string;
  safetyScore: number;
  keyPoints: string[];
  recommendedAction: string;
}> {
  const { crop, district, condition, temperatureC, precipitationRiskPct, advisoryText, language = 'mr' } = params;
  const isMarathi = language === 'mr';
  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `You are a friendly, senior agricultural marketing and weather expert advising a rural Maharashtra farmer.
Explain the following weather and transport transit situation in VERY SIMPLE, CLEAR, RESPECTFUL ${isMarathi ? 'MARATHI (मराठी)' : 'ENGLISH'}.
Do not use complicated meteorological jargon like "precipitation", "relative humidity index", "adiabatic lapse".
Instead, use everyday words that an ordinary farmer understands: पाऊस, उन, हवामान, ताडपत्री, गाडी भरताना घ्यायची काळजी, शेतमाल खराब न होण्याची खात्री.

Context:
- Crop: ${crop}
- District: ${district}
- Weather Condition: ${condition}
- Temperature: ${temperatureC}°C
- Rain Risk: ${precipitationRiskPct}%
- Technical Advisory: "${advisoryText}"

Return a JSON object in this exact schema:
{
  "simpleExplanation": "2-3 short, clear sentences explaining the situation in simple ${isMarathi ? 'Marathi' : 'English'}",
  "safetyScore": number between 1 and 100 representing transit safety,
  "keyPoints": [
    "Point 1 (Weather & Spoilage impact in simple words)",
    "Point 2 (Truck/Transit precaution like tarpaulin or time of day)",
    "Point 3 (Direct benefit to farmer's pocket/quality)"
  ],
  "recommendedAction": "One clear actionable recommendation"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      if (parsed.simpleExplanation && parsed.keyPoints) {
        return parsed;
      }
    } catch (e) {
      console.warn('Gemini advisory explanation failed, falling back to deterministic explanation:', e);
    }
  }

  // High-Quality Marathi / English Deterministic Fallback
  const isRainRisk = precipitationRiskPct >= 30;
  const isHot = temperatureC >= 35;

  if (isMarathi) {
    if (isRainRisk) {
      return {
        simpleExplanation: `${district} भागात पावसाची शक्यता (${precipitationRiskPct}%) असल्याने शेतमाल भिजण्याचा धोका असू शकतो. माल सुरक्षित ठेवण्यासाठी काही साध्या काळजी घेणे आवश्यक आहे.`,
        safetyScore: 60,
        keyPoints: [
          `पावसामुळे ${crop} ओला झाल्यास बाजारात वजन घट किंवा दर कपातीचा धोका होतो.`,
          `गाडीत माल भरताना मजबूत वॉटरप्रूफ ताडपत्रीने दोन्ही बाजूंनी व्यवस्थित झाकून घ्या.`,
          `लांबच्या खुल्या बाजार समितीऐवजी जवळच्या बंदिस्त खरेदीदार किंवा गोदामाची निवड करा.`
        ],
        recommendedAction: `ताडपत्री सुरक्षित बांधून थेट खरेदीदाराकडे किंवा जवळच्या शेतकरी कंपनीकडे माल पाठवा.`
      };
    } else {
      return {
        simpleExplanation: `${district} मध्ये हवामान पूर्णपणे स्वच्छ आणि कोरडे आहे (${temperatureC}°C). पाऊस पडण्याची शक्यता फक्त ${precipitationRiskPct}% असून शेतमाल वाहतुकीसाठी हा अतिशय सुरक्षित काळ आहे.`,
        safetyScore: 95,
        keyPoints: [
          `हवामान अनुकूल असल्याने ${crop} शेतमाल खराब होण्याचा किंवा ओलावा वाढण्याचा कोणताही धोका नाही.`,
          `${isHot ? 'दुपारच्या उन्हाऐवजी सकाळच्या किंवा संध्याकाळच्या थंड वेळेत माल वाहतूक करणे योग्य ठरेल.' : 'तापमान सामान्य असल्याने गाडी वेळेवर पोहोचून मालाची उत्तम प्रत टिकून राहील.'}`,
          `काट्यावर किंवा गेटवर प्रत खालावल्याचे कारण दाखवून कोणीही भाव पाडू शकणार नाही.`
        ],
        recommendedAction: `आजच सुरक्षितपणे थेट खरेदीदार किंवा बाजार समितीत माल पाठवून उत्तम नफा मिळवा.`
      };
    }
  } else {
    return {
      simpleExplanation: `Weather in ${district} is currently ${condition} (${temperatureC}°C) with ${precipitationRiskPct}% rain probability. Transit conditions are favorable for ${crop}.`,
      safetyScore: isRainRisk ? 65 : 92,
      keyPoints: [
        `Zero moisture spoilage risk for ${crop} under current ambient conditions.`,
        `Direct transit minimizes handling losses and weight shrinkage.`,
        `Pre-dispatch grade is preserved fully from farmgate to buyer weighbridge.`
      ],
      recommendedAction: `Dispatch immediately to capture top net realization without delays.`
    };
  }
}

