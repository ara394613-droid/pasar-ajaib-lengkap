import assert from "node:assert/strict";
import { toCSV } from "../src/csv.js";

const csv = toCSV(["Nama", "Catatan"], [["Ayu", "baik, teliti"], ["Bima", '=HYPERLINK("x")'], ["Cici", 'kata "pasar"']]);
assert.ok(csv.startsWith("\uFEFF"));
assert.ok(csv.includes('"baik, teliti"'));
assert.ok(csv.includes("'=HYPERLINK("));
assert.ok(csv.includes('"kata ""pasar"""'));
console.log("CSV tests lulus.");
