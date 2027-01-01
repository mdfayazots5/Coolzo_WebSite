/**
 * What each AMC plan includes, as confirmed by the owner: Basic has 2 visits a year; Comprehensive
 * has 4 visits, parts cover and priority support. Do not add a benefit here that is not confirmed.
 */
export function amcBenefits(planName: string): string[] {
  if (/comprehensive/i.test(planName)) {
    return ["4 service visits a year", "Parts cover", "Priority support"];
  }
  if (/basic/i.test(planName)) {
    return ["2 service visits a year"];
  }
  return [];
}
