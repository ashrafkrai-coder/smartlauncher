/* Five preconfigured school PWA shortcuts. Migrate old demo records just once,
   preserving any real links and custom icons already entered by the owner. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else {root.LauncherDefaults=api;try{api.load(root.localStorage)}catch{}};
})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const VERSION='school-5-v1';
 const KEY='smart-launcher-apps';
 const MARKER='smart-launcher-defaults-version';
 const entries=[
   {id:'school-mytugas',name:'MyTugas',url:'https://mytugas-sigma.vercel.app/index.html',cat:'Pengurusan',icon:'check',color:'emerald',fav:true},
   {id:'school-mydisiplin',name:'Mydisiplin',url:'https://my-disiplin.vercel.app/login.html',cat:'Disiplin',icon:'shield',color:'navy',fav:true},
   {id:'school-aduan-buli',name:'Aduan Buli',url:'https://aduan-disiplin-buli.vercel.app/',cat:'Disiplin',icon:'report',color:'rose',fav:true},
   {id:'school-hadir-lewat',name:'Hadir Lewat',url:'https://lewathadir.vercel.app/',cat:'Disiplin',icon:'clock',color:'teal',fav:true},
   {id:'school-rekod-hp',name:'Rekod HP',url:'https://rekod-rampasan-telefon.vercel.app/',cat:'Disiplin',icon:'phone',color:'slate',fav:true}
 ];
 const legacy=['e-RPH','Smart Trafik','EduDrive','Kehadiran','Disiplin','Dashboard HEM','Pusat Sumber','MyPortal'];
 const valid=x=> x && typeof x.id==='string' && typeof x.name==='string' && typeof x.cat==='string';
 const normalize=url=>{if(typeof url!=='string'||!url.trim())return '';try{let u=new URL(url);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
 const iconPathsById={
   'school-mytugas':'./icons/apps/mytugas.png',
   'school-mydisiplin':'./icons/apps/mydisiplin.png',
   'school-aduan-buli':'./icons/apps/aduan-buli.png',
   'school-hadir-lewat':'./icons/apps/hadir-lewat.png',
   'school-rekod-hp':'./icons/apps/rekod-hp.png'
 };
 function iconFor(url){
   const canonical=normalize(url);
   const match=entries.find(a=>normalize(a.url)===canonical);
   return match?iconPathsById[match.id]:'';
 }
 function iconSource(app,generated){
   const original=iconFor(app.url);
   const custom=typeof app.customIcon==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(app.customIcon)?app.customIcon:'';
   if(app.iconStyle==='3d')return generated;
   if(app.iconStyle==='custom')return custom||original||generated;
   return original||custom||generated;
 }
 function migrate(previous,version){
   if(version===VERSION&&Array.isArray(previous))return previous.filter(valid);
   const old=Array.isArray(previous)?previous.filter(valid):[];
   let remaining=old.filter(a=>{
     const m=/^demo-(\d+)$/.exec(a.id);
     return !(m && a.name===legacy[+m[1]] && !normalize(a.url) && !a.customIcon);
   });
   // Keep any real/custom icon the owner assigned to these very same apps,
   // without duplicating their shortcuts; requested URLs and names stay exact.
   const seeded=entries.map(a=>{
     const matches=remaining.filter(x=>normalize(x.url)===normalize(a.url)||x.id===a.id);
     remaining=remaining.filter(x=>!matches.includes(x));
     const custom=matches.find(x=>typeof x.customIcon==='string'&&x.customIcon);
     return {...a,...(custom?{customIcon:custom.customIcon}:{})};
   });
   return [...seeded,...remaining];
 }
 function load(storage){
   let history=null,version=null;
   try{const s=storage.getItem(KEY);history=s===null?null:JSON.parse(s);version=storage.getItem(MARKER)}catch{}
   const apps=migrate(history,version);
   // Mark only after successful save, so a quota issue never loses the old data.
   if(version!==VERSION||!Array.isArray(history)){
     try{storage.setItem(KEY,JSON.stringify(apps));storage.setItem(MARKER,VERSION)}catch{}
   }
   return apps;
 }
 return {VERSION,KEY,MARKER,entries,migrate,load,iconFor,iconSource};
});
