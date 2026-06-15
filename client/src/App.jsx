import { useMemo, useState } from "react";
import SearchForm from "./components/SearchForm.jsx";
import ResultsCard from "./components/ResultsCard.jsx";
import DiscrepancyNote from "./components/DiscrepancyNote.jsx";

const emptyResult = {
  name: "",
  correctedSpelling: "",
  currentRole: "",
  currentCompany: "",
  party: "",
  state: "",
  district: "",
  dmType: "",
  county: "",
  companySize: "",
  nonUsFlag: "No",
  isDiscrepancy: "No",
  suggestedReplacement: "",
  discrepancyNote: "",
  sourceLinks: []
};

function buildErrorResult(input, message) {
  const name = input.name || "";

  return {
    ...emptyResult,
    name,
    correctedSpelling: name,
    currentRole: "Needs verification",
    currentCompany: "Needs verification",
    party: "Needs verification",
    state: "Needs verification",
    district: "Needs verification",
    dmType: "Needs verification",
    county: "Needs verification",
    companySize: "Needs verification",
    nonUsFlag: "Needs verification",
    isDiscrepancy: "Needs verification",
    suggestedReplacement: "Needs verification",
    discrepancyNote: message
  };
}

function buildFallbackResult(input) {
  const name = input.name || "";

  return {
    name,
    correctedSpelling: name,
    currentRole: "Needs verification",
    currentCompany: "Needs verification",
    party: "Needs verification",
    state: "Needs verification",
    district: "Needs verification",
    dmType: "Needs verification",
    county: "Needs verification",
    companySize: "Needs verification",
    nonUsFlag: "Needs verification",
    isDiscrepancy: "Needs verification",
    suggestedReplacement: "Needs verification",
    sourceLinks: [],
    discrepancyNote: `${name || "This person"} needs research verification. Start backend or connect a Gemini API key to auto-fill this record.`
  };
}

export default function App() {
  const [result, setResult] = useState(emptyResult);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");

  const mainSheetRow = useMemo(
    () =>
      [
        result.name,
        result.correctedSpelling,
        result.currentRole,
        result.currentCompany,
        result.party,
        result.state,
        result.district,
        result.dmType,
        result.county,
        result.companySize,
        result.nonUsFlag,
        result.isDiscrepancy,
        result.suggestedReplacement,
        result.discrepancyNote,
        result.sourceLinks.join(" | ")
      ].join("\t"),
    [result]
  );

  const copyText = async (text, message) => {
    await navigator.clipboard.writeText(text || "");
    setStatus(message);
    window.setTimeout(() => setStatus(""), 2000);
  };

  const handleAnalyze = async (formData) => {
    setIsLoading(true);
    setStatus("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Analyze request failed");
      }

      setResult(data);
    } catch (error) {
      const message =
        error.message === "Failed to fetch"
          ? "Backend unavailable. Start the server or connect a Gemini API key."
          : error.message;

      setResult(error.message === "Failed to fetch" ? buildFallbackResult(formData) : buildErrorResult(formData, message));
      setStatus(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header>
        <div>
          <p className="eyebrow">DM List QA Workflow</p>
          <h1>Decision Maker QA Helper</h1>
        </div>
        {status && <span className="status-pill">{status}</span>}
      </header>

      <main className="main-layout">
        <SearchForm onAnalyze={handleAnalyze} isLoading={isLoading} />
        <ResultsCard
          result={result}
          onCopyRow={() => copyText(mainSheetRow, "Main sheet row copied.")}
          onCopySources={() => copyText(result.sourceLinks.join("\n"), "Source summary copied.")}
        />
      </main>

      <DiscrepancyNote
        note={result.discrepancyNote}
        sources={result.sourceLinks}
        onCopyNote={() => copyText(result.discrepancyNote, "Discrepancy note copied.")}
      />
    </div>
  );
}
