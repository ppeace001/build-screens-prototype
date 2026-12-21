"""Copies input/practice-data.csv into data.js so index.html works offline (no server needed)."""
csv = open("input/practice-data.csv").read().replace("\\", "\\\\").replace("`", "\\`")
open("data.js", "w").write("window.BOOKINGS_CSV = `" + csv + "`;\n")
print("data.js written")
