// Tabla de Excel. HERMANOS: siempre tienen su columna, aunque todavía no hayan entrado. Si entra alguien más, se suma al final.
const HERMANOS=['Martín','Miguel','María'];
window.armaExcel=async({gente,cosas,nadie,clave})=>{
 if(!window.ExcelJS)await new Promise((s,n)=>{const x=document.createElement('script');x.src='exceljs.min.js';x.onload=s;x.onerror=()=>{x.remove();n(new Error('red'))};document.head.append(x)});
 // columnas: cada hermano junta su nombre exacto y, si es una sola persona, "Martín San Miguel" también
 const usadas=new Set(),cols=HERMANOS.map(h=>{const k=clave(h),ex=gente.find(g=>g.k===k),pr=gente.filter(g=>g.k.startsWith(k+'-')),g=ex||(pr.length===1?pr[0]:null);if(g)usadas.add(g.k);return{n:h,g}});
 gente.filter(g=>!usadas.has(g.k)&&cosas.some(o=>o.q[g.k])).forEach(g=>cols.push({n:g.n,g}));
 const q=(o,c)=>c.g&&o.q[c.g.k]||'',cuantos=o=>cols.filter(c=>q(o,c)).length;
 const W=new ExcelJS.Workbook();W.creator='Las cosas de la abuela';W.created=new Date();
 const MAD='FF74270F',ORO='FFF2B90F',TINTA='FF24130D',GRIS='FF6D574E',CREMA='FFFBF5EF',AMA='FFFFEDB3',ROJO='FFC01530',VERDE='FF1E6B3A',F='Calibri';
 const TONO=[['FF8A3B12','FFFCEEE6'],['FF11676F','FFE6F4F5'],['FF5B3A8C','FFF0EAF8'],['FF2F6B2F','FFEAF5EA'],['FF1F4F96','FFE8EFFA'],['FFA3195B','FFFBE8F1']],tono=i=>TONO[i%TONO.length];
 const pinta=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}}),raya={style:'thin',color:{argb:'FFE6DBD5'}},borde={top:raya,left:raya,bottom:raya,right:raya};
 const hoy=new Date().toLocaleString('es-AR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
 const hoja=(nom,tit,sub,anchos,fila)=>{const h=W.addWorksheet(nom,{views:[{state:'frozen',ySplit:fila,showGridLines:false}],pageSetup:{paperSize:9,orientation:anchos.length>4?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}});
  h.columns=anchos.map(w=>({width:w}));const n=anchos.length;h.mergeCells(1,1,1,n);h.mergeCells(2,1,2,n);
  const a=h.getCell(1,1);a.value=tit;a.font={name:F,size:20,bold:true,color:{argb:'FFFFFFFF'}};a.fill=pinta(MAD);a.alignment={vertical:'middle',horizontal:'left',indent:1};h.getRow(1).height=38;
  const b=h.getCell(2,1);b.value=sub;b.font={name:F,size:11,color:{argb:GRIS}};b.fill=pinta(CREMA);b.alignment={vertical:'middle',horizontal:'left',wrapText:true,indent:1};h.getRow(2).height=Math.ceil(sub.length/(anchos.reduce((x,y)=>x+y)*.95))*16+10;return h};
 const cab=(c,t,col,med)=>{c.value=t;c.font={name:F,size:13,bold:true,color:{argb:'FFFFFFFF'}};c.fill=pinta(col);c.alignment={vertical:'middle',horizontal:med?'center':'left',wrapText:true,indent:med?0:1};c.border=borde};
 const alto=(t,w)=>Math.max(1,Math.ceil(String(t).length*1.04/(w-2)));

 // 1. Una columna por persona
 {const an=cols.map(()=>38),h=hoja('Qué quiere cada uno','Qué quiere cada uno','Actualizado el '+hoy+'.  ★ = es lo que más quiere.  Amarillo = también lo quiere otra persona.',an,4);
  const L=cols.map(c=>cosas.filter(o=>q(o,c)).sort((a,b)=>(q(b,c)==='★')-(q(a,c)==='★')||a.n.localeCompare(b.n,'es')));
  cols.forEach((c,i)=>{cab(h.getCell(3,i+1),c.n,tono(i)[0],1);h.getCell(3,i+1).font={name:F,size:16,bold:true,color:{argb:'FFFFFFFF'}};const s=h.getCell(4,i+1),n=L[i].length;s.value=c.g?n===1?'1 cosa':n+' cosas':'Todavía no entró';s.font={name:F,size:11,bold:true,color:{argb:tono(i)[0]}};s.fill=pinta(tono(i)[1]);s.alignment={horizontal:'center',vertical:'middle'};s.border=borde});
  h.getRow(3).height=30;h.getRow(4).height=20;const M=Math.max(1,...L.map(l=>l.length));
  for(let r=0;r<M;r++){let ln=1;cols.forEach((c,i)=>{const o=L[i][r],x=h.getCell(r+5,i+1);x.border=borde;x.alignment={vertical:'middle',horizontal:'left',wrapText:true,indent:1};if(!o)return;const es=q(o,c)==='★',t=(es?'★ ':'')+o.n;x.value={richText:[{text:t,font:{name:F,size:12,bold:es,color:{argb:TINTA}}},{text:'  '+o.c.replace(/-/g,'\u2011').replace(/ /g,'\u00a0'),font:{name:F,size:10,color:{argb:GRIS}}}]};if(cuantos(o)>1)x.fill=pinta(AMA);ln=Math.max(ln,alto(t+'  '+o.c,38))});h.getRow(r+5).height=ln*16+8}}

 // 2. Una fila por cosa
 {const an=[40,24,15,...cols.map(()=>13),24,26],n=an.length,h=hoja('Cosa por cosa','Cosa por cosa','Primero van las que quieren varios y hay que resolver.  ✓ = la quiere.  ★ = es lo que más quiere.  Con las flechitas de los títulos podés filtrar.',an,3);
  ['Cosa','Dónde está','Código',...cols.map(c=>c.n),'Situación','Qué se decidió'].forEach((t,i)=>cab(h.getCell(3,i+1),t,i>2&&i<n-2?tono(i-3)[0]:TINTA,i>1&&i<n-2));h.getRow(3).height=28;
  const pes=o=>o.dec?2:cuantos(o)>1?0:1;
  const O=[...cosas].sort((a,b)=>pes(a)-pes(b)||cuantos(b)-cuantos(a)||a.l.localeCompare(b.l,'es')||a.n.localeCompare(b.n,'es'));
  O.forEach((o,r)=>{const k=cuantos(o),si=o.dec?'Decidido':k>1?'Lo quieren '+k:k?'Solo '+cols.find(c=>q(o,c)).n:'';
   [o.n,o.l,o.c,...cols.map(c=>q(o,c)),si,o.dec].forEach((t,i)=>{const x=h.getCell(r+4,i+1),p=i>2&&i<n-2;x.value=t||null;x.border=borde;x.font={name:F,size:p?15:12,bold:i===0||p||i===n-2,color:{argb:p?tono(i-3)[0]:i===n-2?(o.dec?VERDE:k>1?ROJO:GRIS):i===1||i===2?GRIS:TINTA}};x.alignment={vertical:'middle',horizontal:i>1&&i<n-2?'center':'left',wrapText:true,indent:i>1&&i<n-2?0:1};if(p&&t)x.fill=pinta(tono(i-3)[1]);else if(!p&&k>1&&!o.dec)x.fill=pinta(AMA)});
   h.getRow(r+4).height=Math.max(alto(o.n,40),alto(o.l,24),alto(o.dec||'',26))*16+8});
  if(!O.length){h.getCell(4,1).value='Todavía nadie eligió nada.'}else h.autoFilter={from:{row:3,column:1},to:{row:3+O.length,column:n}}}

 // 3. Lo que no pidió nadie
 {const an=[48,30,16],h=hoja('Nadie lo pidió','Nadie lo pidió','Estas cosas no las quiere nadie por ahora: pueden donarse, venderse o quedarse. Los libros sueltos no están en esta lista.',an,3);
  ['Cosa','Dónde está','Código'].forEach((t,i)=>cab(h.getCell(3,i+1),t,TINTA,i>1));h.getRow(3).height=28;
  nadie.forEach((o,r)=>{[o.n,o.l,o.c].forEach((t,i)=>{const x=h.getCell(r+4,i+1);x.value=t;x.border=borde;x.font={name:F,size:12,bold:!i,color:{argb:i?GRIS:TINTA}};x.alignment={vertical:'middle',horizontal:i>1?'center':'left',wrapText:true,indent:i>1?0:1};if(r%2)x.fill=pinta(CREMA)});h.getRow(r+4).height=Math.max(alto(o.n,48),alto(o.l,30))*16+8})}
 W.worksheets.forEach(h=>{h.pageSetup.printTitlesRow=h.views[0].ySplit>3?'3:4':'3:3'});
 const d=new Date(),z=x=>String(x).padStart(2,'0');
 return new File([await W.xlsx.writeBuffer()],`Cosas de la abuela ${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.xlsx`,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})};
