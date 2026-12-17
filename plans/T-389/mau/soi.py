import zipfile,re,sys
z=zipfile.ZipFile(sys.argv[1]);x=z.read('word/document.xml').decode('utf8')
rows=re.findall(r'<w:tr[ >].*?</w:tr>',x,re.S)
for i,r in enumerate(rows):
    cells=re.findall(r'<w:tc>.*?</w:tc>',r,re.S)
    txt=[''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>',c)) for c in cells]
    if any('Cộng' in t or 'TOTAL' in t or 'UOM' in t or 'QTY' in t for t in txt): print(i,txt)
print('TOTAL_QTY' in x, '${UOM}' in x)
