import * as XLSX from "xlsx";

export interface ExcelColumn<T = any> {
  key: keyof T | string;
  header: string;
  sampleValue?: string;
  // A helper function to format the value when exporting
  exportFormatter?: (value: any, item: T) => any;
  // A helper function to parse the value when importing
  importParser?: (value: any) => any;
}

export const excelService = {
  /**
   * Triggers a programmatic file dialog to select an Excel file
   */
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

  /**
   * Exports an array of items to an Excel file
   */
  exportToExcel: <T>(data: T[], columns: ExcelColumn<T>[], filename: string) => {
    // Map data rows using headers as keys
    const worksheetData = data.map((item) => {
      const row: Record<string, any> = {};
      columns.forEach((col) => {
        const rawValue = (item as any)[col.key];
        const formattedValue = col.exportFormatter 
          ? col.exportFormatter(rawValue, item) 
          : rawValue;
        row[col.header] = formattedValue ?? "";
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách");

    // Auto-fit columns
    const maxLens = columns.map((col) => {
      const headerLen = col.header.length;
      const cellsLen = worksheetData.map((row) => String(row[col.header] || "").length);
      return Math.max(headerLen, ...cellsLen) + 4;
    });
    worksheet["!cols"] = maxLens.map((w) => ({ wch: w }));

    XLSX.writeFile(workbook, `${filename}.xlsx`);
  },

  /**
   * Downloads an Excel template for data import
   */
  downloadTemplate: <T>(columns: ExcelColumn<T>[], filename: string) => {
    const headers = columns.map((c) => c.header);
    
    // Create one sample row
    const sampleRow: Record<string, any> = {};
    columns.forEach((c) => {
      sampleRow[c.header] = c.sampleValue ?? "";
    });

    // We can also add a description row or just headers + sample
    const worksheet = XLSX.utils.json_to_sheet([sampleRow], { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mẫu nhập liệu");

    // Auto-fit columns
    const maxLens = columns.map((col) => {
      const headerLen = col.header.length;
      const sampleLen = String(col.sampleValue || "").length;
      return Math.max(headerLen, sampleLen) + 4;
    });
    worksheet["!cols"] = maxLens.map((w) => ({ wch: w }));

    XLSX.writeFile(workbook, `${filename}_template.xlsx`);
  },

  /**
   * Reads an Excel file and converts rows to data structures mapped by Column key
   */
  importFromExcel: <T>(file: File, columns: ExcelColumn<T>[]): Promise<Partial<T>[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array", cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Parse worksheet to raw rows
          const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: "" });

          // Map headers back to keys and apply parser if any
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
