'use strict';
const ver=s=>document.querySelector(s), campus=window.PF10Campus;
const estado=ver('#estado'), reintento=ver('#reintentar'), panel=ver('section'), canvas=ver('canvas');
let cola=null, guardando=false, pendiente=false, fallo=false, ultimaURL;
function error(m){
 panel.hidden=false;ver('#texto').hidden=true;ver('progress').hidden=true;
 ver('#aviso').textContent=m;ver('#recargar').hidden=false;
}
ver('#recargar').onclick=()=>location.reload();
function mensaje(){
 estado.textContent=fallo?'No se pudo guardar en el navegador. Reintenta antes de salir.':guardando?'Guardando la partida…':campus.estado();
 reintento.hidden=!(pendiente||fallo);
}
function vaciar(){
 if(guardando||!cola)return;
 const item=cola;cola=null;guardando=true;mensaje();
 function fin(err){
   guardando=false;fallo=!!err;
   if(err){cola=cola||item;mensaje();return}
   pendiente=!campus.informar(item.dato);mensaje();vaciar();
 }
 // Esperar al cierre de la escritura y la limpieza de temporales de Unity.
 setTimeout(()=>{try{item.sync(fin)}catch(e){fin(e)}},140);
}
window.PF10Guardar=(dato,sync)=>{cola={dato,sync};vaciar()};
reintento.onclick=()=>{if(fallo)vaciar();else{pendiente=!campus.reintentar();mensaje()}};
window.addEventListener('online',()=>{if(pendiente&&!fallo)reintento.click()});
window.addEventListener('beforeunload',e=>{if(guardando||cola||pendiente){e.preventDefault();e.returnValue=true}});
window.PF10Archivo=(nombre,bytes)=>{
 const a=ver('#archivo');if(ultimaURL)URL.revokeObjectURL(ultimaURL);
 ultimaURL=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
 a.href=ultimaURL;a.download=nombre;a.hidden=false;a.click();
};
async function abrir(){
 let prueba=document.createElement('canvas').getContext('webgl2');
 if(!prueba)return error('Este navegador no pudo iniciar WebGL 2. Prueba con aceleración gráfica activa. Puedes consultar el material de apoyo.');
 prueba.getExtension('WEBGL_lose_context')?.loseContext();
 if(!window.indexedDB)throw Error('Activa el almacenamiento del sitio para conservar tu partida.');
 await new Promise((ok,mal)=>{const r=indexedDB.open('PF10-prueba',1);r.onerror=()=>mal(Error('El navegador bloqueó el almacenamiento. Permite guardar datos y vuelve a abrir la actividad.'));r.onsuccess=()=>{r.result.close();ok()}});
 window.PF10Perfil=campus.iniciar();mensaje();
 if(!window.PF10Perfil)return error(campus.estado());
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();error('Se interrumpió la vista 3D. Espera a que termine el guardado y vuelve a abrir la planta en este navegador.')});
 const script=document.createElement('script');script.src='Build/Web.loader.js';
 script.onerror=()=>error('No se pudo descargar la aplicación. Comprueba la conexión y vuelve a abrirla.');
 script.onload=async()=>{
 try{
 await createUnityInstance(canvas,{dataUrl:'Build/Web.data',frameworkUrl:'Build/Web.framework.js',codeUrl:'Build/Web.wasm',streamingAssetsUrl:'StreamingAssets',companyName:'PF',productName:'Cultura 5S',productVersion:'7.2',devicePixelRatio:1},p=>ver('progress').value=p);
 panel.hidden=true;canvas.focus();
 }catch(e){error('No se pudo abrir la planta. Comprueba la conexión y la compatibilidad gráfica.');console.error(e)}
 };
 document.body.append(script);
}
abrir().catch(e=>error(e.message));
