import assert from "node:assert/strict";
import test from "node:test";
import { buildQuote } from "./orcamento-quote.ts";

test("the existing chat still calculates a quote after sharing its engine", () => {
  const result = buildQuote("100 adesivos 3x3cm em vinil fosco com meio corte");

  assert.equal(result.ok, true);
  assert.match(result.summary, /R\$\s*60,00/);
});

test("the existing chat asks for dimensions when they are missing", () => {
  const result = buildQuote("quero um orçamento de adesivos");

  assert.equal(result.ok, false);
  assert.deepEqual(result.missing, ["tamanho (ex: 3x3cm)"]);
});
