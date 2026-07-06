export function parseCSV(csvContent, delimiter = ",") {

  const lines = csvContent.trim().split(/\r?\n/);

  const headers = lines[0].split(delimiter).map(h => h.trim());

  const rows = [];
  const rowLengths = [];

  for (let i = 1; i < lines.length; i++) {

    const values = lines[i].split(delimiter).map(v => v.trim());

    rowLengths.push(values.length);

    const row = {};

    headers.forEach((header, index) => {
      row[header] = values[index] ?? "";
    });

    rows.push(row);

  }

  return {
    headers,
    rows,
    rowLengths
  };

}