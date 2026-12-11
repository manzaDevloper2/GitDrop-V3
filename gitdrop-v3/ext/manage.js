/* GH Uploader · ext/manage.js — Releases, Collaborators, Webhooks (fase 6) */
const Releases=Kit.tab('releases','RELEASE','RELEASES',{
  tools(t,M){Kit.toggle(t,'+ RELEASE BARU',d=>Kit.form(d,[
    {k:'tag',label:'TAG',ph:'v1.0.0'},{k:'target',label:'TARGET BRANCH/COMMIT',val:repo?.defaultBranch},{k:'name',label:'NAMA RELEASE'},
    {k:'body',label:'CATATAN',type:'area'},{k:'draft',label:'Draft',type:'check'},{k:'pre',label:'Pre-release',type:'check'}],'BUAT RELEASE',async v=>{
    if(!v.tag)return UI.toast('Tag wajib diisi','warn');
    const r=await Api.post(rp()+'/releases',{tag_name:v.tag,target_commitish:v.target||repo.defaultBranch,name:v.name||v.tag,body:v.body,draft:v.draft,prerelease:v.pre});
    UI.toast('Release '+r.tag_name+' dibuat','ok');Act('release.create',repo.full+'@'+r.tag_name);Kit.done(d);M.reload();}));},
  async load(box,M){
    const a=await Api.get(rp()+'/releases?per_page=30');                                    // GET releases
    if(!a.length)return box.append(UI.empty('Belum ada release.'));
    a.forEach(r=>Kit.row(box,{t:r.name||r.tag_name,s:r.tag_name+' · '+Util.ago(r.published_at||r.created_at),chips:[...(r.draft?[['DRAFT']]:[]),...(r.prerelease?[['PRE','p']]:[])],
      acts:[['✕',()=>Releases.del(r),'dz']]}));
  },
  // DELETE releases/{id} — tag git tetap ada
  del(r){UI.modal({title:'Hapus release',message:(r.name||r.tag_name)+'\nTag git tidak ikut terhapus.',requireInput:r.tag_name,confirmText:'HAPUS',danger:true,onConfirm:async()=>{
    await Api.del(rp()+'/releases/'+r.id);UI.toast('Release dihapus','ok');Act('release.delete',repo.full+'@'+r.tag_name);Releases.reload();}});}
});

const Team=Kit.tab('team','TEAM','COLLABORATORS',{
  tools(t,M){Kit.toggle(t,'+ TAMBAH COLLABORATOR',d=>Kit.form(d,[
    {k:'u',label:'USERNAME GITHUB'},{k:'p',label:'PERMISSION',type:'select',opts:[['pull','pull (baca)'],['push','push (tulis)'],['admin','admin']],val:'push'}],'KIRIM UNDANGAN',async v=>{
    if(!/^[\w-]+$/.test(v.u))return UI.toast('Username tidak valid','warn');
    await Api.put(rp()+'/collaborators/'+encodeURIComponent(v.u),{permission:v.p});        // PUT collaborators/{u}
    UI.toast('Undangan/akses untuk @'+v.u+' diproses','ok');Act('team.add',repo.full+' @'+v.u);Kit.done(d);M.reload();}));},
  async load(box){
    const a=await Api.get(rp()+'/collaborators?per_page=100');                              // GET collaborators
    a.forEach(u=>{const p=u.permissions||{},role=p.admin?'admin':p.maintain?'maintain':p.push?'push':'pull';
      Kit.row(box,{t:'@'+u.login,s:role,chips:[[role,role==='admin'?'r':'g']],acts:[['✕',()=>Team.del(u),'dz']]});});
  },
  // DELETE collaborators/{u}
  del(u){UI.modal({title:'Hapus collaborator',message:'@'+u.login+' kehilangan akses ke '+repo.full,requireInput:u.login,confirmText:'HAPUS',danger:true,onConfirm:async()=>{
    await Api.del(rp()+'/collaborators/'+encodeURIComponent(u.login));UI.toast('Collaborator dihapus','ok');Act('team.remove',repo.full+' @'+u.login);Team.reload();}});}
});

const Hooks=Kit.tab('hooks','HOOKS','WEBHOOKS',{
  tools(t,M){Kit.toggle(t,'+ WEBHOOK BARU',d=>Kit.form(d,[
    {k:'url',label:'PAYLOAD URL',ph:'https://example.com/hook'},{k:'ev',label:'EVENTS (pisah koma)',val:'push'},{k:'on',label:'Active',type:'check',val:true}],'BUAT WEBHOOK',async v=>{
    if(!/^https:\/\//.test(v.url))return UI.toast('URL harus diawali https://','warn');
    await Api.post(rp()+'/hooks',{name:'web',active:v.on,events:v.ev.split(',').map(s=>s.trim()).filter(Boolean),config:{url:v.url,content_type:'json'}});   // POST hooks
    UI.toast('Webhook dibuat','ok');Act('hook.create',repo.full);Kit.done(d);M.reload();}));},
  async load(box){
    const a=await Api.get(rp()+'/hooks');                                                   // GET hooks
    if(!a.length)return box.append(UI.empty('Belum ada webhook.'));
    a.forEach(h=>Kit.row(box,{t:h.config?.url||'(tanpa url)',s:(h.events||[]).join(', '),chips:[[h.active?'ACTIVE':'OFF',h.active?'g':'r']],
      acts:[['TEST',async()=>{await Api.post(rp()+'/hooks/'+h.id+'/tests');UI.toast('Test dikirim','ok');}],['✕',()=>Hooks.del(h),'dz']]}));
  },
  // DELETE hooks/{id}
  del(h){UI.modal({title:'Hapus webhook',message:h.config?.url||'',confirmText:'HAPUS',danger:true,onConfirm:async()=>{
    await Api.del(rp()+'/hooks/'+h.id);UI.toast('Webhook dihapus','ok');Act('hook.delete',repo.full);Hooks.reload();}});}
});
