import { StructuredReport, Modality, Gender, ExtractedSections } from '../types';
import { MODALITY_KEYWORDS, PATHOLOGY_KEYWORDS, SECTION_PATTERNS, NEGATION_TERMS } from '../constants';

// UUID generator replacement
const generateId = () => Math.random().toString(36).substr(2, 9);

/**
 * Simulates Python regex substitution for de-identification
 */
const deidentifyText = (text: string): string => {
  let cleanText = text;
  // Regex to remove common name patterns (Very basic for demo)
  cleanText = cleanText.replace(/(?:Mr\.|Mrs\.|Ms\.|Dr\.)\s+[A-Za-z]+/gi, '[NAME_REDACTED]');
  cleanText = cleanText.replace(/Patient Name:\s*[A-Za-z\s]+/gi, 'Patient Name: [REDACTED]');
  cleanText = cleanText.replace(/PATIENT:\s*[A-Za-z\s]+/gi, 'PATIENT: [REDACTED]');
  cleanText = cleanText.replace(/(?:MRN|ID):\s*\d+/gi, '[MRN: REDACTED]');
  return cleanText;
};

/**
 * Python-docx equivalent: Separates sections based on headers
 */
const extractSections = (text: string): ExtractedSections => {
  const lowerText = text.toLowerCase();
  
  // Find indices
  const historyMatch = text.match(SECTION_PATTERNS.HISTORY);
  const findingsMatch = text.match(SECTION_PATTERNS.FINDINGS);
  const conclusionMatch = text.match(SECTION_PATTERNS.CONCLUSION);

  const historyIdx = historyMatch?.index ?? -1;
  const findingsIdx = findingsMatch?.index ?? -1;
  const conclusionIdx = conclusionMatch?.index ?? -1;

  let clinicalHistory = '';
  let findings = '';
  let conclusion = '';

  // Logic to slice text between headers
  if (historyIdx !== -1) {
    const end = (findingsIdx > historyIdx) ? findingsIdx : (conclusionIdx > historyIdx ? conclusionIdx : text.length);
    clinicalHistory = text.substring(historyIdx + (historyMatch?.[0].length || 0), end).trim();
  }

  if (findingsIdx !== -1) {
    const end = (conclusionIdx > findingsIdx) ? conclusionIdx : text.length;
    findings = text.substring(findingsIdx + (findingsMatch?.[0].length || 0), end).trim();
  }

  if (conclusionIdx !== -1) {
    conclusion = text.substring(conclusionIdx + (conclusionMatch?.[0].length || 0)).trim();
  }

  return { clinicalHistory, findings, conclusion };
};

/**
 * Modality Detection Logic
 */
const detectModality = (text: string): Modality => {
  const lower = text.toLowerCase();
  
  // check MRI first (specific sequences)
  if (MODALITY_KEYWORDS[Modality.MRI].some(k => lower.includes(k))) return Modality.MRI;
  // check CT (HU, etc)
  if (MODALITY_KEYWORDS[Modality.CT].some(k => lower.includes(k))) return Modality.CT;
  
  if (lower.includes('ultrasound') || lower.includes('doppler')) return Modality.ULTRASOUND;
  if (lower.includes('x-ray') || lower.includes('radiograph') || lower.includes('cxr')) return Modality.XRAY;

  return Modality.UNKNOWN;
};

/**
 * NLP Entity Recognition (Keyword based with Negation Detection)
 */
const extractPathologies = (text: string): string[] => {
  const found: string[] = [];
  const lower = text.toLowerCase();
  
  PATHOLOGY_KEYWORDS.forEach(kw => {
    // Basic Negation Logic:
    // Look for the keyword index, then check the preceding 4 words for a negation term.
    let searchStartIndex = 0;
    let index = lower.indexOf(kw, searchStartIndex);
    
    while (index !== -1) {
      // Get context before the match (approx 30 chars)
      const startContext = Math.max(0, index - 30);
      const contextPhrase = lower.substring(startContext, index);
      
      const isNegated = NEGATION_TERMS.some(neg => {
        // Simple regex to check if negation word is in the immediate preceding context
        return new RegExp(`\\b${neg}\\b`).test(contextPhrase);
      });

      if (!isNegated && !found.includes(kw)) {
        found.push(kw);
      }
      
      searchStartIndex = index + kw.length;
      index = lower.indexOf(kw, searchStartIndex);
    }
  });
  return found;
};

/**
 * Metadata Extraction (Age, Gender, Date)
 */
const extractMetadata = (text: string) => {
  // Mock logic - in a real regex we'd be more robust
  const ageMatch = text.match(/AGE:\s*(\d+)/i) || text.match(/(\d+)\s*years old/i) || text.match(/\(Age:\s*(\d+)\)/i);
  const age = ageMatch ? parseInt(ageMatch[1]) : null;

  const genderMatch = text.match(/GENDER:\s*(male|female)/i) || text.match(/\b(male|female|man|woman)\b/i);
  let gender = Gender.UNKNOWN;
  if (genderMatch) {
    const g = genderMatch[1] || genderMatch[0];
    gender = (g.toLowerCase().startsWith('m')) ? Gender.MALE : Gender.FEMALE;
  }

  // Find a date
  const dateMatch = text.match(/\d{4}-\d{2}-\d{2}/);
  const date = dateMatch ? dateMatch[0] : new Date().toISOString().split('T')[0];

  return { age, gender, date };
};

interface ProcessingOverrides {
  date?: string;
  folderDiagnosis?: string;
  sourceType?: 'manual' | 'mock' | 'folder';
}

/**
 * Main Pipeline Function
 * Now supports external overrides from folder structure
 */
export const processReport = (filename: string, rawText: string, overrides?: ProcessingOverrides): StructuredReport => {
  const deidentified = deidentifyText(rawText);
  const sections = extractSections(deidentified);
  const modality = detectModality(deidentified);
  const pathologies = extractPathologies(deidentified);
  const meta = extractMetadata(rawText); 

  // Merge overrides
  if (overrides?.folderDiagnosis) {
    // Add folder name as pathology if not already present
    // Clean up folder name (remove underscores etc)
    const cleanDiag = overrides.folderDiagnosis.replace(/_/g, ' ');
    if (!pathologies.includes(cleanDiag.toLowerCase())) {
      pathologies.push(cleanDiag); // Keep case or lowercase depending on preference
    }
  }

  const finalDate = overrides?.date ? overrides.date : meta.date;

  return {
    id: generateId(),
    filename,
    originalText: rawText,
    deidentifiedText: deidentified,
    reportDate: finalDate,
    modality,
    sections,
    pathologies,
    patientAge: meta.age,
    patientGender: meta.gender,
    isFlagged: false,
    sourceType: overrides?.sourceType || 'manual'
  };
};