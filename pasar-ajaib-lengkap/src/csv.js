// CSV aman untuk Excel/LibreOffice: BOM UTF-8, quoting, dan mitigasi formula injection.
function safeCell(value) {
  let text = value == null ? "" : String(value);
  if (typeof value !== "number" && /^[\s]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCSV(headers, rows) {
  const lines = [headers, ...rows].map(row => row.map(safeCell).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadCSV(filename, headers, rows) {
  const csv = toCSV(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
