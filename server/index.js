import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const normalize = (value = "") => value.toLowerCase().trim();
const includesAny = (text, terms) => terms.some((term) => text.includes(term));

const knownProfiles = {
  "tim cook": {
    correctedSpelling: "Tim Cook",
    currentRole: "CEO",
    currentCompany: "Apple",
    party: "N/A",
    state: "CA",
    district: "N/A",
    county: "N/A",
    category: "Non-Political",
    nonUsFlag: "No",
    suggestedReplacement: "",
    sourceLinks: ["https://www.apple.com/leadership/tim-cook/"]
  },
  "elon musk": {
    correctedSpelling: "Elon Musk",
    currentRole: "CEO",
    currentCompany: "Tesla",
    party: "N/A",
    state: "TX",
    district: "N/A",
    county: "N/A",
    category: "Non-Political",
    nonUsFlag: "No",
    suggestedReplacement: "",
    sourceLinks: ["https://ir.tesla.com/corporate/elon-musk"]
  },
  "gavin newsom": {
    correctedSpelling: "Gavin Newsom",
    currentRole: "Governor",
    currentCompany: "State of California",
    party: "Democratic",
    state: "CA",
    district: "Statewide",
    county: "N/A",
    category: "Political",
    nonUsFlag: "No",
    suggestedReplacement: "",
    sourceLinks: ["https://www.gov.ca.gov/about/"]
  }
};

function classifyDmType(position = "", category = "Political") {
  const title = normalize(position);
  const type = normalize(category);

  if (!title) return "Needs verification";

  if (type.includes("non")) {
    if (
      includesAny(title, [
        "chairman & ceo",
        "chairman and ceo",
        "chief risk officer",
        "managing partner",
        "chairperson",
        "founder",
        "president",
        "ceo",
        "cfo",
        "coo",
        "evp",
        "svp"
      ])
    ) {
      return "C-Level Exec";
    }

    if (
      includesAny(title, [
        "reporter",
        "journalist",
        "anchor",
        "host",
        "board member",
        "editor",
        "nurse practitioner",
        "professor",
        "dean",
        "pastor",
        "pharmacist",
        "assistant",
        "advisor",
        "correspondent"
      ])
    ) {
      return "Not C-Level";
    }

    return "Needs verification";
  }

  // Political entries use "President" and "Vice President" for US Pres/VP.
  if (title === "president" || title === "vice president" || includesAny(title, ["president of the united states", "vice president of the united states"])) return "US Pres/VP";
  if (includesAny(title, ["u.s. senator", "us senator", "united states senator"])) return "Federal Senator";
  if (includesAny(title, ["u.s. representative", "us representative", "congressman", "congresswoman", "speaker of the house"])) return "Federal Rep";
  if (includesAny(title, ["cabinet secretary", "secretary of", "federal agency", "fda", "doj", "hhs", "ice", "nasa", "cbp"])) return "Federal Official";
  if (includesAny(title, ["congressional staff", "white house staff"])) return "Federal Staffer";
  if (includesAny(title, ["governor"]) && !includesAny(title, ["staff"])) return "Governor";
  if (includesAny(title, ["state senator"])) return "State Senator";
  if (includesAny(title, ["state representative", "assembly member", "house member", "speaker of state house"])) return "State Rep";
  if (includesAny(title, ["state staff", "governor staff"])) return "State Staffer";
  if (includesAny(title, ["state attorney general", "secretary of state", "commissioner"])) return "State Official";
  if (includesAny(title, ["mayor"]) && !includesAny(title, ["staff"])) return "Mayor";
  if (includesAny(title, ["city council", "county commissioner", "school board"])) return "Local Official";
  if (includesAny(title, ["mayor staff", "city staff", "county staff"])) return "Local Staffer";

  return "Needs verification";
}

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

function classifyCompanySize(company = "") {
  return companySizes[normalize(company)] || "Needs verification";
}

function generateDiscrepancy(input, result) {
  const name = result.name || input.name || "This person";
  const source = result.sourceLinks?.[0] || "manual source";

  if (input.isDeceased) {
    return `${name} is deceased / no longer in office. Recommend ${input.suggestedReplacement || "a verified replacement"} as the current officeholder if applicable.`;
  }

  if (result.nonUsFlag === "Yes") {
    return `${name} appears to be based outside the U.S. Flag for Non-US and confirm with client.`;
  }

  if (input.noLongerInRole) {
    return `${name} is no longer serving as ${input.clientRole || input.position || "the client-listed role"}. Current role appears to be ${result.currentRole || "Needs verification"}. Recommend ${input.suggestedReplacement || "a verified replacement"} as the current person in the listed role. Source: ${source}.`;
  }

  if (input.oldTitle && input.newTitle && input.oldTitle !== input.newTitle) {
    return `${name}'s listed title appears outdated. Client listed ${input.oldTitle}, but current source shows ${input.newTitle}.`;
  }

  if (input.correctDistrict && input.district && input.correctDistrict !== input.district) {
    return `${name} appears to represent ${input.correctDistrict}, not ${input.district}. Recommend updating district or confirming client intent.`;
  }

  if (result.isDiscrepancy === "Yes") {
    return `${name} needs manual QA review. Confirm current role, district, and replacement decision against the listed sources.`;
  }

  return "No discrepancy identified from the entered information. Confirm against sources before final QA submission.";
}

function createUnverifiedProfile(name) {
  return {
    correctedSpelling: name,
    currentRole: "Needs verification",
    currentCompany: "Needs verification",
    party: "Needs verification",
    state: "Needs verification",
    district: "Needs verification",
    county: "Needs verification",
    category: "Needs verification",
    nonUsFlag: "Needs verification",
    suggestedReplacement: "Needs verification",
    sourceLinks: []
  };
}

const dmQaSchema = {
  type: "object",
  properties: {
    correctedSpelling: { type: "string" },
    currentRole: { type: "string" },
    currentCompany: { type: "string" },
    party: { type: "string" },
    state: { type: "string" },
    district: { type: "string" },
    county: { type: "string" },
    category: { type: "string", enum: ["Political", "Non-Political", "Needs verification"] },
    nonUsFlag: { type: "string", enum: ["Yes", "No", "Needs verification"] },
    isDiscrepancy: { type: "string", enum: ["Yes", "No", "Needs verification"] },
    suggestedReplacement: { type: "string" },
    discrepancyNote: { type: "string" },
    sourceLinks: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: [
    "correctedSpelling",
    "currentRole",
    "currentCompany",
    "party",
    "state",
    "district",
    "county",
    "category",
    "nonUsFlag",
    "isDiscrepancy",
    "suggestedReplacement",
    "discrepancyNote",
    "sourceLinks"
  ]
};

function extractResponseText(data) {
  if (data.output_text) return data.output_text;

  const textParts = [];
  for (const item of data.output || []) {
    for (const content of item.content || []) {
      if (content.text) textParts.push(content.text);
    }
  }

  return textParts.join("\n");
}

function normalizeAiProfile(name, profile) {
  const category = profile.category || "Needs verification";
  const currentRole = profile.currentRole || "Needs verification";
  const currentCompany = profile.currentCompany || "Needs verification";
  const dmType = classifyDmType(currentRole, category);
  const companySize =
    category === "Non-Political"
      ? classifyCompanySize(currentCompany)
      : category === "Needs verification"
        ? "Needs verification"
        : "";

  return {
    name,
    correctedSpelling: profile.correctedSpelling || name,
    currentRole,
    currentCompany,
    party: profile.party || "Needs verification",
    state: profile.state || "Needs verification",
    district: profile.district || "Needs verification",
    dmType,
    county: profile.county || "Needs verification",
    companySize,
    nonUsFlag: profile.nonUsFlag || "Needs verification",
    isDiscrepancy: profile.isDiscrepancy || "Needs verification",
    suggestedReplacement: profile.suggestedReplacement || "",
    sourceLinks: Array.isArray(profile.sourceLinks) ? profile.sourceLinks.filter(Boolean) : [],
    discrepancyNote: profile.discrepancyNote || `${name} needs manual QA review against source links.`
  };
}

function extractGeminiText(data) {
  return (
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim() || ""
  );
}

function extractGeminiSources(data) {
  const chunks = data.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return chunks
    .map((chunk) => chunk.web?.uri)
    .filter(Boolean);
}

async function callGemini(name, { useSearch }) {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are a Decision Maker List QA research assistant.

Research this person using current public sources: ${name}

Return only verified information. If a field cannot be verified, use "Needs verification".
Prefer official, government, company, newsroom, campaign, legislative, or reliable profile pages.

Classify:
- political vs non-political
- current role
- current company or organization
- party
- state
- district
- county if local
- non-US flag
- discrepancy status
- suggested replacement if the person is no longer in the listed role
- source links`
            }
          ]
        }
      ],
      ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: dmQaSchema
      }
    })
  });

  if (!response.ok) {
    const message = await response.text();
    const error = new Error(`Gemini request failed: ${response.status} ${message}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

async function researchWithGemini(name) {
  if (!process.env.GEMINI_API_KEY) return null;

  let data;
  try {
    data = await callGemini(name, { useSearch: true });
  } catch (error) {
    if (error.status !== 429) throw error;
    data = await callGemini(name, { useSearch: false });
  }

  const text = extractGeminiText(data);
  const profile = JSON.parse(text);
  const sources = extractGeminiSources(data);

  if (!profile.sourceLinks?.length && sources.length) {
    profile.sourceLinks = sources;
  }

  return normalizeAiProfile(name, profile);
}

async function analyzeDecisionMaker(input) {
  const name = (input.name || "").trim();
  const aiResult = await researchWithGemini(name);
  if (aiResult) return aiResult;

  const profile = knownProfiles[normalize(name)] || createUnverifiedProfile(name);
  const category = profile.category || "Needs verification";
  const dmType = classifyDmType(profile.currentRole, category);
  const companySize =
    category === "Non-Political"
      ? classifyCompanySize(profile.currentCompany)
      : category === "Needs verification"
        ? "Needs verification"
        : "";
  const isDiscrepancy = profile.currentRole === "Needs verification" ? "Needs verification" : "No";

  const result = {
    name,
    correctedSpelling: profile.correctedSpelling,
    currentRole: profile.currentRole,
    currentCompany: profile.currentCompany,
    party: profile.party,
    state: profile.state,
    district: profile.district,
    dmType,
    county: profile.county,
    companySize,
    nonUsFlag: profile.nonUsFlag,
    isDiscrepancy,
    suggestedReplacement: profile.suggestedReplacement,
    sourceLinks: profile.sourceLinks
  };

  return {
    ...result,
    discrepancyNote:
      isDiscrepancy === "Needs verification"
        ? `${name || "This person"} needs automated research verification. Add GEMINI_API_KEY to server/.env so Gemini can fill current role, organization, location, party, district, sources, and discrepancy status.`
        : generateDiscrepancy({}, result)
  };
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "dm-qa-helper", apiKeysConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/analyze", (req, res) => {
  analyzeDecisionMaker(req.body || {})
    .then((result) => res.json(result))
    .catch((error) => {
      console.error(error);
      res.status(500).json({
        error: "Analyze failed",
        message: error.message
      });
    });
});

app.listen(port, () => {
  console.log(`Decision Maker QA Helper API running on http://localhost:${port}`);
});
