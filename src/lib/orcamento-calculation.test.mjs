import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCalculatorItem,
  getCalculatorOrderTotal,
  SPECIAL_PRODUCTS,
} from "./orcamento-calculation.ts";

function stickerInput(overrides = {}) {
  return {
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
    ...overrides,
  };
}

test("calculates standard items with the calculator minimum and final unit price", () => {
  const result = calculateCalculatorItem(stickerInput());

  assert.equal(result.ok, true);
  assert.equal(result.item.totalPrice, 60);
  assert.equal(result.item.unitPrice, 0.6);
  assert.equal(result.baseUnitPrice, 0.182952);
  assert.equal(result.minimumApplied, true);
});

test("calculates double-sided tape using two linear runs of the item height", () => {
  const result = calculateCalculatorItem({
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
  });

  assert.equal(result.ok, true);
  assert.ok(Math.abs(result.baseUnitPrice - 11.8) < 1e-10);
  assert.ok(Math.abs(result.item.totalPrice - 118) < 1e-10);
});

test("uses fixed prices for the calculator's special products", () => {
  const result = calculateCalculatorItem({ quantity: 3, specialProduct: "dtf_a4" });

  assert.equal(result.ok, true);
  assert.equal(result.item.unitPrice, SPECIAL_PRODUCTS.dtf_a4.unitPrice);
  assert.equal(result.item.totalPrice, 75);
});

test("applies the order minimum only when it contains a standard item", () => {
  const standardItem = calculateCalculatorItem(stickerInput()).item;
  const specialItem = calculateCalculatorItem({
    quantity: 1,
    specialProduct: "placa_pix_10x15",
  }).item;

  assert.deepEqual(getCalculatorOrderTotal([standardItem, specialItem]), {
    subtotal: 85,
    total: 85,
    minimumApplied: false,
  });
  assert.deepEqual(getCalculatorOrderTotal([specialItem]), {
    subtotal: 25,
    total: 25,
    minimumApplied: false,
  });
});

test("rejects banner dimensions below the calculator's minimum", () => {
  const result = calculateCalculatorItem(
    stickerInput({
      quantity: 1,
      height: 50,
      width: 70,
      material: "banner_brilho",
      printingType: "eco_solvente",
      finishing: "sem_acabamento",
    }),
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /tamanho minimo/i);
});

test("rejects dimensions that overflow area or exceed the supported side limit", () => {
  const overflow = calculateCalculatorItem(
    stickerInput({
      height: 1e308,
      width: 1e308,
      unit: "m2",
    }),
  );
  const tooLarge = calculateCalculatorItem(
    stickerInput({
      height: 51,
      width: 1,
      unit: "m2",
    }),
  );

  assert.equal(overflow.ok, false);
  assert.equal(tooLarge.ok, false);
});
