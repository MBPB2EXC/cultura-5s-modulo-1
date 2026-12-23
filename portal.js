const $=s=>document.querySelector(s),app=$('#app'),mode=$('select'),num=i=>String(i+1).padStart(2,'0');
const icons={play:'M8 5v14l12-7z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',right:'M9 5l7 7-7 7',arrow:'M4 12h16m-7-7 7 7-7 7',cube:'M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10',grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',done:'M4 12l5 5L20 6',screen:'M2 3h20v14H2zM12 17v4m-5 0h10',down:'M4 9l8 8 8-8',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',download:'M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5',open:'M9 5H4v15h15v-5M12 12 21 3m-7 0h7v7'};
function ic(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
$('#mode').insertAdjacentHTML('afterbegin',ic('screen'));
function read(k,def){try{return JSON.parse(localStorage.getItem('campus5s-'+k))??def}catch{return def}}
function save(k,v){try{localStorage.setItem('campus5s-'+k,JSON.stringify(v))}catch{}}
mode.value=read('modo','demo');
const demo=()=>mode.value==='demo',state=()=>read(mode.value,{done:[],times:{},last:0});
let s=state(),current=-1, scroll=0;
const persist=()=>save(mode.value,s),type=p=>p.sim?'Simulación':p.practica||p.juego?'Actividad':'Video',sym=p=>p.sim?'cube':p.practica||p.juego?'grid':'play';
const path=i=>'#pieza-'+num(i);
function tag(p,i){return s.done.includes(i)?'<em class="done">'+ic('done')+' Completado</em>':p.pasos?'<em>Vista previa</em>':demo()&&(p.sim||p.juego)?'<em class="live">'+(p.sim?'Piloto':'Interactivo')+'</em>':''}
function thumb(p,i){let img=p.imagen||([0,1,5,7,9].includes(i)?'media/'+num(i)+'.webp':'');
return '<span class="thumb t'+i+'">'+(img?'<img alt="" src="'+img+'" onerror="this.remove()">':'')+(i===2?'<b class="nums">8 3 6<br>1 5 9<br>7 4 2</b>':'')+'<i>'+ic(sym(p))+'</i></span>'}
function row(p,i){return '<a class="row" href="'+path(i)+'">'+thumb(p,i)+'<div class="copy"><small>'+num(i)+' &nbsp;·&nbsp; '+type(p)+' &nbsp;·&nbsp; '+p.min+'</small><h3>'+p.t+'</h3>'+(p.sub?'<p>'+p.sub+'</p>':'')+tag(p,i)+'</div>'+ic('right')+'</a>'}
function home(){
let next=s.done.includes(s.last)?piezas.findIndex((p,i)=>!p.pasos&&!s.done.includes(i)):s.last;
if(next<0)next=0;
app.innerHTML='<section class="hero"><div class="eyebrow">Módulo 1 &nbsp; / &nbsp; Operarios</div><h1>Cultura 5S</h1><p>Aprende a organizar tu área de trabajo y aplica las cinco S en una planta virtual.</p><div class="meta">'+ic('clock')+'55 min <span>6 videos</span><span>3 actividades</span><span>1 simulación</span></div><a class="btn" href="'+path(next)+'">'+(s.done.length===4?'Repasar módulo':s.last||s.times[0]||s.done.length?'Continuar módulo':'Comenzar módulo')+ic('arrow')+'</a></section>'+
'<div class="layout"><section><div class="head"><h2>Recorrido del módulo</h2><button class="link" id="fold">Contraer todo</button></div>'+grupos.map((g,j)=>!demo()&&![0,3].includes(j)?'':'<details open id="grupo'+j+'"><summary><b>'+num(j)+'</b>'+g+ic('down')+'</summary>'+piezas.map((p,i)=>p.g===j&&(demo()||!p.pasos)?row(p,i):'').join('')+'</details>').join('')+'</section><aside><section class="box"><div class="head"><h3>Tu avance</h3><strong>'+s.done.length*25+' %</strong></div><progress max="4" value="'+s.done.length+'"></progress><p>'+s.done.length+' de 4 contenidos disponibles completados</p><hr><h4>Accesos directos</h4>'+[0,1,2,9].map((i,j)=>'<a class="quick" href="'+path(i)+'">'+ic(s.done.includes(i)?'done':sym(piezas[i]))+['PF Avanza','Conceptos 5S','Desafío digital','Simulación de planta'][j]+ic('right')+'</a>').join('')+'</section><a class="box resource" href="#recursos">'+ic('book')+'<div><h3>Material de apoyo</h3><p>Extractos y guía de simulación</p></div>'+ic('right')+'</a><p class="note">Avance guardado en este navegador. Las vistas previas quedan fuera del cálculo.</p><button id="reset" class="link">Reiniciar avance del portal</button></aside></div>';
$('#fold').onclick=e=>{let list=[...document.querySelectorAll('details')],v=!list.every(x=>x.open);list.forEach(x=>x.open=v);e.currentTarget.textContent=v?'Contraer todo':'Expandir todo'};
app.ontoggle=()=>{if($('#fold'))$('#fold').textContent=$('details:not([open])')?'Expandir todo':'Contraer todo'};
$('#reset').onclick=()=>{if(confirm('¿Borrar el avance y los tiempos de video de este modo? La partida de la planta se conserva.')){s={done:[],times:{},last:0};persist();home()}}}
function doc(p,i){return '<article class="box doc">'+ic('file')+'<div><small>Cápsula '+num(i)+' · PDF</small><h3>'+p.doc+'</h3><p>'+(i?'Manual 5S · pp. 14, 23–26, 30–33, 39–43, 45–47, 52, 55, 58, 81–84, 89 y 103.':'Formación Comité Implementador · pp. 9–12 y Manual 5S · pp. 97–98.')+'</p></div><a class="link" href="'+p.pdf+'" target="_blank" rel="noopener">Consultar '+ic('open')+'</a><a class="link" href="'+p.pdf+'" download>Descargar '+ic('download')+'</a></article>'}
const back='<a class="back" href="#inicio">← &nbsp; Volver al recorrido</a>';
function library(){app.innerHTML=back+'<h2>Material de apoyo</h2><p>Cada PDF conserva la numeración original. Los separadores señalan los saltos de página y los cambios de documento.</p>'+piezas.map((p,i)=>p.pdf?doc(p,i):'').join('')+'<a class="box resource" href="simulacion/Apoyo.html" target="_blank" rel="noopener">'+ic('cube')+'Guía de la simulación de planta '+ic('open')+'</a>'}
function complete(i){if(!s.done.includes(i))s.done.push(i);persist();if($('#status'))$('#status').innerHTML=tag(piezas[i],i)}
function piece(i){const p=piezas[i];if(!p.pasos){s.last=i;persist()}
app.innerHTML=back+'<div class="head"><div><small>'+num(i)+' / 10 &nbsp; · &nbsp; '+type(p)+' &nbsp; · &nbsp; '+p.min+'</small><h2>'+p.t+'</h2></div><div id="status">'+tag(p,i)+'</div></div><p>'+p.d+'</p>'+
(p.video?'<video controls playsinline preload="metadata" src="'+p.video+'"></video>'+doc(p,i):
p.juego?'<div class="game"><button id="full" class="link">'+ic('expand')+' Pantalla completa</button><iframe title="Desafío digital 5S" src="desafio/index.html" allowfullscreen></iframe></div>':
p.sim?'<section class="hero"><div class="eyebrow">Evaluación práctica</div><h2>Entra a la planta</h2><p>Dispones de pistas en cada etapa. Al finalizar podrás descargar tu acta desde la simulación.</p><a class="btn" id="launch" target="_blank" rel="noopener" href="'+p.sim+'">Abrir simulación '+ic('open')+'</a></section><article class="box doc"><div><h3>Tu partida se guarda por separado</h3><p>Vuelve a esta pestaña cuando termines y confirma el cierre del recorrido. La nota queda en la simulación.</p></div><a class="link" target="_blank" rel="noopener" href="simulacion/Apoyo.html">Ver guía '+ic('open')+'</a><button id="finish" class="link" '+(s.started?'':'disabled')+'>Confirmar finalización</button></article>':
'<section class="box preview">'+thumb(p,i)+'<div><h3>'+(p.practica?'Así será la actividad':'Lo que aprenderás')+'</h3><ol>'+p.pasos.map(t=>'<li>'+t+'</li>').join('')+'</ol><p>Contenido previsto para una próxima entrega.</p></div></section>')+
'<div class="head bottom">'+(i?'<a href="'+path(!demo()&&i===9?2:i-1)+'">← Anterior</a>':'<span></span>')+'<a class="btn" href="'+(i===9?'#inicio':path(!demo()&&i===2?9:i+1))+'">'+(i===9?'Volver al módulo':'Siguiente')+ic('arrow')+'</a></div>';
if(p.video){let v=$('video');v.onloadedmetadata=()=>{if(s.times[i]&&s.times[i]<v.duration-2)v.currentTime=s.times[i]};v.ontimeupdate=()=>{if(v.isConnected){s.times[i]=Math.floor(v.currentTime);persist()}};v.onended=()=>{if(v.isConnected){s.times[i]=0;complete(i)}}}
if(p.juego)$('#full').onclick=()=>$('iframe').requestFullscreen();
if(p.sim){$('#launch').onclick=()=>{s.started=true;persist();$('#finish').disabled=false};$('#finish').onclick=()=>{complete(i);$('#finish').textContent='Finalización registrada'}}
}
window.addEventListener('message',e=>{const iframe=document.querySelector('iframe');if(current===2&&e.source===iframe?.contentWindow&&e.data?.tipo==='tablero')iframe.scrollIntoView({block:'start'});if(current===2&&e.source===$('iframe')?.contentWindow&&e.data?.tipo==='desafio-completo')complete(2)});
history.scrollRestoration='manual';
function render(){if($('.layout'))scroll=window.scrollY;let hash=location.hash;current=piezas.findIndex((p,i)=>path(i)===hash);let lib=hash==='#recursos';$('#curso').classList.toggle('active',!lib);$('#biblioteca').classList.toggle('active',lib);if(!demo()&&piezas[current]?.pasos){location.replace('#inicio');return}if(lib)library();else if(current>=0)piece(current);else home();if(!demo()&&$('.layout')){ $('.head h2').textContent='Contenidos disponibles';$('.meta').innerHTML=ic('clock')+'Práctica libre <span>2 videos</span><span>1 actividad</span><span>1 simulación</span>';document.querySelectorAll('summary b')[1].textContent='02'}window.scrollTo(0,$('.layout')?scroll:0)}
app.addEventListener('toggle',()=>app.ontoggle?.(),true);mode.onchange=()=>{save('modo',mode.value);s=state();location.hash='#inicio';render()};window.onhashchange=render;render();
document.addEventListener('click',e=>{
 const a=e.target.closest('a[download]');if(!a)return;
 const path=a.getAttribute('href'),data=extractos[path];if(!data)return;
 e.preventDefault();
 const blob=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'application/pdf'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=path.split('/').pop();link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
});


