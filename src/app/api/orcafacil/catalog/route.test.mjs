import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "./route.ts";

test("publishes the live calculator catalog and price units", async () => {
  const response = await GET();
  const catalog = await response.json();
  const matteVinyl = catalog.materials.find((item) => item.id === "vinil_branco_fosco");
  const tape = catalog.optionalFinishingTypes.find((item) => item.id === "fita_dupla_face");
  const dtfA4 = catalog.specialProducts.find((item) => item.id === "dtf_a4");

  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(matteVinyl.rate, 35);
  assert.equal(tape.unit, "metro_linear");
  assert.equal(dtfA4.rate, 25);
});
