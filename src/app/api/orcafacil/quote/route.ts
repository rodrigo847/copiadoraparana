import {
  calculateCalculatorItem,
  getCalculatorOrderTotal,
  SPECIAL_PRODUCTS,
  type CalculatorItemInput,
  type CalculatedBudgetItem,
} from "../../../../lib/orcamento-calculation.ts";
import {
  FINISHING_TYPES,
  MATERIALS,
  OPTIONAL_FINISHING_TYPES,
  PRINTING_TYPES,
  RIGID_MATERIALS,
  VERSO_TYPES,
} from "../../../../lib/orcamento-pricing.ts";

const MAX_QUOTE_ITEMS = 50;

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, allowedKeys: string[]): boolean {
  return Object.keys(value).every((key) => allowedKeys.includes(key));
}

function isCalculatorItemInput(value: unknown): value is CalculatorItemInput {
  if (!isRecord(value) || !Number.isInteger(value.quantity)) return false;

  if ("specialProduct" in value) {
    return (
      typeof value.specialProduct === "string" &&
      hasOnlyKeys(value, ["quantity", "specialProduct"])
    );
  }

  return (
    hasOnlyKeys(value, [
      "quantity",
      "height",
      "width",
      "unit",
      "material",
      "printingType",
      "rigidMaterial",
      "finishing",
      "optionalFinishing",
      "verso",
    ]) &&
    typeof value.height === "number" &&
    typeof value.width === "number" &&
    (value.unit === "cm" || value.unit === "m2") &&
    typeof value.material === "string" &&
    typeof value.printingType === "string" &&
    typeof value.rigidMaterial === "string" &&
    typeof value.finishing === "string" &&
    typeof value.optionalFinishing === "string" &&
    typeof value.verso === "string"
  );
}

function roundCurrency(value: number): number {
  return Number(value.toFixed(2));
}

function describeItem(item: CalculatedBudgetItem): string {
  if (item.specialProduct) {
    return SPECIAL_PRODUCTS[item.specialProduct]?.name ?? item.specialProduct;
  }

  const substrate =
    item.material !== "sem_material"
      ? MATERIALS[item.material]?.name
      : RIGID_MATERIALS[item.rigidMaterial]?.name;
  const parts = [
    `${item.height}x${item.width}${item.unit}`,
    substrate,
    item.printingType !== "sem_impressao" ? PRINTING_TYPES[item.printingType]?.name : null,
    item.finishing !== "sem_acabamento" ? FINISHING_TYPES[item.finishing]?.name : null,
    item.optionalFinishing !== "sem_opcional"
      ? OPTIONAL_FINISHING_TYPES[item.optionalFinishing]?.name
      : null,
    item.verso !== "sem_verso" ? VERSO_TYPES[item.verso]?.name : null,
  ];

  return parts.filter(Boolean).join(", ");
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "O corpo da requisição deve ser um JSON válido." }, 400);
  }

  if (!isRecord(body) || !Array.isArray(body.items) || body.items.length === 0) {
    return jsonResponse(
      { ok: false, error: 'Informe "items" com pelo menos um item de orçamento.' },
      400,
    );
  }

  if (body.items.length > MAX_QUOTE_ITEMS) {
    return jsonResponse(
      { ok: false, error: `O orçamento aceita no máximo ${MAX_QUOTE_ITEMS} itens.` },
      413,
    );
  }

  if (!body.items.every(isCalculatorItemInput)) {
    return jsonResponse({ ok: false, error: "Um ou mais itens possuem campos inválidos." }, 400);
  }

  const calculatedItems: CalculatedBudgetItem[] = [];
  const itemMinimumPurchases: number[] = [];
  const itemMinimumApplied: boolean[] = [];
  for (const [index, input] of body.items.entries()) {
    const result = calculateCalculatorItem(input);
    if (!result.ok) {
      return jsonResponse(
        { ok: false, itemIndex: index, error: result.error },
        422,
      );
    }
    calculatedItems.push(result.item);
    itemMinimumPurchases.push(result.itemMinimumPurchase);
    itemMinimumApplied.push(result.minimumApplied);
  }

  const totals = getCalculatorOrderTotal(calculatedItems);

  return jsonResponse({
    ok: true,
    currency: "BRL",
    items: calculatedItems.map((item, index) => ({
      specification: describeItem(item),
      quantity: item.quantity,
      unitPrice: roundCurrency(item.unitPrice),
      total: roundCurrency(item.totalPrice),
      minimumPurchase: roundCurrency(itemMinimumPurchases[index]),
      minimumApplied: itemMinimumApplied[index],
    })),
    subtotal: roundCurrency(totals.subtotal),
    total: roundCurrency(totals.total),
    orderMinimumApplied: totals.minimumApplied,
    disclaimer: "Valores calculados com as regras e preços atuais da calculadora OrçaFácil.",
  });
}
