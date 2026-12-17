const fs=require('fs'),zlib=require('zlib');
const b=fs.readFileSync(__dirname+'/stockcard-2919-render.pdf');
let i=0;while((i=b.indexOf('stream\n',i))>=0){const st=i+7;const en=b.indexOf('endstream',st);
 try{console.log(zlib.inflateSync(b.subarray(st,en)).toString('latin1'))}catch(e){console.log('ERR',e.message)}i=en}
