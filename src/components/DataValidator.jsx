import { useState } from "react";
import { parseSQLSchema } from "../utils/sqlParser";
import { parseCSV } from "../utils/csvParser";
import { validateData } from "../utils/validateData";

function DataValidator() {
  const [csvFile, setCsvFile] = useState(null);
  const [sqlFile, setSqlFile] = useState(null);
  const [delimiter, setDelimiter] = useState(",");
  const [errors, setErrors] = useState([]);
  const downloadReport = () => {

  if (errors.length === 0) {
    alert("No errors to export.");
    return;
  }

  const headers = ["Row", "Column", "Category", "Description"];

  const rows = errors.map(error => [
    error.row,
    error.column,
    error.category,
    error.description
  ]);

  const csv =
    [headers, ...rows]
      .map(row => row.join(","))
      .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv"
  });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = "validation_report.csv";

  a.click();

  URL.revokeObjectURL(url);

};
  const [summary, setSummary] = useState({
  total: 0,
  passed: true,
  categories: {}
});

  const handleValidate = () => {
    if (!csvFile || !sqlFile) {
      alert("Please select both CSV and SQL files.");
      return;
    }

    const csvReader = new FileReader();
    const sqlReader = new FileReader();

    let csvData = null;

    // Read CSV
    csvReader.onload = (event) => {
      const csvContent = event.target.result;

      console.log("CSV Content:");
      console.log(csvContent);

      csvData = parseCSV(csvContent, delimiter);

      console.log("Parsed CSV:");
      console.log(csvData);

      // After CSV is read, read SQL
      sqlReader.readAsText(sqlFile);
    };

    // Read SQL
    sqlReader.onload = (event) => {
      const sqlContent = event.target.result;

      console.log("SQL Content:");
      console.log(sqlContent);

      const schema = parseSQLSchema(sqlContent);

      console.log("Parsed Schema:");
      console.log(schema);

      const validationErrors = validateData(schema, csvData);

      console.table(validationErrors);

      setErrors(validationErrors);
      const categoryCount = {};

validationErrors.forEach(error => {
  categoryCount[error.category] =
    (categoryCount[error.category] || 0) + 1;
});

setSummary({
  total: validationErrors.length,
  passed: validationErrors.length === 0,
  categories: categoryCount
});
      if (validationErrors.length === 0) {
        alert("✅ Validation Passed");
      } else {
        alert(`❌ ${validationErrors.length} error(s) found.`);
      }
    };

    // Start reading CSV first
    csvReader.readAsText(csvFile);
  };

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "20px" }}>
      <h1>Client-Side Data Validator</h1>

      <div style={{ marginBottom: "20px" }}>
        <label>Sample Input File (CSV)</label>
        <br />
        <input
          type="file"
          accept=".csv,.txt"
          onChange={(e) => setCsvFile(e.target.files[0])}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label>Delimiter</label>
        <br />
        <input
          type="text"
          maxLength={1}
          value={delimiter}
          onChange={(e) => setDelimiter(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label>Table Schema SQL</label>
        <br />
        <input
          type="file"
          accept=".sql"
          onChange={(e) => setSqlFile(e.target.files[0])}
        />
      </div>

      <button onClick={handleValidate}>
        Validate
      </button>
      <button
  onClick={downloadReport}
  style={{
    marginLeft: "10px"
  }}
>
  Download Report
</button>

      <hr />

      <h2>Results</h2>

<div
  style={{
    padding: "15px",
    marginBottom: "20px",
    borderRadius: "8px",
    backgroundColor: summary.passed ? "#d4edda" : "#f8d7da",
    border: summary.passed
      ? "1px solid green"
      : "1px solid red"
  }}
>
  <h3>
    {summary.passed
      ? "✅ Validation Passed"
      : "❌ Validation Failed"}
  </h3>

  <p>
    <strong>Total Errors:</strong> {summary.total}
  </p>
  {Object.keys(summary.categories).length > 0 && (
  <div style={{ marginTop: "10px" }}>
    <strong>Error Categories</strong>

    <ul>
      {Object.entries(summary.categories).map(([category, count]) => (
        <li key={category}>
          {category}: {count}
        </li>
      ))}
    </ul>
  </div>
)}
</div>

{errors.length === 0 ? (
  <p>✅ No validation errors found.</p>
) : (
        <table
          border="1"
          cellPadding="8"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "15px"
          }}
        >
          <thead>
            <tr>
              <th>Row</th>
              <th>Column</th>
              <th>Category</th>
              <th>Description</th>
            </tr>
          </thead>

          <tbody>
            {errors.map((error, index) => (
              <tr key={index}>
                <td>{error.row}</td>
                <td>{error.column}</td>
                <td>{error.category}</td>
                <td>{error.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DataValidator;