import type { CustomerEquipmentResponse } from "../../types/equipment";

// Saved values such as "Split AC AC" are shown with a single "AC".
const clean = (value?: string) => (value ?? "").trim().replace(/\bAC(?:\s+AC\b)+/gi, "AC");

/** Title and second line for a unit; brand may be missing, so the AC type stands in as the title. */
export function equipmentLabels(unit: CustomerEquipmentResponse) {
  const type = clean(unit.type);
  const typeLabel = !type ? "AC unit" : /\bAC\b/i.test(type) ? type : `${type} AC`;
  const brand = clean(unit.brand);
  const title = brand || typeLabel;
  const name = clean(unit.name);
  const repeatsTitle = [title, typeLabel].some((v) => v.toLowerCase() === name.toLowerCase());
  return { brand, title, typeLabel, name: repeatsTitle ? "" : name };
}
