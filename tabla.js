// Tabla de Familia, avisos de WhatsApp y PDF.
// HERMANOS: siempre tienen su columna, aunque todavía no hayan entrado. Los demás van juntos en "Otros".
const HERMANOS=['Martín','Miguel','María'];
const COLH=['#1b6f78','#b4500f','#6b3fa0'];
// Junta cada hermano con su registro: nombre exacto o, si es uno solo, "Martín San Miguel"
const hermanos=(P,clave)=>{const us=new Set(),H=HERMANOS.map((n,i)=>{const k=clave(n),pr=P.filter(g=>g.k.startsWith(k+'-')),g=P.find(g=>g.k===k)||(pr.length===1?pr[0]:null);if(g)us.add(g.k);return{n,g,col:COLH[i]}});return{H,resto:P.filter(g=>!us.has(g.k))}};
const yy=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];

const armaPDF=async({H,resto,filas,nadie,foto,cargaJS})=>{
 await cargaJS();const{jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4',compress:true}),W=210,M=12,B=284;
 const t=x=>String(x||'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/[^\x20-\xff]/g,'').trim();
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),fc=h=>d.setFillColor(...rgb(h)),tc=h=>d.setTextColor(...rgb(h)),let_=(s,b)=>{d.setFont('helvetica',b?'bold':'normal');d.setFontSize(s)};
 const C=[...H.map(h=>({n:h.n,col:h.col,si:f=>h.g&&f.q.has(h.g.k)}))];if(resto.length)C.push({n:'Otros',col:'#5d5450',si:f=>resto.some(g=>f.q.has(g.k))});
 const cw=21,x0=W-M-cw*C.length;let y=0;
 fc('#74270f');d.rect(0,0,W,27,'F');tc('#ffffff');let_(20,1);d.text('Las cosas de la abuela',M,13);let_(10.5);d.text(t('Qué quiere cada uno. '+new Date().toLocaleString('es-AR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})),M,20.5);y=35;
 const cab=()=>{fc('#24130d');d.rect(M,y,x0-M,9,'F');tc('#ffffff');let_(11,1);d.text('Cosa',M+3,y+6);C.forEach((c,i)=>{fc(c.col);d.rect(x0+i*cw,y,cw,9,'F');d.text(t(c.n),x0+(i+.5)*cw,y+6,{align:'center'})});y+=9};
 const tit=(s,sub)=>{if(y>B-40){d.addPage();y=14}tc('#24130d');let_(15,1);d.text(t(s),M,y+4);if(sub){let_(10);tc('#6d574e');d.text(t(sub),M,y+9.5);y+=5.5}y+=8};
 const grupo=async(s,sub,L,am)=>{if(!L.length)return;tit(s,sub);cab();for(const f of L){
  let_(11.5,1);const n=d.splitTextToSize(t(f.n),x0-M-27).slice(0,3),ex=[f.l,f.dec].filter(Boolean).length,h=Math.max(17,n.length*4.9+ex*4.4+5);
  if(y+h>B){d.addPage();y=14;cab()}
  if(am){fc('#fff3c9');d.rect(M,y,W-2*M,h,'F')}
  const im=await foto(f.o);if(im)try{d.addImage(im,'JPEG',M+1.5,y+(h-14)/2,18.7,14)}catch{}
  let ty=y+(h-(n.length*4.9+ex*4.4))/2+3.9;tc('#24130d');let_(11.5,1);n.forEach(l=>{d.text(l,M+24,ty);ty+=4.9});let_(9.5);tc('#6d574e');if(f.l){d.text(t(f.l),M+24,ty);ty+=4.4}if(f.dec){let_(9.5,1);tc('#11676f');d.text(t('Decidido: '+f.dec),M+24,ty)}
  C.forEach((c,i)=>{if(!c.si(f))return;const cx=x0+(i+.5)*cw,cy=y+h/2;fc(c.col);d.circle(cx,cy,4,'F');d.setDrawColor(255);d.setLineWidth(.9);d.lines([[1.4,1.5],[2.8,-3.3]],cx-2.1,cy+.4,[1,1],'S')});
  d.setDrawColor(...rgb('#e6dbd5'));d.setLineWidth(.2);d.line(M,y+h,W-M,y+h);y+=h}y+=9};
 const v=filas.filter(f=>f.v&&!f.dec),r=filas.filter(f=>!f.v&&!f.dec),de=filas.filter(f=>f.dec);
 if(!filas.length){tc('#24130d');let_(13);d.text(t('Todavía nadie eligió nada.'),M,y+4);y+=14}
 await grupo('Lo quieren varios','Hay que charlarlo y ponerse de acuerdo.',v,1);await grupo('Lo quiere uno solo','',r);await grupo('Ya decidido','',de);
 if(nadie.length){tit('No lo pidió nadie','Se puede donar, vender o dejar. Los libros no están en esta lista.');y+=4;let col=0,top=y,mx=y;let_(9.5);tc('#24130d');for(const o of nadie){const l=d.splitTextToSize('- '+t(o.n),88);if(y+l.length*4.3>B){if(!col){col=1;mx=y;y=top}else{d.addPage();col=0;y=top=14}}d.text(l,M+col*94,y);y+=l.length*4.3+.7}}
 const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);let_(9);tc('#6d574e');d.text(`${i} de ${n}`,W-M,292,{align:'right'})}
 const h=new Date(),z=x=>String(x).padStart(2,'0');return new File([d.output('blob')],`Cosas de la abuela ${h.getFullYear()}-${z(h.getMonth()+1)}-${z(h.getDate())}.pdf`,{type:'application/pdf'})};
