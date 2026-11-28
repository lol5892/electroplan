import {exportFile} from './io.mjs';
const encode=s=>new TextEncoder().encode(s);
async function raster(project,sheet){
  const url=URL.createObjectURL(exportFile(project,sheet,'svg'));
  try{
    const image=new Image();image.src=url;await image.decode();
    const scale=Math.min(3,3600/Math.max(image.width,image.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Не удалось подготовить страницу PDF')),'image/jpeg',.96));
    return {w:canvas.width,h:canvas.height,bytes:new Uint8Array(await blob.arrayBuffer())};
  }finally{URL.revokeObjectURL(url);}
}
const formats={A4:[595,842],A3:[842,1191],A2:[1191,1684],A1:[1684,2384],A0:[2384,3370]};
export async function pdf(project){
  const parts=[],offsets=[0];
  let offset=0;
  function write(part){const bytes=typeof part==='string'?encode(part):part;parts.push(bytes);offset+=bytes.length;}
  function object(i,...body){offsets[i]=offset;write(i+' 0 obj\n');for(const p of body)write(p);write('\nendobj\n');}
  write('%PDF-1.4\n');write(Uint8Array.of(37,241,242,243,244,10));
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,'<< /Type /Pages /Kids ['+project.pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+project.pages.length+' >>');
  for(const [i,sheet] of project.pages.entries()){
    const {w,h,bytes}=await raster(project,sheet),n=3+i*3;
    let [pw,ph]=formats[sheet.format]??formats.A4;
    if(sheet.landscape||(sheet.format==='∞'&&w>h))[pw,ph]=[ph,pw];
    const scale=Math.min((pw-24)/w,(ph-24)/h),iw=w*scale,ih=h*scale;
    const ops='q '+iw.toFixed(3)+' 0 0 '+ih.toFixed(3)+' '+((pw-iw)/2).toFixed(3)+' '+((ph-ih)/2).toFixed(3)+' cm /Img Do Q\n';
    object(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Img '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
    object(n+1,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n',bytes,'\nendstream');
    object(n+2,'<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream');
  }
  const xref=offset;
  write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join(''));
  write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new File(parts,project.name+'.pdf',{type:'application/pdf'});
}
