export function parseSQLSchema(sqlContent) {
  const schema = [];

  const match = sqlContent.match(/\(([\s\S]*)\)/);

  if (!match) return schema;

  const lines = match[1]
    .split(",")
    .map(line => line.trim())
    .filter(line => line.length > 0);

  lines.forEach(line => {
    const parts = line.split(/\s+/);

    const columnName = parts[0];
    const dataType = parts[1];

    schema.push({
      name: columnName,
      type: dataType.toUpperCase(),
      notNull: line.toUpperCase().includes("NOT NULL"),
      primaryKey: line.toUpperCase().includes("PRIMARY KEY"),
      unique: line.toUpperCase().includes("UNIQUE")
    });
  });

  return schema;
}