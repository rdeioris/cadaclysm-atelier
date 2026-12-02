// timingTable: medians per group over the timed frames, sorted, shares of the frame.
import assert from "node:assert/strict";
import { timingTable } from "../gputiming.js";

assert.deepEqual(timingTable([]), { frameMs: 0, rows: [] });

const samples = [
    { frameMs: 20, groups: [{ name: "iterate", ms: 10 }, { name: "begin", ms: 3 }, { name: "forces", ms: 1 }] },
    { frameMs: 16, groups: [{ name: "iterate", ms: 8 }, { name: "begin", ms: 4 }, { name: "forces", ms: 1 }, { name: "welds", ms: 2 }] },
    { frameMs: 18, groups: [{ name: "iterate", ms: 9 }, { name: "begin", ms: 2 }, { name: "forces", ms: 0.5 }] },
];
const t = timingTable(samples);
assert.equal(t.frameMs, 18, "median frame");
assert.deepEqual(t.rows.map((r) => r.name), ["iterate", "begin", "welds", "forces"], "biggest first");
assert.deepEqual(t.rows.map((r) => r.ms), [9, 3, 2, 1], "median per group; welds over the one sample that has it");
for (const r of t.rows) assert.ok(Math.abs(r.share - r.ms / 18) < 1e-12, `${r.name} share`);
assert.ok(Math.abs(t.rows.reduce((a, r) => a + r.share, 0) - (9 + 3 + 2 + 1) / 18) < 1e-12, "shares sum to groups / frame");
// the even-count median is the mean of the middle two
assert.equal(timingTable([{ frameMs: 10, groups: [{ name: "a", ms: 1 }] }, { frameMs: 20, groups: [{ name: "a", ms: 3 }] }]).rows[0].ms, 2);
console.log("ok gputiming");
