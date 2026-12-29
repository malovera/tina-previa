/* teléfono echado: misma condición que en estilo.css */
const echado=matchMedia('(orientation:landscape) and (max-height:500px) and (min-width:560px)'),vertical=()=>innerWidth<900&&!echado.matches;
const $=s=>document.querySelector(s),B=document.body,tina=new TinaVideo($('#rostro'),$('#saludo'));tina.visible=false;
let G={},silencio=false,turno=0,paso=0,actual=null;
const audios={},tiempos={};
const carga=(async()=>{G=await(await fetch('guion.json?v=d19a9ecc')).json();await Promise.all(Object.keys(G).map(async k=>{const a=audios[k]=new Audio(`audio/${k}.mp3?v=d19a9ecc`);a.preload='auto';tiempos[k]=await(await fetch(`audio/${k}.json?v=d19a9ecc`)).json()}))})();
/* texto que se ilumina al ritmo de la voz */
function escribe(el,k){el.innerHTML='';const p=G[k].texto.split(' ');el._p=p.map((w,i)=>{const s=document.createElement('i');s.textContent=w;el.append(s,' ');return s});el._f=p.join(' ').length}
function ilumina(el,a,t){const u=t.f[t.f.length-1],q=Math.min(1,(a.currentTime+.12)/(u*.97))*el._f;let n=0;for(const s of el._p){s.classList.toggle('ya',n<=q);n+=s.textContent.length+1}}
const todo=el=>el._p?.forEach(s=>s.classList.add('ya'));
function calla(){turno++;if(actual){actual.pause();actual=null}tina.callar()}
async function di(k,el,animo){calla();const yo=turno;await carga;if(yo!==turno)return false;escribe(el,k);const a=audios[k];actual=a;a.currentTime=0;a.muted=silencio;tina.hablar(a,tiempos[k],animo,k==='calma'?'amable':'seria');pausado(false);
 try{await a.play()}catch{if(yo!==turno)return false;todo(el);tina.callar();pausado(true);return false}
 return new Promise(ok=>{const c=()=>{if(yo!==turno)return ok(false);ilumina(el,a,tiempos[k]);if(a.ended){todo(el);return ok(true)}requestAnimationFrame(c)};c()})}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function pausado(v){$('#pausa').classList.toggle('pausado',v);$('#pausa').setAttribute('aria-label',v?'Continuar':'Pausar')}
function ver(e){B.dataset.estado=e;tina.visible=e!=='inicio';tina.saludar(e==='inicio');recorta();if(e!=='alerta')Mapa.salir()}
/* la figura sobresale por arriba y a los lados, pero respeta la base redondeada del bloque */
function recorta(){const t=$('#tina');if(vertical()){t.style.clipPath='';t.style.setProperty('--desp','0px');return}const e=echado.matches;t.style.setProperty('--desp',e?'6px':'18px');const w=t.offsetWidth,h=t.offsetHeight,r=e?(B.dataset.estado==='alerta'?24:26):Math.min(66,Math.max(40,innerWidth*.046));if(e&&B.dataset.estado==='alerta'){t.style.clipPath=`inset(0 round 0 0 ${r}px ${r}px)`;return}t.style.clipPath=`path("M-90 -120H${w+90}V${h-r}H${w}A${r} ${r} 0 0 1 ${w-r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h-r}H-90Z")`}
async function calma(){ver('calma');await di('calma',$('#f-calma'),1)}
function muestra(n){paso=n;$('#p-frase').hidden=n>0;$('#p-consejo').hidden=n===0;$('#ant').disabled=n===0;$('#sig').disabled=n===4;[...$('#puntos').children].forEach((b,i)=>b.setAttribute('aria-current',i+1===n));
 if(n){$('#c-n').textContent=n;$('#c-t').textContent=G['consejo'+n].titulo}}
async function desde(n){for(let i=n;i<=4;i++){await carga;muestra(i);if(!await di(i?'consejo'+i:'alerta',i?$('#c-x'):$('#f-alerta'),i?.35:0))return;const yo=turno;if(i<4)await espera(i?700:350);if(yo!==turno)return}pausado(true)}
function alerta(){ver('alerta');Mapa.entrar();desde(0)}
const ir={calma,alerta};
document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>ir[b.dataset.ir]());
document.querySelectorAll('[data-volver]').forEach(b=>b.onclick=volver);$('#inicio').onclick=volver;$('[data-otra]').onclick=calma;
function volver(){calla();ver('inicio');avisa('Elige un ejemplo',false)}
function avisa(t,l=true){$('#aviso').textContent=t;const e=$('.ejemplos');e.classList.remove('llama');if(l){void e.offsetWidth;e.classList.add('llama')}}
document.querySelectorAll('[data-solo-demo]').forEach(b=>b.onclick=()=>avisa('En esta demo, elige uno de estos ejemplos'));
$('#buscar').onsubmit=e=>{e.preventDefault();const v=$('#q').value.toLowerCase();if(/chosica|pedregal|lurigancho/.test(v)){$('#q').blur();alerta()}else avisa('En esta demo, elige uno de estos ejemplos')};
$('#sonido').onclick=e=>{silencio=!silencio;e.currentTarget.setAttribute('aria-pressed',silencio);e.currentTarget.setAttribute('aria-label',silencio?'Activar la voz de Tina':'Silenciar a Tina');for(const a of Object.values(audios))a.muted=silencio};
$('#ant').onclick=()=>desde(paso-1);$('#sig').onclick=()=>desde(paso+1);
$('#pausa').onclick=()=>{if(actual&&!actual.ended&&!actual.paused){actual.pause();pausado(true)}else if(actual&&actual.paused&&!actual.ended&&actual.currentTime>0){actual.play();pausado(false)}else desde(paso===4?0:paso)};
for(let i=1;i<=4;i++){const b=document.createElement('button');b.textContent=i;b.setAttribute('aria-label','Consejo '+i);b.onclick=()=>desde(i);$('#puntos').append(b)}
addEventListener('resize',recorta);echado.addEventListener('change',()=>{recorta();Mapa.gira()});recorta();
/* el mapa se prepara en segundo plano para que el escenario 2 abra rápido */
const s=document.createElement('script');s.src='https://api.mapbox.com/mapbox-gl-js/v3.30.0/mapbox-gl.js';s.onload=s.onerror=()=>setTimeout(()=>Mapa.crear(),300);document.head.append(s);
