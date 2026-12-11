/* GH Uploader · ext/deploy.js — Tab DEPLOY: deteksi index.html + aktifkan/kelola GitHub Pages (manual, bukan otomatis) */
const Deploy={
  mount(pane){
    Deploy.c1=UI.card('GITHUB PAGES','DEPLOY');
    pane.append(Deploy.c1.card);
    Deploy.refresh();
  },
  refresh(){if(!Deploy.c1)return;UI.run(null,()=>Deploy.load(Deploy.c1.body));},
  reload(){Deploy.refresh();},
  // Cek keberadaan index.html di root & /docs pada branch default. 404 di sini NORMAL (bukan error), jadi tidak lewat UI.err/banner.
  async detectIndex(){
    const [root,docs]=await Promise.allSettled([
      Api.get(rp()+'/contents/index.html?ref='+encodeURIComponent(repo.defaultBranch)),
      Api.get(rp()+'/contents/docs/index.html?ref='+encodeURIComponent(repo.defaultBranch))
    ]);
    return{root:root.status==='fulfilled',docs:docs.status==='fulfilled'};
  },
  // GET pages: null kalau belum diaktifkan (404), lempar error asli untuk status selain itu
  async getPages(){
    try{return await Api.get(rp()+'/pages');}
    catch(e){if(e.status===404)return null;throw e;}
  },
  async load(box){
    box.textContent='';
    if(!repo)return box.append(UI.empty('Pilih atau buat repo dulu (Step 02 / tab REPOS).'));
    if(!active())return box.append(UI.empty('Aktifkan token dulu di Step 01.'));
    box.append(Util.el('p','meta',repo.full+' · branch default: '+repo.defaultBranch));
    const det=await Deploy.detectIndex();
    const chips=Util.el('div');chips.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:8px 0';
    chips.append(Util.el('span','chip '+(det.root?'g':'r'),(det.root?'✓':'✕')+' index.html di root'));
    chips.append(Util.el('span','chip '+(det.docs?'g':''),(det.docs?'✓':'·')+' index.html di /docs'));
    box.append(chips);
    const pages=await Deploy.getPages();
    pages?Deploy.renderOn(box,pages):Deploy.renderOff(box,det);
  },
  // Pages BELUM aktif: tombol aktivasi manual (tidak pernah otomatis sendiri)
  renderOff(box,det){
    box.append(Util.el('p','hint',det.root||det.docs
      ?'GitHub Pages belum aktif untuk repo ini. Pilih folder sumber lalu klik tombol di bawah kalau kamu mau mengaktifkannya — tidak akan aktif otomatis.'
      :'Tidak ditemukan index.html di root maupun /docs pada branch '+repo.defaultBranch+'. Pages tetap bisa diaktifkan, tapi situsnya akan kosong/404 sampai kamu menambahkan index.html.'));
    box.append(Util.el('label','lbl','FOLDER SUMBER'));
    const opts=[['/','/ (root)']];if(det.docs)opts.push(['/docs','/docs']);
    const pathSel=Kit.select(opts,det.root?'/':(det.docs?'/docs':'/'));box.append(pathSel);
    const btn=Util.el('button','btn red','AKTIFKAN GITHUB PAGES');btn.style.marginTop='12px';
    btn.onclick=()=>UI.run(btn,async()=>{
      await Api.post(rp()+'/pages',{build_type:'legacy',source:{branch:repo.defaultBranch,path:pathSel.value}});
      UI.toast('GitHub Pages diaktifkan untuk '+repo.full,'ok');Act('pages.enable',repo.full);Deploy.reload();
    });
    box.append(btn);
  },
  // Pages SUDAH aktif: status, link live, request build ulang, nonaktifkan
  renderOn(box,pages){
    const url=pages.html_url||('https://'+repo.owner+'.github.io/'+repo.name+'/');
    const top=Util.el('div');top.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap';
    top.append(Util.el('span','chip g','AKTIF'),Util.el('span','chip '+(pages.status==='built'?'g':pages.status==='errored'?'r':''),'build: '+(pages.status||'pending')));
    box.append(top);
    const link=Util.el('a','','Buka Situs Live ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='color:var(--green);display:inline-block;margin:8px 0';
    box.append(link);
    box.append(Util.el('p','meta','Sumber: branch '+(pages.source?.branch||'-')+' @ '+(pages.source?.path||'/')));
    if(pages.cname)box.append(Util.el('p','meta','Custom domain: '+pages.cname));
    const acts=Util.el('div');acts.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
    const bBuild=Util.el('button','btn sm','REQUEST BUILD ULANG');
    bBuild.onclick=()=>UI.run(bBuild,async()=>{await Api.post(rp()+'/pages/builds');UI.toast('Build ulang diminta ke GitHub','ok');Act('pages.build',repo.full);Deploy.reload();});
    const bOff=Util.el('button','btn sm dz','NONAKTIFKAN');
    bOff.onclick=()=>UI.modal({title:'Nonaktifkan GitHub Pages?',message:repo.full+'\nSitus '+url+' akan berhenti bisa diakses publik.',confirmText:'NONAKTIFKAN',danger:true,onConfirm:async()=>{
      await Api.del(rp()+'/pages');UI.toast('GitHub Pages dinonaktifkan','warn');Act('pages.disable',repo.full);Deploy.reload();}});
    acts.append(bBuild,bOff);box.append(acts);
  }
};
Nav.reg('deploy','DEPLOY',Deploy);
