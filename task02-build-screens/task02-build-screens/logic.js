// Booking logic shared by the screens (index.html) and the tests (test.js).
(function (root) {
  // Same state model as Task 01. "cancelled" is synthetic (not in the data).
  const ALLOWED = { open: ["pending", "cancelled"], pending: ["closed", "cancelled"], closed: [], cancelled: [] };
  const FIELDS = ["booking_id", "service", "slot", "status", "technician"];

  function parseCSV(text) {
    const lines = text.replace(/\r/g, "").split("\n").filter(l => l.trim() !== "");
    if (lines.length < 2) return [];
    const head = lines[0].split(",").map(h => h.trim());
    return lines.slice(1).map(l => {
      const c = l.split(",");
      const o = {};
      head.forEach((h, i) => (o[h] = (c[i] || "").trim()));
      return o;
    });
  }
  // Blanks are reported, never filled in.
  function validateRecord(r) {
    const missing = FIELDS.filter(f => !r[f]);
    const unknownStatus = !!r.status && !(r.status in ALLOWED);
    return { ok: missing.length === 0 && !unknownStatus, missing, unknownStatus };
  }
  function canCancel(status) { return (ALLOWED[status] || []).includes("cancelled"); }
  function cancelBooking(b) {
    if (!canCancel(b.status)) return { ok: false, error: "Cannot cancel a booking that is '" + (b.status || "unknown") + "'." };
    return { ok: true, booking: Object.assign({}, b, { status: "cancelled" }) }; // original is not changed
  }
  function filterBookings(list, f) {
    const q = (f.q || "").toLowerCase();
    return list.filter(b =>
      (!f.status || f.status === "all" || b.status === f.status) &&
      (!f.tech || f.tech === "all" || b.technician === f.tech) &&
      (!q || Object.values(b).join(" ").toLowerCase().includes(q)));
  }
  function findBooking(list, id) { return list.find(b => b.booking_id === id) || null; }
  function summary(list) {
    const s = { all: list.length, open: 0, pending: 0, closed: 0, cancelled: 0 };
    list.forEach(b => { if (b.status in s) s[b.status]++; });
    return s;
  }
  const api = { ALLOWED, FIELDS, parseCSV, validateRecord, canCancel, cancelBooking, filterBookings, findBooking, summary };
  root.BookingLogic = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
