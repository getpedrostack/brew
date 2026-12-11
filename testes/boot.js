const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs');
module.exports=function boot(file,opts={}){
  const html=fs.readFileSync(file||require('path').join(__dirname,'..','brew.html'),'utf8');
  const errors=[];const vc=new VirtualConsole();
  vc.on('jsdomError',e=>errors.push('jsdomError: '+(e.detail&&e.detail.stack||e.message)));
  vc.on('error',e=>errors.push('console.error: '+e));
  const clock={now:1765400000000};
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://getpedrostack.github.io/brew/brew.html',virtualConsole:vc,
  beforeParse(w){
    w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    const RD=w.Date; class FD extends RD{constructor(...a){super(...(a.length?a:[clock.now]));} static now(){return clock.now;}} w.Date=FD;
    w.navigator.vibrate=()=>true;
    w.HTMLElement.prototype.scrollIntoView=function(){};
    w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};
    if(opts.store)w.localStorage.setItem('wbrc_v1',opts.store);
    if(opts.before)opts.before(w);
  }});
  const w=dom.window;
  w.addEventListener('error',e=>errors.push('window.error: '+e.message+' @'+e.lineno));
  return {w,ev:s=>w.eval(s),errors,clock,doc:w.document,$:id=>w.document.getElementById(id)};
};
