export function generateDiscrepancy(input, result) {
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
