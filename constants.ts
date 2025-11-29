import { Modality } from './types';

// Modality Keywords for detection logic
export const MODALITY_KEYWORDS: Record<Modality, string[]> = {
  [Modality.CT]: ['ct', 'computed tomography', 'hounsfield', 'attenuation', 'contrast', 'axial images'],
  [Modality.MRI]: ['mri', 'magnetic resonance', 't1', 't2', 'flair', 'diffusion', 'adc map', 'signal intensity'],
  [Modality.XRAY]: ['x-ray', 'radiograph', 'view', 'opacity', 'cxr'],
  [Modality.ULTRASOUND]: ['ultrasound', 'sonography', 'echogenicity', 'doppler'],
  [Modality.UNKNOWN]: []
};

// Pathology keywords for basic NER
export const PATHOLOGY_KEYWORDS = [
  'glioblastoma', 'infarct', 'ischemia', 'hemorrhage', 'fracture', 
  'pneumonia', 'metastasis', 'lesion', 'mass', 'tumor', 'appendicitis', 
  'diverticulitis', 'cirrhosis', 'fatty liver', 'steatosis', 'demyelination',
  'multiple sclerosis', 'aneurysm', 'pleural effusion', 'cardiomegaly'
];

export const NEGATION_TERMS = [
  'no', 'not', 'negative', 'absent', 'without', 'free of', 'ruled out', 'unremarkable'
];

// Regex patterns for section splitting
export const SECTION_PATTERNS = {
  HISTORY: /(?:clinical history|history|indication|reason for exam|clinical information):/i,
  FINDINGS: /(?:findings|technique|procedure|examination):/i,
  CONCLUSION: /(?:conclusion|impression|summary|opinion|diagnosis):/i
};

// --- PROCEDURAL GENERATION TEMPLATES ---

export const TEMPLATES = {
  [Modality.CT]: {
    HEAD: {
      NORMAL: {
        history: ["Headache.", "Minor trauma.", "Dizziness."],
        findings: ["The ventricles and sulci are normal in size and configuration. No intracranial hemorrhage, mass effect, or midline shift. Gray-white matter differentiation is preserved.", "No acute abnormality."],
        conclusion: ["No acute intracranial abnormality.", "Normal CT Head."]
      },
      STROKE: {
        history: ["Left sided weakness.", "Slurred speech, rule out stroke.", "Acute onset confusion."],
        findings: ["There is a hypoattenuating area in the right MCA territory involving the insular ribbon. Loss of gray-white matter differentiation.", "Hyperdense MCA sign visible."],
        conclusion: ["Acute right MCA territory infarct.", "Findings consistent with acute ischemia."]
      },
      HEMORRHAGE: {
        history: ["Worst headache of life.", "Found down.", "Trauma."],
        findings: ["Hyperdense fluid collection noted in the suprasellar cistern and sylvian fissures.", "Midline shift of 5mm to the left."],
        conclusion: ["Subarachnoid hemorrhage.", "Intraparenchymal hemorrhage with mass effect."]
      }
    },
    ABD: {
      APPENDICITIS: {
        history: ["RLQ pain.", "Fever and nausea."],
        findings: ["The appendix is dilated measuring 13mm with surrounding fat stranding. An appendicolith is present.", "No free air."],
        conclusion: ["Acute appendicitis.", "Compatible with appendicitis."]
      },
      LIVER: {
        history: ["Elevated LFTs.", "Abdominal pain."],
        findings: ["The liver is enlarged with diffuse low attenuation consistent with fatty infiltration.", "No focal lesions."],
        conclusion: ["Hepatic steatosis.", "Fatty liver disease."]
      }
    }
  },
  [Modality.MRI]: {
    BRAIN: {
      MS: {
        history: ["Visual disturbances.", "Numbness in fingers.", "History of MS."],
        findings: ["Multiple ovoid T2/FLAIR hyperintensities in the periventricular and juxtacortical white matter.", "Dawson's fingers appearance noted."],
        conclusion: ["Findings consistent with demyelinating disease (Multiple Sclerosis).", "High burden of T2 lesions."]
      },
      TUMOR: {
        history: ["Seizures.", "Chronic headache worsening."],
        findings: ["Large heterogeneously enhancing mass in the left frontal lobe with surrounding edema and mass effect.", "Restricted diffusion in the cellular component."],
        conclusion: ["Suspicious for high-grade glioma (e.g., Glioblastoma).", "Intracranial mass lesion."]
      }
    }
  },
  [Modality.XRAY]: {
    CHEST: {
      PNEUMONIA: {
        history: ["Cough and fever.", "Shortness of breath."],
        findings: ["Right lower lobe consolidation with air bronchograms.", "No pleural effusion."],
        conclusion: ["Right lower lobe pneumonia.", "Airspace disease consistent with infection."]
      },
      NORMAL: {
        history: ["Pre-op screening.", "Chest pain."],
        findings: ["Lungs are clear. Heart size is normal. No pneumothorax.", "Costophrenic angles are sharp."],
        conclusion: ["No acute cardiopulmonary process.", "Normal chest radiograph."]
      }
    }
  }
};
