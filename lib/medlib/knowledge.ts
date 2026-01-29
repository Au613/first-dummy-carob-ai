export type KnowledgeChunk = {
  kbId: string;
  title: string;
  tags: string[];      // used for simple keyword matching
  text: string;        // what you'll show/cite
  sourceNote: string;  // for demo: "Internal demo guideline v1"
};

export const knowledgeBase: KnowledgeChunk[] = [
  {
    kbId: "kb_sepsis_bundle",
    title: "Sepsis initial management (demo)",
    tags: ["sepsis", "shock", "lactate", "cultures", "antibiotics", "fluids", "pressors"],
    text:
      "If sepsis is suspected: obtain blood cultures before antibiotics when feasible, give early broad-spectrum antibiotics, administer IV fluids for hypotension or elevated lactate, reassess perfusion, and repeat lactate if initially elevated.",
    sourceNote: "Internal demo note (not clinical advice)",
  },
  {
    kbId: "kb_metformin_aki",
    title: "Metformin and acute illness/AKI risk (demo)",
    tags: ["metformin", "aki", "renal", "creatinine", "lactate"],
    text:
      "During acute illness with rising creatinine or hypoperfusion, many teams temporarily hold metformin due to renal clearance concerns and rare lactic acidosis risk; restart when renal function and perfusion stabilize.",
    sourceNote: "Internal demo note (not clinical advice)",
  },
  {
    kbId: "kb_acei_aki",
    title: "ACE inhibitors during hypotension/AKI (demo)",
    tags: ["ace", "acei", "lisinopril", "aki", "hypotension"],
    text:
      "ACE inhibitors are commonly held during hypotension or acute kidney injury because they can worsen renal perfusion in some settings; restart once hemodynamics and kidney function improve.",
    sourceNote: "Internal demo note (not clinical advice)",
  },
];
