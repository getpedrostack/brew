/* As correções da v29, cada uma com o sintoma que existia na v28.
   Uso: npm i jsdom  →  node testes/v29.js */
const boot=require('./boot');const A=require('assert');
// 1 · cópia restaurada não põe HTML na tela de ajuste; a memória válida continua entrando
{const t=boot();const {ev,$,w}=t;
const copia=JSON.stringify({app:'WBrC Timer',formato:1,criado:'2026-12-01T10:00:00Z',dados:{recipes:{
 jaafar2026:{dose:17,ratio:13.5,acid:2,strength:0,tip:'<b>x</b> moa mais grosso',grind:'22 clicks',ts:1765000000000,lixo:'<img>'},
 kwong2026:{dose:'<img src=x id=pwn>'}}}});
ev('readCopy('+JSON.stringify(copia)+')');ev('confirmOk()');
const st=JSON.parse(w.localStorage.getItem('wbrc_v1'));
A.deepStrictEqual(Object.keys(st.recipes),['jaafar2026']);
A.ok(!('lixo' in st.recipes.jaafar2026));
ev("pickRecipe('kwong2026')");A.ok(!w.document.getElementById('pwn'));
ev("pickRecipe('jaafar2026')");const h=$('setup-memory').innerHTML.replace(/&nbsp;/g,' ');   // v40: o número não se separa da unidade
A.ok(/17 g/.test(h)&&/22 clicks/.test(h)&&!/<b>/.test(h));A.strictEqual(ev('dose'),17);
console.log('1 ok · cópia restaurada');}
// 2 · encerramento automático grava o alvo, a confirmar (desde a v36; antes, o limite), e não a hora da volta; 3 · aviso de passo atrasado
{const t=boot();const {ev,$,clock,w}=t;
ev("pickRecipe('kwong2026')");ev('startBrew()');
for(let i=0;i<6;i++){clock.now+=800;ev('brewTick()');}       // 4,8 s
clock.now+=70000;ev('brewTick()');                               // tela bloqueada 70 s: passa só o 2º despejo
A.ok(!$('gap-notice').hidden,'o aviso do atraso deve aparecer');
A.ok(/atrasado/.test($('gap-notice').textContent));
clock.now+=630000;ev('brewTick()');ev('brewTick()');             // volta só aos 11:45
const log=JSON.parse(w.localStorage.getItem('wbrc_v1')).log;
A.strictEqual(log[0].auto,true);A.strictEqual(log[0].ms,205*1000);
console.log('2 ok · encerramento automático · 3 ok · aviso de atraso');}
// 4 · sem Web Audio, escolher receita não trava
{const t=boot();t.ev("pickRecipe('jaafar2026')");A.ok(t.$('s-setup').classList.contains('active'));
console.log('4 ok · sem Web Audio');}
console.log('OK');
