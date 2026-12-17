import org.apache.poi.ss.usermodel.*;
import java.io.*;

/** In mọi sheet / dòng / ô (kiểu + giá trị chữ theo logic BE cellText). args: <file.xlsx> */
public class Dump {
    static String txt(Cell cell, FormulaEvaluator ev) {
        CellType t = cell.getCellType() == CellType.FORMULA ? ev.evaluateFormulaCell(cell) : cell.getCellType();
        if (t == null) return "";
        return switch (t) { case STRING -> cell.getStringCellValue().trim(); case NUMERIC -> DateUtil.isCellDateFormatted(cell) ? cell.getLocalDateTimeCellValue().toLocalDate().toString() : java.math.BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString(); case BOOLEAN -> String.valueOf(cell.getBooleanCellValue()); default -> ""; };
    }

    public static void main(String[] a) throws Exception {
        try (InputStream in = new FileInputStream(a[0]); Workbook wb = WorkbookFactory.create(in)) {
            FormulaEvaluator ev = wb.getCreationHelper().createFormulaEvaluator();
            for (int si = 0; si < wb.getNumberOfSheets(); si++) {
                Sheet s = wb.getSheetAt(si);
                System.out.println("== sheet" + si + " " + s.getSheetName() + " lastRow=" + s.getLastRowNum());
                for (int ri = 0; ri <= s.getLastRowNum(); ri++) {
                    Row r = s.getRow(ri); if (r == null) continue;
                    StringBuilder sb = new StringBuilder("  excelRow" + (ri + 1) + ":");
                    for (int c = 0; c < r.getLastCellNum(); c++) {
                        Cell cell = r.getCell(c);
                        sb.append(" | ").append(cell == null ? "" : txt(cell, ev));
                    }
                    System.out.println(sb);
                }
            }
        }
    }
}
