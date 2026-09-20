import { ProduceCrop } from '../types.js';

export interface CropVarietyInfo {
  crop: ProduceCrop;
  localNameMr: string;
  varieties: {
    id: string;
    name: string;
    nameMr: string;
    description: string;
    shelfLifeDays: number;
    recommendedMoisture: number;
  }[];
  benchmarkPricePerQtl: number;
  gradeStandards: string[];
}

export const CROP_VARIETIES_CATALOG: Record<ProduceCrop, CropVarietyInfo> = {
  Pomegranate: {
    crop: 'Pomegranate',
    localNameMr: 'डाळिंब',
    benchmarkPricePerQtl: 7800,
    gradeStandards: ['Grade A (Export / 250g+)', 'Grade B (Domestic Table / 180-250g)', 'Grade C (Juice / Processing)'],
    varieties: [
      {
        id: 'bhagwa',
        name: 'Bhagwa (Sindhuri / Kesar Red)',
        nameMr: 'भगवा (सिंदुरी / केशर लाल)',
        description: 'Glossy red arils, thick skin, high keeping quality, preferred for European and Gulf export.',
        shelfLifeDays: 30,
        recommendedMoisture: 12.0,
      },
      {
        id: 'arakta',
        name: 'Arakta (Phule Arakta)',
        nameMr: 'आरक्ता (फुले आरक्ता)',
        description: 'Deep red seeds, sweet-tangy taste, high fruit yield, excellent for domestic processing.',
        shelfLifeDays: 20,
        recommendedMoisture: 12.5,
      },
      {
        id: 'ganesh',
        name: 'Ganesh (Maharashtra Pioneer)',
        nameMr: 'गणेश (मऊ दाणेदार)',
        description: 'Soft-seeded, pinkish-yellow rind, sweet arils, very popular in western Maharashtra.',
        shelfLifeDays: 18,
        recommendedMoisture: 13.0,
      },
      {
        id: 'ruby',
        name: 'Ruby (Hybrid Red)',
        nameMr: 'रुबी (हायब्रिड)',
        description: 'Uniform reddish-brown rind, rich antioxidant arils with great transport resilience.',
        shelfLifeDays: 25,
        recommendedMoisture: 12.0,
      },
      {
        id: 'mridula',
        name: 'Mridula',
        nameMr: 'मृदुला',
        description: 'Soft seed coat, bright dark-red juice, ideal for fresh consumption and premium supermarkets.',
        shelfLifeDays: 22,
        recommendedMoisture: 12.5,
      },
    ],
  },
  Onion: {
    crop: 'Onion',
    localNameMr: 'कांदा',
    benchmarkPricePerQtl: 2350,
    gradeStandards: ['Grade A (FAQ High / 55mm+)', 'Grade B (FAQ Medium / 45-55mm)', 'Grade C (Gulti / Local Mix)'],
    varieties: [
      {
        id: 'red-pol-gavran',
        name: 'Red Onion (Pol / Gavran)',
        nameMr: 'गावराण लाल कांदा (पोळ / उन्हाळी)',
        description: 'Deep red pungent bulbs, tight outer scales, ideal for Lasalgaon and Pimpalgaon mandis.',
        shelfLifeDays: 90,
        recommendedMoisture: 11.5,
      },
      {
        id: 'white-onion',
        name: 'White Onion (Phule Safed / Alibag)',
        nameMr: 'पांढरा कांदा (फुले पांढरा)',
        description: 'High TSS (Total Soluble Solids), dehydrated flakes and export grade white bulbs.',
        shelfLifeDays: 60,
        recommendedMoisture: 11.0,
      },
      {
        id: 'bhima-kiran',
        name: 'Bhima Kiran (Rabi Late)',
        nameMr: 'भीमा किरण (रब्बी उशिरा)',
        description: 'Light red globe shaped, exceptional storage life of 5-6 months without sprouting.',
        shelfLifeDays: 150,
        recommendedMoisture: 10.5,
      },
      {
        id: 'bhima-super',
        name: 'Bhima Super (Late Kharif)',
        nameMr: 'भीमा सुपर (खरीप/रांगडा)',
        description: 'Bright red attractive bulbs, high early harvest yield and low bolting tendency.',
        shelfLifeDays: 45,
        recommendedMoisture: 12.0,
      },
      {
        id: 'nashik-red',
        name: 'Nashik Red / N-53',
        nameMr: 'नाशिक एन-५३',
        description: 'Early Kharif scarlet red variety, high moisture, quick to market produce.',
        shelfLifeDays: 30,
        recommendedMoisture: 12.5,
      },
    ],
  },
  Soybean: {
    crop: 'Soybean',
    localNameMr: 'सोयाबीन',
    benchmarkPricePerQtl: 4892,
    gradeStandards: ['Grade A (FAQ Bold / Yellow Seed)', 'Grade B (Standard Commercial)', 'Grade C (High Foreign Matter)'],
    varieties: [
      {
        id: 'phule-sangam',
        name: 'Phule Sangam (KDS-726)',
        nameMr: 'फुले संगम (KDS-७२६)',
        description: 'Rust-resistant, heavy podder, high oil content (20.5%), top-selling seed in Maharashtra.',
        shelfLifeDays: 180,
        recommendedMoisture: 10.0,
      },
      {
        id: 'js-335',
        name: 'JS-335 (Jawahar)',
        nameMr: 'जे.एस.-३३५',
        description: 'Standard benchmark variety across Vidarbha & Marathwada with uniform yellow seeds.',
        shelfLifeDays: 180,
        recommendedMoisture: 10.0,
      },
      {
        id: 'js-9305',
        name: 'JS-9305 (Early Maturity)',
        nameMr: 'जे.एस.-९३०५ (लवकर येणारे)',
        description: 'Short duration (85-90 days), drought-tolerant, early mandi entry for highest rates.',
        shelfLifeDays: 180,
        recommendedMoisture: 9.5,
      },
      {
        id: 'phule-kimaya',
        name: 'Phule Kimaya (KDS-753)',
        nameMr: 'फुले किमया (KDS-७५३)',
        description: 'High branching, high protein and oil ratio, excellent seed shatter resistance.',
        shelfLifeDays: 180,
        recommendedMoisture: 10.0,
      },
      {
        id: 'macs-1407',
        name: 'MACS-1407',
        nameMr: 'मॅक्स-१४०७',
        description: 'High-yielding non-shattering pods developed for central and western Indian zones.',
        shelfLifeDays: 180,
        recommendedMoisture: 10.0,
      },
    ],
  },
  Cotton: {
    crop: 'Cotton',
    localNameMr: 'कापूस',
    benchmarkPricePerQtl: 7120,
    gradeStandards: ['Grade A (Extra Long Staple / Clean White)', 'Grade B (Medium Staple FAQ)', 'Grade C (Low Micronaire / Stained)'],
    varieties: [
      {
        id: 'bt-bollgard-2',
        name: 'BT Cotton (Bollgard II)',
        nameMr: 'बीटी कॉटन (बोलगार्ड २)',
        description: 'Long staple cotton fiber, high ginning outturn (36%), high domestic mill demand.',
        shelfLifeDays: 180,
        recommendedMoisture: 8.5,
      },
      {
        id: 'dch-32',
        name: 'DCH-32 (Extra Long Staple)',
        nameMr: 'डी.सी.एच.-३२ (लांब धागा)',
        description: 'Finest fiber quality, spinning count 70-80s, fetches top-tier export premium.',
        shelfLifeDays: 180,
        recommendedMoisture: 8.0,
      },
      {
        id: 'ajit-155',
        name: 'Ajit-155 (Hybrid)',
        nameMr: 'अजित-१५५ हायब्रिड',
        description: 'Heavy boll weight, storm-proof bolls, standard market preference in Khandesh & Marathwada.',
        shelfLifeDays: 180,
        recommendedMoisture: 8.5,
      },
      {
        id: 'shankar-6',
        name: 'Shankar-6 (Standard Benchmark)',
        nameMr: 'शंकर-६',
        description: 'Benchmark Indian export quality, staple length 28-29mm, reliable micronaire value.',
        shelfLifeDays: 180,
        recommendedMoisture: 8.5,
      },
    ],
  },
  Tomato: {
    crop: 'Tomato',
    localNameMr: 'टोमॅटो',
    benchmarkPricePerQtl: 1850,
    gradeStandards: ['Grade A (Firm Red / Table Grade)', 'Grade B (Semi-ripe Pink)', 'Grade C (Processing Pulp)'],
    varieties: [
      {
        id: 'abhinav',
        name: 'Abhinav (Seminis)',
        nameMr: 'अभिनव (सेमिनिस)',
        description: 'Square-round firm fruits, thick pericarp, excellent long-distance transport ability.',
        shelfLifeDays: 10,
        recommendedMoisture: 90.0,
      },
      {
        id: 'saaho-3251',
        name: 'Saaho-3251 (Syngenta)',
        nameMr: 'साहो-३२५१',
        description: 'Deep red color, TyLCV virus tolerant, high fruit firmness for inter-state trading.',
        shelfLifeDays: 12,
        recommendedMoisture: 90.0,
      },
      {
        id: 'us-440',
        name: 'US-440 (Nunhems)',
        nameMr: 'यू.एस.-४४०',
        description: 'Heavy yielding hybrid, uniform size, attractive glossy red skin.',
        shelfLifeDays: 10,
        recommendedMoisture: 90.0,
      },
      {
        id: 'pusa-ruby',
        name: 'Pusa Ruby (Early Table)',
        nameMr: 'पुसा रुबी',
        description: 'Early maturing, slightly flattish round, soft juicy flesh for local markets.',
        shelfLifeDays: 7,
        recommendedMoisture: 92.0,
      },
    ],
  },
  Wheat: {
    crop: 'Wheat',
    localNameMr: 'गहू',
    benchmarkPricePerQtl: 2425,
    gradeStandards: ['Grade A (Milling Sharbati / Bold Amber)', 'Grade B (Standard FAQ Wheat)', 'Grade C (Feed / Broken Grain)'],
    varieties: [
      {
        id: 'lokwan',
        name: 'Lokwan (Sharbati Golden)',
        nameMr: 'लोकवन (शरबती सुवर्ण)',
        description: 'Bold lustrous amber grains, high chapati making score, highest trading premium.',
        shelfLifeDays: 365,
        recommendedMoisture: 10.0,
      },
      {
        id: 'shriram-303',
        name: 'Shriram Super 303',
        nameMr: 'श्रीराम सुपर ३०३',
        description: 'Uniform grain size, high flour yield, strong gluten quality for bakeries.',
        shelfLifeDays: 365,
        recommendedMoisture: 10.0,
      },
      {
        id: 'phule-samadhan',
        name: 'Phule Samadhan (NIAW-1994)',
        nameMr: 'फुले समाधान',
        description: 'Drought-tolerant, high iron and zinc biofortified variety developed by MPKV Rahuri.',
        shelfLifeDays: 365,
        recommendedMoisture: 10.5,
      },
      {
        id: 'gw-496',
        name: 'GW-496',
        nameMr: 'जी.डब्ल्यू.-४९६',
        description: 'Semi-dwarf variety, responsive to irrigation, consistent bold grain weight.',
        shelfLifeDays: 365,
        recommendedMoisture: 10.0,
      },
    ],
  },
  'Gram/Chana': {
    crop: 'Gram/Chana',
    localNameMr: 'हरभरा / चणा',
    benchmarkPricePerQtl: 5440,
    gradeStandards: ['Grade A (Bold Desi / Dollar Kabuli)', 'Grade B (FAQ Commercial)', 'Grade C (Small Seed / Broken)'],
    varieties: [
      {
        id: 'vijay',
        name: 'Vijay (Phule G-81-1-1)',
        nameMr: 'विजय (MPKV)',
        description: 'Wilt resistant, medium brown seeds, benchmark standard variety in drought-prone areas.',
        shelfLifeDays: 240,
        recommendedMoisture: 9.5,
      },
      {
        id: 'digvijay',
        name: 'Digvijay',
        nameMr: 'दिग्विजय',
        description: 'Bold seeded desi gram with high test weight, preferred by dal mills.',
        shelfLifeDays: 240,
        recommendedMoisture: 9.5,
      },
      {
        id: 'jaki-9218',
        name: 'JAKI-9218 (Vidarbha Pioneer)',
        nameMr: 'जाकी-९२१८',
        description: 'Extensively cultivated in Vidarbha, high branch count, uniform seed color.',
        shelfLifeDays: 240,
        recommendedMoisture: 10.0,
      },
      {
        id: 'dollar-kabuli',
        name: 'Dollar Chana (Kabuli Extra Bold)',
        nameMr: 'डॉलर काबुली चणा',
        description: 'Large white seeds (40-45g / 100 seeds), commanding highest export prices.',
        shelfLifeDays: 240,
        recommendedMoisture: 9.0,
      },
    ],
  },
  'Tur/Arhar': {
    crop: 'Tur/Arhar',
    localNameMr: 'तूर / अरहर',
    benchmarkPricePerQtl: 7550,
    gradeStandards: ['Grade A (Clean White / Red Bold FAQ)', 'Grade B (Medium Commercial)', 'Grade C (Mixed / Shriveled)'],
    varieties: [
      {
        id: 'maruti-8863',
        name: 'Maruti (ICP-8863)',
        nameMr: 'मारुती (ICP-८८६३)',
        description: 'Wilt resistant, medium brown seeds, high recovery percentage in dal processing.',
        shelfLifeDays: 240,
        recommendedMoisture: 10.0,
      },
      {
        id: 'bdn-711',
        name: 'BDN-711 (White Tur)',
        nameMr: 'बदनापूर-७११ (पांढरी तूर)',
        description: 'Premium white seeded variety, sweet taste, high market rate in Latur and Akola mandis.',
        shelfLifeDays: 240,
        recommendedMoisture: 10.0,
      },
      {
        id: 'bsmr-736',
        name: 'BSMR-736 (Sterility Mosaic Resistant)',
        nameMr: 'BSMR-७३६',
        description: 'Red seeded, heavy branching, excellent tolerance to pod borer and mosaic virus.',
        shelfLifeDays: 240,
        recommendedMoisture: 10.0,
      },
      {
        id: 'asha-87119',
        name: 'Asha (ICPL-87119)',
        nameMr: 'आशा (ICPL-८७११९)',
        description: 'Bold red grains, long pods, widely adopted for intercropping with soybean and cotton.',
        shelfLifeDays: 240,
        recommendedMoisture: 10.0,
      },
    ],
  },
};

/**
 * Returns variety options for a given crop.
 */
export function getVarietiesForCrop(crop: ProduceCrop) {
  return CROP_VARIETIES_CATALOG[crop]?.varieties || [];
}

/**
 * Returns benchmark price for a crop.
 */
export function getBenchmarkPriceForCrop(crop: ProduceCrop): number {
  return CROP_VARIETIES_CATALOG[crop]?.benchmarkPricePerQtl || 2500;
}
