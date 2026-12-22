export type CsvPrimitive = string | number | boolean | null | undefined;
export type CsvRow = Record<string, CsvPrimitive>;

/**
 * Escapes a single cell according to RFC 4180 CSV rules:
 * wraps in double quotes if it contains commas, quotes, or line breaks,
 * and doubles any internal double quotes.
 */
function escapeCsvCell(value: CsvPrimitive): string {
    const text = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

/**
 * Converts an array of typed records into CSV text using the specified columns.
 */
export function exportToCsv<TRow extends CsvRow>(
    rows: readonly TRow[],
    columns: readonly (keyof TRow)[],
): string {
    const header = columns.map((col) => escapeCsvCell(String(col))).join(",");
    const body = rows.map((row) =>
        columns.map((col) => escapeCsvCell(row[col])).join(","),
    );
    return [header, ...body].join("\n");
}

/**
 * Parses one CSV line into cells while tracking quoted sections and escaped quotes ("")
 * so commas or newlines inside quotes do not split columns prematurely.
 */
function parseCsvLine(line: string): string[] {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];

        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
                current += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ",") {
            cells.push(current);
            current = "";
        } else {
            current += ch;
        }
    }

    cells.push(current);
    return cells;
}

/**
 * Converts CSV text back into an array of objects keyed by the header row.
 */
export function importFromCsv(csvText: string): Record<string, string>[] {
    const normalized = csvText.replace(/^\uFEFF/, "").trim();
    if (normalized.length === 0) {
        return [];
    }

    const lines = normalized.split(/\r?\n/);
    const headers = parseCsvLine(lines[0]);

    return lines.slice(1).map((line) => {
        const values = parseCsvLine(line);
        const record: Record<string, string> = {};
        for (let i = 0; i < headers.length; i++) {
            record[headers[i]] = values[i] ?? "";
        }
        return record;
    });
}