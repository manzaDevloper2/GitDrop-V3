/* GH Uploader · ext/kit.js — blok bangunan modul: form, baris list, sheet, toggle, tab berbasis repo */
const Kit={
  // Form dari definisi: [{k,label,type:'text|area|select|check',ph,opts:[[v,t]],val}] → onSubmit(values)
  form(parent,fields,submitText,onSubmit){
    const get={};
    fields.forEach(f=>{
      if(f.type==='check'){const l=Util.el('label','chk'),i=document.createElement('input');i.type='checkbox';i.checked=!!f.val;l.append(i,document.createTextNode(f.label));parent.append(l);get[f.k]=()=>i.checked;return;}
      parent.append(Util.el('label','lbl',f.label));let i;
      if(f.type==='select'){i=Util.el('select','inp');f.opts.forEach(([v,t])=>{const o=Util.el('option','',t);o.value=v;i.append(o);});}
      else if(f.type==='area'){i=Util.el('textarea','inp');i.style.cssText='height:120px;padding:10px;resize:vertical';}
      else i=Util.el('input','inp');
      if(f.ph)i.placeholder=f.ph;if(f.val!=null)i.value=f.val;parent.append(i);get[f.k]=()=>i.value.trim();
    });
    const b=Util.el('button','btn red',submitText);
    b.onclick=()=>UI.run(b,async()=>{const v={};for(const k in get)v[k]=get[k]();await onSubmit(v);});
    parent.append(b);return b;
  },
  // Baris list: t judul, s sub, chips [[teks,kelas]], acts [[label,fn,kelas]], click
  row(parent,{t,s='',chips=[],acts=[],click}){
    const li=Util.el('div','li'),m=Util.el('div','m');li.style.setProperty('--i',parent.childElementCount);m.append(Util.el('b','',t),Util.el('small','',s));li.append(m);
    chips.forEach(([x,c])=>li.append(Util.el('span','chip '+(c||''),x)));
    acts.forEach(([x,fn,c])=>{const b=Util.el('button','btn sm '+(c||''),x);b.onclick=e=>{e.stopPropagation();UI.run(b,fn);};li.append(b);});
    if(click){li.style.cursor='pointer';li.onclick=()=>UI.run(null,click);}
    parent.append(li);return li;
  },
  // Lembar detail (overlay scroll)
  sheet(title,build){
    const ov=Util.el('div','ov'),md=Util.el('div','md');md.style.cssText='max-height:86vh;overflow:auto;max-width:520px';
    md.append(Util.el('h3','',title));build(md,ov);
    const x=Util.el('button','btn','TUTUP');x.style.marginTop='12px';x.onclick=()=>ov.remove();md.append(x);
    ov.onclick=e=>{if(e.target===ov)ov.remove();};ov.append(md);document.body.append(ov);return ov;
  },
  // Tombol yang membuka/menutup form (fill dipanggil saat pertama dibuka; boleh async)
  toggle(parent,label,fill){
    const b=Util.el('button','btn',label),d=Util.el('div','hide');d.style.marginTop='8px';
    b.onclick=()=>{d.classList.toggle('hide');if(!d.classList.contains('hide')&&!d.childNodes.length)UI.run(null,()=>fill(d));};
    parent.append(b,d);return d;
  },
  done(d){d.classList.add('hide');d.textContent='';},
  select(opts,val){const s=Util.el('select','inp');opts.forEach(([v,t])=>{const o=Util.el('option','',t);o.value=v;s.append(o);});if(val!=null)s.value=val;return s;},
  // Tab yang bekerja pada repo aktif: tools(areaForm,M) + load(box,M). M.reload() muat ulang.
  tab(id,label,title,{tools,load}){
    const M={mount(pane){
      const{card,body}=UI.card(title,'REPO');M.info=Util.el('div','meta');M.tools=Util.el('div');M.box=Util.el('div');M.box.style.marginTop='10px';
      body.append(M.info,M.tools,M.box);pane.append(card);tools?.(M.tools,M);M.refresh();},
      refresh(){
        if(!repo){M.info.textContent='';return M.box.replaceChildren(UI.empty('Pilih repo dulu di tab REPOS.'));}
        M.info.textContent=repo.full;if(M.last!==repo.full||!M.box.childNodes.length)M.box.replaceChildren(UI.loading());M.last=repo.full;
        const my=M.seq=(M.seq||0)+1;                                   // hanya hasil terbaru yang dipakai
        UI.run(null,async()=>{const tmp=Util.el('div');await load(tmp,M);if(my===M.seq)M.box.replaceChildren(...tmp.childNodes);});},
      reload(){M.refresh();}};
    Nav.reg(id,label,M);return M;
  }
};
