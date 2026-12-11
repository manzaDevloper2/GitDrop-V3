/* GH Uploader · ext/core.js — fondasi modul baru: Util, UI, Api, Nav, Auth.
   Dimuat SETELAH script bawaan, jadi $, S, repo, active(), gh(), explain(), log(), fail(), st() bisa dipakai. */

/* ---------- Util: helper umum ---------- */
const Util={
  // Escape HTML (anti-XSS). Preferensi utama tetap textContent.
  esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  // String Unicode -> base64 (TextEncoder + b64 bawaan)
  toB64:s=>b64(new TextEncoder().encode(s)),
  // base64 -> string Unicode (TextDecoder)
  fromB64:s=>new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g,'')),c=>c.charCodeAt(0))),
  // Waktu relatif ("3 jam lalu")
  ago(d){const s=Math.max(0,(Date.now()-new Date(d))/1e3);for(const[n,l]of[[31536000,'thn'],[2592000,'bln'],[86400,'hari'],[3600,'jam'],[60,'mnt']])if(s>=n)return Math.floor(s/n)+' '+l+' lalu';return 'baru saja';},
  el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;},
  async copy(t){try{await navigator.clipboard.writeText(t);UI.toast('Disalin ke clipboard','ok');}catch{UI.toast('Gagal menyalin','err');}},
  // Download blob lewat a[download]
  download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
};

/* Catat aksi sukses (dipakai riwayat aktivitas di fase 8) */
const Act=(action,target)=>document.dispatchEvent(new CustomEvent('gh:action',{detail:{action,target}}));

/* ---------- ErrBanner: notif error yang NEMPEL sampai ditutup manual (beda dari toast yg auto-ilang) ---------- */
const ErrBanner={box:null,
  init(){ErrBanner.box=Util.el('div','ebanner');const hero=document.querySelector('.hero');if(hero)hero.before(ErrBanner.box);else document.querySelector('.wrap').prepend(ErrBanner.box);},
  // msg: teks error. dedupe: kalau pesan sama persis masih ada & belum ditutup, jangan dobel-dobel
  push(msg,dedupe=true){
    if(!ErrBanner.box)return;
    if(dedupe&&[...ErrBanner.box.children].some(r=>r.dataset.msg===msg))return;
    const row=Util.el('div','ebrow');row.dataset.msg=msg;
    const tx=Util.el('span','',msg),x=Util.el('button','ebx','✕ TUTUP');
    x.onclick=()=>row.remove();row.append(tx,x);ErrBanner.box.prepend(row);
    // batasi maks 5 biar nggak numpuk penuh layar
    while(ErrBanner.box.children.length>5)ErrBanner.box.lastChild.remove();
  }
};
ErrBanner.init();
// Tangkap error JS/promise yang kebuang diam-diam (belum lewat UI.err/fail), biar tetap kelihatan
window.addEventListener('error',e=>{ErrBanner.push('Error tak terduga: '+(e.message||'unknown'));});
window.addEventListener('unhandledrejection',e=>{ErrBanner.push('Error tak terduga (promise): '+(e.reason?.message||e.reason||'unknown'));});

/* ---------- UI: toast, modal, loading ---------- */
const UI={
  // Toast sukses/error/warning, auto-dismiss 3 detik
  toast(msg,type='ok'){let b=$('toasts');if(!b){b=Util.el('div','toasts');b.id='toasts';document.body.append(b);}const t=Util.el('div','toast '+type,msg);b.append(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),220);},2800);},
  // Error terpadu: log + toast (pesan 401/403 sudah dijelaskan oleh explain()). fail() di bawah ini yang kirim ke ErrBanner.
  err(e){fail(e);UI.toast(String(e.message||e).slice(0,180),'err');},
  // Jalankan aksi async: tombol disable + spinner, error ditangkap otomatis
  async run(btn,fn){const old=btn?btn.innerHTML:'';if(btn){btn.disabled=true;btn.innerHTML='<span class="sp"></span>'+btn.textContent;}
    try{return await fn();}catch(e){UI.err(e);}finally{if(btn){btn.innerHTML=old;btn.disabled=false;}}},
  // Modal konfirmasi universal. requireInput = teks yang harus diketik persis; checkbox = teks centang wajib.
  modal({title,message='',field=null,requireInput=null,checkbox=null,confirmText='OK',danger=false,onConfirm}){
    const ov=Util.el('div','ov'),md=Util.el('div','md');let inp=null,chk=null,fi=null;
    md.append(Util.el('h3','',title),Util.el('p','',message));
    if(field){md.append(Util.el('label','lbl',field));fi=Util.el('input','inp');fi.autocomplete='off';md.append(fi);}
    if(checkbox){const l=Util.el('label','chk');chk=document.createElement('input');chk.type='checkbox';l.append(chk,document.createTextNode(checkbox));md.append(l);}
    if(requireInput){md.append(Util.el('label','lbl','KETIK PERSIS: '+requireInput));inp=Util.el('input','inp');inp.autocomplete='off';md.append(inp);}
    const ok=Util.el('button','btn '+(danger?'del':'red'),confirmText),no=Util.el('button','btn','BATAL'),row=Util.el('div','row');
    row.append(no,ok);md.append(row);ov.append(md);document.body.append(ov);
    const close=()=>{ov.remove();document.removeEventListener('keydown',esc);},esc=e=>{if(e.key==='Escape')close();};
    const sync=()=>{ok.disabled=!((!fi||fi.value.trim())&&(!inp||inp.value===requireInput)&&(!chk||chk.checked));};
    fi?.addEventListener('input',sync);inp?.addEventListener('input',sync);chk?.addEventListener('change',sync);sync();
    document.addEventListener('keydown',esc);no.onclick=close;ov.onclick=e=>{if(e.target===ov)close();};
    ok.onclick=()=>UI.run(ok,async()=>{await onConfirm?.(fi?fi.value.trim():undefined);close();});
    (inp||no).focus();return{close};
  },
  // Kartu baru dengan gaya sama (.card > .ch > .ct + .step)
  card(title,step=''){const c=Util.el('section','card'),h=Util.el('div','ch');h.append(Util.el('span','ct',title),Util.el('span','step',step));const body=Util.el('div');c.append(h,body);return{card:c,body};},
  empty:t=>Util.el('div','empty',t),
  // Placeholder loading dengan efek shimmer
  loading:(t='Memuat…')=>Util.el('div','empty sk',t)
};

/* ---------- Api: wrapper fetch GitHub ---------- */
const Api={
  // Request ke GitHub: header auth otomatis, error -> GHError berpesan jelas, rate limit diperbarui.
  async call(method,path,body,opt={}){
    const k=active()?.token;if(!k)throw new GHError('Belum ada token aktif. Tambahkan token di Step 01.');
    let res;
    try{res=await fetch(path.startsWith('http')?path:API+path,{method,headers:{Accept:opt.accept||'application/vnd.github+json',Authorization:'Bearer '+k,'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});}
    catch{throw new GHError('Tidak bisa terhubung ke api.github.com. Cek internet, VPN, atau ad-blocker.');}
    Api.rate(res);
    if(opt.raw&&res.ok)return res;
    const t=await res.text();let d=null;try{d=t?JSON.parse(t):null}catch{}
    if(!res.ok)throw explain(res,d,method,path);
    return d;
  },
  get:(p,o)=>Api.call('GET',p,null,o),post:(p,b)=>Api.call('POST',p,b),put:(p,b)=>Api.call('PUT',p,b),
  patch:(p,b)=>Api.call('PATCH',p,b),del:(p,b)=>Api.call('DELETE',p,b),
  // Tampilkan sisa rate limit dari header di footer
  rate(res){const r=res.headers.get('x-ratelimit-remaining'),l=res.headers.get('x-ratelimit-limit');if(r!=null&&$('rate'))$('rate').textContent='Rate limit: '+r+'/'+l+' tersisa';}
};

/* ---------- Nav: tab navigasi + registrasi modul ---------- */
const Nav={tabs:[],bar:null,ext:null,
  // Bungkus section lama sebagai tab UPLOAD, siapkan bar tab & wadah modul
  init(){
    document.querySelectorAll('.wrap>.hero,.wrap>section.card:not(.mon)').forEach(e=>e.dataset.tab='upload');
    Nav.bar=Util.el('nav','nv');Nav.ext=Util.el('div');Nav.ext.id='ext';
    document.querySelector('.top').after(Nav.bar);document.querySelector('.card.mon').before(Nav.ext);
    Nav.reg('upload','UPLOAD');Nav.go('upload');
  },
  // Daftarkan tab. mod = {mount(pane), refresh?()} — mount dipanggil sekali saat tab pertama dibuka.
  reg(id,label,mod){
    const b=Util.el('button','',label),pane=mod?Util.el('div','pane'):null;
    if(pane){pane.dataset.pane=id;Nav.ext.append(pane);}
    b.onclick=()=>Nav.go(id);Nav.bar.append(b);Nav.tabs.push({id,b,pane,mod,done:false});
  },
  go(id){
    Nav.tabs.forEach(t=>{const on=t.id===id;t.b.classList.toggle('on',on);t.pane?.classList.toggle('on',on);});
    document.querySelectorAll('[data-tab]').forEach(e=>e.classList.toggle('hide',id!=='upload'));
    const t=Nav.tabs.find(x=>x.id===id);
    if(t?.mod){if(!t.done){t.done=true;t.mod.mount(t.pane);}else t.mod.refresh?.();}
    t?.b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});          // tab aktif selalu terlihat
    if(window.scrollY>160)window.scrollTo({top:0,behavior:'smooth'});
  }
};

/* ---------- Auth: profil singkat, scopes, logout, auto-reconnect ---------- */
const Auth={user:null,me:null,
  init(){
    try{localStorage.removeItem(KEY);}catch{}                       // token tidak boleh tersisa di localStorage
    Auth.me=Util.el('div','me');document.querySelector('.top .ver').before(Auth.me);
    const hint=Util.el('div');hint.id='scopes';
    hint.append(Util.el('p','hint','Tambahkan token untuk melihat status izin (scope classic / aturan fine-grained).'));
    $('tokList').before(hint);
    const lo=Util.el('button','btn sm dz','LOGOUT');lo.onclick=Auth.logout;$('tokClr').after(lo);
    const f=document.querySelector('.foot');f.append(document.createElement('br'),Object.assign(document.createElement('span'),{id:'rate'}));
    let tm;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(Auth.check,300);}).observe($('tokList'),{childList:true});
    Auth.check();
  },
  // Verifikasi token aktif (GET /user), tampilkan avatar+username dan scope yang diberikan
  async check(){
    Auth.me.textContent='';if(!active()){Auth.user=null;const s=$('scopes');if(s)s.textContent='';if(s)s.append(Util.el('p','hint','Tambahkan token untuk melihat status izin (scope classic / aturan fine-grained).'));return;}
    try{
      const res=await Api.call('GET','/user',null,{raw:true}),u=await res.json(),sc=res.headers.get('x-oauth-scopes');
      Auth.user=u;const img=document.createElement('img');img.src=u.avatar_url;img.alt='';
      Auth.me.append(img,Util.el('span','','@'+u.login));
      // panel lengkap: scope classic yang hilang + aturan default fine-grained (lihat SCOPE_RULES/FG_RULES di index.html)
      const t=active();if(t)t.scopes=sc;
      renderScopePanel($('scopes'),sc);
      st('READY','ok');document.dispatchEvent(new CustomEvent('gh:user',{detail:u}));
    }catch(e){UI.err(e);}
  },
  // Logout: hapus semua token dari sessionStorage + reset UI
  logout(){UI.modal({title:'Logout?',message:'Semua token di sesi ini akan dihapus dari browser.',confirmText:'LOGOUT',danger:true,onConfirm:async()=>{
    S.tokens=[];S.activeId=null;sessionStorage.removeItem(KEY);repo=null;renderTok();renderRepo();Auth.me.textContent='';Auth.user=null;st('STANDBY');log('Logout: semua token dihapus dari sesi ini.','warn');UI.toast('Logout berhasil','ok');}});}
};

/* ---------- Hud: notif sticky di atas (tanpa scroll ke Activity Log) ---------- */
const Hud={hist:[],tm:null,
  init(){
    const h=Util.el('div','hud');Hud.chips=Util.el('div','hc');Hud.msg=Util.el('div','hm');Hud.more=Util.el('div','hh hide');
    h.append(Hud.chips,Hud.msg,Hud.more);document.querySelector('.top').after(h);
    h.onclick=()=>Hud.more.classList.toggle('hide');
    const _log=log;log=(m,c='info')=>{_log(m,c);Hud.push(m,c);};      // semua log lama ikut tampil di atas
    setInterval(Hud.steps,800);Hud.steps();Hud.idle();
  },
  // Chip progres step: hijau = beres, merah = belum
  steps(){
    const t=active(),n=typeof queue!=='undefined'?queue.length:0;
    const c=[['1 TOKEN'+(t?' ✓ @'+t.login:' !'),!!t],['2 REPO'+(repo?' ✓ '+repo.name:' !'),!!repo],['3 ANTREAN '+n,n>0]];
    Hud.chips.textContent='';c.forEach(([x,ok])=>Hud.chips.append(Util.el('span','chip '+(ok?'g':(x.endsWith('!')?'r':'')),x)));
  },
  // Pesan terbaru (sementara): err/warn tampil lebih lama, lalu kembali ke petunjuk
  push(m,c){
    Hud.hist.unshift({m,c,t:new Date().toLocaleTimeString('id-ID',{hour12:false})});Hud.hist.length=Math.min(Hud.hist.length,6);
    Hud.msg.textContent=(c==='ok'?'✓ ':c==='err'?'✕ ':c==='warn'?'⚠ ':'• ')+m;Hud.msg.className='hm '+c;void Hud.msg.offsetWidth;Hud.msg.classList.add('flash');
    Hud.more.textContent='';Hud.hist.forEach(x=>Hud.more.append(Util.el('div',x.c,x.t+' · '+x.m)));
    clearTimeout(Hud.tm);Hud.tm=setTimeout(Hud.idle,c==='err'||c==='warn'?12000:7000);
  },
  // Petunjuk kontekstual saat tidak ada pesan baru
  idle(){
    const t=active();let m,c='info';
    if(!t){m='⚠ Tambahkan token di Step 01 untuk mulai.';c='warn';}
    else if(!repo){m='⚠ Pilih atau buat repo dulu (Step 02 / tab REPOS).';c='warn';}
    else{m='✓ Siap · '+repo.full+' @ '+($('branch').value||repo.defaultBranch);c='ok';}
    Hud.msg.textContent=m;Hud.msg.className='hm '+c;
  }
};

Nav.init();Hud.init();Auth.init();
