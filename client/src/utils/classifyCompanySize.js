const companySizes = {
  apple: "over 75k",
  amazon: "over 75k",
  tesla: "over 75k",
  meta: "over 75k",
  pepsico: "over 75k",
  "general motors": "over 75k",
  disney: "over 75k",
  nvidia: "5k-75k",
  amd: "5k-75k",
  "coca-cola": "5k-75k",
  "coca cola": "5k-75k",
  "new york times": "1k-5k",
  "washington post": "1k-5k",
  cnn: "1k-5k",
  "barstool sports": "1k-5k",
  anthropic: "1k-5k",
  "techsquare labs": "under 1k",
  "new jersey chamber of commerce": "under 1k",
  "atlanta magazine": "under 1k"
};

export function classifyCompanySize(company = "") {
  const key = company.toLowerCase().trim();
  return companySizes[key] || "Needs verification";
}
