import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
public class PdfText { public static void main(String[] a) throws Exception { for (String f : a) { try (PDDocument d = PDDocument.load(new java.io.File(f))) { System.out.println("== " + f + " PAGES=" + d.getNumberOfPages()); PDFTextStripper s = new PDFTextStripper(); for (int p = 1; p <= d.getNumberOfPages(); p++) { s.setStartPage(p); s.setEndPage(p); System.out.println("--- page " + p); System.out.println(s.getText(d)); } } } } }
