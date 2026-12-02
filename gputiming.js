// The GPU timing mode's table (?gpuTiming=1): the median of each group's ms over the timed frames,
// biggest first, and each group's share of the frame (View.stepClothTimed's samples).
const median = (a) => {
    const s = [...a].sort((x, y) => x - y), h = s.length >> 1;
    return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

// samples: [{ frameMs, groups: [{ name, ms }] }]. A group a sample lacks (the welds on a draped
// frame) counts over the samples that have it.
export function timingTable(samples) {
    if (!samples?.length) return { frameMs: 0, rows: [] };
    const frameMs = median(samples.map((s) => s.frameMs));
    const by = new Map();
    for (const s of samples) for (const g of s.groups) { if (!by.has(g.name)) by.set(g.name, []); by.get(g.name).push(g.ms); }
    const rows = [...by].map(([name, ms]) => ({ name, ms: median(ms) })).sort((a, b) => b.ms - a.ms)
        .map((r) => ({ ...r, share: frameMs > 0 ? r.ms / frameMs : 0 }));
    return { frameMs, rows };
}
