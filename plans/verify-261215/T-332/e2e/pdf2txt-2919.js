const p=require('C:/Users/THUONG~1/AppData/Local/Temp/pdfx/node_modules/pdf-parse');const fs=require('fs');p(fs.readFileSync('C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261215/T-332/e2e/stockcard-2919-preview.pdf')).then(r=>{fs.writeFileSync('C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261215/T-332/e2e/stockcard-2919-preview.txt',r.text,'utf8');console.log(r.numpages)})

