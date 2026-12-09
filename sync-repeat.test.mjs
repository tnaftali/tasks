import test from "node:test";
import assert from "node:assert/strict";
import { merge, spawnMissed, nextDate } from "./logic.js";

// A daily "take the bin out", synced on a phone and a laptop.
const base = () => ({ id: "bin", text: "Take the bin out", done: false, u: 1000, date: "2026-11-20", rep: { n: 1, unit: "day", mode: "schedule" } });
const side = (tasks, tomb = {}) => ({ tasks, tomb, ou: 0, lists: [] });

test("a stale device does not bring back occurrences another device already completed", () => {
  // Phone: ticked it off on the 20th, 21st, 22nd and 23rd. Each tick moves the date on.
  const phone = base();
  for (const [d, at] of [["2026-11-20", 2000], ["2026-11-21", 3000], ["2026-11-22", 4000], ["2026-11-23", 5000]]) { phone.date = nextDate(d, phone.rep, d); phone.u = at; }
  assert.equal(phone.date, "2026-11-24");
  // Laptop: last opened on the 19th, opened again on the 24th. It draws before it syncs, and spawns the "missed" days.
  const laptop = [base()];
  spawnMissed(laptop, {}, "2026-11-24");
  const merged = merge(side(laptop), side([phone]));
  assert.deepEqual(merged.tasks.map((t) => t.id), ["bin"], "no copies for days the phone completed");
  assert.equal(merged.tasks[0].date, "2026-11-24");
});

test("occurrences really missed still show up as their own tasks", () => {
  // Phone ticked it off on the 20th only, then nobody opened the app until the laptop on the 24th.
  const phone = { ...base(), date: "2026-11-21", u: 2000 };
  const laptop = [base()];
  spawnMissed(laptop, {}, "2026-11-24");
  const merged = merge(side(laptop), side([phone]));
  spawnMissed(merged.tasks, merged.tomb, "2026-11-24"); // the next draw, on the merged data
  assert.deepEqual(merged.tasks.map((t) => t.id).sort(), ["bin", "bin@2026-11-21", "bin@2026-11-22", "bin@2026-11-23"]);
});

test("a missed copy someone ticked off or edited survives the merge", () => {
  const phone = { ...base(), date: "2026-11-24", u: 5000 };
  const laptop = [base()];
  spawnMissed(laptop, {}, "2026-11-24");
  laptop.find((t) => t.id === "bin@2026-11-22").done = true; laptop.find((t) => t.id === "bin@2026-11-22").u = 6000;
  const merged = merge(side(laptop), side([phone]));
  assert.ok(merged.tasks.some((t) => t.id === "bin@2026-11-22" && t.done));
});

test("a repeating task deleted elsewhere does not come back as missed copies", () => {
  const laptop = [base()];
  spawnMissed(laptop, {}, "2026-11-24");
  const merged = merge(side(laptop), side([], { bin: 7000 }));
  assert.deepEqual(merged.tasks.map((t) => t.id), []);
});

test("recently deleted syncs: both sides' deletions, newest first, a restore wins over the tombstone", async () => {
  const { normalize, BIN_MAX } = await import("./logic.js");
  const t = (id, u) => ({ id, text: id, done: false, u });
  const a = { ...side([], { x: 50 }), bin: [{ at: 50, t: t("x", 10) }] };
  const b = { ...side([], { y: 60 }), bin: [{ at: 60, t: t("y", 20) }] };
  const m = merge(a, b);
  assert.deepEqual(m.bin.map((e) => e.t.id), ["y", "x"]);
  // restored on one device: a fresh edit beats the tombstone the other device still has
  const restored = merge({ ...side([t("x", 99)]), bin: m.bin }, { ...side([], { x: 50 }), bin: m.bin });
  assert.deepEqual(restored.tasks.map((x) => x.id), ["x"]);
  // an older app's side (no bin) keeps it; the bin stays bounded
  assert.equal(merge(normalize({ tasks: [] }), a).bin.length, 1);
  const many = Array.from({ length: BIN_MAX + 20 }, (_, i) => ({ at: i, t: t(`k${i}`, i) }));
  assert.equal(normalize({ bin: many }).bin.length, BIN_MAX);
});

test("folds sync: newest change wins, a first sync wipes nothing, an older app's side is ignored", async () => {
  const { normalize, cleanUi, UI_MAX } = await import("./logic.js");
  const ui = (u, ...folded) => ({ u, folded, nav: [], cal: false });
  const s = (x) => ({ ...side([]), ui: x });
  // first sync after the update: both devices start at u 0 with their own folds; each keeps its own
  assert.deepEqual(merge(s(ui(0, "a")), s(ui(0, "b"))).ui.folded, ["a"]);
  assert.deepEqual(merge(s(ui(0, "b")), s(ui(0, "a"))).ui.folded, ["b"]);
  // a change made after that wins on every device
  assert.deepEqual(merge(s(ui(0, "a")), s(ui(5000, "b", "c"))).ui.folded, ["b", "c"]);
  // a server copy written by an older app has no folds: it loses even to u 0
  const old = normalize({ tasks: [] });
  assert.equal(old.ui.u, -1);
  assert.deepEqual(merge(s(ui(0, "a")), old).ui.folded, ["a"]);
  assert.deepEqual(merge(old, s(ui(0, "a"))).ui.folded, ["a"]);
  // junk is dropped, the list stays bounded
  assert.deepEqual(cleanUi({ u: 3, folded: ["x", 7, "x", null], nav: "no", cal: "yes" }), { u: 3, folded: ["x"], nav: [], cal: false });
  assert.equal(cleanUi({ u: 1, folded: Array.from({ length: UI_MAX + 50 }, (_, i) => `k${i}`) }).folded.length, UI_MAX);
});
