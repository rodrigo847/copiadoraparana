import {
  FINISHING_TYPES,
  MATERIALS,
  MAX_QUANTITY,
  MINIMUM_PURCHASE,
  OPTIONAL_FINISHING_TYPES,
  PRINTING_TYPES,
  RIGID_MATERIALS,
  VERSO_TYPES,
  getEffectiveAreaM2,
  getManuseioPricePerUnit,
  getMinimumPurchaseForItem,
  getPrintingPricePerM2,
  getSmallPiecePriceMultiplier,
  getUnitPriceWithSmallPieceMinimum,
  isBannerMaterial,
  isValidBannerSize,
  type Unit,
} from "./orcamento-pricing.ts";

export const SPECIAL_PRODUCTS: Record<string, { name: string; unitPrice: number }> = {
  dtf_a4: { name: "DTF A4", unitPrice: 25 },
  dtf_a3: { name: "DTF A3", unitPrice: 40 },
  roll_up_80x200: { name: "Roll-up 80x200cm", unitPrice: 350 },
  placa_pix_10x15: { name: "Placa Pix 10x15cm*", unitPrice: 25 },
  placa_pix_15x20: { name: "Placa Pix 15x20cm*", unitPrice: 35 },
};

export const MAX_CALCULATOR_SIDE_CM = 5000;

export type CalculatorItemInput = {
  quantity: number;
  specialProduct?: string;
  height?: number;
  width?: number;
  unit?: Unit;
  material?: string;
  printingType?: string;
  rigidMaterial?: string;
  finishing?: string;
  optionalFinishing?: string;
  verso?: string;
};

export type CalculatedBudgetItem = {
  specialProduct: string;
  height: number;
  width: number;
  unit: Unit;
  material: string;
  printingType: string;
  rigidMaterial: string;
  quantity: number;
  areaM2: number;
  unitPrice: number;
  totalPrice: number;
  finishing: string;
  optionalFinishing: string;
  verso: string;
};

export type CalculatorItemResult =
  | {
      ok: true;
      item: CalculatedBudgetItem;
      baseUnitPrice: number;
      itemMinimumPurchase: number;
      rawTotalPrice: number;
      minimumApplied: boolean;
    }
  | { ok: false; error: string };

function isCatalogKey(catalog: Record<string, unknown>, key: string): boolean {
  return Object.hasOwn(catalog, key);
}

function toAreaM2(height: number, width: number, unit: Unit): number {
  if (unit === "m2") return height * width;
  const multiplier = unit === "mm" ? 0.001 : 0.01;
  return height * multiplier * (width * multiplier);
}

function toCm(value: number, unit: Unit): number {
  if (unit === "mm") return value / 10;
  if (unit === "cm") return value;
  return value * 100;
}

export function isOptionalFinishingAvailable(
  material: string,
  rigidMaterial: string,
  printingType: string,
): boolean {
  const isPsRigidMaterial =
    rigidMaterial === "ps_1mm" || rigidMaterial === "ps_2mm" || rigidMaterial === "ps_3mm";

  return (
    material === "vinil_premium_color" ||
    material === "vinil_branco_brilho" ||
    material === "vinil_branco_fosco" ||
    material === "vinil_transparente_brilho" ||
    isPsRigidMaterial ||
    printingType === "uv"
  );
}

export function calculateCalculatorItem(input: CalculatorItemInput): CalculatorItemResult {
  const { quantity, specialProduct } = input;

  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_QUANTITY) {
    return { ok: false, error: `Quantidade deve ser entre 1 e ${MAX_QUANTITY}.` };
  }

  if (specialProduct !== undefined) {
    if (!Object.hasOwn(SPECIAL_PRODUCTS, specialProduct)) {
      return { ok: false, error: "Selecione um produto especial valido." };
    }

    const product = SPECIAL_PRODUCTS[specialProduct];

    return {
      ok: true,
      item: {
        specialProduct,
        height: 0,
        width: 0,
        unit: "cm",
        material: "sem_material",
        printingType: "sem_impressao",
        rigidMaterial: "sem_rigido",
        quantity,
        areaM2: 0,
        unitPrice: product.unitPrice,
        totalPrice: product.unitPrice * quantity,
        finishing: "sem_acabamento",
        optionalFinishing: "sem_opcional",
        verso: "sem_verso",
      },
      baseUnitPrice: product.unitPrice,
      itemMinimumPurchase: 0,
      rawTotalPrice: product.unitPrice * quantity,
      minimumApplied: false,
    };
  }

  const {
    height,
    width,
    unit,
    material,
    printingType,
    rigidMaterial,
    finishing,
    optionalFinishing,
    verso,
  } = input;

  if (
    !Number.isFinite(height) ||
    !Number.isFinite(width) ||
    height === undefined ||
    width === undefined ||
    height <= 0 ||
    width <= 0
  ) {
    return { ok: false, error: "Informe altura e largura validas." };
  }

  if (
    unit === undefined ||
    !["cm", "m2"].includes(unit) ||
    material === undefined ||
    printingType === undefined ||
    rigidMaterial === undefined ||
    finishing === undefined ||
    optionalFinishing === undefined ||
    verso === undefined ||
    !isCatalogKey(MATERIALS, material) ||
    !isCatalogKey(PRINTING_TYPES, printingType) ||
    !isCatalogKey(RIGID_MATERIALS, rigidMaterial) ||
    !isCatalogKey(FINISHING_TYPES, finishing) ||
    !isCatalogKey(OPTIONAL_FINISHING_TYPES, optionalFinishing) ||
    !isCatalogKey(VERSO_TYPES, verso)
  ) {
    return { ok: false, error: "Selecione opções válidas para o orçamento." };
  }

  if (material === "sem_material" && rigidMaterial === "sem_rigido") {
    return { ok: false, error: "Selecione Adesivo ou Material Rigido." };
  }

  const hCm = toCm(height, unit);
  const wCm = toCm(width, unit);
  if (
    !Number.isFinite(hCm) ||
    !Number.isFinite(wCm) ||
    hCm > MAX_CALCULATOR_SIDE_CM ||
    wCm > MAX_CALCULATOR_SIDE_CM
  ) {
    return { ok: false, error: "As dimensões devem ter no máximo 50m por lado." };
  }

  if ((material.startsWith("vinil_") || material === "adesivo_perfurado") && wCm > 100) {
    return { ok: false, error: "Para adesivo, a largura maxima e 100cm." };
  }

  if (
    (material.startsWith("vinil_") || material === "adesivo_perfurado") &&
    hCm > 5000
  ) {
    return { ok: false, error: "Para adesivo, a altura maxima e 50m." };
  }

  if (isBannerMaterial(material) && (wCm > 180 || hCm > 5000)) {
    return { ok: false, error: "Para banner, a largura maxima e 180cm e a altura maxima e 50m." };
  }

  if (printingType === "uv" && (hCm > 60 || wCm > 90)) {
    return { ok: false, error: "Impressao UV: maximo 60cm x 90cm." };
  }

  if (printingType === "eco_solvente" && rigidMaterial !== "sem_rigido") {
    return { ok: false, error: "Eco-solvente permite apenas Adesivo/Banner (sem material rigido)." };
  }

  if (isBannerMaterial(material) && !isValidBannerSize(hCm, wCm)) {
    return { ok: false, error: "Para banner, o tamanho minimo e 60cm x 80cm." };
  }

  if (material !== "sem_material" && printingType === "uv") {
    return { ok: false, error: "Adesivo/Banner permite apenas Eco-solvente." };
  }

  if (
    rigidMaterial !== "sem_rigido" &&
    printingType !== "uv" &&
    printingType !== "sem_impressao"
  ) {
    return { ok: false, error: "Para material rigido, selecione UV ou Sem impressao." };
  }

  if (verso === "com_verso" && printingType === "sem_impressao") {
    return { ok: false, error: "Para incluir verso, selecione um tipo de impressao." };
  }

  const canUseOptionalFinishing = isOptionalFinishingAvailable(
    material,
    rigidMaterial,
    printingType,
  );
  if (!canUseOptionalFinishing && optionalFinishing !== "sem_opcional") {
    return { ok: false, error: "O item extra selecionado não está disponível para este material." };
  }

  const pieceAreaM2 = toAreaM2(height, width, unit);
  const areaM2 = getEffectiveAreaM2(height, width, unit, material, finishing);
  if (![pieceAreaM2, areaM2].every((area) => Number.isFinite(area) && area >= 0)) {
    return { ok: false, error: "As dimensões excedem o limite de cálculo do orçamento." };
  }

  const materialPrice = MATERIALS[material].pricePerM2;
  const printingPrice = getPrintingPricePerM2(printingType, pieceAreaM2);
  const rigidPrice = RIGID_MATERIALS[rigidMaterial].pricePerM2;
  const finishingPrice = FINISHING_TYPES[finishing].pricePerM2;
  const optionalFinishingPrice =
    canUseOptionalFinishing &&
    optionalFinishing !== "fita_dupla_face" &&
    optionalFinishing !== "manuseio"
      ? OPTIONAL_FINISHING_TYPES[optionalFinishing].pricePerM2
      : 0;
  const doubleSidedTapePrice =
    optionalFinishing === "fita_dupla_face"
      ? (hCm / 100) * 2 * OPTIONAL_FINISHING_TYPES.fita_dupla_face.pricePerM2
      : 0;
  const manuseioPrice = getManuseioPricePerUnit(optionalFinishing, hCm, wCm);
  const smallPieceMultiplier = getSmallPiecePriceMultiplier(
    material,
    printingType,
    pieceAreaM2,
    areaM2,
  );
  const versoPrice = VERSO_TYPES[verso].pricePerM2 * areaM2;
  const baseUnitPrice = getUnitPriceWithSmallPieceMinimum(
    areaM2 *
      (materialPrice + printingPrice + rigidPrice + finishingPrice + optionalFinishingPrice) *
        smallPieceMultiplier +
      doubleSidedTapePrice +
      manuseioPrice +
      versoPrice,
    hCm,
    wCm,
  );
  const itemMinimumPurchase = getMinimumPurchaseForItem(material, printingType, hCm, wCm);
  const rawTotalPrice = baseUnitPrice * quantity;
  const totalPrice = Math.max(rawTotalPrice, itemMinimumPurchase);
  if (
    ![baseUnitPrice, rawTotalPrice, totalPrice].every(
      (price) => Number.isFinite(price) && price >= 0,
    )
  ) {
    return { ok: false, error: "O valor calculado está fora do limite permitido." };
  }

  return {
    ok: true,
    item: {
      specialProduct: "",
      height,
      width,
      unit,
      material,
      printingType,
      rigidMaterial,
      quantity,
      areaM2,
      unitPrice: totalPrice / quantity,
      totalPrice,
      finishing,
      optionalFinishing: canUseOptionalFinishing ? optionalFinishing : "sem_opcional",
      verso,
    },
    baseUnitPrice,
    itemMinimumPurchase,
    rawTotalPrice,
    minimumApplied: rawTotalPrice < itemMinimumPurchase,
  };
}

export function getCalculatorOrderTotal(items: CalculatedBudgetItem[]): {
  subtotal: number;
  total: number;
  minimumApplied: boolean;
} {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const hasStandardItems = items.some((item) => !item.specialProduct);
  const minimumApplied = hasStandardItems && subtotal < MINIMUM_PURCHASE;

  return {
    subtotal,
    total: minimumApplied ? MINIMUM_PURCHASE : subtotal,
    minimumApplied,
  };
}
