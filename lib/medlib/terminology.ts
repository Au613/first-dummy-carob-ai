export type ConceptType = "condition" | "medication" | "lab" | "finding" | "procedure";

export type Concept = {
  id: string;              // your internal id
  type: ConceptType;
  preferred: string;       // canonical display name
  synonyms: string[];      // surface forms you expect in text
};

export const concepts: Concept[] = [
  {
    id: "cond_sepsis",
    type: "condition",
    preferred: "Sepsis",
    synonyms: ["sepsis", "septic", "septic shock"],
  },
  {
    id: "cond_pna",
    type: "condition",
    preferred: "Community-acquired pneumonia",
    synonyms: ["pneumonia", "cap", "community acquired pneumonia", "lower lobe opacity"],
  },
  {
    id: "cond_aki",
    type: "condition",
    preferred: "Acute kidney injury",
    synonyms: ["aki", "acute kidney injury", "renal injury", "kidney injury", "creatinine up"],
  },
  {
    id: "med_metformin",
    type: "medication",
    preferred: "Metformin",
    synonyms: ["metformin", "glucophage"],
  },
  {
    id: "med_lisinopril",
    type: "medication",
    preferred: "Lisinopril",
    synonyms: ["lisinopril", "ace inhibitor", "acei"],
  },
  {
    id: "lab_lactate",
    type: "lab",
    preferred: "Lactate",
    synonyms: ["lactate", "lactic acid"],
  },
  {
    id: "finding_hypotension",
    type: "finding",
    preferred: "Hypotension",
    synonyms: ["hypotension", "low blood pressure", "bp low", "map low", "86/54"],
  },
];
