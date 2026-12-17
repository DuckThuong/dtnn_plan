import org.apache.poi.ss.usermodel.*;
import java.io.*;

/** Bản đối chứng PM-2059: tệp tester, dòng Excel 7 đổi Mã bộ phận PK-MF-01 → PK-MF-02 (hết trùng). args: <tester.xlsx> <ra.xlsx> */
public class Fix2059 {
    public static void main(String[] a) throws Exception {
        try (InputStream in = new FileInputStream(a[0]); Workbook wb = WorkbookFactory.create(in)) {
            Cell c = wb.getSheetAt(0).getRow(6).getCell(3);
            System.out.println("dòng 7 cột D trước: " + c.getStringCellValue());
            c.setCellValue("PK-MF-02");
            try (OutputStream o = new FileOutputStream(a[1])) { wb.write(o); }
        }
    }
}
