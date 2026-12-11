/* GH Uploader · ext/db.js — Supabase (REST) + cadangan lokal per akun. Hanya data NON-sensitif. Token GitHub tidak pernah dikirim ke sini.
   Satu database untuk SEMUA pengguna web ini, diisi SEKALI oleh pemilik/developer langsung di sini (pakai ANON key, BUKAN service_role).
   Tidak ada form input di UI — pengunjung tidak bisa mengganti atau menunjuk ke Supabase project lain. */
const CFG={SUPA_URL:'https://aisgieczvppiaishmlcp.supabase.co',SUPA_KEY:'sb_publishable_kWY0yupfUYegnV44dpNpcg_pa7xWFvN'};   // anon/publishable key saja (aman di browser). JANGAN pakai service_role / sb_secret_
const Db={
  url:()=>CFG.SUPA_URL.replace(/\/+$/,''),
  key:()=>CFG.SUPA_KEY,
  on:()=>!!(Db.url()&&Db.key()),
  id:()=>Auth.user?.id,
  // Request ke PostgREST Supabase
  async rest(path,{method='GET',body,prefer}={}){
    let r;try{r=await fetch(Db.url()+'/rest/v1/'+path,{method,headers:{apikey:Db.key(),...(Db.key().startsWith('eyJ')?{Authorization:'Bearer '+Db.key()}:{}),'Content-Type':'application/json',...(method!=='GET'?{Prefer:prefer||'return=minimal'}:{})},body:body?JSON.stringify(body):undefined});}
    catch{throw new GHError('Tidak bisa terhubung ke Supabase. Cek URL & koneksi.');}
    const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch{}
    if(!r.ok)throw new GHError('Supabase: '+(d?.message||r.status)+(r.status===404?' (jalankan schema.sql dulu)':''),r.status);return d;
  },
  L(){try{return JSON.parse(localStorage.getItem('gd.local.'+Db.id()))||{}}catch{return{}}},
  S(o){try{localStorage.setItem('gd.local.'+Db.id(),JSON.stringify(o));}catch{}},
  async profile(){if(Db.on())return(await Db.rest('profiles?gh_id=eq.'+Db.id()+'&select=*'))[0]||null;return Db.L().profile||null;},
  async saveProfile(p){p.gh_id=Db.id();p.login=Auth.user.login;p.updated_at=new Date().toISOString();
    if(Db.on())await Db.rest('profiles?on_conflict=gh_id',{method:'POST',body:p,prefer:'resolution=merge-duplicates,return=minimal'});else{const l=Db.L();l.profile=p;Db.S(l);}},
  async pins(){if(Db.on())return(await Db.rest('pins?gh_id=eq.'+Db.id()+'&order=pos.asc&select=repo_full')).map(x=>x.repo_full);return Db.L().pins||[];},
  async setPins(a){if(Db.on()){await Db.rest('pins?gh_id=eq.'+Db.id(),{method:'DELETE'});if(a.length)await Db.rest('pins',{method:'POST',body:a.map((r,i)=>({gh_id:Db.id(),repo_full:r,pos:i}))});}else{const l=Db.L();l.pins=a;Db.S(l);}},
  async notes(){if(Db.on())return Db.rest('notes?gh_id=eq.'+Db.id()+'&order=created_at.desc&select=*');return Db.L().notes||[];},
  async addNote(n){if(Db.on())await Db.rest('notes',{method:'POST',body:{gh_id:Db.id(),...n}});else{const l=Db.L();l.notes=[{id:Date.now(),created_at:new Date().toISOString(),...n},...(l.notes||[])];Db.S(l);}},
  async delNote(id){if(Db.on())await Db.rest('notes?id=eq.'+id+'&gh_id=eq.'+Db.id(),{method:'DELETE'});else{const l=Db.L();l.notes=(l.notes||[]).filter(n=>n.id!==id);Db.S(l);}},
  async activity(){if(Db.on())return Db.rest('activity?gh_id=eq.'+Db.id()+'&order=at.desc&limit=30&select=*');return Db.L().activity||[];},
  async log(action,target){if(!Auth.user)return;
    if(Db.on())await Db.rest('activity',{method:'POST',body:{gh_id:Db.id(),action,target}});else{const l=Db.L();l.activity=[{action,target,at:new Date().toISOString()},...(l.activity||[])].slice(0,50);Db.S(l);}},
  async test(){await Db.rest('profiles?select=gh_id&limit=1');},
  // Pastikan baris profil ada (dibutuhkan relasi pins/activity/notes)
  async ensure(){const u=Auth.user;if(!u||await Db.profile())return;await Db.saveProfile({display_name:u.name||u.login,bio:u.bio||'',location:u.location||'',website:'',socials:{},settings:{}});}
};
document.addEventListener('gh:user',()=>Db.ensure().catch(e=>UI.toast(e.message,'warn')));
document.addEventListener('gh:action',e=>Db.log(e.detail.action,e.detail.target).catch(()=>{}));
