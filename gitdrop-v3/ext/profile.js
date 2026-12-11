/* GH Uploader · ext/profile.js — BERANDA (dashboard) + PROFIL ala GitHub (fase 8) */
const Home={
  mount(pane){
    Home.hero=Util.el('section','hero');
    Home.cQ=UI.card('AKSES CEPAT','MENU');Home.cS=UI.card('STATISTIK','AKUN');Home.cP=UI.card('REPO PIN','PROFIL');Home.cH=UI.card('AKTIVITAS 12 MINGGU','GITHUB');Home.cA=UI.card('RIWAYAT AKSI','GITDROP');
    pane.append(Home.hero,Home.cQ.card,Home.cS.card,Home.cP.card,Home.cH.card,Home.cA.card);
    const g=Util.el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
    [['⇡ UPLOAD','upload'],['▤ REPOS','repos'],['📄 FILES','files'],['🌿 BRANCH','branches'],['🐛 ISSUES','issues'],['🧰 TOOLS','tools'],['👤 PROFIL','profile'],['⌘ GIST','gists']].forEach(([t,id])=>{const b=Util.el('button','btn',t);b.onclick=()=>Nav.go(id);g.append(b);});
    Home.cQ.body.append(g);Home.refresh();
  },
  // Muat ulang semua blok; tiap blok gagal sendiri-sendiri
  async refresh(){
    if(!Home.hero)return;const u=Auth.user,h=Home.hero;h.textContent='';
    h.append(Util.el('div','kicker','BERANDA'));
    if(!active()){h.append(Util.el('h1','','Selamat datang 👋'),Util.el('p','sub','Mulai dalam 3 langkah: 1) tambahkan token GitHub, 2) pilih atau buat repo, 3) upload atau kelola dari tab yang tersedia.'));
      const b=Util.el('button','btn red','MULAI: TAMBAH TOKEN');b.onclick=()=>Nav.go('upload');h.append(b);
      [Home.cS,Home.cP,Home.cH,Home.cA].forEach(c=>{c.body.textContent='';c.body.append(UI.empty('Aktifkan token dulu.'));});return;}
    if(!u){h.append(Util.el('h1','','Memuat…'));return;}
    const p=await Db.profile().catch(()=>null)||{};
    const top=Util.el('div');top.style.cssText='display:flex;gap:12px;align-items:center';const im=document.createElement('img');im.src=u.avatar_url;im.alt='';im.style.cssText='width:52px;height:52px;border:1px solid #444;flex:none';
    const tx=Util.el('div');tx.style.minWidth='0';tx.append(Util.el('h1','','Halo, '+(p.display_name||u.name||u.login)),Util.el('p','sub',p.bio||u.bio||'@'+u.login));top.append(im,tx);h.append(top);
    await Promise.allSettled([Home.stats(u),Home.pins(),Home.heat(u),Home.act()]);
  },
  async stats(u){
    const b=Home.cS.body;b.textContent='';if(!Repos.list.length)await Repos.load().catch(()=>{});
    const stars=Repos.list.reduce((a,r)=>a+r.stargazers_count,0),g=Util.el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px';
    [['REPO',Repos.list.length||u.public_repos],['STARS',stars],['FOLLOWERS',u.followers],['FOLLOWING',u.following],['GIST',u.public_gists],['SEJAK',new Date(u.created_at).getFullYear()]]
      .forEach(([k,v])=>{const c=Util.el('div','li'),m=Util.el('div','m');m.append(Util.el('b','',String(v)),Util.el('small','',k));c.append(m);c.style.margin='0';g.append(c);});
    b.append(g);
  },
  async pins(){
    const b=Home.cP.body;b.textContent='';const pn=await Db.pins();if(!pn.length)return b.append(UI.empty('Belum ada pin. Atur di tab PROFIL.'));
    pn.forEach(f=>{const r=Repos.list.find(x=>x.full_name===f);Kit.row(b,{t:f.split('/')[1],s:r?(r.language||'-')+' · ★'+r.stargazers_count:f,click:()=>{if(r){setRepo(r);UI.toast('Repo aktif: '+f,'ok');}}});});
  },
  // Heatmap 12 minggu dari GET /users/{login}/events (event publik terbaru)
  async heat(u){
    const b=Home.cH.body;b.textContent='';const ev=await Api.get('/users/'+u.login+'/events?per_page=100'),c={};
    ev.forEach(e=>{const k=e.created_at.slice(0,10);c[k]=(c[k]||0)+(e.type==='PushEvent'?(e.payload.size||1):1);});
    const g=Util.el('div');g.style.cssText='display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,11px);grid-auto-columns:11px;gap:3px;overflow-x:auto;padding-bottom:4px';
    const n=new Date(),t0=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-83*864e5;
    for(let i=0;i<new Date(t0).getUTCDay();i++)g.append(document.createElement('i'));
    let tot=0;for(let i=0;i<84;i++){const k=new Date(t0+i*864e5).toISOString().slice(0,10),v=c[k]||0;tot+=v;const s=document.createElement('i');s.style.cssText='width:11px;height:11px;background:'+(v?'rgba(33,199,138,'+Math.min(1,.3+v*.12)+')':'#161616');s.title=k+': '+v;g.append(s);}
    b.append(g,Util.el('div','meta',tot+' aktivitas publik tercatat (maks 90 hari / 100 event terakhir)'));
  },
  async act(){
    const b=Home.cA.body;b.textContent='';const a=await Db.activity();if(!a.length)return b.append(UI.empty('Belum ada aksi tercatat.'));
    a.slice(0,8).forEach(x=>Kit.row(b,{t:x.action,s:(x.target||'')+' · '+Util.ago(x.at)}));
  }
};

const Profile={
  mount(pane){
    Profile.c1=UI.card('PROFIL','PUBLIK');Profile.c2=UI.card('PIN REPO','MAKS 6');Profile.c3=UI.card('CATATAN & SNIPPET','DB');Profile.c4=UI.card('AKTIVITAS','LOG');
    pane.append(Profile.c1.card,Profile.c2.card,Profile.c3.card,Profile.c4.card);Profile.refresh();
  },
  async refresh(){
    if(!Profile.c1)return;
    if(!Auth.user){[Profile.c1,Profile.c2,Profile.c3,Profile.c4].forEach(c=>{c.body.textContent='';c.body.append(UI.empty('Aktifkan token dulu.'));});return;}
    await Promise.allSettled([Profile.drawProfile(),Profile.drawPins(),Profile.drawNotes(),Profile.drawAct()]);
  },
  // Link aman: hanya http(s) dan handle alfanumerik
  links(p){
    const s=p.socials||{},o=[],add=(t,h)=>{const a=Util.el('a','chip',t);a.href=h;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='text-decoration:none;color:#ddd';o.push(a);};
    if(/^https?:\/\//.test(p.website||''))add('🌐 website',p.website);
    [['telegram','✈ telegram','https://t.me/'],['instagram','📸 instagram','https://instagram.com/'],['tiktok','🎵 tiktok','https://tiktok.com/@'],['github','💻 github','https://github.com/']]
      .forEach(([k,l,u])=>{if(/^[\w.]{1,32}$/.test(s[k]||''))add(l,u+s[k]);});return o;
  },
  async drawProfile(){
    const b=Profile.c1.body,u=Auth.user,p=await Db.profile().catch(()=>null)||{};b.textContent='';
    const top=Util.el('div');top.style.cssText='display:flex;gap:12px;align-items:center';const im=document.createElement('img');im.src=u.avatar_url;im.alt='';im.style.cssText='width:64px;height:64px;border:1px solid #444;flex:none';
    const tx=Util.el('div');tx.style.minWidth='0';tx.append(Util.el('h1','',p.display_name||u.name||u.login),Util.el('div','meta','@'+u.login+(p.location?' · '+p.location:'')));top.append(im,tx);b.append(top);
    if(p.bio)b.append(Util.el('p','sub',p.bio));
    const w=Util.el('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:10px';w.append(Util.el('span','chip','👥 '+u.followers+' followers'),Util.el('span','chip','▤ '+u.public_repos+' repo'),...Profile.links(p));b.append(w);
    const s=p.socials||{},f=Util.el('div');f.style.marginTop='10px';
    Kit.toggle(b,'EDIT PROFIL',d=>Kit.form(d,[{k:'name',label:'NAMA TAMPIL',val:p.display_name||u.name||''},{k:'bio',label:'BIO',type:'area',val:p.bio||u.bio||''},{k:'loc',label:'LOKASI',val:p.location||''},{k:'web',label:'WEBSITE (https://…)',val:p.website||''},
      {k:'tg',label:'TELEGRAM (tanpa @)',val:s.telegram||''},{k:'ig',label:'INSTAGRAM',val:s.instagram||''},{k:'tt',label:'TIKTOK',val:s.tiktok||''}],'SIMPAN PROFIL',async v=>{
      const h=x=>x.replace(/^@/,'');if(v.web&&!/^https?:\/\//.test(v.web))return UI.toast('Website harus diawali http(s)://','warn');
      for(const x of[v.tg,v.ig,v.tt])if(x&&!/^[\w.]{1,32}$/.test(h(x)))return UI.toast('Handle hanya huruf, angka, _ dan .','warn');
      await Db.saveProfile({display_name:v.name,bio:v.bio,location:v.loc,website:v.web,socials:{telegram:h(v.tg),instagram:h(v.ig),tiktok:h(v.tt)},settings:p.settings||{}});
      UI.toast('Profil disimpan '+(Db.on()?'(Supabase)':'(lokal)'),'ok');Act('profile.save',u.login);Kit.done(d);Profile.drawProfile();Home.refresh();}));
  },
  // Pin repo (maks 6) — tampil di BERANDA
  async drawPins(){
    const b=Profile.c2.body;b.textContent='';if(!Repos.list.length)await Repos.load().catch(()=>{});let pn=await Db.pins();
    if(!Repos.list.length)return b.append(UI.empty('Belum ada repo.'));
    Repos.list.slice(0,40).forEach(r=>{const on=pn.includes(r.full_name);Kit.row(b,{t:r.name,s:r.full_name,chips:on?[['PIN','g']]:[],acts:[[on?'UNPIN':'PIN',async()=>{
      if(!on&&pn.length>=6)return UI.toast('Maksimal 6 pin','warn');pn=on?pn.filter(x=>x!==r.full_name):[...pn,r.full_name];await Db.setPins(pn);Act('pin.'+(on?'remove':'add'),r.full_name);Profile.drawPins();Home.pins();}]]});});
  },
  async drawNotes(){
    const b=Profile.c3.body;b.textContent='';
    Kit.toggle(b,'+ CATATAN BARU',d=>Kit.form(d,[{k:'kind',label:'JENIS',type:'select',opts:[['note','Catatan'],['snippet','Snippet'],['template','Template']]},{k:'title',label:'JUDUL'},{k:'body',label:'ISI',type:'area'}],'SIMPAN',async v=>{
      if(!v.title)return UI.toast('Judul kosong','warn');await Db.addNote(v);UI.toast('Tersimpan','ok');Kit.done(d);Profile.drawNotes();}));
    const l=Util.el('div');l.style.marginTop='10px';b.append(l);const a=await Db.notes();if(!a.length)return l.append(UI.empty('Belum ada catatan.'));
    a.forEach(n=>Kit.row(l,{t:n.title,s:(n.body||'').slice(0,60).replace(/\n/g,' '),chips:[[n.kind,'p']],click:()=>Kit.sheet(n.title,md=>md.append(Util.el('p','',n.body||''))),
      acts:[['SALIN',()=>Util.copy(n.body||'')],['✕',async()=>{await Db.delNote(n.id);Profile.drawNotes();},'dz']]}));
  },
  async drawAct(){const b=Profile.c4.body;b.textContent='';const a=await Db.activity();if(!a.length)return b.append(UI.empty('Belum ada aksi tercatat.'));a.forEach(x=>Kit.row(b,{t:x.action,s:(x.target||'')+' · '+Util.ago(x.at)}));}
};

Nav.reg('home','BERANDA',Home);Nav.reg('profile','PROFIL',Profile);
Nav.bar.prepend(Nav.tabs.find(t=>t.id==='profile').b);Nav.bar.prepend(Nav.tabs.find(t=>t.id==='home').b);
document.addEventListener('gh:user',()=>{Home.refresh();Profile.refresh();});
document.querySelector('.ver').textContent='WEB · V3.0';Nav.go('home');
