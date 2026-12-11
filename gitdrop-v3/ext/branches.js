/* GH Uploader · ext/branches.js — Branch manager + Commits (fase 4) */
const Branches=Kit.tab('branches','BRANCH','BRANCH MANAGER',{
  tools(t,M){Kit.toggle(t,'+ BRANCH BARU',d=>Kit.form(d,[
    {k:'name',label:'NAMA BRANCH',ph:'fitur/baru'},
    {k:'from',label:'DARI BRANCH',type:'select',opts:(M.data||[]).map(b=>[b.name,b.name]),val:repo?.defaultBranch}
  ],'BUAT BRANCH',async v=>{
    if(!/^[\w./-]+$/.test(v.name))return UI.toast('Nama branch tidak valid','warn');
    const src=M.data.find(b=>b.name===v.from);
    await Api.post(rp()+'/git/refs',{ref:'refs/heads/'+v.name,sha:src.commit.sha});   // POST git/refs
    UI.toast('Branch dibuat: '+v.name,'ok');Act('branch.create',repo.full+':'+v.name);Kit.done(d);M.reload();
  }));},
  async load(box,M){
    M.data=await Api.get(rp()+'/branches?per_page=100');                                // GET branches
    M.data.forEach(b=>{const def=b.name===repo.defaultBranch;Kit.row(box,{t:b.name,s:b.commit.sha.slice(0,7),
      chips:[...(def?[['DEFAULT','g']]:[]),...(b.protected?[['PROTECTED','p']]:[])],
      acts:[['PAKAI',()=>{$('branch').value=b.name;UI.toast('Branch upload: '+b.name,'ok');}],
        ...(def?[]:[['DEFAULT',()=>Branches.setDef(b.name)],['✕',()=>Branches.del(b.name),'dz']])]});});
  },
  // PATCH repo {default_branch}
  async setDef(n){await Api.patch(rp(),{default_branch:n});repo.defaultBranch=n;UI.toast('Default branch: '+n,'ok');Act('branch.default',repo.full+':'+n);Branches.reload();},
  // DELETE git/refs/heads/{branch} — default branch diblok
  del(n){
    if(n===repo.defaultBranch)return UI.toast('Default branch tidak boleh dihapus','warn');
    UI.modal({title:'Hapus branch',message:repo.full+' : '+n,requireInput:n,confirmText:'HAPUS',danger:true,onConfirm:async()=>{
      await Api.del(rp()+'/git/refs/heads/'+enc(n));UI.toast('Branch dihapus','ok');Act('branch.delete',repo.full+':'+n);Branches.reload();}});
  }
});

const Commits=Kit.tab('commits','COMMITS','COMMIT HISTORY',{
  async load(box,M){
    const b=$('branch').value.trim()||repo.defaultBranch;M.info.textContent=repo.full+' @ '+b;
    const a=await Api.get(rp()+'/commits?per_page=30&sha='+encodeURIComponent(b));       // GET commits
    if(!a.length)return box.append(UI.empty('Belum ada commit.'));
    a.forEach(c=>Kit.row(box,{t:c.commit.message.split('\n')[0],s:c.sha.slice(0,7)+' · '+(c.commit.author?.name||'?')+' · '+Util.ago(c.commit.author?.date),click:()=>Commits.detail(c.sha)}));
  },
  // GET commits/{sha} — file berubah + statistik
  async detail(sha){
    const x=await Api.get(rp()+'/commits/'+sha);
    Kit.sheet('Commit '+sha.slice(0,7),md=>{
      md.append(Util.el('p','',x.commit.message),Util.el('div','meta','+'+x.stats.additions+' −'+x.stats.deletions+' · '+x.files.length+' file · '+(x.commit.author?.name||'')));
      const w=Util.el('div');w.style.marginTop='10px';md.append(w);
      x.files.forEach(f=>Kit.row(w,{t:f.filename,s:f.status,chips:[['+'+f.additions,'g'],['−'+f.deletions,'r']]}));
    });
  }
});
