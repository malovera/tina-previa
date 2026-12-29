/* Rostro animado de Tina: boca dibujada por cuadro según las letras y sus tiempos (ElevenLabs), más parpadeo.
   Coordenadas en píxeles de tina-base.webp (1185 x 1915). */
class Tina{
 constructor(cv){this.cv=cv;this.x=cv.getContext('2d');this.base=new Image;this.par=new Image;this.base.src='img/tina-base.webp';this.par.src='img/parpado.webp';
  this.m={...Tina.F.rep};this.animo=1;this.pistas=null;this.parp=performance.now()+1800;this.ult=0;this.visible=false;this.quieta=matchMedia('(prefers-reduced-motion: reduce)');
  this.listo=Promise.all([this.base.decode(),this.par.decode()]).then(()=>{this.dibuja(performance.now());const c=t=>{if(this.visible)this.dibuja(t);requestAnimationFrame(c)};requestAnimationFrame(c)})}
 /* formas: w mitad del ancho, a abertura, r redondez de labios, d dientes visibles, g lengua */
 static F={rep:{w:58,a:0,r:0,d:0,g:0},cer:{w:54,a:0,r:.1,d:0,g:0},a:{w:60,a:40,r:0,d:.8,g:.6},e:{w:66,a:25,r:0,d:1,g:.5},i:{w:70,a:15,r:0,d:1,g:.2},o:{w:42,a:33,r:.7,d:.25,g:.3},u:{w:31,a:17,r:1,d:0,g:0},
  s:{w:63,a:10,r:0,d:1,g:0},t:{w:60,a:13,r:0,d:1,g:.7},l:{w:60,a:18,r:0,d:.8,g:1},f:{w:57,a:7,r:0,d:1,g:0},k:{w:57,a:18,r:0,d:.6,g:.2},r:{w:58,a:15,r:.15,d:.8,g:.5},ch:{w:48,a:13,r:.5,d:1,g:0}};
 static L={a:'a',e:'e',i:'i',y:'i',o:'o',u:'u',m:'cer',b:'cer',p:'cer',v:'cer',f:'f',s:'s',z:'s',c:'s',x:'s',t:'t',d:'t',n:'t','ñ':'ch',l:'l',r:'r',k:'k',g:'k',q:'k',j:'k',w:'u'};
 /* letras con tiempo -> cuadros clave de boca */
 static cuadros(al){const c=al.c.map(s=>s.toLowerCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g,'').normalize('NFC')),k=[];
  for(let j=0;j<c.length;j++){const s=c[j],p=c[j-1]||' ',n=c[j+1]||' ';let v=Tina.L[s];const i=al.i[j],f=al.f[j];
   if(s==='h'&&p!=='c')continue;                                   // h muda
   if(s==='u'&&(p==='q'||(p==='g'&&(n==='e'||n==='i'))))continue;  // que, qui, gue, gui
   if(s==='h')v='ch';if(s==='c')v=n==='h'?'ch':/[ei]/.test(n)?'s':'k';if(s==='y'&&/[aeou]/.test(n))v='ch';if(s==='l'&&n==='l')v='ch';if(s==='l'&&p==='l')continue;
   if(!v){if(/[.,!?¡¿]/.test(s)||f-i>.12)k.push({t:i+.05,v:'rep'});continue}
   if(v==='cer'){const d=Math.max(.018,(f-i)*.28);k.push({t:(i+f)/2-d,v},{t:(i+f)/2+d,v})}else k.push({t:(i+f)/2,v});if(/[.,!?]/.test(n)||j===c.length-1)k.push({t:f+.06,v:'rep'})}
  return k}
 hablar(audio,al,animo){this.pistas={audio,k:Tina.cuadros(al)};this.animo=animo}
 callar(){this.pistas=null}
 meta(){if(!this.pistas||this.pistas.audio.paused)return Tina.F.rep;const t=this.pistas.audio.currentTime+.03,k=this.pistas.k;let j=0;while(j<k.length&&k[j].t<t)j++;
  const b=k[Math.min(j,k.length-1)],a=k[j-1]||{t:0,v:'rep'};if(!b||j>=k.length)return Tina.F.rep;let u=Math.min(1,Math.max(0,(t-a.t)/Math.max(.001,b.t-a.t)));if(b.t-a.t>.2)u=Math.max(0,1-(b.t-t)/.14);u=u*u*(3-2*u);
  const A=Tina.F[a.v],B=Tina.F[b.v],o={};for(const q in A)o[q]=A[q]+(B[q]-A[q])*u;return o}
 dibuja(t){const x=this.x,dt=Math.min(60,t-this.ult||16);this.ult=t;const g=this.meta(),q=1-Math.exp(-dt/11);for(const k in g)this.m[k]+=(g[k]-this.m[k])*q;
  if(!this.entera){x.clearRect(0,0,1185,1915);x.drawImage(this.base,0,0);this.entera=true}else{x.clearRect(490,220,330,310);x.drawImage(this.base,490,220,330,310,490,220,330,310)}this.boca(x);
  if(!this.quieta.matches){if(t>this.parp+230)this.parp=t+2200+Math.random()*3200;const u=(t-this.parp)/230;if(u>0&&u<1)this.parpado(x,Math.sin(u*Math.PI)**.7)}}
 parpado(x,c){ /* c: 0 abierto, 1 cerrado */
  const O=[[[523,289],[572,258],[606,262],[617,303],[575,314],[560,310]],[[788,273],[742,248],[710,254],[701,299],[745,309],[754,302]]];
  for(const o of O){const [e,c1,c2,n,b1]=o,m=k=>[b1[0]+(k[0]-b1[0])*(1-c),b1[1]+(k[1]-b1[1])*(1-c)],a=m(c1),b=m(c2);
   x.save();x.beginPath();x.moveTo(e[0],e[1]);x.lineTo(e[0]-5,e[1]-3);x.bezierCurveTo(c1[0],c1[1]-20,c2[0]+(n[0]>e[0]?6:-6),c2[1]-20,n[0]+(n[0]>e[0]?5:-5),n[1]);x.lineTo(n[0],n[1]);x.bezierCurveTo(b[0],b[1],a[0],a[1],e[0],e[1]);x.closePath();x.clip();x.drawImage(this.par,515,240);x.restore();
   x.beginPath();x.moveTo(e[0],e[1]);x.bezierCurveTo(a[0],a[1],b[0],b[1],n[0],n[1]);x.lineWidth=7;x.lineCap='round';x.strokeStyle='#0b0505';x.stroke()}}
 boca(x){const m=this.m,an=this.animo,r=m.r,W=m.w+an*(1-r)*9,s=an*(1-r)*(7+m.a*.06)+(1-an)*(-1),ab=Math.max(0,m.a);
  x.save();x.translate(667,433);x.rotate(-.05);
  const y0=-s,ui=-ab*.30+an*3,li=ab*.72+an*5,tu=13+r*4,tl=22+r*1-ab*.06,K=.5; // interior superior e inferior; grosor de labios
  const inf=(p,y)=>p.bezierCurveTo(W*(.55+r*.25),y,-W*(.55+r*.25),y,-W,y0);
  const cur=(yy)=>(yy*4-y0)/3; // altura de control para pasar por yy en el centro
  const lab=new Path2D;lab.moveTo(-W-3,y0);lab.bezierCurveTo(-W*.62,ui-tu*.75,-W*.3,ui-tu*1.35,-W*.13,ui-tu*1.22);lab.quadraticCurveTo(0,ui-tu*.86,W*.13,ui-tu*1.22);lab.bezierCurveTo(W*.3,ui-tu*1.35,W*.62,ui-tu*.75,W+3,y0);lab.bezierCurveTo(W*.68,cur(li+tl),-W*.68,cur(li+tl),-W-3,y0);
  const inte=new Path2D;inte.moveTo(-W,y0);inte.bezierCurveTo(-W*(.5+r*.25),cur(ui),W*(.5+r*.25),cur(ui),W,y0);inf(inte,cur(li));
  // sombra bajo el labio y comisuras
  x.save();x.filter='blur(7px)';x.globalAlpha=.30;x.fillStyle='#8a4a24';x.beginPath();x.ellipse(0,li+tl+7,W*.5,5,0,0,7);x.fill();x.globalAlpha=.32;for(const l of[-1,1]){x.beginPath();x.ellipse(l*(W+5),y0-1,6,7,0,0,7);x.fill()}x.restore();
  let g=x.createLinearGradient(0,ui-tu*1.3,0,li+tl);const a=(ui+tu*1.3-ui)/(li+tl-ui+tu*1.3);g.addColorStop(0,'#DB6A48');g.addColorStop(Math.min(.45,a),'#B23F22');g.addColorStop(Math.min(.55,a+.05),'#D9573C');g.addColorStop(.72,'#EC7458');g.addColorStop(1,'#D65C40');
  x.save();x.filter='blur(.8px)';x.fillStyle=g;x.fill(lab);x.restore();
  x.save();x.clip(lab);x.filter='blur(3px)';x.globalAlpha=.5;x.fillStyle='#FFB9A4';x.beginPath();x.ellipse(W*.08,li+tl*.5,W*.26,3,0,0,7);x.fill();x.restore();
  if(ab>1.5){x.save();x.clip(inte);x.fillStyle='#260604';x.fillRect(-W-5,-90,2*W+10,200);
   if(m.g>.02){x.filter='blur(2px)';x.globalAlpha=Math.min(1,m.g);x.fillStyle='#A8392B';x.beginPath();x.ellipse(0,li+4,W*.55,ab*.42,0,0,7);x.fill();x.globalAlpha=1;x.filter='none'}
   if(m.d>.02){const h=Math.min(ab*.62,15)*Math.min(1,m.d*1.2);x.globalAlpha=Math.min(1,m.d*1.6);const tw=W*.80,dg=x.createLinearGradient(-tw,0,tw,0);dg.addColorStop(0,'#A79C98');dg.addColorStop(.25,'#FBFAF8');dg.addColorStop(.75,'#FFF');dg.addColorStop(1,'#A79C98');x.fillStyle=dg;
    x.beginPath();x.moveTo(-tw,y0*.7-14);x.lineTo(-tw,ui+h*.35-s*.4);x.quadraticCurveTo(0,ui+h*1.75,tw,ui+h*.35-s*.4);x.lineTo(tw,y0*.7-14);x.closePath();x.fill();x.globalAlpha=.10;x.strokeStyle='#5b3a34';x.lineWidth=1.3;for(const d of[-.46,-.23,0,.23,.46]){x.beginPath();x.moveTo(d*W,ui-4);x.lineTo(d*W,ui+h);x.stroke()}x.globalAlpha=1}
   x.filter='blur(3px)';x.strokeStyle='rgba(30,4,2,.55)';x.lineWidth=6;x.stroke(inte);x.restore()}
  x.save();x.strokeStyle='#4A120A';x.lineCap='round';x.lineWidth=ab>1.5?1.6:3;x.filter='blur(.6px)';x.beginPath();x.moveTo(-W-2,y0);x.bezierCurveTo(-W*(.5+r*.25),cur(ui),W*(.5+r*.25),cur(ui),W+2,y0);x.stroke();x.restore();
  x.restore()}
}
