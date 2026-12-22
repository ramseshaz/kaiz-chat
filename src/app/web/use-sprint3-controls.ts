import { exportToCsv, importFromCsv } from "../../shared/csv-io.ts";

type HistoryCapable<T> = {
    record: (state: T) => void;
    undo: (current: T) => T | undefined;
    redo: (current: T) => T | undefined;
};

type OperationLogLike = {
    open: (path: string, mode: "r" | "w" | "a") => number;
    append: (fd: number, op: string, detail?: string) => void;
    close: (fd: number) => void;
};

export function attachSprint3Controls<
    TState,
    TRow extends Record<string, string | number | boolean | null | undefined>,
>(params: {
    getDraft: () => TState;
    setDraft: (value: TState) => void;
    undoManager: HistoryCapable<TState>;
    operationLog: OperationLogLike;
    getRows: () => TRow[];
    columns: (keyof TRow)[];
    onImportRows: (parsedRows: Record<string, string>[]) => void;
}) {
    const { getDraft, setDraft, undoManager, operationLog, getRows, columns, onImportRows } = params;

    const onKeyDown = (event: KeyboardEvent) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();

        if (key === "z" && !event.shiftKey) {
            event.preventDefault();
            const prev = undoManager.undo(getDraft());
            if (prev !== undefined) setDraft(prev);
        } else if (key === "y" || (key === "z" && event.shiftKey)) {
            event.preventDefault();
            const next = undoManager.redo(getDraft());
            if (next !== undefined) setDraft(next);
        }
    };

    window.addEventListener("keydown", onKeyDown);

    const exportCsv = (fileName = "kaiz-chat-export.csv") => {
        const rows = getRows();
        const fd = operationLog.open(fileName, "w");
        try {
            const csvText = exportToCsv(rows, columns);
            operationLog.append(fd, "EXPORT_CSV", `rows=${rows.length}`);
            const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            a.click();
            URL.revokeObjectURL(url);
        } finally {
            operationLog.close(fd);
        }
    };

    const importCsvFile = async (file: File) => {
        const fd = operationLog.open(file.name, "r");
        try {
            const parsed = importFromCsv(await file.text());
            operationLog.append(fd, "IMPORT_CSV", `rows=${parsed.length}`);
            onImportRows(parsed);
        } finally {
            operationLog.close(fd);
        }
    };

    return {
        exportCsv,
        importCsvFile,
        dispose: () => window.removeEventListener("keydown", onKeyDown),
    };
}