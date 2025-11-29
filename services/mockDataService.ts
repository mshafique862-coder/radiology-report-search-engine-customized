import { Modality } from '../types';
import { TEMPLATES } from '../constants';

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const generateDate = (startYear: number, endYear: number) => {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
};

const FIRST_NAMES = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore"];

export interface RawReportStub {
  filename: string;
  text: string;
}

export const generateMockDataset = (count: number): RawReportStub[] => {
  const dataset: RawReportStub[] = [];

  for (let i = 0; i < count; i++) {
    // 1. Random Demographics
    const gender = Math.random() > 0.5 ? "Male" : "Female";
    const name = `${getRandomItem(FIRST_NAMES)} ${getRandomItem(LAST_NAMES)}`;
    const age = getRandomInt(18, 90);
    const date = generateDate(2020, 2025);
    const id = 10000 + i;

    // 2. Select Modality and Category Weighted
    // 40% CT, 30% MRI, 30% XRAY
    const modRoll = Math.random();
    let modality = Modality.CT;
    let templateGroup: any = TEMPLATES[Modality.CT];
    
    if (modRoll > 0.7) {
      modality = Modality.MRI;
      templateGroup = TEMPLATES[Modality.MRI];
    } else if (modRoll > 0.4) {
      modality = Modality.XRAY;
      templateGroup = TEMPLATES[Modality.XRAY];
    }

    // 3. Select Body Part / Disease
    // Flatten the categories
    const categories = [];
    if (modality === Modality.CT) {
      categories.push(TEMPLATES.CT.HEAD.NORMAL, TEMPLATES.CT.HEAD.STROKE, TEMPLATES.CT.HEAD.HEMORRHAGE);
      categories.push(TEMPLATES.CT.ABD.APPENDICITIS, TEMPLATES.CT.ABD.LIVER);
    } else if (modality === Modality.MRI) {
      categories.push(TEMPLATES.MRI.BRAIN.MS, TEMPLATES.MRI.BRAIN.TUMOR);
    } else {
      categories.push(TEMPLATES[Modality.XRAY].CHEST.PNEUMONIA, TEMPLATES[Modality.XRAY].CHEST.NORMAL);
    }
    
    const selectedTemplate = getRandomItem(categories);

    // 4. Assemble Text
    const history = getRandomItem(selectedTemplate.history);
    const finding = getRandomItem(selectedTemplate.findings);
    const conclusion = getRandomItem(selectedTemplate.conclusion);
    
    // Add noise/filler
    const reportText = `
    HOSPITAL SYSTEM - RADIOLOGY DEPARTMENT
    PATIENT: ${name}
    MRN: ${id}
    DOB: 01/01/${1900 + (124 - age)} (Age: ${age})
    GENDER: ${gender}
    EXAM DATE: ${date}
    
    CLINICAL HISTORY:
    ${history}
    
    TECHNIQUE:
    Standard protocol ${modality} scan was performed.
    
    FINDINGS:
    ${finding}
    Visualized osseous structures are intact. Soft tissues are unremarkable unless otherwise noted.
    
    CONCLUSION:
    ${conclusion}
    
    Electronically signed by: Dr. Radiologist
    `;

    dataset.push({
      filename: `Report_${date}_${id}.txt`,
      text: reportText
    });
  }

  return dataset.sort((a, b) => a.filename.localeCompare(b.filename));
};