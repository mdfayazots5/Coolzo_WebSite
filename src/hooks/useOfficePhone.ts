import { useContent } from "../contexts/ContentContext";

/** The published contact number (CMS block contact.phone), with the same fallback the footer uses. */
export function useOfficePhone(): { phone: string; tel: string } {
  const { getBlock } = useContent();
  const phone = getBlock("contact.phone")?.content?.trim() || "7075949956";
  return { phone: `+91 ${phone}`, tel: `tel:+91${phone.replace(/\D/g, "")}` };
}
