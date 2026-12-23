// điền thử: số cỡ lớn cho ô số, chữ ngắn cho ô khác (KHÔNG phải renderer thật)
const fs=require('fs');const {readZip,writeZip}=require(process.argv[4]);
const e=readZip(fs.readFileSync(process.argv[2]));const d=e.find(x=>x.name==='word/document.xml');
const pick=(k)=>{k=k.toUpperCase();
 if(/WORDS|TEXT|NAME|LABEL|NOTE|_NO\b|DATE|CODE|SUPPLIER|PLACE|CONTRACT$|BID|COMPARTMENT|VOUCHER/.test(k))return 'Mẫu';
 if(/UOM/.test(k))return 'Kg';
 if(/AMOUNT/.test(k))return '123.456.789.012';
 if(/PRICE/.test(k))return '250.000.000';
 if(/BAG/.test(k))return '12.345';
 if(/INCREASE|DECREASE/.test(k))return '100.000';
 if(/QTY/.test(k))return '10.000.000';
 if(/ROW_NO|^#$/.test(k))return '1';return 'Mẫu';};
d.data=Buffer.from(d.data.toString('utf8').replace(/\$\{([A-Za-z0-9_.#]+)\}/g,(m,k)=>/SIGN/.test(k)?'':pick(k)),'utf8');
fs.writeFileSync(process.argv[3],writeZip(e));
