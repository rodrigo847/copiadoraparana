import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "./route.ts";

const stickerItem = {
  quantity: 100,
  height: 3,
  width: 3,
  unit: "cm",
  material: "vinil_branco_fosco",
  printingType: "eco_solvente",
  rigidMaterial: "sem_rigido",
  finishing: "meio_corte",
  optionalFinishing: "sem_opcional",
  verso: "sem_verso",
};

function createRequest(body) {
  return new Request("https://copiadoraparana.com.br/api/orcafacil/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

test("returns a quote calculated with the same prices and rules as the calculator", async () => {
  const response = await POST(
    createRequest(JSON.stringify({ items: [stickerItem] })),
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.ok, true);
  assert.equal(result.currency, "BRL");
  assert.equal(result.items[0].total, 60);
  assert.equal(result.items[0].minimumPurchase, 60);
  assert.equal(result.items[0].minimumApplied, true);
  assert.equal(result.subtotal, 60);
  assert.equal(result.total, 60);
  assert.equal(result.orderMinimumApplied, false);
  assert.match(result.items[0].specification, /Vinil Fosco/i);
  assert.match(result.disclaimer, /preços atuais da calculadora OrçaFácil/);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("supports the calculator's linear tape price and fixed-price products", async () => {
  const tapeItem = {
    quantity: 10,
    height: 10,
    width: 20,
    unit: "cm",
    material: "sem_material",
    printingType: "uv",
    rigidMaterial: "ps_2mm",
    finishing: "sem_acabamento",
    optionalFinishing: "fita_dupla_face",
    verso: "sem_verso",
  };
  const response = await POST(
    createRequest(
      JSON.stringify({
        items: [tapeItem, { quantity: 3, specialProduct: "dtf_a4" }],
      }),
    ),
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.items[0].unitPrice, 11.8);
  assert.equal(result.items[0].total, 118);
  assert.equal(result.items[1].total, 75);
  assert.equal(result.total, 193);
});

test("returns a client error for invalid JSON", async () => {
  const response = await POST(createRequest("{"));
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.ok, false);
});

test("rejects a request with missing calculator fields", async () => {
  const response = await POST(createRequest(JSON.stringify({ items: [{ quantity: 1 }] })));
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.ok, false);
});

test("rejects a banner below the calculator's minimum size", async () => {
  const response = await POST(
    createRequest(
      JSON.stringify({
        items: [
          {
            ...stickerItem,
            quantity: 1,
            height: 50,
            width: 70,
            material: "banner_brilho",
            printingType: "eco_solvente",
            finishing: "sem_acabamento",
          },
        ],
      }),
    ),
  );
  const result = await response.json();

  assert.equal(response.status, 422);
  assert.equal(result.ok, false);
  assert.equal(result.itemIndex, 0);
});

test("does not return a successful quote for dimensions that overflow", async () => {
  const response = await POST(
    createRequest(
      JSON.stringify({
        items: [
          {
            ...stickerItem,
            height: 1e308,
            width: 1e308,
            unit: "m2",
          },
        ],
      }),
    ),
  );
  const result = await response.json();

  assert.equal(response.status, 422);
  assert.equal(result.ok, false);
  assert.equal(result.itemIndex, 0);
});

test("rejects quote lists larger than the documented limit", async () => {
  const response = await POST(
    createRequest(JSON.stringify({ items: Array.from({ length: 51 }, () => stickerItem) })),
  );
  const result = await response.json();

  assert.equal(response.status, 413);
  assert.equal(result.ok, false);
});
