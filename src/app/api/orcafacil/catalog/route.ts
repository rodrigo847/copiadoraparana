import {
  MAX_CALCULATOR_SIDE_CM,
  SPECIAL_PRODUCTS,
} from "../../../../lib/orcamento-calculation.ts";
import {
  BANNER_MINIMUM_PURCHASE,
  FINISHING_TYPES,
  MATERIALS,
  MAX_QUANTITY,
  MINIMUM_PURCHASE,
  OPTIONAL_FINISHING_TYPES,
  PRINTING_TYPES,
  RIGID_MATERIALS,
  UV_MINIMUM_SMALL_PIECE,
  VERSO_TYPES,
} from "../../../../lib/orcamento-pricing.ts";

const optionalFinishingUnits: Record<string, string> = {
  fita_dupla_face: "metro_linear",
  manuseio: "unidade",
};

function asCatalog(entries: Record<string, { name: string; pricePerM2: number }>, unit: string) {
  return Object.entries(entries).map(([id, item]) => ({
    id,
    name: item.name,
    rate: item.pricePerM2,
    unit,
  }));
}

export async function GET(): Promise<Response> {
  return Response.json(
    {
      currency: "BRL",
      units: ["cm", "m2"],
      maxSideCm: MAX_CALCULATOR_SIDE_CM,
      quantityLimit: MAX_QUANTITY,
      minimumPurchases: {
        standardItem: MINIMUM_PURCHASE,
        banner: BANNER_MINIMUM_PURCHASE,
        smallUvPiece: UV_MINIMUM_SMALL_PIECE,
      },
      materials: asCatalog(MATERIALS, "m2"),
      rigidMaterials: asCatalog(RIGID_MATERIALS, "m2"),
      printingTypes: asCatalog(PRINTING_TYPES, "m2"),
      finishingTypes: asCatalog(FINISHING_TYPES, "m2"),
      optionalFinishingTypes: Object.entries(OPTIONAL_FINISHING_TYPES).map(([id, item]) => ({
        id,
        name: item.name,
        rate: item.pricePerM2,
        unit: optionalFinishingUnits[id] ?? "m2",
      })),
      versoTypes: asCatalog(VERSO_TYPES, "m2"),
      specialProducts: Object.entries(SPECIAL_PRODUCTS).map(([id, item]) => ({
        id,
        name: item.name,
        rate: item.unitPrice,
        unit: "unidade",
      })),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
