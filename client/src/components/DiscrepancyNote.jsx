export default function DiscrepancyNote({ note, sources, onCopyNote }) {
  return (
    <section className="bottom-panel">
      <div className="panel note-preview">
        <div className="section-heading">
          <h2>Discrepancy Note Preview</h2>
          <button type="button" className="ghost-button" onClick={onCopyNote}>
            Copy Discrepancy Note
          </button>
        </div>
        <p>{note || "Submit the form to generate a note."}</p>
      </div>

      <div className="panel source-list">
        <h2>Source List</h2>
        {sources?.length ? (
          <ol>
            {sources.map((source) => (
              <li key={source}>
                <a href={source} target="_blank" rel="noreferrer">
                  {source}
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <p>No sources added yet.</p>
        )}
      </div>
    </section>
  );
}
