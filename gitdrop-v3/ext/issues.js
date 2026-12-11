/* GH Uploader · ext/issues.js — Issues + Pull Requests (fase 5) */
const stSel=(M)=>{const f=Kit.select([['open','Open'],['closed','Closed'],['all','Semua']],'open');M.st='open';f.style.marginBottom='8px';f.onchange=()=>{M.st=f.value;M.reload();};return f;};
const lab=l=>l.map(x=>[typeof x==='string'?x:x.name,'p']);

const Issues=Kit.tab('issues','ISSUES','ISSUES',{
  tools(t,M){t.append(stSel(M));Kit.toggle(t,'+ ISSUE BARU',d=>Kit.form(d,[
    {k:'title',label:'JUDUL'},{k:'body',label:'ISI',type:'area'},{k:'labels',label:'LABEL (pisah koma)',ph:'bug, help wanted'}],'BUAT ISSUE',async v=>{
    if(!v.title)return UI.toast('Judul kosong','warn');
    const r=await Api.post(rp()+'/issues',{title:v.title,body:v.body,labels:v.labels?v.labels.split(',').map(s=>s.trim()).filter(Boolean):[]});
    UI.toast('Issue #'+r.number+' dibuat','ok');Act('issue.create',repo.full+'#'+r.number);Kit.done(d);M.reload();}));},
  async load(box,M){
    const a=(await Api.get(rp()+'/issues?state='+M.st+'&per_page=50')).filter(i=>!i.pull_request);   // GET issues
    if(!a.length)return box.append(UI.empty('Tidak ada issue.'));
    a.forEach(i=>Kit.row(box,{t:'#'+i.number+' '+i.title,s:i.user.login+' · '+Util.ago(i.created_at)+' · 💬'+i.comments,chips:lab(i.labels).slice(0,2),
      acts:[[i.state==='open'?'CLOSE':'REOPEN',()=>Issues.setState(i)]],click:()=>Issues.open(i)}));
  },
  // PATCH issues/{n} {state}
  async setState(i){const s=i.state==='open'?'closed':'open';await Api.patch(rp()+'/issues/'+i.number,{state:s});UI.toast('Issue #'+i.number+' → '+s,'ok');Act('issue.'+s,repo.full+'#'+i.number);Issues.reload();},
  // Detail + komentar (GET/POST issues/{n}/comments)
  async open(i,prev){
    prev?.remove();const cs=await Api.get(rp()+'/issues/'+i.number+'/comments');
    Kit.sheet('#'+i.number+' '+i.title,(md,ov)=>{
      md.append(Util.el('p','',i.body||'(tanpa deskripsi)'));
      cs.forEach(c=>{const d=Util.el('div','li');const m=Util.el('div','m');m.append(Util.el('small','',c.user.login+' · '+Util.ago(c.created_at)));const p=Util.el('p','',c.body);p.style.marginTop='4px';m.append(p);d.append(m);d.style.marginTop='8px';md.append(d);});
      const f=Util.el('div');f.style.marginTop='10px';md.append(f);
      Kit.form(f,[{k:'body',label:'KOMENTAR',type:'area'}],'KIRIM KOMENTAR',async v=>{
        if(!v.body)return UI.toast('Komentar kosong','warn');await Api.post(rp()+'/issues/'+i.number+'/comments',{body:v.body});
        UI.toast('Komentar terkirim','ok');Act('issue.comment',repo.full+'#'+i.number);Issues.open(i,ov);});
    });
  }
});

const Pulls=Kit.tab('pulls','PR','PULL REQUESTS',{
  tools(t,M){t.append(stSel(M));Kit.toggle(t,'+ PR BARU',async d=>{
    const br=(await Api.get(rp()+'/branches?per_page=100')).map(b=>[b.name,b.name]);
    Kit.form(d,[{k:'title',label:'JUDUL'},{k:'head',label:'HEAD (sumber)',type:'select',opts:br},{k:'base',label:'BASE (tujuan)',type:'select',opts:br,val:repo.defaultBranch},
      {k:'body',label:'ISI',type:'area'},{k:'draft',label:'Draft',type:'check'}],'BUAT PR',async v=>{
      if(!v.title||v.head===v.base)return UI.toast('Isi judul, dan head harus beda dari base','warn');
      const r=await Api.post(rp()+'/pulls',{title:v.title,head:v.head,base:v.base,body:v.body,draft:v.draft});   // POST pulls
      UI.toast('PR #'+r.number+' dibuat','ok');Act('pr.create',repo.full+'#'+r.number);Kit.done(d);M.reload();});
  });},
  async load(box,M){
    const a=await Api.get(rp()+'/pulls?state='+M.st+'&per_page=50');                       // GET pulls
    if(!a.length)return box.append(UI.empty('Tidak ada pull request.'));
    a.forEach(p=>Kit.row(box,{t:'#'+p.number+' '+p.title,s:p.head.ref+' → '+p.base.ref+' · '+p.user.login,
      chips:[p.merged_at?['MERGED','p']:p.state==='open'?[p.draft?'DRAFT':'OPEN','g']:['CLOSED','r']],
      acts:p.state==='open'?[...(p.draft?[]:[['MERGE',()=>Pulls.merge(p)]]),['✕',()=>Pulls.close(p),'dz']]:[]}));
  },
  // PUT pulls/{n}/merge
  merge(p){UI.modal({title:'Merge PR #'+p.number,message:p.title+'\n'+p.head.ref+' → '+p.base.ref,confirmText:'MERGE',onConfirm:async()=>{
    try{await Api.put(rp()+'/pulls/'+p.number+'/merge',{merge_method:'merge'});}
    catch(e){if(e.status===405||e.status===409)throw new GHError('Tidak bisa merge: ada konflik atau PR belum mergeable.',e.status);throw e;}
    UI.toast('PR #'+p.number+' di-merge','ok');Act('pr.merge',repo.full+'#'+p.number);Pulls.reload();}});},
  // PATCH pulls/{n} {state:'closed'}
  async close(p){await Api.patch(rp()+'/pulls/'+p.number,{state:'closed'});UI.toast('PR #'+p.number+' ditutup','ok');Act('pr.close',repo.full+'#'+p.number);Pulls.reload();}
});
