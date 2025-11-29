export enum Modality {
  CT = 'CT',
  MRI = 'MRI',
  XRAY = 'X-RAY',
  ULTRASOUND = 'ULTRASOUND',
  UNKNOWN = 'UNKNOWN'
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  UNKNOWN = 'Unknown'
}

export interface ExtractedSections {
  clinicalHistory: string;
  findings: string;
  conclusion: string;
}

export interface StructuredReport {
  id: string;
  filename: string;
  originalText: string;
  deidentifiedText: string;
  reportDate: string; // ISO String
  modality: Modality;
  sections: ExtractedSections;
  pathologies: string[];
  patientAge: number | null;
  patientGender: Gender;
  isFlagged: boolean;
  sourceType?: 'manual' | 'mock' | 'folder';
}

export type ViewState = 'ingest' | 'dashboard' | 'search' | 'cohort';

// Global definition for the Mammoth library loaded via script tag
declare global {
  interface Window {
    mammoth: {
      extractRawText: (input: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string; messages: any[] }>;
    };
  }
}