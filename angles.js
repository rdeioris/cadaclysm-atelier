// Fold angles at the kernel boundary. The garment document and the kernel hold a fold line's
// angle in radians in [0, 2π] (π flat, 2π folds fully one way, 0 the other); the panel shows
// and takes degrees (180 flat, 0..360). Pure; no kernel needed.
export const FLAT = Math.PI;
export const FULL = 2 * Math.PI;
/** Degrees (a panel value) to the document's radians, kept inside [0, 2π]. */
export function foldRadians(deg) { return Math.min(FULL, Math.max(0, (deg * Math.PI) / 180)); }
/** The document's radians to the panel's degrees, rounded to 1e-9 so 90° reads back as 90. */
export function foldDegrees(rad) { return Math.round(((rad * 180) / Math.PI) * 1e9) / 1e9; }
/** Whether a document angle is the kernel's default, flat (a record then leaves `angle` out). */
export function isFlat(rad) { return Math.abs(rad - FLAT) < 1e-12; }
