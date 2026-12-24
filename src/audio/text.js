// How a line is cut into sentences and named. tools/record.py does the same thing, so the two must agree. A line that is said is one recording, named by its sentences joined with a space.
export const clean = t => t.normalize('NFC').replace(/[“”„"«»]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
export const sentences = t => clean(t).split(/(?<=[.!?…])\s+/).filter(s => /[\p{L}\p{N}]/u.test(s));
// FNV-1a over the UTF-8 bytes, as eight hex digits.
export const key = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
