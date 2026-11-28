import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync('site.css','utf8');
const fix=css.slice(css.lastIndexOf('/* iOS Safari zooms'));
assert.match(fix,/@media\s*\(hover:none\)\s*and\s*\(pointer:coarse\)/);
for(const selector of ['input:not([type="checkbox"])','textarea','select','[contenteditable="true"]'])assert.ok(fix.includes(selector),selector+' must not autozoom');
assert.match(fix,/font-size\s*:\s*16px\s*!important/);
assert.doesNotMatch(fix,/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/);
for(const path of ['admin.html','index.html','checkout.html','payment.html','shop.html']){
 const html=readFileSync(path,'utf8');assert.match(html,/name="viewport"\s+content="width=device-width,initial-scale=1"/);assert.match(html,/site\.css/);
}
console.log('PASS | mobile admin and storefront form fields prevent iOS autofocus zoom without disabling pinch zoom');
