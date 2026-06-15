import { useState } from "react";

const initialForm = {
  name: ""
};

export default function SearchForm({ onAnalyze, isLoading }) {
  const [form, setForm] = useState(initialForm);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onAnalyze({ name: form.name.trim() });
  };

  return (
    <form className="panel search-form" onSubmit={handleSubmit}>
      <div className="section-heading">
        <h2>Search</h2>
        <button type="button" className="ghost-button" onClick={() => setForm(initialForm)}>
          Clear
        </button>
      </div>

      <label>
        First and Last Name
        <input
          value={form.name}
          onChange={(event) => updateField("name", event.target.value)}
          placeholder="Example: Tim Cook"
          required
        />
      </label>

      <button className="primary-button" type="submit" disabled={isLoading}>
        {isLoading ? "Researching..." : "Research DM"}
      </button>
    </form>
  );
}
