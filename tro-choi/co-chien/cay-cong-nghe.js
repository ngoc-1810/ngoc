// Bách khoa dùng chính luật Cổ Chiến, không có bản sao thông số.
(() => {
  'use strict';
  window.moSoTayCoChien = function ({AGES, GOODS, UNITS, BUILDINGS, TECHS, CIVS, stats, refuse, current}) {
    const node = (tag, text, cls) => { const x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; };
    const find = id => document.getElementById(id);
    const open = [find('tech-main'), find('tech-lobby')].filter(Boolean);
    if (!open.length || find('tech-guide')) return;
    const dialog = node('dialog', '', 'tech-guide');
    dialog.id='tech-guide'; dialog.setAttribute('aria-labelledby','tech-title');
    const head = node('header');
    const title = node('h2','Cây công nghệ'); title.id='tech-title';
    const close=node('button','Đóng'); close.type='button'; close.onclick=()=>dialog.close();
    head.append(title,close);
    const note=node('p','','tech-note');
    const form=node('div','','tech-options');
    const labelled=(text,control)=>{const l=node('label',text);l.append(control);return l;};
    const civ=node('select'), filter=node('select'), query=node('input');
    query.type='search';query.placeholder='Ví dụ: bánh xe, cung, đền';
    for (const [k,c] of Object.entries(CIVS)) {const o=node('option',c.name);o.value=k;civ.append(o);}
    for (const [k,t] of [['all','Tất cả'],['unit','Quân'],['bld','Công trình'],['tech','Nghiên cứu']]) {const o=node('option',t);o.value=k;filter.append(o);}
    form.append(labelled('Dân tộc',civ),labelled('Loại',filter),labelled('Tìm kiếm',query));
    const bonus=node('p','','tech-bonus');
    const result=node('div','','tech-result');
    const count=node('p','','tech-count');count.setAttribute('role','status');
    dialog.append(head,note,form,bonus,count,result);
    document.body.append(dialog);
    const def=Object.fromEntries([['unit',UNITS],['bld',BUILDINGS],['tech',TECHS]].flatMap(([type,list])=>Object.entries(list).filter(([,v])=>type!=='unit'||v.from).map(([k,v])=>[k,{...v,k,type}])));
    const ten=k=>def[k]?.name||k;
    const doiTac={vill:'dân',inf:'bộ binh',arch:'cung thủ',cav:'kỵ binh',hop:'lính giáo',priest:'thầy tu',siege:'máy công thành',ship:'thuyền',bld:'công trình',wall:'tường',tower:'chòi',gate:'cổng',slinger:'lính ném đá',elephant:'voi chiến',tradeboat:'thuyền buôn'};
    const boDau=v=>v.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d');
    const noFrom=(d,faction)=>{
      const seen=new Set();let pending=[d.k];
      while(pending.length) {
        const k=pending.pop();
        if(!k||seen.has(k))continue;
        if(faction.no.includes(k))return k;
        seen.add(k);
        const x=def[k];if(x) pending.push(x.from,x.at,x.tech,x.needs);
      }
      return '';
    };
    const fmt = cost => Object.entries(cost || {}).map(([k,n])=>n+' '+GOODS[k]).join(' · ')||'Không tốn tài nguyên';
    let opener, oldState, timer;
    function show() {
      const st=current(), active=st.stock&&st.civ===civ.value ? st.stock : null;
      const faction=CIVS[civ.value]; if(!faction)return;
      bonus.textContent=faction.text;
      note.textContent=active?'Trạng thái theo tài nguyên, đời và nhà của bạn. Mở sổ tay không dừng trận.':'Tra trước các nhà, quân và nghiên cứu theo từng đời.';
      const ageGroup=AGES.map(()=>[]);
      const words=boDau(query.value.trim()).split(/\s+/).filter(Boolean);
      for(const d of Object.values(def)){
        if(filter.value!=='all'&&d.type!==filter.value)continue;
        const dep=d.tech||d.needs, where=d.from||d.at, hay=boDau([d.name,ten(where)||'',ten(dep)||'',AGES[d.age||0]?.name||''].join(' '));
        if(!words.every(x=>hay.includes(x)))continue;
        const ban=noFrom(d,faction);
        const doc=d.type==='tech'?d:stats(d.k,active?.tech||new Set([civ.value]));
        const row=node('article','','tech-item');
        const state=ban?(ban===d.k?'Dân tộc không có':'Không mở được: '+ten(ban)):active?(refuse(d.k,active,st.done)||(where&&!st.done.has(where)?'Cần xây '+ten(where):'Đủ điều kiện')):'Có trong cây';
        const badge=node('span',state,ban?'tech-badge unavailable':active&&state==='Đủ điều kiện'?'tech-badge available':'tech-badge');
        const detail=[where?(d.type==='tech'?'Nghiên cứu tại: ':'Huấn luyện tại: ')+ten(where):'',
          dep?'Cần: '+ten(dep):'', Number.isFinite(doc.time)?doc.time+' giây trong game':''].filter(Boolean).join(' · ');
        row.append(node('h4',doc.name||d.name),badge,node('p',fmt(doc.cost)));
        if(detail)row.append(node('p',detail));
        if(d.type==='unit'){
          const props=[doc.hp+' máu',Number.isFinite(doc.atk)&&doc.atk>0?doc.atk+' công':'',doc.range>0?doc.range+' tầm':'',doc.arm?'giáp '+doc.arm:'',doc.prc?'chống tên '+doc.prc:''].filter(Boolean);
          row.append(node('p',props.join(' · ')));
          const strong=Object.entries(d.bonus||{}).map(([k,n])=>(doiTac[k]||ten(k))+' (+'+n+')');
          if(strong.length)row.append(node('p','Thưởng sát thương: '+strong.join(', ')));
        }
        ageGroup[d.age||0].push(row);
      }
      let n=0;
      const sections=ageGroup.flatMap((cards,i)=>{
        if(!cards.length)return [];n+=cards.length;
        const a=node('section');a.append(node('h3',AGES[i].name),node('div','','tech-grid'));a.lastChild.append(...cards);return [a];
      });
      count.textContent=n?n+' mục':'Không có mục phù hợp.';
      result.replaceChildren(...sections);
    }
    function state() {
      const s=current();
      return s.stock?[s.civ,s.stock.age,[...s.stock.tech].join(','),[...s.done].join(','),...Object.keys(GOODS).map(k=>Math.floor(s.stock[k]||0))].join('|'):'';
    }
    for(const a of open)a.onclick=()=>{
      opener=a;const st=current();civ.value=st.civ in CIVS?st.civ:Object.keys(CIVS)[0];filter.value='all';query.value='';
      show();dialog.showModal();close.focus();oldState=state();
      timer=setInterval(()=>{const value=state();if(value!==oldState){oldState=value;show();}},1600);
    };
    for(const d of [civ,filter,query])d.addEventListener(d===query?'input':'change',show);
    dialog.addEventListener('close',()=>{clearInterval(timer);opener?.focus();});
  };
})();
