// The floor (arrange.js withFloor): with no avatar, the sample T-shirt sews, falls and comes to
// rest on the grid's plane instead of falling through it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadKernel } from "./package.mjs";
import { Atelier } from "../kernel.js";
import { Drape } from "../cloth.js";

const k = await loadKernel();
const a = new Atelier(k);
a.load(readFileSync(new URL("../assets/tshirt.json", import.meta.url), "utf8"));
const drape = new Drape(k, null);
drape.build(a.save());
const lowest = () => { const p = drape.positions(); let y = Infinity; for (let i = 1; i < p.length; i += 3) y = Math.min(y, p[i]); return y; };
const y0 = lowest();
assert.ok(y0 > 300, `the shirt starts well above the floor (${y0} mm)`);
let frames = 0, y = y0;
for (; frames < 1500 && !(drape.phase !== "sewing" && y < 50); frames++) { drape.step(); y = lowest(); }
for (let i = 0; i < 60; i++, frames++) { drape.step(); y = Math.min(y, lowest()); }
assert.notEqual(drape.phase, "sewing", "the shirt sewed and fell");
assert.ok(y > -2 && y < 50, `the shirt lies on the floor, its lowest point ${y.toFixed(2)} mm (frame ${frames})`);
console.log(`ok - floor: the shirt falls from ${y0.toFixed(0)} mm and rests on the floor (lowest ${y.toFixed(2)} mm after ${frames} frames)`);
