import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Sinh tệp nhập Excel cho PM-2061 từ tệp mẫu GỐC do BE tải về (không sửa mã nguồn repo).
 * args: <mẫu gốc> <thư mục ra>
 *  - 2061-text.xlsx : B2/C2 là CHỮ "11/12/2026"/"11/12/2027" (ô kiểu Text "@" như người dùng gõ vào cột Text của mẫu)
 *  - 2061-date.xlsx : B2/C2 là SỐ ngày Excel (ô Date, định dạng dd/mm/yyyy) = 11/12/2026, 11/12/2027
 * Rồi đọc lại bằng đúng logic cellText của DocGridImportService để in giá trị BE sẽ trả.
 */
public class Gen2061 {
    public static void main(String[] a) throws Exception {
        File tpl = new File(a[0]);
        File out = new File(a[1]);
        dump("MẪU GỐC", tpl);
        write(tpl, new File(out, "2061-text.xlsx"), false);
        write(tpl, new File(out, "2061-date.xlsx"), true);
        if (a.length > 2) { // ca phụ: ngày không thể đảo (ngày > 12)
            try (InputStream in = new FileInputStream(tpl); Workbook wb = WorkbookFactory.create(in)) {
                Sheet s = wb.getSheetAt(0); Row r = s.createRow(1);
                r.createCell(0).setCellValue("E2E-261214-T2");
                String[] v = {"25/12/2026", "05/01/2027"};
                for (int c = 1; c <= 2; c++) { Cell cell = r.createCell(c); cell.setCellStyle(s.getColumnStyle(c)); cell.setCellValue(v[c - 1]); }
                try (OutputStream o = new FileOutputStream(new File(out, "2061-text-25-12.xlsx"))) { wb.write(o); }
            }
            dump("2061-text-25-12", new File(out, "2061-text-25-12.xlsx"));
        }
        dump("2061-text", new File(out, "2061-text.xlsx"));
        dump("2061-date", new File(out, "2061-date.xlsx"));
    }

    static void write(File tpl, File dst, boolean numeric) throws Exception {
        try (InputStream in = new FileInputStream(tpl); Workbook wb = WorkbookFactory.create(in)) {
            Sheet s = wb.getSheetAt(0);
            Row r = s.createRow(1);
            r.createCell(0).setCellValue(numeric ? "E2E-261214-D1" : "E2E-261214-T1");
            CellStyle dateStyle = wb.createCellStyle();
            dateStyle.setDataFormat(wb.createDataFormat().getFormat("dd/mm/yyyy"));
            String[] txt = {"11/12/2026", "11/12/2027"};
            LocalDate[] d = {LocalDate.of(2026, 12, 11), LocalDate.of(2027, 12, 11)};
            for (int c = 1; c <= 2; c++) {
                Cell cell = r.createCell(c);
                if (numeric) {
                    cell.setCellValue(d[c - 1]);
                    cell.setCellStyle(dateStyle);
                } else {
                    CellStyle colStyle = s.getColumnStyle(c); // style "@" mặc định của cột (BE 56dc31afa)
                    if (colStyle != null) cell.setCellStyle(colStyle);
                    cell.setCellValue(txt[c - 1]);
                }
            }
            try (OutputStream o = new FileOutputStream(dst)) { wb.write(o); }
        }
    }

    static void dump(String tag, File f) throws Exception {
        try (InputStream in = new FileInputStream(f); Workbook wb = WorkbookFactory.create(in)) {
            Sheet s = wb.getSheetAt(0);
            FormulaEvaluator ev = wb.getCreationHelper().createFormulaEvaluator();
            System.out.println("== " + tag + " sheets=" + wb.getNumberOfSheets() + " sheet0=" + s.getSheetName() + " lastRow=" + s.getLastRowNum());
            for (int c = 0; c < 3; c++) {
                CellStyle cs = s.getColumnStyle(c);
                System.out.println("  col" + c + " defaultStyleFormat=" + (cs == null ? "null" : cs.getDataFormatString()));
            }
            for (int ri = 0; ri <= s.getLastRowNum(); ri++) {
                Row r = s.getRow(ri);
                if (r == null) continue;
                StringBuilder sb = new StringBuilder("  row" + ri + ":");
                for (int c = 0; c < r.getLastCellNum(); c++) {
                    Cell cell = r.getCell(c);
                    sb.append(" [").append(cell == null ? "null" : cell.getCellType() + " fmt=" + cell.getCellStyle().getDataFormatString() + " BE=" + cellText(cell, ev)).append("]");
                }
                System.out.println(sb);
            }
        }
    }

    /** Chép nguyên logic DocGridImportService.cellText (config-engine-service, dòng 385-401). */
    static String cellText(Cell cell, FormulaEvaluator evaluator) {
        if (cell == null) return "";
        CellType type = cell.getCellType() == CellType.FORMULA ? evaluator.evaluateFormulaCell(cell) : cell.getCellType();
        if (type == null) return "";
        return switch (type) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> DateUtil.isCellDateFormatted(cell)
                    ? cell.getLocalDateTimeCellValue().toLocalDate().toString()
                    : BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString();
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }
}
