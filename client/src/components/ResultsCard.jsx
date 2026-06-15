const display = (value) => value || "Needs verification";

export default function ResultsCard({ result, onCopyRow, onCopySources }) {
  const fields = [
    ["Name", result.name],
    ["Corrected spelling", result.correctedSpelling],
    ["Current role", result.currentRole],
    ["Current company/organization", result.currentCompany],
    ["Party", result.party],
    ["State", result.state],
    ["District", result.district],
    ["DM Type", result.dmType],
    ["County if local", result.county],
    ["Company size if non-political", result.companySize],
    ["Non-US flag", result.nonUsFlag],
    ["Is discrepancy?", result.isDiscrepancy],
    ["Suggested replacement DM", result.suggestedReplacement]
  ];

  return (
    <section className="panel results-card">
      <div className="section-heading">
        <h2>Results</h2>
        <div className="button-row">
          <button type="button" className="ghost-button" onClick={onCopyRow}>
            Copy Main Sheet Row
          </button>
          <button type="button" className="ghost-button" onClick={onCopySources}>
            Copy Source Summary
          </button>
        </div>
      </div>

      <div className="result-grid">
        {fields.map(([label, value]) => (
          <div className="result-item" key={label}>
            <span>{label}</span>
            <strong>{display(value)}</strong>
          </div>
        ))}
      </div>

      <div className="note-box">
        <span>Short discrepancy note</span>
        <p>{display(result.discrepancyNote)}</p>
      </div>
    </section>
  );
}
