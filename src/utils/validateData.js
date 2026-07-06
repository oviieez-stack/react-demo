import {
  isInteger,
  isDecimal,
  isBoolean,
  isDate,
  isTimestamp,
  isVarchar
} from "./postgresValidator";

export function validateData(schema, csvData) {

  const errors = [];
  const uniqueValues = {};

  // ===========================
  // Header Validation
  // ===========================

  const schemaHeaders = schema.map(col => col.name);
  const csvHeaders = csvData.headers;

  // Missing Headers
  schemaHeaders.forEach(header => {
    if (!csvHeaders.includes(header)) {
      errors.push({
        row: 1,
        column: header,
        category: "Header",
        description: `Missing column '${header}'`
      });
    }
  });

  // Extra Headers
  csvHeaders.forEach(header => {
    if (!schemaHeaders.includes(header)) {
      errors.push({
        row: 1,
        column: header,
        category: "Header",
        description: `Extra column '${header}'`
      });
    }
  });

  // ===========================
  // Row Length Validation
  // ===========================

  const expectedColumns = schema.length;

  if (csvData.rowLengths) {

    csvData.rowLengths.forEach((count, index) => {

      if (count > expectedColumns) {
        errors.push({
          row: index + 2,
          column: "-",
          category: "Structural",
          description: `Row has ${count} columns but schema expects ${expectedColumns}`
        });
      }

      if (count < expectedColumns) {
        errors.push({
          row: index + 2,
          column: "-",
          category: "Structural",
          description: `Row has only ${count} columns but schema expects ${expectedColumns}`
        });
      }

    });

  }

  // ===========================
  // Validate Each Row
  // ===========================

  csvData.rows.forEach((row, rowIndex) => {

    schema.forEach((column) => {

      const value = row[column.name];
      const type = column.type.toUpperCase();

      // ===========================
      // NOT NULL
      // ===========================

      if (column.notNull && (!value || value.trim() === "")) {

        errors.push({
          row: rowIndex + 2,
          column: column.name,
          category: "NOT NULL",
          description: "Value cannot be empty."
        });

        return;
      }

      if (!value) return;

      // ===========================
      // PRIMARY KEY / UNIQUE
      // ===========================

      if (column.primaryKey || column.unique) {

        if (!uniqueValues[column.name]) {
          uniqueValues[column.name] = new Set();
        }

        if (uniqueValues[column.name].has(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: column.primaryKey ? "PRIMARY KEY" : "UNIQUE",
            description: `Duplicate value '${value}' found`
          });

        } else {

          uniqueValues[column.name].add(value);

        }

      }

      // ===========================
      // INTEGER
      // ===========================

      if (
        type.includes("SMALLINT") ||
        type.includes("BIGINT") ||
        type === "INT" ||
        type.includes("INTEGER")
      ) {

        if (!isInteger(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: "Type Mismatch",
            description: `'${value}' is not a valid INTEGER`
          });

        }

      }

      // ===========================
      // DECIMAL
      // ===========================

      else if (
        type.includes("DECIMAL") ||
        type.includes("NUMERIC") ||
        type.includes("REAL") ||
        type.includes("DOUBLE")
      ) {

        if (!isDecimal(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: "Type Mismatch",
            description: `'${value}' is not a valid DECIMAL`
          });

        }

      }
            // ===========================
      // BOOLEAN
      // ===========================

      else if (type.includes("BOOLEAN")) {

        if (!isBoolean(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: "Type Mismatch",
            description: `'${value}' is not a valid BOOLEAN`
          });

        }

      }

      // ===========================
      // DATE
      // ===========================

      else if (type === "DATE") {

        if (!isDate(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: "Invalid Date",
            description: `'${value}' is not a valid DATE`
          });

        }

      }

      // ===========================
      // TIMESTAMP
      // ===========================

      else if (
        type.includes("TIMESTAMP") ||
        type.includes("DATETIME")
      ) {

        if (!isTimestamp(value)) {

          errors.push({
            row: rowIndex + 2,
            column: column.name,
            category: "Invalid Timestamp",
            description: `'${value}' is not a valid TIMESTAMP`
          });

        }

      }

      // ===========================
      // VARCHAR
      // ===========================

      else if (type.startsWith("VARCHAR")) {

        const match = type.match(/\((\d+)\)/);

        if (match) {

          const maxLength = Number(match[1]);

          if (!isVarchar(value, maxLength)) {

            errors.push({
              row: rowIndex + 2,
              column: column.name,
              category: "Length Error",
              description: `Length exceeds VARCHAR(${maxLength})`
            });

          }

        }

      }

      // ===========================
      // CHAR
      // ===========================

      else if (type.startsWith("CHAR")) {

        const match = type.match(/\((\d+)\)/);

        if (match) {

          const maxLength = Number(match[1]);

          if (value.length > maxLength) {

            errors.push({
              row: rowIndex + 2,
              column: column.name,
              category: "Length Error",
              description: `Length exceeds CHAR(${maxLength})`
            });

          }

        }

      }

      // ===========================
      // TEXT
      // ===========================

      else if (type === "TEXT") {
        // TEXT accepts any string
      }

    });

  });

  return errors;

}