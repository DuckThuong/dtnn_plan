// #26 KT-97 UI chỉ đọc: mở PNK Dự thảo thuộc nhánh đã Kết thúc ở chế độ xem, ghi các nút thao tác (kỳ vọng: không Chỉnh sửa / Gửi
// duyệt, còn Xóa). Mọi request ghi bị harness chặn (không đặt ALLOW_WRITE).
module.exports = async ({ page, log, BASE }) => {
  const out = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plan and other/plans/KT97-261223/';
  for (const id of (process.env.DOC_IDS || '13047').split(',').map(Number)) {
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=PNK&mode=view`);
    await page.waitForTimeout(9000);
    const buttons = await page.$$eval('button', (bs) => bs.filter((b) => b.offsetParent !== null)
      .map((b) => (b.innerText || '').trim()).filter((t) => t && t.length < 40));
    const want = ['Chỉnh sửa', 'Sửa', 'Gửi duyệt', 'Xóa', 'Lưu'];
    log('UI', id, 'BUTTONS=' + JSON.stringify(buttons.filter((t) => want.some((w) => t.includes(w)))));
    await page.screenshot({ path: `${out}ui-pnk-${id}.png`, fullPage: false });
  }
};
