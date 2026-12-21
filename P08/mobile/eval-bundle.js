const fs = require('fs');
const code = fs.readFileSync('bundle-test.js','utf8');
// stub browser globals
global.window = global;
global.document = { getElementById: () => null, createElement: () => ({style:{},appendChild(){},setAttribute(){}}), body:{}, addEventListener(){}, querySelector:()=>null };
global.navigator = { product:'ReactNativeWeb', userAgent:'node' };
global.requestAnimationFrame = (cb)=>setTimeout(cb,0);
global.cancelAnimationFrame = ()=>{};
global.localStorage = { getItem:()=>null, setItem(){}, removeItem(){} };
global.performance = global.performance || { now:()=>Date.now() };
global.XMLHttpRequest = function(){ this.open=()=>{}; this.send=()=>{}; this.setRequestHeader=()=>{}; };
global.fetch = ()=>Promise.resolve({json:()=>Promise.resolve({})});
try {
  // eslint-disable-next-line
  const fn = new Function(code);
  fn();
  console.log('EVAL OK - no top-level crash');
} catch(e) {
  console.log('TOP-LEVEL ERROR:', e && e.message);
  console.log('STACK:', e && e.stack ? e.stack.split('\n').slice(0,5).join('\n') : 'none');
}
