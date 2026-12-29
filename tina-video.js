/* Tina con clips de Google Flow: el video mueve cuerpo, manos, cabeza y ojos; la boca se dibuja encima con la voz.
   Cada MP4 trae el color a la izquierda y la transparencia a la derecha. Si un clip no carga, queda la Tina de la versión principal. */
const ROSTRO=[650,330]; // punto de la nariz en tina-base.webp
class Clip{
 constructor(n){this.v=document.createElement('video');Object.assign(this.v,{muted:true,loop:true,playsInline:true,preload:'auto'});this.cv=document.createElement('canvas');this.k=-1;this.ok=false;this.real=false;this.nuevo=false;
  this.listo=(async()=>{const[i,b]=await Promise.all([fetch(`video/${n}.json?v=d19a9ecc`).then(r=>r.json()),fetch(`video/${n}.mp4?v=d19a9ecc`).then(r=>{if(!r.ok)throw Error(n);return r.blob()})]);
   this.i=i;this.cv.width=i.w;this.cv.height=i.h;this.gl();const v=this.v;v.src=URL.createObjectURL(b);await new Promise((s,e)=>{v.onloadeddata=s;v.onerror=e});
   if(v.requestVideoFrameCallback){const c=(t,m)=>{this.pinta(m.mediaTime);v.requestVideoFrameCallback(c)};v.requestVideoFrameCallback(c)}this.pinta(v.currentTime);this.ok=true})()}
 gl(){const g=this.g=this.cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!g)throw Error('sin WebGL');
  const p=g.createProgram(),s=(t,c)=>{const o=g.createShader(t);g.shaderSource(o,c);g.compileShader(o);g.attachShader(p,o)};
  s(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}');
  s(g.FRAGMENT_SHADER,`precision mediump float;varying vec2 u;uniform sampler2D t;const float m=${(1/this.i.w).toFixed(6)};void main(){float x=clamp(u.x,m,1.-m)*.5;float a=smoothstep(.04,.96,texture2D(t,vec2(x+.5,u.y)).r);gl_FragColor=vec4(texture2D(t,vec2(x,u.y)).rgb*a,a);}`);
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b)}
 pinta(t){const g=this.g,k=Math.min(this.i.n-1,Math.max(0,Math.round(t*this.i.fps)));if(k===this.k&&this.real)return;g.viewport(0,0,this.i.w,this.i.h);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);this.k=k;this.real||=this.hayImagen();this.nuevo=this.real}
 /* algunos teléfonos no entregan imagen hasta reproducir: se comprueba que el rostro ya esté pintado */
 hayImagen(){const g=this.g,c=this.i.caja,p=new Uint8Array(4),e=this.i.w/(c[2]-c[0]);g.readPixels(Math.round((ROSTRO[0]-c[0])*e),Math.round(this.i.h-(ROSTRO[1]-c[1])*e),1,1,g.RGBA,g.UNSIGNED_BYTE,p);return p[3]>200}
 paso(){if(!this.real||!this.v.requestVideoFrameCallback)this.pinta(this.v.currentTime)}
 get reposo(){return this.k<3||this.k>this.i.n-5}
}
class TinaVideo extends Tina{
 static M=80; // margen a cada lado: la mano sale del encuadre original
 constructor(cv,saludo){super(cv);this.clips={};this.clip=null;this.sal=saludo;if(this.quieta.matches)return;
  const c=n=>{const k=this.clips[n]=new Clip(n);k.listo.catch(e=>console.warn('Clip no disponible:',n,e));return k.listo};
  c('saluda').then(()=>this.montaSaludo()).catch(()=>{}).finally(()=>{c('amable').catch(()=>{});c('seria').catch(()=>{})})}
 /* saludo de cuerpo entero: ocupa el mismo lugar que la imagen fija */
 montaSaludo(){const k=this.clips.saluda,c=k.i.caja,s=this.sal.style,W=576,H=1500;this.sal.width=k.i.w;this.sal.height=k.i.h;s.width=(c[2]-c[0])/W*100+'%';s.height=(c[3]-c[1])/H*100+'%';s.left=(c[0]-252)/W*100+'%';s.top=(c[1]-300)/H*100+'%';
  const x=this.sal.getContext('2d'),f=()=>{k.paso();if(k.nuevo){k.nuevo=false;x.clearRect(0,0,k.i.w,k.i.h);x.drawImage(k.cv,0,0);this.sal.parentNode.classList.add('viva')}requestAnimationFrame(f)};f();this.saludar(document.body.dataset.estado==='inicio')}
 saludar(v){const k=this.clips?.saluda;if(!k?.ok&&!k?.i)return;if(v){k.v.currentTime=0;k.v.play().catch(()=>{})}else k.v.pause()}
 hablar(a,al,animo,clip){super.hablar(a,al,animo);const k=this.clips[clip];if(k&&k!==this.clip){this.clip?.v.pause();if(this.clip?.real)this.antes=this.clip;if(k.ok)k.v.currentTime=0;this.clip=k}}
 dibuja(t){const x=this.x,M=TinaVideo.M,n=this.clip?.ok?this.clip:null;
  const g=this.meta(),dt=Math.min(60,t-this.ult||16),q=1-Math.exp(-dt/11);this.ult=t;for(const n in g)this.m[n]+=(g[n]-this.m[n])*q;
  const habla=this.pistas&&!this.pistas.audio.paused&&!this.pistas.audio.ended;
  x.setTransform(1,0,0,1,M,0);
  if(n){n.paso();if(habla&&n.v.paused)n.v.play().catch(()=>{});else if(!habla&&!n.v.paused&&n.reposo)n.v.pause()}
  /* mientras el clip no tenga imagen, sigue el anterior o la Tina fija: la boca nunca va sola */
  const k=n?.real?n:n&&this.antes?.real?this.antes:null;
  /* con cuadro nuevo se redibuja todo; entre cuadros, solo el rostro */
  const R=[420,130,500,460],c=k?k.i.caja:[0,0,1185,1915],f=k?k.cv:this.base,e=(k?k.i.w:1185)/(c[2]-c[0]);
  if(this.fuente!==f||k?.nuevo){x.clearRect(-M,0,this.cv.width,this.cv.height);x.drawImage(f,c[0],c[1],c[2]-c[0],c[3]-c[1]);this.fuente=f;if(k)k.nuevo=false}
  else{x.clearRect(...R);x.save();x.beginPath();x.rect(...R);x.clip();const y=Math.max(R[1],c[1]);x.drawImage(f,(R[0]-c[0])*e,(y-c[1])*e,R[2]*e,(R[3]+R[1]-y)*e,R[0],y,R[2],R[3]+R[1]-y);x.restore()}
  if(k)x.transform(...k.i.t[k.k]);
  this.boca(x);
  if(!this.quieta.matches&&(!k||k.v.paused)){if(t>this.parp+230)this.parp=t+2200+Math.random()*3200;const u=(t-this.parp)/230;if(u>0&&u<1)this.parpado(x,Math.sin(u*Math.PI)**.7)}
 }
}
