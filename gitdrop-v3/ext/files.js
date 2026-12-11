/* GH Uploader · ext/files.js — File manager (fase 3)
   Browse + breadcrumb, tambah, edit (sha), hapus, rename (2 langkah), upload drag&drop. */
const Files={path:'',last:null,items:[],
  ref:()=>$('branch').value.trim()||repo.defaultBranch,
  cp:p=>'/repos/'+repo.full+'/contents/'+enc(p),
  // File -> base64 (FileReader)
  rd:f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(f);}),
  mount(pane){
    const{card,body}=UI.card('FILE MANAGER','FASE 3');pane.append(card);
    Files.info=Util.el('div','meta');Files.crumb=Util.el('div');Files.crumb.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:8px 0;font:10px var(--mono);color:#666';
    Files.msg=Util.el('input','inp');Files.msg.value='Update via GitDrop';
    const r=Util.el('div','row'),bn=Util.el('button','btn','+ FILE BARU'),bu=Util.el('button','btn','UPLOAD'),fi=document.createElement('input');
    fi.type='file';fi.multiple=true;fi.hidden=true;r.style.marginTop='10px';
    bn.onclick=()=>repo?Files.editor('','',null):UI.toast('Pilih repo dulu','warn');bu.onclick=()=>fi.click();
    fi.onchange=()=>{const a=[...fi.files];fi.value='';UI.run(null,()=>Files.upload(a));};r.append(bn,bu);
    const dz=UI.empty('Tarik & lepas file ke sini untuk upload ke folder ini');dz.style.margin='10px 0';
    dz.ondragover=e=>{e.preventDefault();dz.style.borderColor='var(--green)';};dz.ondragleave=()=>{dz.style.borderColor='';};
    dz.ondrop=e=>{e.preventDefault();dz.style.borderColor='';const a=[...e.dataTransfer.files];UI.run(null,()=>Files.upload(a));};
    Files.list=Util.el('div');Files.ed=Util.el('section','card hide');
    body.append(Files.info,Files.crumb,Util.el('label','lbl','PESAN COMMIT'),Files.msg,r,fi,dz,Files.list);pane.append(Files.ed);Files.refresh();
  },
  refresh(){
    if(!repo){Files.list.textContent='';Files.crumb.textContent='';Files.info.textContent='';Files.list.append(UI.empty('Pilih repo dulu di tab REPOS atau Step 02.'));return;}
    if(Files.last!==repo.full){Files.last=repo.full;Files.path='';}
    UI.run(null,()=>Files.go(Files.path));
  },
  // GET /contents/{path} — isi folder
  async go(p){
    Files.path=p;Files.ed.classList.add('hide');Files.info.textContent=repo.full+' @ '+Files.ref();let d;
    try{d=await Api.get(Files.cp(p)+'?ref='+encodeURIComponent(Files.ref()));}
    catch(e){if(e.status===404&&!p){Files.items=[];Files.draw();return UI.toast('Repo kosong atau branch tidak ditemukan','warn');}throw e;}
    Files.items=(Array.isArray(d)?d:[d]).sort((a,b)=>(a.type==='dir'?0:1)-(b.type==='dir'?0:1)||a.name.localeCompare(b.name));Files.draw();
  },
  draw(){
    const c=Files.crumb;c.textContent='';const ps=Files.path?Files.path.split('/'):[];
    const mk=(t,p)=>{const b=Util.el('button','btn sm',t);b.onclick=()=>UI.run(null,()=>Files.go(p));c.append(b);};
    mk('root','');ps.forEach((s,i)=>{c.append('/');mk(s,ps.slice(0,i+1).join('/'));});
    const L=Files.list;L.textContent='';if(!Files.items.length)return L.append(UI.empty('Folder kosong.'));
    Files.items.forEach(it=>{
      const li=Util.el('div','li'),m=Util.el('div','m');li.style.setProperty('--i',L.childElementCount);
      m.append(Util.el('b','',(it.type==='dir'?'📁 ':'📄 ')+it.name),Util.el('small','',it.type==='dir'?'folder':fmt(it.size)));li.append(m);
      if(it.type==='dir'){li.style.cursor='pointer';li.onclick=()=>UI.run(null,()=>Files.go(it.path));}
      else{const a=(t,fn,c='')=>{const b=Util.el('button','btn sm '+c,t);b.onclick=()=>UI.run(b,()=>fn(it));li.append(b);};a('EDIT',Files.edit);a('REN',Files.rename);a('✕',Files.remove,'dz');}
      L.append(li);
    });
  },
  // PUT /contents/{path} — buat/ubah file. 422 = sudah ada, 409 = sha konflik
  async put(p,c,sha){
    try{return await Api.put(Files.cp(p),{message:Files.msg.value.trim()||'Update '+p,content:c,branch:Files.ref(),...(sha?{sha}:{})});}
    catch(e){
      if(e.status===422&&!sha)throw new GHError('Ditolak (422). Biasanya file "'+p+'" sudah ada. Pakai EDIT, atau hapus dulu.',422);
      if(e.status===409)throw new GHError('Konflik (409): isi file berubah di GitHub. Muat ulang lalu coba lagi.',409);throw e;
    }
  },
  // Edit: GET dulu (content + sha) lalu buka editor
  async edit(it){
    const d=await Api.get(Files.cp(it.path)+'?ref='+encodeURIComponent(Files.ref()));
    if(d.encoding!=='base64'||d.size>1048576)throw new GHError('File terlalu besar (>1 MB) untuk diedit di sini. Pakai tab UPLOAD.');
    const t=Util.fromB64(d.content);if(t.includes('\u0000'))throw new GHError('File biner tidak bisa diedit.');
    Files.editor(d.path,t,d.sha);
  },
  editor(path,txt,sha){
    const e=Files.ed,isEdit=!!sha;e.classList.remove('hide');e.textContent='';
    const h=Util.el('div','ch');h.append(Util.el('span','ct',isEdit?'EDIT FILE':'FILE BARU'),Util.el('span','step',isEdit?'PUT + SHA':'PUT'));e.append(h);
    e.append(Util.el('label','lbl',isEdit?'PATH':'NAMA FILE (di folder ini)'));
    const pi=Util.el('input','inp');pi.value=isEdit?path:'';pi.placeholder='notes/todo.md';pi.disabled=isEdit;e.append(pi);
    e.append(Util.el('label','lbl','ISI'));const ta=Util.el('textarea','inp');ta.style.cssText='height:240px;padding:10px;font:11px/1.5 var(--mono);resize:vertical';ta.value=txt;ta.spellcheck=false;e.append(ta);
    const go=Util.el('button','btn red','SIMPAN & COMMIT');
    go.onclick=()=>UI.run(go,async()=>{
      const p=isEdit?path:join(Files.path,pi.value);if(bad(p))return UI.toast('Nama/path tidak valid','warn');
      const r=await Files.put(p,Util.toB64(ta.value),sha);UI.toast('Tersimpan · commit '+r.commit.sha.slice(0,7),'ok');log('✓ '+p+' · commit '+r.commit.sha.slice(0,7),'ok');
      Act(isEdit?'file.edit':'file.add',repo.full+'/'+p);await Files.go(Files.path);
    });e.append(go);e.scrollIntoView({behavior:'smooth',block:'nearest'});
  },
  // DELETE /contents/{path} (message, sha, branch) — wajib ketik nama file
  remove(it){UI.modal({title:'Hapus file',message:it.path,requireInput:it.name,confirmText:'HAPUS',danger:true,onConfirm:async()=>{
    await Api.del(Files.cp(it.path),{message:'Hapus '+it.path+' via GitDrop',sha:it.sha,branch:Files.ref()});
    UI.toast('File dihapus','ok');Act('file.delete',repo.full+'/'+it.path);await Files.go(Files.path);}});},
  // Rename = PUT ke path baru + DELETE path lama (isi diambil via git blob, aman untuk file besar/biner)
  rename(it){UI.modal({title:'Rename / pindah file',message:'Path saat ini: '+it.path+'\\nIsi path baru lengkap (boleh pindah folder).',field:'PATH BARU',confirmText:'RENAME',onConfirm:async np=>{
    np=clean(np);if(bad(np)||np===it.path)throw new GHError('Path baru tidak valid atau sama dengan yang lama.');
    const bl=await Api.get('/repos/'+repo.full+'/git/blobs/'+it.sha);
    await Files.put(np,bl.content.replace(/\\n/g,''),null);
    try{await Api.del(Files.cp(it.path),{message:'Rename '+it.path+' → '+np,sha:it.sha,branch:Files.ref()});}
    catch(e){throw new GHError('Salinan sudah dibuat di "'+np+'", tapi file lama gagal dihapus: '+e.message,e.status);}
    UI.toast('Dipindah ke '+np,'ok');Act('file.rename',it.path+' → '+np);await Files.go(Files.path);}});},
  // Upload drag&drop / picker: FileReader → base64 → PUT, berurutan (hindari konflik commit)
  async upload(fs){
    if(!repo)return UI.toast('Pilih repo dulu','warn');fs=fs.filter(f=>f.size>0||f.type);let ok=0,skip=0;
    for(const f of fs){
      const p=join(Files.path,f.name);
      if(f.size>WARN){log('Lewati '+f.name+' (>'+fmt(WARN)+'). Pakai tab UPLOAD (ZIP).','warn');skip++;continue;}
      if(Files.items.some(i=>i.name===f.name)){log('Lewati '+f.name+' (sudah ada, hapus/edit dulu)','warn');skip++;continue;}
      try{log('Upload '+p+' ('+fmt(f.size)+')…');await Files.put(p,await Files.rd(f),null);ok++;}catch(e){fail(e);skip++;}
    }
    UI.toast(ok+' file diupload'+(skip?', '+skip+' dilewati':''),skip?'warn':'ok');if(ok)Act('file.upload',repo.full+'/'+Files.path+' ×'+ok);await Files.go(Files.path);
  }
};
Nav.reg('files','FILES',Files);
