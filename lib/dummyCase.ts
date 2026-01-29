export type Speaker = "DrA" | "DrB";

export type ConversationTurn = {
  id: string;
  speaker: Speaker;
  text: string;
};

export const dummyPatient = {
  patientId: "PAT-001",
  age: 67,
  sex: "M",
  pmh: ["HTN", "T2DM", "CKD stage 3"],
  medsHome: ["lisinopril 20mg daily", "metformin 500mg BID"],
  allergies: ["penicillin (rash)"],
  presentation: "2 days fever, productive cough, dyspnea; hypotension in ED.",
  objective: {
    vitals: { tempC: 38.6, hr: 112, rr: 24, bp: "86/54", spo2: "90% RA" },
    labs: {
      wbc: 15.2,
      lactate: 3.1,
      creatinine: 2.1,
      baselineCreatinine: 1.5,
    },
    imaging: "CXR: right lower lobe opacity",
  },
};

export const dummyConversation: ConversationTurn[] = [
  {
    id: "t1",
    speaker: "DrA",
    text: "67M with fever, cough, hypotension. Concern for sepsis from pneumonia. Lactate 3.1.",
  },
  {
    id: "t2",
    speaker: "DrB",
    text: "Agree. CKD3 baseline Cr 1.5 now 2.1. Need fluids but cautious; start norepi if not responding.",
  },
  {
    id: "t3",
    speaker: "DrA",
    text: "Empiric antibiotics: ceftriaxone + azithro. Penicillin allergy is rash only, should be ok.",
  },
  {
    id: "t4",
    speaker: "DrB",
    text: "Hold lisinopril and metformin for now. Watch renal function and lactate.",
  },
  {
    id: "t5",
    speaker: "DrA",
    text: "Question: do we need ICU? MAP low despite 2L. If pressors needed, ICU.",
  },
  {
    id: "t6",
    speaker: "DrB",
    text: "Also consider blood cultures before antibiotics, and repeat lactate in 2-4 hours.",
  },
];
