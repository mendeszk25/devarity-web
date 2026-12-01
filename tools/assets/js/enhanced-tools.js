import {QRCode,ErrorLevel} from './vendor-qrcode/index.js';
const q=(id)=>document.getElementById(id);
const field=(name,control)=>'<label class="field"><span>'+name+'</span>'+control+'</label>';
const button=(id,label)=>'<button type="button" class="work-action" id="'+id+'">'+label+'</button>';
const val=id=>q(id).value;
const digits=s=>s.replace(/\D/g,'');
const sizeText=n=>n<1024?n+' B':(n/1024).toFixed(1)+' KB';
function save(blob,name){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
export function whatsapp(country,number,message){
 const c=digits(country), raw=number.trim(), n=digits(raw), full=raw.startsWith('+')?n:c+n;
 if(!/^[1-9]\d{0,2}$/.test(c)||!/^[1-9]\d{7,14}$/.test(full)||(!raw.startsWith('+')&&c==='55'&&!/^[1-9]\d{9,10}$/.test(n)))throw Error('Confira o código do país e o número com DDD.');
 return 'https://wa.me/'+full+(message.trim()?'?text='+encodeURIComponent(message.trim()):'');
}
const wifiEscape=s=>s.replace(/[\\;,:"]/g,'\\$&');
const cardEscape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,'\\$&');
export function qrPayload(type,a,b='',c='',d=''){
 if(!a.trim())throw Error('Preencha o campo principal.');
 switch(type){
 case 'link':{let u;try{u=new URL(a.trim());}catch{throw Error('Insira um endereço completo, como https://exemplo.com.');}if(!['http:','https:'].includes(u.protocol))throw Error('Use HTTP ou HTTPS.');return u.href;}
 case 'whatsapp':return whatsapp(c||'55',a,b);
 case 'wifi':return 'WIFI:T:'+(c||'WPA')+';S:'+wifiEscape(a)+';P:'+wifiEscape(b)+';H:'+String(d==='true')+';;';
 case 'email':if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a))throw Error('Confira o e-mail.');return 'mailto:'+a+'?subject='+encodeURIComponent(b)+'&body='+encodeURIComponent(c);
 case 'phone':case 'sms':{const n=(a.trim().startsWith('+')?'+':'')+digits(a);if(!/^\+?\d{7,15}$/.test(n))throw Error('Confira o telefone.');return type==='phone'?'tel:'+n:'smsto:'+n+':'+b;}
 case 'vcard':return 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:;'+cardEscape(a)+';;;\r\nFN:'+cardEscape(a)+'\r\nTEL:'+cardEscape(b)+'\r\nEMAIL:'+cardEscape(c)+'\r\nEND:VCARD';
 default:return a;
 }
}
export function matrix(text,level='M'){const qr=new QRCode(-1,ErrorLevel[level]);qr.addData(Array.from(new TextEncoder().encode(text),b=>String.fromCharCode(b)).join(''));qr.make();return Array.from({length:qr.getModuleCount()},(_,y)=>Array.from({length:qr.getModuleCount()},(_,x)=>qr.isDark(y,x)));}
function luminance(hex){const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function qrArt(text,opts={}){
 const {level='M',size=1024,margin=4,fg='#080808',bg='#ffffff',transparent=false}=opts;
 if(!/^#[0-9a-f]{6}$/i.test(fg)||!/^#[0-9a-f]{6}$/i.test(bg)||(luminance(bg)+.05)/(luminance(fg)+.05)<4.5)throw Error('Use módulos escuros e fundo claro com contraste suficiente.');
 const rows=matrix(text,level), n=rows.length, total=n+margin*2, step=Math.floor(size/total);if(step<1)throw Error('Aumente a resolução.');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'), pad=Math.floor((size-total*step)/2);
 if(!transparent){ctx.fillStyle=bg;ctx.fillRect(0,0,size,size);}ctx.fillStyle=fg;let path='';
 rows.forEach((row,y)=>row.forEach((dark,x)=>{if(dark){ctx.fillRect(pad+(x+margin)*step,pad+(y+margin)*step,step,step);path+='M'+(x+margin)+' '+(y+margin)+'h1v1h-1z';}}));
 canvas.style.maxWidth='100%';canvas.style.height='auto';canvas.setAttribute('aria-label','Prévia do QR Code');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+total+' '+total+'" shape-rendering="crispEdges">'+(transparent?'':'<rect width="100%" height="100%" fill="'+bg+'"/>')+'<path fill="'+fg+'" d="'+path+'"/></svg>';
 return {canvas,svg};
}
function pngDownload(canvas){canvas.toBlob(b=>{if(b)save(b,'devarity-qrcode.png');},'image/png');}
function qrUI(work,notify){
 work.innerHTML='<div class="work-grid"><div class="work-col">'+field('Tipo de QR Code','<select id="kind"><option value="link">Link</option><option value="text">Texto</option><option value="wifi">Wi-Fi</option><option value="whatsapp">WhatsApp</option><option value="email">E-mail</option><option value="phone">Telefone</option><option value="sms">SMS</option><option value="vcard">Contato vCard</option></select>')+'<div id="qr-fields"></div>'+field('Cor dos módulos','<input type="color" id="fg" value="#080808">')+field('Cor de fundo','<input type="color" id="bg" value="#ffffff">')+'<label><input type="checkbox" id="transparent"> Fundo transparente (use sobre fundo claro)</label>'+field('Resolução','<select id="size"><option>640</option><option selected>1024</option><option>2048</option><option>4096</option></select>')+field('Margem em módulos','<input id="margin" type="number" min="4" max="12" value="4">')+field('Correção de erros','<select id="level"><option>L</option><option selected>M</option><option>Q</option><option>H</option></select>')+button('generate','Gerar QR Code')+'</div><div class="work-col"><h3>Prévia</h3><div class="work-output" id="qr-preview"></div><div class="work-actions">'+button('save-png','Baixar PNG')+button('save-svg','Baixar SVG')+'</div><p class="work-hint">Teste o código com uma câmera antes de imprimir. Transparência depende do fundo onde será usado.</p></div></div>';
 let art=null,timer;
 const fields=()=>{const type=val('kind');const labels={link:['Endereço (URL)'],text:['Texto'],wifi:['Nome da rede','Senha'],whatsapp:['Número com DDD','Mensagem opcional','Código do país'],email:['E-mail','Assunto','Mensagem'],phone:['Telefone internacional'],sms:['Telefone internacional','Mensagem'],vcard:['Nome','Telefone','E-mail']}[type];q('qr-fields').innerHTML=labels.map((label,i)=>field(label,'<input id="p'+i+'" maxlength="1200" '+(type==='wifi'&&i===1?'type="password"':'type="text"')+'>')).join('')+(type==='wifi'?field('Segurança','<select id="p2"><option>WPA</option><option>WEP</option><option value="nopass">Sem senha</option></select>')+'<label><input type="checkbox" id="hidden-wifi"> Rede oculta</label>':'');if(type==='link')q('p0').value='https://devarity.com.br/';if(type==='whatsapp')q('p2').value='55';};
 const make=()=>{clearTimeout(timer);art=null;q('save-png').disabled=q('save-svg').disabled=true;q('qr-preview').replaceChildren();try{const type=val('kind'),text=qrPayload(type,val('p0'),q('p1')?.value||'',q('p2')?.value||'',String(!!q('hidden-wifi')?.checked));art=qrArt(text,{level:val('level'),size:+val('size'),margin:Math.max(4,Math.min(12,+val('margin')||4)),fg:val('fg'),bg:val('bg'),transparent:q('transparent').checked});q('qr-preview').append(art.canvas);q('save-png').disabled=q('save-svg').disabled=false;notify('QR Code pronto. Confira a leitura antes de compartilhar.');}catch(e){notify(e.message,true);}};
 q('kind').addEventListener('change',()=>{fields();make();});
 work.addEventListener('input',e=>{if(e.target.id==='kind')return;art=null;q('save-png').disabled=q('save-svg').disabled=true;clearTimeout(timer);timer=setTimeout(make,220);});
 q('generate').onclick=make;q('save-png').onclick=()=>{if(art)pngDownload(art.canvas)};q('save-svg').onclick=()=>{if(art)save(new Blob([art.svg],{type:'image/svg+xml'}),'devarity-qrcode.svg')};fields();make();
}
function waUI(work,notify){
 work.innerHTML='<div class="work-grid"><div class="work-col">'+field('País','<select id="country"><option value="55">Brasil (+55)</option><option value="351">Portugal (+351)</option><option value="1">EUA/Canadá (+1)</option><option value="44">Reino Unido (+44)</option><option value="54">Argentina (+54)</option><option value="34">Espanha (+34)</option><option value="other">Outro código</option></select>')+field('Código internacional','<input id="dial" inputmode="numeric" value="55" maxlength="3">')+field('Número com DDD','<input id="number" type="tel" autocomplete="off">')+field('Mensagem opcional','<textarea id="message" maxlength="500"></textarea>')+button('generate','Gerar link')+'</div><div class="work-col"><h3>Seu link</h3><input id="wa-result" readonly aria-label="Link gerado"><div class="work-actions">'+button('copy','Copiar link')+'<a id="open-wa" class="btn btn-light" target="_blank" rel="noopener noreferrer" hidden>Testar link</a></div><div class="work-output" id="wa-qr"></div>'+button('wa-save','Baixar QR Code')+'</div></div>';
 let art=null;const clear=()=>{art=null;q('wa-result').value='';q('wa-qr').replaceChildren();q('open-wa').hidden=true;q('open-wa').removeAttribute('href');q('copy').disabled=q('wa-save').disabled=true;};
 q('country').onchange=()=>{q('dial').value=val('country')==='other'?'':val('country');clear()};['dial','number','message'].forEach(id=>q(id).oninput=clear);
 q('generate').onclick=()=>{clear();try{const url=whatsapp(val('dial'),val('number'),val('message'));q('wa-result').value=url;q('open-wa').href=url;q('open-wa').hidden=false;q('copy').disabled=false;try{art=qrArt(url);q('wa-qr').append(art.canvas);q('wa-save').disabled=false;}catch{notify('Link pronto, mas a mensagem é longa demais para o QR Code.',true);return;}notify('Link e QR Code prontos. Confira o número.');}catch(e){notify(e.message,true);}};
 q('copy').onclick=async()=>{try{await navigator.clipboard.writeText(val('wa-result'));notify('Link copiado.')}catch{q('wa-result').select();notify('Copie o link selecionado manualmente.');}};q('wa-save').onclick=()=>{if(art)pngDownload(art.canvas)};clear();
}
const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
const ext=t=>t==='image/jpeg'?'jpg':t.split('/')[1];
export function geometry(w,h,options={}){
 const {crop=false,x=0,y=0,cw=w,ch=h,width=0,height=0,keep=true}=options;
 if(crop&&(![x,y,cw,ch].every(Number.isInteger)||x<0||y<0||cw<1||ch<1||x+cw>w||y+ch>h))throw Error('O recorte precisa ficar dentro da imagem.');
 const sw=crop?cw:w,sh=crop?ch:h;
 let dw=width||sw,dh=height||sh;if(keep&&(width||height)){const scale=Math.min(width?width/sw:Infinity,height?height/sh:Infinity);dw=Math.max(1,Math.round(sw*scale));dh=Math.max(1,Math.round(sh*scale));}
 if(![dw,dh].every(Number.isInteger)||dw<1||dh<1||dw>12000||dh>12000||dw*dh>24000000)throw Error('Resultado excede 24 megapixels ou 12.000 pixels por lado. Reduza as dimensões.');
 return {sx:crop?x:0,sy:crop?y:0,sw,sh,dw,dh};
}
async function convert(file,type,quality,options){
 if(!Object.values(mime).includes(file.type)||file.size>18*1024*1024)throw Error('Escolha PNG, JPG ou WebP de até 18 MB.');
 let bmp;try{bmp=await createImageBitmap(file);}catch{throw Error('Não foi possível abrir a imagem.');}
 try{
 if(bmp.width*bmp.height>60000000)throw Error('Imagem muito grande para o navegador.');
 const g=geometry(bmp.width,bmp.height,options);const canvas=document.createElement('canvas');canvas.width=g.dw;canvas.height=g.dh;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas indisponível.');if(type===mime.jpg){ctx.fillStyle='#fff';ctx.fillRect(0,0,g.dw,g.dh);}
 ctx.drawImage(bmp,g.sx,g.sy,g.sw,g.sh,0,0,g.dw,g.dh);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,quality));canvas.width=canvas.height=1;
 if(!blob||blob.type!==type)throw Error('Formato de saída não suportado neste navegador.');
 return {blob,g,name:file.name.replace(/\.[^.]+$/,'')+'.'+ext(type)};
 }finally{bmp.close();}
}
// ZIP store, UTF-8 names, CRC32; no compression/dependency required.
export function crc32(a){let c=0xffffffff;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
export async function makeZip(results){
 const parts=[],central=[];let offset=0,totalCentral=0;const names=new Set();
 for(const item of results){let name=item.name.replace(/[\\/\x00-\x1f]/g,'_');let n=1,base=name;while(names.has(name))name=n+++'-'+base;names.add(name);
 const filename=new TextEncoder().encode(name),data=new Uint8Array(await item.blob.arrayBuffer()),crc=crc32(data);
 const local=new Uint8Array(30+filename.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,filename.length,true);local.set(filename,30);
 const dir=new Uint8Array(46+filename.length),d=new DataView(dir.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,filename.length,true);d.setUint32(42,offset,true);dir.set(filename,46);parts.push(local,data);central.push(dir);offset+=local.length+data.length;totalCentral+=dir.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,results.length,true);e.setUint16(10,results.length,true);e.setUint32(12,totalCentral,true);e.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'});
}
function imageUI(id,work,notify){
 const pair=/^(png|jpg|webp)-para-(png|jpg|webp)$/.exec(id),crop=id==='recortar-imagem',resize=id==='redimensionar-imagem',compress=id==='comprimir-imagem',fixed=pair?.[2],accept=pair?mime[pair[1]]:Object.values(mime).join(',');
 work.innerHTML='<div class="work-grid"><div class="work-col"><label class="file-drop" id="drop"><strong>Escolha ou arraste imagens</strong><span>Até 10 arquivos, 18 MB por arquivo</span><input id="files" type="file" accept="'+accept+'" '+(crop?'':'multiple')+'></label>'+field('Formato de saída','<select id="format" '+(fixed?'disabled':'')+'><option value="image/webp">WebP</option><option value="image/png">PNG</option><option value="image/jpeg">JPG / JPEG</option></select>')+field('Qualidade (JPG/WebP)','<input id="quality" type="range" min="10" max="100" value="'+(compress?75:90)+'"><output id="quality-label"></output>')+(resize?field('Largura (px), opcional','<input type="number" id="width" min="1" max="12000">')+field('Altura (px), opcional','<input type="number" id="height" min="1" max="12000">')+'<label><input type="checkbox" id="keep" checked> Manter proporção</label>':'')+(crop?['x','y','cw','ch'].map((s,i)=>field(['Esquerda (px)','Topo (px)','Largura do recorte (px)','Altura do recorte (px)'][i],'<input type="number" min="'+(i<2?0:1)+'" id="'+s+'" value="'+(i<2?0:100)+'">')).join(''):'')+button('run','Processar imagens')+button('cancel','Cancelar lote')+'<p class="work-hint">JPEG preenche transparência com branco. Metadados podem ser removidos. O cancelamento ocorre entre arquivos.</p></div><div class="work-col"><h3>Arquivos e resultados</h3><div id="results"></div>'+button('zip','Baixar resultados em ZIP')+'</div></div>';
 if(fixed)q('format').value=mime[fixed];let files=[],results=[],previews=[],stopped=false,busy=false;
 const cleanup=()=>{previews.forEach(u=>URL.revokeObjectURL(u));previews=[];results=[];q('zip').disabled=true;};
 const showFile=(file)=>{const row=document.createElement('div');row.className='status-block';const label=document.createElement('p');label.textContent=file.name+' · '+sizeText(file.size);row.append(label);const img=document.createElement('img');img.alt='Imagem original';img.style.cssText='max-width:100%;max-height:160px;object-fit:contain';const u=URL.createObjectURL(file);previews.push(u);img.src=u;row.append(img);q('results').append(row);return row;};
 const select=selected=>{if(busy)return;cleanup();q('results').replaceChildren();files=Array.from(selected).slice(0,crop?1:10).filter(f=>Object.values(mime).includes(f.type)&&f.size<=18*1024*1024&&(!pair||f.type===mime[pair[1]]));files.forEach(showFile);notify(files.length?files.length+' arquivo(s) selecionado(s).':'Nenhum arquivo compatível.',!files.length);};
 q('files').onchange=()=>select(q('files').files);q('drop').ondragover=e=>e.preventDefault();q('drop').ondrop=e=>{e.preventDefault();select(e.dataTransfer.files);};
 q('quality-label').textContent=val('quality')+'%';q('quality').oninput=()=>q('quality-label').textContent=val('quality')+'%';
 q('cancel').disabled=true;q('zip').disabled=true;
 q('cancel').onclick=()=>{stopped=true;notify('Cancelando após o arquivo atual.');};
 q('run').onclick=async()=>{if(busy||!files.length){notify('Selecione imagens primeiro.',true);return;}busy=true;stopped=false;cleanup();q('results').replaceChildren();q('run').disabled=q('files').disabled=true;q('cancel').disabled=false;const opts=resize?{width:+val('width'),height:+val('height'),keep:q('keep').checked}:crop?{crop:true,x:+val('x'),y:+val('y'),cw:+val('cw'),ch:+val('ch')}:{};
 const type=val('format'),quality=+val('quality')/100;let total=0,failures=0;
 try{for(let i=0;i<files.length&&!stopped;i++){const file=files[i],row=showFile(file);notify('Processando '+(i+1)+' de '+files.length+'…');await new Promise(r=>setTimeout(r,0));try{const result=await convert(file,type,quality,opts);if(total+result.blob.size>150*1024*1024)throw Error('Limite de 150 MB de resultados por lote.');total+=result.blob.size;results.push(result);const desc=document.createElement('p');desc.textContent=sizeText(file.size)+' → '+sizeText(result.blob.size)+' · '+result.g.dw+' × '+result.g.dh+' px';const img=document.createElement('img');img.alt='Imagem processada';img.style.cssText='max-width:100%;max-height:160px;object-fit:contain';const u=URL.createObjectURL(result.blob);previews.push(u);img.src=u;const a=document.createElement('button');a.type='button';a.className='work-secondary';a.textContent='Baixar '+result.name;a.onclick=()=>save(result.blob,result.name);row.append(desc,img,a);}catch(e){failures++;const msg=document.createElement('p');msg.textContent=e.message;row.append(msg);}}notify((stopped?'Lote cancelado. ':'')+results.length+' resultado(s), '+failures+' erro(s).',failures>0);}finally{busy=false;q('run').disabled=q('files').disabled=q('cancel').disabled=false;q('cancel').disabled=true;q('zip').disabled=!results.length;}};
 q('zip').onclick=async()=>{q('zip').disabled=true;try{save(await makeZip(results.slice()),'devarity-imagens.zip')}catch(e){notify(e.message,true)}finally{q('zip').disabled=!results.length;}};
 window.addEventListener('pagehide',()=>previews.forEach(u=>URL.revokeObjectURL(u)),{once:true});
}
export function initEnhanced(id,work,feedback){const notify=(message,error=false)=>{feedback.textContent=message;feedback.toggleAttribute('data-error',error);};if(id==='gerar-qr-code')return qrUI(work,notify);if(id==='link-whatsapp')return waUI(work,notify);return imageUI(id,work,notify);}
