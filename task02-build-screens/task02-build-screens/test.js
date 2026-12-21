// Run: node test.js   -> writes output/validation-results.csv and evidence/test-log.txt
const fs = require("fs"), L = require("./logic.js");
const real = L.parseCSV(fs.readFileSync("input/practice-data.csv", "utf8"));
const results = [];
function t(id, tcase, expected, run, check, evidence) {
  const observed = run(); const pass = check(observed);
  results.push({ test_id: id, test_case: tcase, expected, observed: JSON.stringify(observed), pass_fail: pass ? "PASS" : "FAIL", evidence });
}
t("T01", "Normal input: load practice-data.csv", "24 records; summary open 3 / pending 10 / closed 11",
  () => ({ n: real.length, s: L.summary(real) }), o => o.n === 24 && o.s.open === 3 && o.s.pending === 10 && o.s.closed === 11, "evidence/test-log.txt");
t("T02", "Empty input: header-only file (synthetic)", "0 records; list filter returns empty list (screen shows 'No bookings match')",
  () => { const e = L.parseCSV(fs.readFileSync("synthetic/SYN-empty.csv", "utf8")); return { n: e.length, filtered: L.filterBookings(e, { status: "all" }).length }; }, o => o.n === 0 && o.filtered === 0, "evidence/screenshots/04-empty-state.png");
const syn = L.parseCSV(fs.readFileSync("synthetic/SYN-missing-and-invalid.csv", "utf8"));
t("T03", "Missing value: SYN-0002 has blank slot (synthetic)", "Flagged as missing 'slot'; value stays blank, not replaced",
  () => ({ v: L.validateRecord(syn[1]), slotAfter: syn[1].slot }), o => o.v.missing.join() === "slot" && o.slotAfter === "", "evidence/test-log.txt");
t("T04", "Constraint violation: unknown status 'refunded' (synthetic)", "Record flagged unknown status; cancel is refused",
  () => ({ v: L.validateRecord(syn[2]), c: L.cancelBooking(syn[2]).ok }), o => o.v.unknownStatus === true && o.c === false, "evidence/test-log.txt");
t("T05", "Constraint violation: cancel a closed booking (BOOKING-0003)", "Rejected with an error message; status unchanged",
  () => { const b = L.findBooking(real, "BOOKING-0003"); const r = L.cancelBooking(b); return { ok: r.ok, error: r.error, status: b.status }; }, o => o.ok === false && !!o.error && o.status === "closed", "evidence/screenshots/05-detail-closed.png");
t("T06", "Cancel an open booking (BOOKING-0006)", "Accepted: new status 'cancelled'; original record untouched",
  () => { const b = L.findBooking(real, "BOOKING-0006"); const r = L.cancelBooking(b); return { ok: r.ok, newStatus: r.booking.status, originalStatus: b.status }; }, o => o.ok && o.newStatus === "cancelled" && o.originalStatus === "open", "evidence/screenshots/03-confirmation.png");
t("T07", "Cancel a pending booking (BOOKING-0001)", "Accepted", () => L.cancelBooking(L.findBooking(real, "BOOKING-0001")).ok, o => o === true, "evidence/test-log.txt");
t("T08", "Filter: Tech-B + pending", "7 bookings", () => L.filterBookings(real, { status: "pending", tech: "Tech-B" }).length, o => o === 7, "evidence/screenshots/01-list.png");
t("T09", "Detail lookup of an unknown ID", "null (screen shows 'Booking not found')", () => L.findBooking(real, "BOOKING-9999"), o => o === null, "evidence/test-log.txt");
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
const cols = ["test_id", "test_case", "expected", "observed", "pass_fail", "evidence"];
fs.writeFileSync("output/validation-results.csv", [cols.join(","), ...results.map(r => cols.map(c => q(r[c])).join(","))].join("\n") + "\n");
fs.writeFileSync("evidence/test-log.txt", results.map(r => `${r.test_id} [${r.pass_fail}] ${r.test_case}\n  expected: ${r.expected}\n  observed: ${r.observed}\n  evidence: ${r.evidence}\n`).join("\n"));
results.forEach(r => console.log(r.test_id, r.pass_fail, r.test_case));
process.exit(results.some(r => r.pass_fail === "FAIL") ? 1 : 0);
