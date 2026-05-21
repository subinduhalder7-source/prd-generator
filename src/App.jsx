import { useState, useRef, useEffect } from "react";

const PERSONAS = [
  "IT Admin (Enterprise)",
  "SME Business Owner",
  "Consumer Banking User",
  "DevOps / Platform Engineer",
  "FinOps Analyst",
  "C-Suite Executive",
  "Customer Support Agent",
  "Custom...",
];

const COMPLEXITY = ["MVP", "V1 Full Feature", "Enterprise-grade"];

const DOMAINS = [
  "AIOps / Observability",
  "FinOps / Cloud Cost",
  "GenAI / LLM Platform",
  "Digital Lending / FinTech",
  "Enterprise SaaS",
  "Internal Tooling",
];

const SYSTEM_PROMPT = `You are a senior Product Manager specializing in enterprise AI/SaaS products with deep experience in AIOps, FinOps, GenAI platforms, and FinTech. You write crisp, actionable PRDs following best practices.

When given a feature idea, persona, domain, and complexity level, output a structured PRD in the following exact JSON format. Respond ONLY with valid JSON, no markdown fences, no extra text.

{
  "title": "Feature title",
  "tldr": "One sentence that captures the essence and value of this feature",
  "problem_statement": "2-3 sentences describing the pain point and why it matters now",
  "target_persona": "Who benefits and why",
  "success_metrics": [
    { "metric": "Metric name", "target": "Specific target", "how": "How measured" }
  ],
  "assumptions": ["assumption 1", "assumption 2", "assumption 3"],
  "out_of_scope": ["item 1", "item 2"],
  "epics": [
    {
      "id": "EP-01",
      "title": "Epic title",
      "description": "What this epic covers",
      "stories": [
        {
          "id": "US-001",
          "title": "Story title",
          "as_a": "persona",
          "i_want": "action/capability",
          "so_that": "benefit/outcome",
          "acceptance_criteria": ["Given... When... Then...", "Given... When... Then..."],
          "priority": "P0|P1|P2",
          "t_shirt_size": "S|M|L|XL"
        }
      ]
    }
  ],
  "risks": [
    { "risk": "Risk description", "impact": "High|Medium|Low", "mitigation": "Mitigation strategy" }
  ],
  "open_questions": ["Question 1?", "Question 2?"]
}

Generate 2-3 epics with 2-4 stories each. Make acceptance criteria specific and testable using Gherkin style (Given/When/Then). Tailor complexity to the requested level.`;

function Spinner() {
  return (
    <div style={{
      width: 18, height: 18,
      border: "2px solid rgba(255,255,255,0.3)",
      borderTopColor: "#fff",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
      display: "inline-block"
    }} />
  );
}

function Badge({ children, color }) {
  const colors = {
    P0: { bg: "#fef2f2", text: "#991b1b", border: "#fca5a5" },
    P1: { bg: "#fff7ed", text: "#9a3412", border: "#fdba74" },
    P2: { bg: "#f0fdf4", text: "#166534", border: "#86efac" },
    S:  { bg: "#f0f9ff", text: "#0c4a6e", border: "#7dd3fc" },
    M:  { bg: "#faf5ff", text: "#581c87", border: "#d8b4fe" },
    L:  { bg: "#fff7ed", text: "#7c2d12", border: "#fed7aa" },
    XL: { bg: "#fef2f2", text: "#7f1d1d", border: "#fca5a5" },
    High:   { bg: "#fef2f2", text: "#991b1b", border: "#fca5a5" },
    Medium: { bg: "#fff7ed", text: "#9a3412", border: "#fdba74" },
    Low:    { bg: "#f0fdf4", text: "#166534", border: "#86efac" },
  };
  const c = colors[children] || { bg: "#f8fafc", text: "#475569", border: "#cbd5e1" };
  return (
    <span style={{
      background: c.bg, color: c.text,
      border: `1px solid ${c.border}`,
      borderRadius: 6, padding: "2px 8px",
      fontSize: 11, fontWeight: 600, letterSpacing: "0.03em",
      fontFamily: "'DM Mono', monospace"
    }}>{children}</span>
  );
}

function Section({ title, icon, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        marginBottom: 14, paddingBottom: 10,
        borderBottom: "1.5px solid #f1f5f9"
      }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 13, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.08em",
          color: "#64748b"
        }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function MetricCard({ metric, target, how }) {
  return (
    <div style={{
      background: "#f8fafc", border: "1px solid #e2e8f0",
      borderRadius: 10, padding: "12px 14px", flex: "1 1 200px"
    }}>
      <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>Metric</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>{metric}</div>
      <div style={{ fontSize: 13, color: "#0f766e", fontWeight: 600, marginBottom: 4 }}>🎯 {target}</div>
      <div style={{ fontSize: 11, color: "#94a3b8" }}>{how}</div>
    </div>
  );
}

function StoryCard({ story }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      border: "1px solid #e2e8f0", borderRadius: 10,
      background: "#fff", overflow: "hidden",
      transition: "box-shadow 0.15s"
    }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          padding: "12px 16px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 10,
          background: open ? "#f8fafc" : "#fff"
        }}
      >
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 11, color: "#94a3b8", minWidth: 50
        }}>{story.id}</span>
        <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: "#1e293b" }}>{story.title}</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <Badge>{story.priority}</Badge>
          <Badge>{story.t_shirt_size}</Badge>
          <span style={{ color: "#94a3b8", fontSize: 12, marginLeft: 4 }}>{open ? "▲" : "▼"}</span>
        </div>
      </div>
      {open && (
        <div style={{ padding: "14px 16px", borderTop: "1px solid #f1f5f9" }}>
          <div style={{
            background: "#f0f9ff", border: "1px solid #bae6fd",
            borderRadius: 8, padding: "10px 14px", marginBottom: 12,
            fontSize: 13, color: "#0c4a6e", lineHeight: 1.6
          }}>
            <span style={{ fontWeight: 700 }}>As a</span> {story.as_a},{" "}
            <span style={{ fontWeight: 700 }}>I want</span> {story.i_want},{" "}
            <span style={{ fontWeight: 700 }}>so that</span> {story.so_that}.
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Acceptance Criteria</div>
          {story.acceptance_criteria.map((ac, i) => (
            <div key={i} style={{
              display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start"
            }}>
              <span style={{ color: "#10b981", fontWeight: 700, marginTop: 1 }}>✓</span>
              <span style={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>{ac}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PRDOutput({ prd, onReset, onCopy, copied }) {
  return (
    <div>
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderRadius: 16, padding: "24px 28px", marginBottom: 28, color: "#fff"
      }}>
        <div style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 11, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.1em"
        }}>PRD · Generated</div>
        <h1 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 26, fontWeight: 800, color: "#f1f5f9",
          margin: "0 0 12px", lineHeight: 1.2
        }}>{prd.title}</h1>
        <p style={{ fontSize: 15, color: "#94a3b8", margin: "0 0 18px", lineHeight: 1.6 }}>{prd.tldr}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={onCopy} style={{
            background: copied ? "#10b981" : "rgba(255,255,255,0.1)",
            color: "#fff", border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 8, padding: "7px 16px", fontSize: 12, fontWeight: 600,
            cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6
          }}>
            {copied ? "✓ Copied!" : "📋 Copy JSON"}
          </button>
          <button onClick={onReset} style={{
            background: "transparent", color: "#94a3b8",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8, padding: "7px 16px", fontSize: 12, fontWeight: 600,
            cursor: "pointer"
          }}>← New PRD</button>
        </div>
      </div>

      <Section title="Problem Statement" icon="🎯">
        <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.7, margin: 0 }}>{prd.problem_statement}</p>
      </Section>

      <Section title="Success Metrics" icon="📊">
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {prd.success_metrics.map((m, i) => <MetricCard key={i} {...m} />)}
        </div>
      </Section>

      <Section title="Epics & User Stories" icon="📝">
        {prd.epics.map((epic) => (
          <div key={epic.id} style={{ marginBottom: 20 }}>
            <div style={{
              background: "#f8fafc", border: "1px solid #e2e8f0",
              borderRadius: 10, padding: "12px 16px", marginBottom: 10,
              display: "flex", gap: 10, alignItems: "flex-start"
            }}>
              <span style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 11, color: "#fff",
                background: "#1e293b", borderRadius: 4,
                padding: "2px 7px", marginTop: 2, flexShrink: 0
              }}>{epic.id}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 3 }}>{epic.title}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{epic.description}</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 16 }}>
              {epic.stories.map((story) => <StoryCard key={story.id} story={story} />)}
            </div>
          </div>
        ))}
      </Section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
        <Section title="Assumptions" icon="💡">
          {prd.assumptions.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
              <span style={{ color: "#f59e0b", fontWeight: 700 }}>→</span>
              <span style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>{a}</span>
            </div>
          ))}
        </Section>
        <Section title="Out of Scope" icon="🚫">
          {prd.out_of_scope.map((o, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
              <span style={{ color: "#ef4444", fontWeight: 700 }}>✗</span>
              <span style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>{o}</span>
            </div>
          ))}
        </Section>
      </div>

      <Section title="Risks" icon="⚠️">
        {prd.risks.map((r, i) => (
          <div key={i} style={{
            border: "1px solid #e2e8f0", borderRadius: 10,
            padding: "12px 16px", marginBottom: 10,
            display: "flex", gap: 12, alignItems: "flex-start"
          }}>
            <Badge>{r.impact}</Badge>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>{r.risk}</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>💬 {r.mitigation}</div>
            </div>
          </div>
        ))}
      </Section>

      <Section title="Open Questions" icon="❓">
        {prd.open_questions.map((q, i) => (
          <div key={i} style={{
            display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start"
          }}>
            <span style={{
              background: "#f1f5f9", color: "#475569",
              borderRadius: "50%", width: 20, height: 20,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, flexShrink: 0
            }}>{i + 1}</span>
            <span style={{ fontSize: 13, color: "#475569", lineHeight: 1.6 }}>{q}</span>
          </div>
        ))}
      </Section>
    </div>
  );
}

export default function PRDGenerator() {
  const [featureIdea, setFeatureIdea] = useState("");
  const [persona, setPersona] = useState(PERSONAS[0]);
  const [customPersona, setCustomPersona] = useState("");
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [complexity, setComplexity] = useState(COMPLEXITY[0]);
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [prd, setPrd] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [streamText, setStreamText] = useState("");

  const selectedPersona = persona === "Custom..." ? customPersona : persona;

  async function generatePRD() {
    if (!featureIdea.trim()) return;
    setLoading(true);
    setError("");
    setStreamText("Generating your PRD...");
    setPrd(null);

    const userMsg = `Feature idea: ${featureIdea}

Target persona: ${selectedPersona}
Domain: ${domain}
Complexity level: ${complexity}
${context ? `Additional context: ${context}` : ""}

Generate a complete, detailed PRD for this feature.`;

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMsg }
        ],
        temperature: 0.7,
        max_tokens: 4000
      })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "API error");
      }

      const raw = data.choices?.[0]?.message?.content || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setPrd(parsed);
    } catch (err) {
      setError(err.message.includes("JSON") 
        ? "Claude returned an unexpected format. Please try again." 
        : err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setStreamText("");
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(JSON.stringify(prd, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const canGenerate = featureIdea.trim().length > 10 && 
    (persona !== "Custom..." || customPersona.trim().length > 2);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc",
      fontFamily: "'DM Sans', sans-serif",
      padding: "0 0 60px"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        textarea:focus, input:focus, select:focus { outline: 2px solid #0f172a; outline-offset: 1px; }
        button:disabled { opacity: 0.5; cursor: not-allowed; }
        .animate-in { animation: fadeIn 0.4s ease both; }
      `}</style>

      {/* Header */}
      <div style={{
        background: "#0f172a",
        padding: "28px 32px 24px",
        marginBottom: 32
      }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10, color: "#475569",
            letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10
          }}>AI Product Manager Toolkit</div>
          <h1 style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 32, fontWeight: 800, color: "#f8fafc",
            margin: "0 0 8px", lineHeight: 1.1
          }}>PRD Generator</h1>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0, lineHeight: 1.6 }}>
            Describe a feature → get a structured PRD with epics, user stories & acceptance criteria
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px" }}>
        {!prd ? (
          <div className="animate-in" style={{
            background: "#fff", borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: "28px 32px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)"
          }}>
            {/* Feature Idea */}
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: "block", fontSize: 12, fontWeight: 700,
                color: "#374151", marginBottom: 8,
                textTransform: "uppercase", letterSpacing: "0.06em"
              }}>Feature Idea *</label>
              <textarea
                value={featureIdea}
                onChange={e => setFeatureIdea(e.target.value)}
                placeholder="e.g. An AI-powered alert triage feature that automatically groups related observability alerts, assigns severity, and drafts an incident summary for on-call engineers..."
                rows={4}
                style={{
                  width: "100%", padding: "12px 14px",
                  border: "1.5px solid #e2e8f0", borderRadius: 10,
                  fontSize: 14, color: "#1e293b",
                  resize: "vertical", lineHeight: 1.6,
                  fontFamily: "'DM Sans', sans-serif",
                  background: "#fafafa", boxSizing: "border-box"
                }}
              />
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 5 }}>
                {featureIdea.length} chars · More detail = better PRD
              </div>
            </div>

            {/* Row: Persona + Domain */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{
                  display: "block", fontSize: 12, fontWeight: 700,
                  color: "#374151", marginBottom: 8,
                  textTransform: "uppercase", letterSpacing: "0.06em"
                }}>Target Persona</label>
                <select
                  value={persona}
                  onChange={e => setPersona(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1.5px solid #e2e8f0", borderRadius: 10,
                    fontSize: 13, color: "#1e293b",
                    fontFamily: "'DM Sans', sans-serif",
                    background: "#fafafa", boxSizing: "border-box", cursor: "pointer"
                  }}
                >
                  {PERSONAS.map(p => <option key={p}>{p}</option>)}
                </select>
                {persona === "Custom..." && (
                  <input
                    value={customPersona}
                    onChange={e => setCustomPersona(e.target.value)}
                    placeholder="e.g. Hospital IT Director"
                    style={{
                      width: "100%", padding: "10px 12px", marginTop: 8,
                      border: "1.5px solid #e2e8f0", borderRadius: 10,
                      fontSize: 13, color: "#1e293b",
                      fontFamily: "'DM Sans', sans-serif",
                      background: "#fafafa", boxSizing: "border-box"
                    }}
                  />
                )}
              </div>
              <div>
                <label style={{
                  display: "block", fontSize: 12, fontWeight: 700,
                  color: "#374151", marginBottom: 8,
                  textTransform: "uppercase", letterSpacing: "0.06em"
                }}>Domain</label>
                <select
                  value={domain}
                  onChange={e => setDomain(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1.5px solid #e2e8f0", borderRadius: 10,
                    fontSize: 13, color: "#1e293b",
                    fontFamily: "'DM Sans', sans-serif",
                    background: "#fafafa", boxSizing: "border-box", cursor: "pointer"
                  }}
                >
                  {DOMAINS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            {/* Complexity */}
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: "block", fontSize: 12, fontWeight: 700,
                color: "#374151", marginBottom: 10,
                textTransform: "uppercase", letterSpacing: "0.06em"
              }}>Complexity Level</label>
              <div style={{ display: "flex", gap: 10 }}>
                {COMPLEXITY.map(c => (
                  <button
                    key={c}
                    onClick={() => setComplexity(c)}
                    style={{
                      flex: 1, padding: "10px 0",
                      border: complexity === c ? "2px solid #0f172a" : "1.5px solid #e2e8f0",
                      borderRadius: 10,
                      background: complexity === c ? "#0f172a" : "#fafafa",
                      color: complexity === c ? "#f8fafc" : "#64748b",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                      transition: "all 0.15s"
                    }}
                  >{c}</button>
                ))}
              </div>
            </div>

            {/* Optional context */}
            <div style={{ marginBottom: 28 }}>
              <label style={{
                display: "block", fontSize: 12, fontWeight: 700,
                color: "#374151", marginBottom: 8,
                textTransform: "uppercase", letterSpacing: "0.06em"
              }}>Additional Context <span style={{ color: "#94a3b8", fontWeight: 400, textTransform: "none" }}>(optional)</span></label>
              <textarea
                value={context}
                onChange={e => setContext(e.target.value)}
                placeholder="e.g. We already have a basic alert dashboard. This feature should integrate with PagerDuty via webhook. Compliance constraint: no PII in alert summaries."
                rows={2}
                style={{
                  width: "100%", padding: "12px 14px",
                  border: "1.5px solid #e2e8f0", borderRadius: 10,
                  fontSize: 13, color: "#1e293b",
                  resize: "vertical", lineHeight: 1.6,
                  fontFamily: "'DM Sans', sans-serif",
                  background: "#fafafa", boxSizing: "border-box"
                }}
              />
            </div>

            {error && (
              <div style={{
                background: "#fef2f2", border: "1px solid #fca5a5",
                borderRadius: 10, padding: "12px 16px", marginBottom: 20,
                fontSize: 13, color: "#991b1b"
              }}>⚠️ {error}</div>
            )}

            <button
              onClick={generatePRD}
              disabled={!canGenerate || loading}
              style={{
                width: "100%", padding: "14px 0",
                background: canGenerate && !loading ? "#0f172a" : "#94a3b8",
                color: "#fff", border: "none", borderRadius: 12,
                fontSize: 15, fontWeight: 700, cursor: canGenerate && !loading ? "pointer" : "not-allowed",
                fontFamily: "'Syne', sans-serif", letterSpacing: "0.02em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                transition: "background 0.2s"
              }}
            >
              {loading ? (
                <><Spinner /> <span style={{ animation: "pulse 1.5s ease infinite" }}>Generating PRD with Claude...</span></>
              ) : "Generate PRD →"}
            </button>

            {!canGenerate && (
              <p style={{ textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 10 }}>
                {featureIdea.trim().length < 10 ? "Describe your feature (10+ chars) to generate" : "Enter a custom persona name to continue"}
              </p>
            )}
          </div>
        ) : (
          <div className="animate-in">
            <PRDOutput prd={prd} onReset={() => setPrd(null)} onCopy={handleCopy} copied={copied} />
          </div>
        )}

        {/* Footer */}
        <div style={{
          textAlign: "center", marginTop: 32,
          fontSize: 11, color: "#cbd5e1",
          fontFamily: "'DM Mono', monospace"
        }}>
          Powered by Claude claude-sonnet-4-20250514 · Built for AI PMs
        </div>
      </div>
    </div>
  );
}
