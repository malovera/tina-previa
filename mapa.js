/* Mapa del escenario 2: relieve de Mapbox con elevación real (exageración 1). */
const Mapa={m:null,listo:null,
 movil:()=>vertical(),
 pad(){return echado.matches?{top:50,bottom:0,left:110,right:0}:this.movil()?{top:90,bottom:30,left:70,right:0}:{top:90,left:Math.round(innerWidth*.29),right:0,bottom:Math.round(innerHeight*.32)}},
 lejos(){return{center:[-76.7040,-11.9290],zoom:this.movil()?12.2:echado.matches?11.8:12.7,pitch:48,bearing:-34}},
 cerca(){return{center:[-76.70262,-11.9316],zoom:this.movil()?14.35:echado.matches?13.9:14.9,pitch:67,bearing:-8}},
 crear(){if(this.listo)return this.listo;const el=document.getElementById('mapa');
  if(!window.mapboxgl||!window.CONFIG?.mapbox){el.innerHTML='<p class="sinmapa">No se pudo cargar el mapa. Revisa tu conexión y vuelve a intentarlo.</p>';return this.listo=Promise.resolve(null)}
  mapboxgl.accessToken=CONFIG.mapbox;
  this.listo=fetch('pedregal.json').then(r=>r.json()).then(d=>new Promise(ok=>{
   const m=this.m=new mapboxgl.Map({container:el,style:'mapbox://styles/mapbox/satellite-streets-v12',...this.lejos(),padding:this.pad(),attributionControl:false,logoPosition:'bottom-right',cooperativeGestures:false,maxPitch:80,language:'es'});
   m.addControl(new mapboxgl.AttributionControl({compact:true}),'bottom-right');
   m.on('error',e=>console.warn('mapa:',e.error?.message));
   m.on('style.load',()=>{
    m.addSource('dem',{type:'raster-dem',url:'mapbox://mapbox.mapbox-terrain-dem-v1',tileSize:512,maxzoom:14});m.setTerrain({source:'dem',exaggeration:1});
    m.setFog({range:[2,14],color:'#dfeae4','high-color':'#7fb0c4','horizon-blend':.06});
    for(const l of m.getStyle().layers)if(l.type==='symbol'&&/poi|road|transit|natural/.test(l.id))m.setLayoutProperty(l.id,'visibility','none');
    const kx=108900,ky=110600,R=100,c=d.cauce,u=[];let ac=0;for(let i=0;i<c.length;i++){if(i)ac+=Math.hypot((c[i][0]-c[i-1][0])*kx,(c[i][1]-c[i-1][1])*ky);u.push(ac)}
    // franja: unión visual de tramos de ancho constante, dibujada como polígono por lado
    const lado=s=>c.map((p,i)=>{const a=c[Math.max(0,i-2)],b=c[Math.min(c.length-1,i+2)],dx=(b[0]-a[0])*kx,dy=(b[1]-a[1])*ky,n=Math.hypot(dx,dy)||1;return[p[0]-s*dy/n*R/kx,p[1]+s*dx/n*R/ky]});
    const f=[...lado(1),...lado(-1).reverse()];f.push(f[0]);
    m.addSource('franja',{type:'geojson',data:{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[f]}}});
    m.addSource('cauce',{type:'geojson',lineMetrics:true,data:{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:c}}});
    m.addLayer({id:'franja',type:'fill',source:'franja',paint:{'fill-color':'#D01236','fill-opacity':.34}});
    m.addLayer({id:'franja-b',type:'line',source:'franja',paint:{'line-color':'#fff','line-width':1.6,'line-opacity':.8}});
    m.addLayer({id:'cauce-b',type:'line',source:'cauce',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff','line-width':9}});
    m.addLayer({id:'cauce',type:'line',source:'cauce',layout:{'line-cap':'round','line-join':'round'},paint:{'line-width':5.500,'line-color':'#B0122F'}});
    m.addLayer({id:'flujo',type:'line',source:'cauce',layout:{'line-join':'round'},paint:{'line-width':5.5,'line-gradient':['interpolate',['linear'],['line-progress'],0,'rgba(255,229,0,0)',1,'rgba(255,229,0,0)']}});
    const e=document.createElement('div');e.className='casa';e.innerHTML='<b>Tu casa</b>';new mapboxgl.Marker({element:e,anchor:'bottom'}).setLngLat(d.casa).addTo(m);
    const paso=t=>{if(document.body.dataset.estado==='alerta'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const g=['interpolate',['linear'],['line-progress']],v=(t/3800)%1.25;let p=-1;for(const[k,al]of[[v-.22,0],[v,1],[v+.012,0]]){const q=Math.min(1,Math.max(0,k));if(q>p){g.push(q,`rgba(255,229,0,${k===q?al:0})`);p=q}}if(g.length>5)m.setPaintProperty('flujo','line-gradient',g)}setTimeout(()=>requestAnimationFrame(paso),40)};requestAnimationFrame(paso);
   });
   m.once('load',()=>ok(m));setTimeout(()=>ok(m),12000);
   for(const ev of['mousedown','touchstart','wheel'])m.on(ev,()=>this.parar());
  }));return this.listo},
 giro:0,parar(){cancelAnimationFrame(this.giro);this.giro=0},
 async entrar(){const m=await this.crear();if(!m||document.body.dataset.estado!=='alerta')return;const el=document.getElementById('mapa');el.inert=false;m.resize();this.parar();m.stop();m.jumpTo({...this.lejos(),padding:this.pad()});
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;if(quieto)return m.jumpTo({...this.cerca(),padding:this.pad()});
  m.flyTo({...this.cerca(),padding:this.pad(),duration:6500,curve:1.1,essential:true});
  m.once('moveend',()=>{if(document.body.dataset.estado!=='alerta')return;const b=m.getBearing(),t0=performance.now();const g=t=>{if(document.body.dataset.estado!=='alerta')return;m.setBearing(b+Math.sin((t-t0)/9000)*16);this.giro=requestAnimationFrame(g)};this.giro=requestAnimationFrame(g)})},
 /* al girar el teléfono cambia el hueco del mapa: se vuelve a encuadrar */
 gira(){const m=this.m;if(!m||document.body.dataset.estado!=='alerta')return;this.parar();m.stop();requestAnimationFrame(()=>{m.resize();m.jumpTo({...this.cerca(),padding:this.pad()})})},
 salir(){this.parar();document.getElementById('mapa').inert=true}
};
