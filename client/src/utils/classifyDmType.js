const normalize = (value = "") => value.toLowerCase().trim();

const includesAny = (text, terms) => terms.some((term) => text.includes(term));

export function classifyDmType(position = "", category = "Political") {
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
  if (
    title === "president" ||
    title === "vice president" ||
    includesAny(title, ["president of the united states", "vice president of the united states"])
  ) {
    return "US Pres/VP";
  }

  if (includesAny(title, ["u.s. senator", "us senator", "united states senator"])) {
    return "Federal Senator";
  }

  if (
    includesAny(title, [
      "u.s. representative",
      "us representative",
      "congressman",
      "congresswoman",
      "speaker of the house"
    ])
  ) {
    return "Federal Rep";
  }

  if (
    includesAny(title, [
      "cabinet secretary",
      "secretary of",
      "federal agency",
      "fda",
      "doj",
      "hhs",
      "ice",
      "nasa",
      "cbp"
    ])
  ) {
    return "Federal Official";
  }

  if (includesAny(title, ["congressional staff", "white house staff"])) {
    return "Federal Staffer";
  }

  if (includesAny(title, ["governor"]) && !includesAny(title, ["staff"])) {
    return "Governor";
  }

  if (includesAny(title, ["state senator"])) {
    return "State Senator";
  }

  if (
    includesAny(title, [
      "state representative",
      "assembly member",
      "house member",
      "speaker of state house"
    ])
  ) {
    return "State Rep";
  }

  if (includesAny(title, ["state staff", "governor staff"])) {
    return "State Staffer";
  }

  if (
    includesAny(title, [
      "state attorney general",
      "secretary of state",
      "commissioner"
    ])
  ) {
    return "State Official";
  }

  if (includesAny(title, ["mayor"]) && !includesAny(title, ["staff"])) {
    return "Mayor";
  }

  if (
    includesAny(title, [
      "city council",
      "county commissioner",
      "school board"
    ])
  ) {
    return "Local Official";
  }

  if (includesAny(title, ["mayor staff", "city staff", "county staff"])) {
    return "Local Staffer";
  }

  return "Needs verification";
}
