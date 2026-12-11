/* GH Uploader · ext/tools.js — Gist manager + Tools ringkas (fase 7) */
const Gists={
  mount(pane){
    const{card,body}=UI.card('GIST MANAGER','GIST');Gists.box=Util.el('div');Gists.box.style.marginTop='10px';
    Kit.toggle(body,'+ GIST BARU',d=>Kit.form(d,[{k:'desc',label:'DESKRIPSI'},{k:'file',label:'NAMA FILE',val:'snippet.txt'},{k:'content',label:'ISI',type:'area'},{k:'pub',label:'Public gist',type:'check'}],'BUAT GIST',async v=>{
      if(!v.file||!v.content)return UI.toast('Nama file dan isi wajib diisi','warn');
      const r=await Api.post('/gists',{description:v.desc,public:v.pub,files:{[v.file]:{content:v.content}}});   // POST gists
      UI.toast('Gist dibuat','ok');Act('gist.create',r.id);Kit.done(d);Gists.refresh();}));
    body.append(Gists.box);pane.append(card);Gists.refresh();
  },
  refresh(){Gists.box.textContent='';if(!active())return Gists.box.append(UI.empty('Aktifkan token dulu.'));UI.run(null,Gists.load);},
  async load(){
    const a=await Api.get('/gists?per_page=50');                                            // GET gists
    if(!a.length)return Gists.box.append(UI.empty('Belum ada gist.'));
    a.forEach(g=>{const fn=Object.keys(g.files);Kit.row(Gists.box,{t:g.description||fn[0],s:fn.join(', ')+' · '+Util.ago(g.updated_at),chips:[[g.public?'PUBLIC':'SECRET',g.public?'g':'p']],
      acts:[['SALIN',()=>Util.copy(g.html_url)],['✕',()=>Gists.del(g),'dz']]});});
  },
  // DELETE gists/{id}
  del(g){UI.modal({title:'Hapus gist',message:g.description||Object.keys(g.files)[0],confirmText:'HAPUS',danger:true,onConfirm:async()=>{
    await Api.del('/gists/'+g.id);UI.toast('Gist dihapus','ok');Act('gist.delete',g.id);Gists.refresh();}});}
};

const Tools={
  mount(pane){Tools.gen(pane);Tools.tpl(pane);Tools.bulk(pane);Tools.find(pane);},
  refresh(){if(Tools.bl&&Repos.list.length)Tools.drawBulk();},
  who:()=>Auth.user?.name||Auth.user?.login||'MΛNZΛ_DΞV',
  // Commit satu file ke repo aktif (konfirmasi dulu kalau sudah ada)
  async commitFile(p,text){
    if(!repo)return UI.toast('Pilih repo dulu','warn');if(!text.trim())return UI.toast('Isi kosong. Tekan GENERATE dulu','warn');
    const b=$('branch').value.trim()||repo.defaultBranch;let sha;
    try{sha=(await Api.get(rp()+'/contents/'+enc(p)+'?ref='+encodeURIComponent(b))).sha;}catch(e){if(e.status!==404)throw e;}
    const go=async()=>{const r=await Api.put(rp()+'/contents/'+enc(p),{message:(sha?'Update ':'Add ')+p+' via GitDrop',content:Util.toB64(text),branch:b,...(sha?{sha}:{})});
      UI.toast(p+' tersimpan · '+r.commit.sha.slice(0,7),'ok');Act('file.generate',repo.full+'/'+p);};
    if(sha)UI.modal({title:'Timpa file?',message:p+' sudah ada di '+repo.full+'.',confirmText:'TIMPA',danger:true,onConfirm:go});else await go();
  },
  // Generator README / LICENSE / .gitignore (LICENSE & .gitignore resmi dari API GitHub)
  gen(pane){
    const{card,body}=UI.card('GENERATOR FILE','TOOLS');
    const lic=k=>async()=>(await Api.get('/licenses/'+k)).body.replace('[year]',new Date().getFullYear()).replace('[fullname]',Tools.who()).replace('<year>',new Date().getFullYear()).replace('<name of author>',Tools.who());
    const ign=k=>async()=>(await Api.get('/gitignore/templates/'+k)).source;
    const G={'README.md':{file:'README.md',gen:()=>['# '+(repo?repo.name:'project'),'','> deskripsi singkat','','## Fitur','- ','','## Cara pakai','```bash','npm install','npm start','```','','## Lisensi','Lihat [LICENSE](LICENSE).','','Dibuat oleh '+Tools.who(),''].join('\n')},
      'LICENSE · MIT':{file:'LICENSE',gen:lic('mit')},'LICENSE · Apache-2.0':{file:'LICENSE',gen:lic('apache-2.0')},'LICENSE · AGPL-3.0':{file:'LICENSE',gen:lic('agpl-3.0')},
      'LICENSE · Proprietary':{file:'LICENSE',gen:()=>'Copyright (c) '+new Date().getFullYear()+' '+Tools.who()+'. All Rights Reserved.\n\nNo copying, modification, redistribution, resale, or reverse engineering without prior written permission from the author.\nTidak boleh menyalin, memodifikasi, mendistribusikan ulang, menjual, atau reverse engineering tanpa izin tertulis dari pencipta.\n'},
      '.gitignore · Node':{file:'.gitignore',gen:ign('Node')},'.gitignore · Python':{file:'.gitignore',gen:ign('Python')},'.gitignore · Go':{file:'.gitignore',gen:ign('Go')}};
    const sel=Kit.select(Object.keys(G).map(k=>[k,k])),ta=Util.el('textarea','inp');ta.style.cssText='height:180px;padding:10px;font:11px/1.5 var(--mono);margin-top:8px';ta.spellcheck=false;
    const r=Util.el('div','row'),b=t=>Util.el('button','btn',t),bg=b('GENERATE'),bc=b('SALIN'),bp=b('COMMIT');r.style.marginTop='8px';r.append(bg,bc,bp);
    bg.onclick=()=>UI.run(bg,async()=>{ta.value=await G[sel.value].gen();});bc.onclick=()=>Util.copy(ta.value);bp.onclick=()=>UI.run(bp,()=>Tools.commitFile(G[sel.value].file,ta.value));
    body.append(sel,ta,r);pane.append(card);
  },
  // Template pesan commit → langsung ke kolom pesan commit di tab UPLOAD & FILES
  tpl(pane){
    const{card,body}=UI.card('TEMPLATE PESAN COMMIT','TOOLS');const w=Util.el('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
    ['feat: ','fix: ','docs: ','style: ','refactor: ','perf: ','test: ','chore: '].forEach(t=>{const b=Util.el('button','btn sm',t.trim());b.onclick=()=>{
      const set=el=>{if(el)el.value=t+el.value.replace(/^\w+: /,'');};set($('cMsg'));set(typeof Files!=='undefined'?Files.msg:null);UI.toast('Prefix "'+t.trim()+'" dipasang di pesan commit','ok');};w.append(b);});
    body.append(w,Util.el('p','hint','Mengubah kolom PESAN COMMIT di tab UPLOAD dan FILES.'));pane.append(card);
  },
  // Bulk action: pilih banyak repo → arsip / private / public / hapus
  bulk(pane){
    const{card,body}=UI.card('BULK ACTION REPO','TOOLS');Tools.bl=Util.el('div');const r=Util.el('div','row'),r2=Util.el('div','row');
    const mk=(t,k,c='')=>{const b=Util.el('button','btn sm '+c,t);b.onclick=()=>Tools.bulkRun(k);return b;};
    const ld=Util.el('button','btn','MUAT REPO');ld.onclick=()=>UI.run(ld,async()=>{await Repos.load();Tools.drawBulk();});
    r.append(mk('ARSIPKAN','archive'),mk('PRIVATE','private'),mk('PUBLIC','public'));r2.append(mk('HAPUS TERPILIH','del','dz'));r.style.marginTop=r2.style.marginTop='8px';
    body.append(ld,Tools.bl,r,r2);pane.append(card);if(Repos.list.length)Tools.drawBulk();
  },
  drawBulk(){
    Tools.bl.textContent='';Tools.bl.style.marginTop='8px';Tools.boxes=[];
    Repos.list.forEach(x=>{const li=Util.el('label','li'),c=document.createElement('input'),m=Util.el('div','m');c.type='checkbox';c.style.accentColor='var(--red)';Tools.boxes.push([c,x]);
      m.append(Util.el('b','',x.name),Util.el('small','',(x.private?'private':'public')+(x.archived?' · archived':'')));li.append(c,m);Tools.bl.append(li);});
  },
  async bulkRun(kind){
    const s=(Tools.boxes||[]).filter(([c])=>c.checked).map(([,x])=>x);if(!s.length)return UI.toast('Centang repo dulu','warn');
    const ops={archive:x=>Api.patch('/repos/'+x.full_name,{archived:true}),private:x=>Api.patch('/repos/'+x.full_name,{private:true}),public:x=>Api.patch('/repos/'+x.full_name,{private:false}),del:x=>Api.del('/repos/'+x.full_name)};
    UI.modal({title:'Bulk: '+kind.toUpperCase(),message:s.length+' repo:\n'+s.slice(0,8).map(x=>x.full_name).join('\n')+(s.length>8?'\n…':''),
      ...(kind==='del'?{requireInput:'HAPUS '+s.length,checkbox:'Saya mengerti data tidak bisa dikembalikan'}:{}),confirmText:'JALANKAN',danger:kind==='del',
      onConfirm:async()=>{let ok=0;for(const x of s){try{await ops[kind](x);ok++;log('✓ '+kind+' '+x.full_name,'ok');}catch(e){fail(e);}}
        UI.toast(ok+'/'+s.length+' berhasil',ok===s.length?'ok':'warn');Act('bulk.'+kind,ok+' repo');await Repos.load();Tools.drawBulk();}});
  },
  // Cari cepat repo → jadikan repo aktif
  find(pane){
    const{card,body}=UI.card('CARI CEPAT','TOOLS'),q=Util.el('input','inp'),out=Util.el('div');q.placeholder='ketik nama repo…';out.style.marginTop='8px';
    q.onfocus=()=>{if(!Repos.list.length&&active())UI.run(null,Repos.load);};
    q.oninput=()=>{out.textContent='';const k=q.value.trim().toLowerCase();if(!k)return;
      Repos.list.filter(x=>x.full_name.toLowerCase().includes(k)).slice(0,8).forEach(x=>Kit.row(out,{t:x.name,s:x.full_name,click:()=>{setRepo(x);UI.toast('Repo aktif: '+x.full_name,'ok');}}));};
    body.append(q,out);pane.append(card);
  }
};
Nav.reg('gists','GIST',Gists);Nav.reg('tools','TOOLS',Tools);
