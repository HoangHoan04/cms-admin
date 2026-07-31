import * as XLSX from "xlsx";

export interface ExcelColumn<T = any> {
  key: keyof T | string;
  header: string;
  sampleValue?: string;
  exportFormatter?: (value: any, item: T) => any;
  importParser?: (value: any) => any;
}

export const excelService = {
  triggerImportDialog: (): Promise<File | null> => {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".xlsx, .xls";
      input.style.display = "none";

      const onchange = (e: Event) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0];
        resolve(file || null);
        document.body.removeChild(input);
      };

      input.addEventListener("change", onchange);
      document.body.appendChild(input);
      input.click();
    });
  },

  exportToExcel: <T>(data: T[], columns: ExcelColumn<T>[], filename: string) => {
    const worksheetData = data.map((item) => {
      const row: Record<string, any> = {};
      columns.forEach((col) => {
        const rawValue = (item as any)[col.key];
        const formattedValue = col.exportFormatter ? col.exportFormatter(rawValue, item) : rawValue;
        row[col.header] = formattedValue ?? "";
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách");

    const maxLens = columns.map((col) => {
      const headerLen = col.header.length;
      const cellsLen = worksheetData.map((row) => String(row[col.header] || "").length);
      return Math.max(headerLen, ...cellsLen) + 4;
    });
    worksheet["!cols"] = maxLens.map((w) => ({ wch: w }));

    XLSX.writeFile(workbook, `${filename}.xlsx`);
  },

  downloadTemplate: <T>(columns: ExcelColumn<T>[], filename: string) => {
    const headers = columns.map((c) => c.header);
    const sampleRow: Record<string, any> = {};
    columns.forEach((c) => {
      sampleRow[c.header] = c.sampleValue ?? "";
    });

    const worksheet = XLSX.utils.json_to_sheet([sampleRow], { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mẫu nhập liệu");
    const maxLens = columns.map((col) => {
      const headerLen = col.header.length;
      const sampleLen = String(col.sampleValue || "").length;
      return Math.max(headerLen, sampleLen) + 4;
    });
    worksheet["!cols"] = maxLens.map((w) => ({ wch: w }));

    XLSX.writeFile(workbook, `${filename}_template.xlsx`);
  },

  importFromExcel: <T>(file: File, columns: ExcelColumn<T>[]): Promise<Partial<T>[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array", cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: "" });
          const parsedData = rawRows.map((row) => {
            const item: any = {};
            columns.forEach((col) => {
              const valueInExcel = row[col.header];
              if (valueInExcel !== undefined && valueInExcel !== null) {
                const parsedValue = col.importParser
                  ? col.importParser(valueInExcel)
                  : valueInExcel;
                item[col.key] = parsedValue;
              }
            });
            return item;
          });

          resolve(parsedData);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  },
};
