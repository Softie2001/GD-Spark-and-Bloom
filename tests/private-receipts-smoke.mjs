import assert from 'node:assert/strict';
import {uploadReceipt,receiptUrl,deleteReceiptStrict} from '../lib/server.js';
Object.assign(process.env,{CLOUDINARY_CLOUD_NAME:'test',CLOUDINARY_API_KEY:'key',CLOUDINARY_API_SECRET:'secret'});
const path='cloudinary/2026-11-28/12345678-1234-1234-1234-123456789abc.jpg';
const id='gd-spark-bloom/receipts/2026-11-28/12345678-1234-1234-1234-123456789abc';
let calls=0;
globalThis.fetch=async(url,opts)=>{calls++;assert.equal(opts.body.get('type'),'authenticated');assert.equal(opts.body.get('public_id'),id);assert.equal(opts.body.get('signature'),null);assert.equal(opts.body.get('api_key'),null);assert.equal(opts.headers.Authorization,'Basic '+Buffer.from('key:secret').toString('base64'));return {ok:true,json:async()=>url.endsWith('/upload')?{type:'authenticated',public_id:id}:{result:'ok'}}};
await uploadReceipt(path,'data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,16]).toString('base64'));
const url=new URL(await receiptUrl(path));assert.equal(url.searchParams.get('type'),'authenticated');assert.ok(url.searchParams.get('signature'));assert.equal(url.searchParams.get('attachment'),'false');assert.ok(Number(url.searchParams.get('expires_at'))>Date.now()/1000);assert.ok(!url.href.includes('secret'));
await deleteReceiptStrict(path);assert.equal(calls,2);await assert.rejects(deleteReceiptStrict('../bad'));
console.log('PASS private receipt Basic authentication, private upload, signed expiring delivery and cleanup (mocked provider)');
process.env.SUPABASE_URL='https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY='service-secret';
let privateStorageWrites=0;
globalThis.fetch=async(url,opts)=>{
 if(String(url).includes('api.cloudinary.com'))return {ok:false,status:403,json:async()=>({error:{message:'missing permissions (actions=["create"])'}})};
 assert.match(String(url),/\/storage\/v1\/object\/gdsb-receipts\/2026-11-28\/12345678-1234-1234-1234-123456789abc\.jpg$/);
 assert.equal(opts.method,'POST');
 assert.equal(opts.headers['x-upsert'],'false');
 assert.equal(opts.headers['Content-Type'],'image/jpeg');
 privateStorageWrites++;
 return {ok:true,status:200};
};
const oversized=Buffer.alloc(1500000);oversized[0]=255;oversized[1]=216;oversized[2]=255;
const selected=await uploadReceipt(path,'data:image/jpeg;base64,'+oversized.toString('base64'));
assert.equal(selected,'2026-11-28/12345678-1234-1234-1234-123456789abc.jpg');
assert.equal(privateStorageWrites,1);
console.log('PASS | Cloudinary 403 safely stores larger receipt in private Supabase bucket with correct legacy path');

