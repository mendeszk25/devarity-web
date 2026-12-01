import test from 'node:test';
import assert from 'node:assert/strict';
import { whatsapp, qrPayload, matrix, geometry, crc32, makeZip } from '../assets/js/enhanced-tools.js';

test('WhatsApp international number, message and validation',()=>{
 assert.equal(whatsapp('55','(81) 99999-9999','Oi & tudo?'),'https://wa.me/5581999999999?text=Oi%20%26%20tudo%3F');
 assert.equal(whatsapp('351','912345678',''),'https://wa.me/351912345678');
 assert.throws(()=>whatsapp('55','123',''));
});
test('QR payloads and escaping',()=>{
 assert.equal(qrPayload('link','https://devarity.com.br'),'https://devarity.com.br/');
 assert.throws(()=>qrPayload('link','javascript:alert(1)'));
 assert.equal(qrPayload('wifi','Rede;A','p:a','WPA'),'WIFI:T:WPA;S:Rede\\;A;P:p\\:a;H:false;;');
 assert.equal(qrPayload('sms','+5581999999999','Olá'),'smsto:+5581999999999:Olá');
 assert.match(qrPayload('vcard','Ana, Maria','123456789','a@example.com'),/FN:Ana\\, Maria/);
});
test('QR matrix dimensions, UTF-8, correction levels',()=>{
 for(const level of ['L','M','Q','H'])for(const payload of ['https://devarity.com.br/','Olá, coração']){
  const rows=matrix(payload,level);
  assert.ok(rows.length>=21&&rows.length<=177);
  assert.ok(rows.every(row=>row.length===rows.length&&row.every(v=>typeof v==='boolean')));
 }
});
test('image resizing and crop bounds',()=>{
 assert.deepEqual(geometry(800,400,{width:200}),{sx:0,sy:0,sw:800,sh:400,dw:200,dh:100});
 assert.equal(geometry(800,400,{width:200,height:200,keep:false}).dh,200);
 assert.equal(geometry(800,400,{crop:true,x:10,y:20,cw:100,ch:150}).dw,100);
 assert.throws(()=>geometry(100,100,{crop:true,x:90,y:0,cw:20,ch:10}));
 assert.throws(()=>geometry(100,100,{width:12000,height:12000,keep:false}));
});
test('ZIP stored entries, checksums and duplicate filenames',async()=>{
 assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
 const zip=await makeZip([{name:'foto.png',blob:new Blob(['abc'])},{name:'foto.png',blob:new Blob(['xyz'])}]);
 const bytes=new Uint8Array(await zip.arrayBuffer()),view=new DataView(bytes.buffer);
 assert.equal(view.getUint32(0,true),0x04034b50);
 assert.equal(view.getUint32(bytes.length-22,true),0x06054b50);
 assert.equal(view.getUint16(bytes.length-12,true),2);
 const length=view.getUint16(26,true);
 assert.equal(new TextDecoder().decode(bytes.slice(30,30+length)),'foto.png');
 assert.equal(view.getUint32(14,true),crc32(new TextEncoder().encode('abc')));
 const offset=30+length+3;
 assert.equal(view.getUint32(offset,true),0x04034b50);
 const secondNameLength=view.getUint16(offset+26,true);
 assert.equal(new TextDecoder().decode(bytes.slice(offset+30,offset+30+secondNameLength)),'1-foto.png');
});
