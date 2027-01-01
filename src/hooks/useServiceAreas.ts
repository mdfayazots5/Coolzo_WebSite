import { useEffect, useState } from "react";
import { CatalogService } from "../services/catalogService";
import { useContent } from "../contexts/ContentContext";

// Shown only if neither the CMS block nor the live zones API gives a list.
const FALLBACK_AREAS = [
  "Banjara Hills", "Jubilee Hills", "Gachibowli", "Madhapur",
  "Kukatpally", "Kondapur", "Secunderabad", "Hitech City",
];

/**
 * The one list of served areas, shared by Home and Contact: the published CMS block
 * "contact.areas" (comma-separated) when set, otherwise the live service zones.
 */
export function useServiceAreas(): string[] {
  const { getBlock } = useContent();
  const [zones, setZones] = useState<string[]>([]);

  useEffect(() => {
    CatalogService.getZones()
      .then((list) =>
        setZones(
          (list ?? [])
            // The lookup returns active zones only; the city-wide catch-all is not an area name.
            .filter((z) => z.isActive !== false && !/city-?wide/i.test(z.zoneName))
            .map((z) => z.zoneName),
        ),
      )
      .catch(() => {/* keep the fallback */});
  }, []);

  const published = (getBlock("contact.areas")?.content ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  if (published.length > 0) return published;
  return zones.length > 0 ? zones : FALLBACK_AREAS;
}
