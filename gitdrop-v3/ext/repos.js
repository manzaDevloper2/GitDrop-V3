/* GH Uploader · ext/repos.js — Repository manager (fase 2)
   List+filter+search, create, edit, delete (2 langkah), transfer, statistik, ZIP, clone URL. */
const Repos={list:[],q:'',f:'all',cur:null,tpl:null,
  mount(pane){
    const{card,body}=UI.card('REPOSITORY MANAGER','FASE 2');
    const q=Util.el('input','inp');q.placeholder='Cari nama repo…';q.oninput=()=>{Repos.q=q.value;Repos.draw();};
    const f=Util.el('select','inp');[['all','Semua'],['public','Public'],['private','Private'],['fork','Fork'],['archived','Archived']].forEach(([v,t])=>{const o=Util.el('option','',t);o.value=v;f.append(o);});
    f.onchange=()=>{Repos.f=f.value;Repos.draw();};
    const r1=Util.el('div','row'),r2=Util.el('div','row');r1.append(q,f);
    Repos.bLoad=Util.el('button','btn','MUAT ULANG');Repos.bLoad.onclick=()=>UI.run(Repos.bLoad,Repos.load);
    const bNew=Util.el('button','btn','+ BUAT REPO');bNew.onclick=()=>Repos.form();
    r2.append(Repos.bLoad,bNew);r2.style.marginTop='8px';
    Repos.cnt=Util.el('div','meta');Repos.box=Util.el('div');Repos.box.style.marginTop='8px';
    body.append(r1,r2,Repos.cnt,Repos.box);
    Repos.frm=Util.el('section','card hide');Repos.det=Util.el('section','card hide');
    pane.append(card,Repos.frm,Repos.det);Repos.draw();
    if(active())UI.run(Repos.bLoad,Repos.load);
  },
  refresh(){if(active()&&!Repos.list.length)UI.run(Repos.bLoad,Repos.load);},
  // GET /user/repos — semua repo yang bisa diakses; sinkron juga ke dropdown Step 02
  async load(){
    Repos.list=await Api.get('/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member');
    repos=Repos.list;const s=$('rSel');s.textContent='';
    Repos.list.forEach(r=>{const o=Util.el('option','',r.full_name+(r.private?' 🔒':''));o.value=r.full_name;s.append(o);});
    Repos.draw();
  },
  view(){const q=Repos.q.toLowerCase();return Repos.list.filter(r=>r.name.toLowerCase().includes(q)&&({all:true,public:!r.private,private:r.private,fork:r.fork,archived:r.archived}[Repos.f]));},
  draw(){
    const v=Repos.view();Repos.box.textContent='';Repos.cnt.textContent=v.length+' / '+Repos.list.length+' repo';
    if(!v.length)return Repos.box.append(UI.empty(Repos.list.length?'Tidak ada yang cocok.':'Belum dimuat. Aktifkan token lalu tekan MUAT ULANG.'));
    v.slice(0,100).forEach(r=>{
      const li=Util.el('div','li'),m=Util.el('div','m');li.style.setProperty('--i',Repos.box.childElementCount);
      m.append(Util.el('b','',r.name),Util.el('small','',[r.language,r.description,Util.ago(r.updated_at)].filter(Boolean).join(' · ')));li.append(m);
      if(r.private)li.append(Util.el('span','chip r','PRIVATE'));if(r.fork)li.append(Util.el('span','chip p','FORK'));if(r.archived)li.append(Util.el('span','chip','ARCHIVED'));
      li.style.cursor='pointer';li.onclick=()=>Repos.open(r);Repos.box.append(li);
    });
  },
  // Pilih repo: jadi repo aktif untuk Upload, lalu muat statistik + bahasa
  async open(r){
    Repos.cur=r;setRepo(r);log('Repo dipilih: '+r.full_name,'ok');
    Repos.det.classList.remove('hide');Repos.det.textContent='';Repos.det.append(UI.loading());Repos.det.scrollIntoView({behavior:'smooth',block:'nearest'});
    try{const[x,l]=await Promise.all([Api.get('/repos/'+r.full_name),Api.get('/repos/'+r.full_name+'/languages')]);Repos.cur=x;Repos.drawDet(x,l);}catch(e){UI.err(e);}
  },
  // Panel statistik + bar bahasa + tombol aksi
  drawDet(x,l){
    const d=Repos.det;d.textContent='';
    const h=Util.el('div','ch');h.append(Util.el('span','ct',x.full_name),Util.el('span','step','DETAIL'));d.append(h);
    if(x.description)d.append(Util.el('p','sub',x.description));
    const g=Util.el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px';
    [['STARS',x.stargazers_count],['FORKS',x.forks_count],['WATCHERS',x.subscribers_count??x.watchers_count],['OPEN ISSUES',x.open_issues_count],['SIZE',fmt(x.size*1024)],['BAHASA',x.language||'-'],['DIBUAT',new Date(x.created_at).toLocaleDateString('id-ID')],['UPDATE',Util.ago(x.updated_at)]]
      .forEach(([k,v])=>{const c=Util.el('div','li'),m=Util.el('div','m');m.style.margin='0';m.append(Util.el('b','',String(v)),Util.el('small','',k));c.append(m);c.style.margin='0';g.append(c);});
    d.append(g);
    const tot=Object.values(l).reduce((a,b)=>a+b,0),pal=['#3978ff','#21c78a','#a56bff','#ff3b3b','#e5b65c','#ff9a5a','#7fa6ff'];
    if(tot){const bar=Util.el('div','lang');Object.entries(l).forEach(([k,v],i)=>{const s=document.createElement('i');s.style.width=(v/tot*100)+'%';s.style.background=pal[i%pal.length];s.title=k;bar.append(s);});
      d.append(bar,Util.el('div','meta',Object.entries(l).slice(0,6).map(([k,v])=>k+' '+(v/tot*100).toFixed(1)+'%').join(' · ')));}
    const btn=(t,fn,c='')=>{const b=Util.el('button','btn '+c,t);b.onclick=()=>UI.run(b,()=>fn(x));return b;};
    const r1=Util.el('div','row'),r2=Util.el('div','row');r1.style.marginTop=r2.style.marginTop='10px';
    r1.append(btn('EDIT',Repos.edit),btn('DOWNLOAD ZIP',Repos.zip));
    r2.append(btn('COPY CLONE URL',r=>Util.copy('git clone '+r.clone_url)),btn('TRANSFER',Repos.transfer));
    const del=btn('HAPUS REPO',Repos.remove,'del');
    d.append(r1,r2,del);Repos.ed=Util.el('div');d.append(Repos.ed);
  },
  // Form buat repo: POST /user/repos (+ gitignore & license template dari API)
  async form(){
    const f=Repos.frm;f.classList.toggle('hide');if(f.classList.contains('hide'))return;f.textContent='';
    const h=Util.el('div','ch');h.append(Util.el('span','ct','BUAT REPO BARU'),Util.el('span','step','POST'));f.append(h);
    const fld=(lb,ph)=>{f.append(Util.el('label','lbl',lb));const i=Util.el('input','inp');i.placeholder=ph||'';f.append(i);return i;};
    const sel=(lb,opts)=>{f.append(Util.el('label','lbl',lb));const s=Util.el('select','inp');opts.forEach(([v,t])=>{const o=Util.el('option','',t);o.value=v;s.append(o);});f.append(s);return s;};
    const n=fld('NAMA REPO','my-project'),de=fld('DESKRIPSI','(opsional)'),v=sel('VISIBILITAS',[['false','Public'],['true','Private']]);
    let T={g:[],l:[]};try{T=await Repos.tpls();}catch(e){UI.err(e);}
    const gi=sel('.GITIGNORE',[['','Tanpa .gitignore'],...T.g.map(x=>[x,x])]),li=sel('LICENSE',[['','Tanpa license'],...T.l.map(x=>[x.key,x.name])]);
    const lc=Util.el('label','chk'),ai=document.createElement('input');ai.type='checkbox';ai.checked=true;lc.append(ai,document.createTextNode('Buat dengan README (auto_init)'));f.append(lc);
    const go=Util.el('button','btn red','BUAT REPO');
    go.onclick=()=>UI.run(go,async()=>{
      const name=n.value.trim();if(!/^[\w.-]+$/.test(name))return UI.toast('Nama repo hanya huruf, angka, - _ .','warn');
      const b={name,description:de.value.trim(),private:v.value==='true',auto_init:ai.checked||!!gi.value||!!li.value};
      if(gi.value)b.gitignore_template=gi.value;if(li.value)b.license_template=li.value;
      const r=await Api.post('/user/repos',b);UI.toast('Repo dibuat: '+r.full_name,'ok');Act('repo.create',r.full_name);
      f.classList.add('hide');await Repos.load();Repos.open(r);
    });f.append(go);
  },
  async tpls(){if(!Repos.tpl){const[g,l]=await Promise.all([Api.get('/gitignore/templates'),Api.get('/licenses')]);Repos.tpl={g,l};}return Repos.tpl;},
  // Form edit metadata: PATCH /repos/{owner}/{repo}
  edit(x){
    const e=Repos.ed;if(e.childNodes.length){e.textContent='';return;}
    const fld=(lb,val)=>{e.append(Util.el('label','lbl',lb));const i=Util.el('input','inp');i.value=val||'';e.append(i);return i;};
    const chk=(lb,on)=>{const l=Util.el('label','chk'),i=document.createElement('input');i.type='checkbox';i.checked=!!on;l.append(i,document.createTextNode(lb));e.append(l);return i;};
    e.style.marginTop='10px';
    const n=fld('NAMA',x.name),de=fld('DESKRIPSI',x.description),hp=fld('HOMEPAGE',x.homepage);
    const pv=chk('Private',x.private),ar=chk('Archived (read-only)',x.archived),is=chk('Issues',x.has_issues),wi=chk('Wiki',x.has_wiki),pj=chk('Projects',x.has_projects),dl=chk('Downloads',x.has_downloads);
    const go=Util.el('button','btn red','SIMPAN PERUBAHAN');
    go.onclick=()=>UI.run(go,async()=>{
      const r=await Api.patch('/repos/'+x.full_name,{name:n.value.trim(),description:de.value.trim(),homepage:hp.value.trim(),private:pv.checked,archived:ar.checked,has_issues:is.checked,has_wiki:wi.checked,has_projects:pj.checked,has_downloads:dl.checked});
      UI.toast('Repo diperbarui','ok');Act('repo.edit',r.full_name);await Repos.load();Repos.open(r);
    });e.append(go);
  },
  // Download ZIP: zipball dengan header Authorization; cadangan JSZip jika diblokir browser
  async zip(x){
    const b=x.default_branch||'main';let blob;
    try{blob=await(await Api.call('GET','/repos/'+x.full_name+'/zipball/'+encodeURIComponent(b),null,{raw:true})).blob();}
    catch(e){if(e.status)throw e;log('Zipball diblokir browser/CORS, pakai mode cadangan…','warn');blob=await Repos.zipFallback(x,b);}
    Util.download(blob,x.name+'-'+b+'.zip');Act('repo.zip',x.full_name);UI.toast('ZIP diunduh','ok');
  },
  // Cadangan: susun ZIP sendiri dari git tree (maks 300 file)
  async zipFallback(x,b){
    const t=await Api.get('/repos/'+x.full_name+'/git/trees/'+encodeURIComponent(b)+'?recursive=1'),fl=t.tree.filter(i=>i.type==='blob');
    if(fl.length>300)throw new GHError('Repo terlalu besar untuk mode cadangan ('+fl.length+' file).');
    const z=new JSZip();
    for(let i=0;i<fl.length;i+=6){await Promise.all(fl.slice(i,i+6).map(async f=>{const d=await Api.get('/repos/'+x.full_name+'/git/blobs/'+f.sha);z.file(f.path,d.content.replace(/\n/g,''),{base64:true});}));log('ZIP '+Math.min(i+6,fl.length)+'/'+fl.length,'info');}
    return z.generateAsync({type:'blob'});
  },
  // Transfer: POST /repos/{owner}/{repo}/transfer
  transfer(x){UI.modal({title:'Transfer repo',message:'Pindahkan '+x.full_name+' ke user/org lain. Penerima mungkin harus menyetujui.',field:'USERNAME / ORG TUJUAN',checkbox:'Saya mengerti repo akan berpindah pemilik',requireInput:x.name,confirmText:'TRANSFER',danger:true,
    onConfirm:async to=>{await Api.post('/repos/'+x.full_name+'/transfer',{new_owner:to});UI.toast('Transfer diminta ke '+to,'ok');Act('repo.transfer',x.full_name+' → '+to);Repos.det.classList.add('hide');await Repos.load();}});},
  // Hapus: modal 2 langkah (centang + ketik nama). 403 → pesan scope delete_repo
  remove(x){UI.modal({title:'Hapus repo',message:'Menghapus '+x.full_name+' permanen beserta isinya.',checkbox:'Saya mengerti data tidak bisa dikembalikan',requireInput:x.name,confirmText:'HAPUS PERMANEN',danger:true,
    onConfirm:async()=>{
      try{await Api.del('/repos/'+x.full_name);}
      catch(e){if(e.status===403)throw new GHError('Token tidak punya izin hapus. Classic: centang scope delete_repo. Fine-grained: Administration (Read and write).',403);throw e;}
      UI.toast('Repo dihapus','ok');Act('repo.delete',x.full_name);
      if(repo&&repo.full===x.full_name){repo=null;renderRepo();}
      Repos.det.classList.add('hide');await Repos.load();
    }});}
};
Nav.reg('repos','REPOS',Repos);
document.addEventListener('gh:user',()=>{if(Repos.box)UI.run(Repos.bLoad,Repos.load);});
