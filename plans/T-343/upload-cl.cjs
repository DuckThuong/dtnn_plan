// Upload 1 tệp bằng multipart tự dựng (có Content-Length) — thử khi dev-upload.js (FormData chunked) bị nginx 500.
// node upload-cl.cjs <tệp> <folderPath> <tên đích> <sha12>
'use strict';
const fs = require('fs');
const crypto = require('crypto');
const { bearer, BASE } = require('../../tools/dev-sql-runner/dev-api.js');

(async () => {
  const [src, folder, dest, sha12] = process.argv.slice(2);
  const buf = fs.readFileSync(src);
  const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
  if (sha !== sha12) { console.error('SAI MÃ ' + sha); process.exit(1); }
  const b = '----aat' + crypto.randomBytes(8).toString('hex');
  const head = Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="${dest}"\r\n` +
    'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\n\r\n');
  const tail = Buffer.from(`\r\n--${b}--\r\n`);
  const body = Buffer.concat([head, buf, tail]);
  const url = `${BASE}/category/api/storage-folders/folders/upload?bucket=ims&folderPath=${encodeURIComponent(folder)}`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + (await bearer()), 'Content-Type': `multipart/form-data; boundary=${b}`, 'Content-Length': String(body.length) },
    body,
  });
  console.log('HTTP ' + r.status);
  console.log((await r.text()).slice(0, 600));
  process.exit(r.status < 300 ? 0 : 1);
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
