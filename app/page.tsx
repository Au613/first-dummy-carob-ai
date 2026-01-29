"use client";

import { useState } from "react";

type Theme = "light" | "dark";

type GraphVisualizationProps = {
  pipeline: "full" | "conversation-only";
  state: any;
  isDark: boolean;
};

function GraphVisualization({
  pipeline,
  state,
  isDark,
}: GraphVisualizationProps) {
  const isFull = pipeline === "full";

  const nodeStyle = (active: boolean) => ({
    padding: "12px 16px",
    borderRadius: 10,
    background: active
      ? isDark
        ? "rgba(34, 197, 94, 0.15)"
        : "rgba(34, 197, 94, 0.1)"
      : isDark
      ? "rgba(148, 163, 184, 0.08)"
      : "rgba(203, 213, 225, 0.3)",
    border: active
      ? isDark
        ? "1px solid rgba(34, 197, 94, 0.5)"
        : "1px solid rgba(34, 197, 94, 0.4)"
      : isDark
      ? "1px solid rgba(148, 163, 184, 0.2)"
      : "1px solid rgba(203, 213, 225, 0.5)",
    minWidth: 140,
    textAlign: "center" as const,
    position: "relative" as const,
  });

  const nodeTitleStyle = {
    fontSize: 12,
    fontWeight: 600,
    color: isDark ? "#e5e7eb" : "#0f172a",
    marginBottom: 6,
  };

  const stateFieldStyle = {
    fontSize: 10,
    color: isDark ? "#9ca3af" : "#6b7280",
    marginTop: 4,
    fontFamily: "monospace",
  };

  const arrowStyle = {
    color: isDark ? "rgba(148, 163, 184, 0.6)" : "rgba(148, 163, 184, 0.8)",
    fontSize: 20,
    margin: "0 8px",
  };

  const stateValueStyle = {
    fontSize: 10,
    color: isDark ? "#22c55e" : "#16a34a",
    marginTop: 2,
    fontFamily: "monospace",
  };

  const getStateValue = (field: string) => {
    if (!state) return null;
    const value = state[field];
    if (Array.isArray(value)) {
      return `${value.length} item${value.length !== 1 ? "s" : ""}`;
    }
    if (typeof value === "string" && value.length > 0) {
      return value.length > 30 ? `${value.substring(0, 30)}...` : value;
    }
    return value ? "✓" : null;
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 8,
        padding: "16px 0",
      }}
    >
      {/* START */}
      <div style={nodeStyle(false)}>
        <div style={nodeTitleStyle}>START</div>
        <div style={stateFieldStyle}>question</div>
        {state?.question && (
          <div style={stateValueStyle}>
            {state.question.length > 20
              ? `${state.question.substring(0, 20)}...`
              : state.question}
          </div>
        )}
      </div>

      <span style={arrowStyle}>→</span>

      {/* RETRIEVE CASE */}
      <div style={nodeStyle(!!state)}>
        <div style={nodeTitleStyle}>retrieveCase</div>
        <div style={stateFieldStyle}>updates: retrieved</div>
        {getStateValue("retrieved") && (
          <div style={stateValueStyle}>{getStateValue("retrieved")}</div>
        )}
      </div>

      {/* EXTRACT CASE CONCEPTS (only in full pipeline) */}
      {isFull && (
        <>
          <span style={arrowStyle}>→</span>
          <div style={nodeStyle(!!state?.caseConcepts)}>
            <div style={nodeTitleStyle}>extractCaseConcepts</div>
            <div style={stateFieldStyle}>
              updates: caseConcepts
            </div>
            {getStateValue("caseConcepts") && (
              <div style={stateValueStyle}>
                {getStateValue("caseConcepts")}
              </div>
            )}
          </div>
        </>
      )}

      {/* RETRIEVE GENERAL KB (only in full pipeline) */}
      {isFull && (
        <>
          <span style={arrowStyle}>→</span>
          <div style={nodeStyle(!!state?.kb)}>
            <div style={nodeTitleStyle}>retrieveGeneralKB</div>
            <div style={stateFieldStyle}>
              updates: kb
            </div>
            {getStateValue("kb") && (
              <div style={stateValueStyle}>{getStateValue("kb")}</div>
            )}
          </div>
        </>
      )}

      <span style={arrowStyle}>→</span>

      {/* GENERATE ANSWER */}
      <div style={nodeStyle(!!state?.answer)}>
        <div style={nodeTitleStyle}>generateAnswer</div>
        <div style={stateFieldStyle}>updates: answer</div>
        {getStateValue("answer") && (
          <div style={stateValueStyle}>
            {getStateValue("answer")}
          </div>
        )}
      </div>

      <span style={arrowStyle}>→</span>

      {/* END */}
      <div style={nodeStyle(!!state?.answer)}>
        <div style={nodeTitleStyle}>END</div>
        <div style={stateFieldStyle}>final state</div>
        {state?.answer && (
          <div style={stateValueStyle}>complete</div>
        )}
      </div>
    </div>
  );
}

const darkMainStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "32px 16px",
  background:
    "radial-gradient(circle at top, #0f172a 0, #020617 45%, #020617 100%)",
  color: "#e5e7eb",
  fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
} as const;

const lightMainStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "32px 16px",
  background: "#f4f4f5",
  color: "#020617",
  fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
} as const;

const darkCardStyle = {
  width: "100%",
  maxWidth: 960,
  background: "rgba(15, 23, 42, 0.92)",
  borderRadius: 18,
  padding: 24,
  boxShadow:
    "0 24px 60px rgba(15, 23, 42, 0.9), 0 0 0 1px rgba(148, 163, 184, 0.15)",
  border: "1px solid rgba(148, 163, 184, 0.3)",
} as const;

const lightCardStyle = {
  width: "100%",
  maxWidth: 960,
  background: "#ffffff",
  borderRadius: 18,
  padding: 24,
  boxShadow:
    "0 22px 45px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(148, 163, 184, 0.15)",
  border: "1px solid rgba(226, 232, 240, 0.9)",
} as const;

const inputRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  marginTop: 18,
} as const;

const textInputBaseStyle = {
  flex: 1,
  padding: "10px 12px",
  borderRadius: 999,
  border: "1px solid",
  fontSize: 14,
  outline: "none",
} as const;

const askButtonStyle = {
  padding: "10px 18px",
  borderRadius: 999,
  border: "none",
  background:
    "linear-gradient(to right, #22c55e, #16a34a)",
  color: "white",
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 6,
  boxShadow: "0 10px 25px rgba(22, 163, 74, 0.5)",
} as const;

const selectBaseStyle = {
  padding: "8px 10px",
  borderRadius: 999,
  border: "1px solid",
  fontSize: 13,
} as const;

const labelStyle = {
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#9ca3af",
} as const;

const sectionTitleStyle = {
  fontSize: 14,
  fontWeight: 600,
  marginTop: 20,
  marginBottom: 8,
} as const;

const darkAnswerCardStyle = {
  marginTop: 22,
  padding: 18,
  borderRadius: 14,
  background: "rgba(15, 23, 42, 0.9)",
  border: "1px solid rgba(148, 163, 184, 0.35)",
} as const;

const lightAnswerCardStyle = {
  marginTop: 22,
  padding: 18,
  borderRadius: 14,
  background: "#f9fafb",
  border: "1px solid rgba(203, 213, 225, 0.9)",
} as const;

const answerHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10,
} as const;

const badgeStyle = {
  padding: "4px 10px",
  borderRadius: 999,
  background: "rgba(34, 197, 94, 0.12)",
  color: "#bbf7d0",
  fontSize: 11,
  border: "1px solid rgba(34, 197, 94, 0.4)",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
} as const;

export default function Home() {
  const [question, setQuestion] = useState("Why are they holding metformin and lisinopril?");
  const [loading, setLoading] = useState(false);
  const [pipeline, setPipeline] = useState<"full" | "conversation-only">("full");
  const [data, setData] = useState<any>(null);
  const [theme, setTheme] = useState<Theme>("dark");

  async function ask() {
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, pipeline }),
      });
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }

  const pipelineLabel =
    data?.pipeline === "conversation-only"
      ? "Conversation only"
      : "Full pipeline";

  const isDark = theme === "dark";
  const mainStyle = isDark ? darkMainStyle : lightMainStyle;
  const cardStyle = isDark ? darkCardStyle : lightCardStyle;
  const textInputStyle = {
    ...textInputBaseStyle,
    borderColor: isDark ? "rgba(148, 163, 184, 0.7)" : "rgba(148, 163, 184, 0.9)",
    background: isDark ? "rgba(15, 23, 42, 0.9)" : "#f9fafb",
    color: isDark ? "#e5e7eb" : "#020617",
  };
  const selectStyle = {
    ...selectBaseStyle,
    borderColor: isDark ? "rgba(148, 163, 184, 0.7)" : "rgba(148, 163, 184, 0.9)",
    background: isDark ? "rgba(15, 23, 42, 0.9)" : "#ffffff",
    color: isDark ? "#e5e7eb" : "#020617",
  };
  const answerCardStyle = isDark ? darkAnswerCardStyle : lightAnswerCardStyle;

  return (
    <main style={mainStyle}>
      <div style={cardStyle}>
        <div>
          <p style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.14em", color: isDark ? "#9ca3af" : "#6b7280" }}>
            Demo dashboard
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 650, marginTop: 4, color: isDark ? "#f9fafb" : "#0f172a" }}>
            Clinical Conversation QA
          </h1>
          <p style={{ fontSize: 13, marginTop: 4, color: isDark ? "#9ca3af" : "#4b5563" }}>
            Ask about the dummy patient case, compare the full MedLib + KB pipeline with a conversation-only pipeline.
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid rgba(148, 163, 184, 0.6)",
              background: isDark ? "rgba(15, 23, 42, 0.9)" : "#ffffff",
              color: isDark ? "#e5e7eb" : "#111827",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            {isDark ? "Switch to light mode" : "Switch to dark mode"}
          </button>
        </div>

        <div style={inputRowStyle}>
          <input
            style={textInputStyle}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about the case..."
          />
          <button
            onClick={ask}
            disabled={loading}
            style={{
              ...askButtonStyle,
              opacity: loading ? 0.8 : 1,
              cursor: loading ? "default" : "pointer",
            }}
          >
            {loading ? "Asking…" : "Ask"}
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={labelStyle}>Pipeline</span>
            <select
              id="pipeline-select"
              value={pipeline}
              onChange={(e) => setPipeline(e.target.value as "full" | "conversation-only")}
              style={selectStyle}
            >
              <option value="full">Full: convo + MedLib + KB</option>
              <option value="conversation-only">Conversation only</option>
            </select>
          </div>
        </div>

        {data?.error && (
          <p style={{ color: "#fca5a5", marginTop: 12, fontSize: 13 }}>
            {data.error}
          </p>
        )}

        {/* Graph Visualization */}
        <div
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: 14,
            background: isDark
              ? "rgba(15, 23, 42, 0.6)"
              : "rgba(249, 250, 251, 0.9)",
            border: isDark
              ? "1px solid rgba(148, 163, 184, 0.25)"
              : "1px solid rgba(203, 213, 225, 0.8)",
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 16,
              color: isDark ? "#e5e7eb" : "#0f172a",
            }}
          >
            Pipeline Flow & State Updates
          </h3>
          <GraphVisualization
            pipeline={pipeline}
            state={data}
            isDark={isDark}
          />
        </div>

        {data?.answer && (
          <section style={answerCardStyle}>
            <div style={answerHeaderStyle}>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: isDark ? "#e5e7eb" : "#0f172a" }}>
                Answer
              </h2>
              {data?.pipeline && (
                <span style={badgeStyle}>{pipelineLabel}</span>
              )}
            </div>

            <pre
              style={{
                whiteSpace: "pre-wrap",
                padding: 12,
                background: isDark ? "#020617" : "#ffffff",
                borderRadius: 10,
                fontSize: 13,
                lineHeight: 1.5,
                border: isDark
                  ? "1px solid rgba(30, 64, 175, 0.6)"
                  : "1px solid rgba(191, 219, 254, 0.9)",
              }}
            >
              {data.answer}
            </pre>

            {data?.caseConcepts?.length > 0 && (
              <>
                <h3 style={sectionTitleStyle}>Case concepts (from case discussion)</h3>
                <ul
                  style={{
                    fontSize: 13,
                    color: isDark ? "#e5e7eb" : "#0f172a",
                    paddingLeft: 18,
                    marginTop: 4,
                  }}
                >
                  {data.caseConcepts.map((c: any) => (
                    <li key={c.id}>
                      <span style={{ fontWeight: 600 }}>{c.preferred}</span>{" "}
                      <span style={{ color: isDark ? "#9ca3af" : "#6b7280" }}>
                        ({c.type})
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h3 style={sectionTitleStyle}>Case evidence (conversation snippets)</h3>
            <ul
              style={{
                fontSize: 13,
                color: isDark ? "#e5e7eb" : "#0f172a",
                paddingLeft: 18,
                marginTop: 4,
              }}
            >
              {(data.retrieved ?? []).map((t: any) => (
                <li key={t.id} style={{ marginBottom: 4 }}>
                  <b>{t.speaker}:</b> {t.text}
                </li>
              ))}
            </ul>

            {data?.kb?.length > 0 && (
              <>
                <h3 style={sectionTitleStyle}>General medical knowledge (public guidelines/textbooks)</h3>
                <ul
                  style={{
                    fontSize: 13,
                    color: isDark ? "#e5e7eb" : "#0f172a",
                    paddingLeft: 18,
                    marginTop: 4,
                  }}
                >
                  {data.kb.map((k: any) => (
                    <li key={k.kbId} style={{ marginBottom: 10 }}>
                      <div style={{ fontWeight: 600 }}>
                        [{k.kbId}] {k.title}
                      </div>
                      <div style={{ marginTop: 2 }}>{k.text}</div>
                      <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
                        {k.sourceNote}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
