/* Teste de fumaça: cada receita (campeões, extras e as 5 variantes do Kasuya) roda do
   começo ao fim com o relógio simulado, entra em prorrogação, encerra e é avaliada.
   Também abre o histórico e «Seus dados». Sem Web Audio, como num navegador restrito.
   Uso: npm i jsdom  →  node testes/fumaca.js */
const boot=require('./boot');
const t=boot();const {ev,clock,errors,doc}=t;
const falhas=[];let n=0;
function preparo(nome){
  try{
    ev('startBrew()');
    const total=ev('R.steps[R.steps.length-1].atSec');
    for(let s=0;s<=total+5;s++){clock.now+=1000;ev('brewTick()');}
    if(!ev('overtime'))falhas.push(nome+': não entrou em prorrogação');
    ev('finishBrew()');
    if(!doc.getElementById('finish').classList.contains('show'))falhas.push(nome+': a tela final não abriu');
    ev('rateBrew(1,1)');ev('goHome()');n++;
  }catch(e){falhas.push(nome+': '+e.message);}
}
const nR=ev('RECIPES.length');
for(let i=0;i<nR;i++){if(ev(`RECIPES[${i}].isVariantGroup`))continue;const id=ev(`RECIPES[${i}].id`);try{ev(`pickRecipe('${id}')`);preparo(id);}catch(e){falhas.push(id+': '+e.message);}}
for(let i=0;i<ev('EXTRAS.length');i++){const id=ev(`EXTRAS[${i}].id`);try{ev(`pickExtra(${i})`);preparo(id);}catch(e){falhas.push(id+': '+e.message);}}
for(let i=0;i<ev('KASUYA.length');i++){try{ev(`pickKasuya(${i})`);preparo('kasuya'+i);}catch(e){falhas.push('kasuya'+i+': '+e.message);}}
for(const f of ['openHistory()','goHome()',"openData('s-select')",'goHome()']){try{ev(f);}catch(e){falhas.push(f+': '+e.message);}}
const log=JSON.parse(t.w.localStorage.getItem('wbrc_v1')).log||[];
if(log.length!==n)falhas.push(`histórico com ${log.length} preparos, esperados ${n}`);
falhas.push(...errors);
console.log(`${n} preparos completos`);
if(falhas.length){console.log('FALHAS:\n - '+falhas.join('\n - '));process.exit(1);}
console.log('OK');
