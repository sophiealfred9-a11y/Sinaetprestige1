(function(){'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const toggle=$('.sp-toggle'),menu=$('#spMenu');
if(toggle&&menu){toggle.addEventListener('click',()=>{const open=!menu.classList.contains('is-open');menu.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));});}
const data=window.SINA_DATA||{};
const navPath=location.pathname.replace(/\.html$/,'').replace(/\/$/,'');
$$('.sp-menu a[data-nav]').forEach(a=>{const href=(a.getAttribute('href')||'').replace(/\.html$/,'');let active=false;if(a.dataset.nav==='home')active=navPath===''||navPath.endsWith('/index.html')||location.pathname.endsWith('/');if(a.dataset.nav==='formations')active=navPath.includes('formations.html')||navPath.includes('/formations/');if(a.dataset.nav==='calendrier')active=navPath.includes('calendrier-formations.html');if(a.dataset.nav==='entreprises')active=navPath.includes('entreprise.html');if(a.dataset.nav==='about')active=/p1[234]-/.test(navPath);if(a.dataset.nav==='ressources')active=/p1[56789]-/.test(navPath);if(active)a.classList.add('is-active');});
function renderHomeSessions(){const host=$('[data-home-sessions]');if(!host)return;const forms=data.formations||[], sessions=data.sessions||{};const mIdx={janvier:0,'février':1,mars:2,avril:3,mai:4,juin:5,juillet:6,'août':7,septembre:8,octobre:9,novembre:10,'décembre':11};const today=new Date();today.setHours(0,0,0,0);const endDt=s=>{const m=String(s||'').match(/(?:\d+\s+au\s+)?(\d+)\s+([^\s]+)\s+(20\d{2})/i);if(!m)return null;const mi=mIdx[m[2].toLowerCase()];return typeof mi==='number'?new Date(Number(m[3]),mi,Number(m[1])):null;};const rows=[];forms.forEach(f=>(sessions[f.code]||[]).forEach(pair=>{const dt=endDt(pair[0]);if(!dt||dt>=today)rows.push({code:f.code,title:f.title,date:pair[0],mode:pair[1]});}));rows.slice(0,6).forEach(x=>{const card=document.createElement('article');card.className='sp-session-card';const q=new URLSearchParams({formation:x.code,date:x.date,modalite:x.mode});card.innerHTML=`<span class="code">${x.code}</span><div class="date">${x.date}</div><div class="mode">${x.mode}</div><a href="formations.html?${q.toString()}">Choisir cette session </a>`;host.appendChild(card);});}
renderHomeSessions();
function findFormation(id){return (data.formations||[]).find(f=>f.code.toLowerCase()===String(id||'').toLowerCase()||f.title.toLowerCase()===String(id||'').toLowerCase());}
const params=new URLSearchParams(location.search), f=findFormation(params.get('formation'));
const contactForm=$('#contact-form');
if(contactForm && (params.get('type')==='preinscription' || params.get('formation'))){
  contactForm.dataset.kind='PREINSCRIPTION FORMATION';
  const kicker=$('.sp-kicker');
  const title=$('.sp-title');
  const lead=$('.sp-lead');
  if(kicker) kicker.textContent='Préinscription formation';
  if(title) title.textContent='Préinscription à une session';
  if(lead) lead.textContent='Choisissez votre session et transmettez votre demande. Une préinscription ne vaut ni confirmation définitive de session ni accord de financement.';
  const submit=$('button[type="submit"]',contactForm);
  if(submit){
    const icon=submit.querySelector('i');
    submit.innerHTML=(icon?`${icon.outerHTML} `:'')+'Envoyer ma préinscription';
    submit.dataset.originalHtml=submit.innerHTML;
  }
}
if(params.get('type')==='newsletter'){
  const section=$('#newsletter-section'); const mainForm=$('#contact-form');
  if(section) section.hidden=false;
  if(mainForm) mainForm.closest('.sp-section')?.setAttribute('hidden','hidden');
  const kicker=$('.sp-kicker'),title=$('.sp-title'),lead=$('.sp-lead');
  if(kicker) kicker.textContent='Actualités';
  if(title) title.textContent='Recevez les actualités de Sina & Prestige';
  if(lead) lead.textContent='Inscrivez-vous pour recevoir les nouvelles formations, actualités et ressources.';
}
if(f){$$('input[name="formation"]').forEach(x=>x.value=f.code+' — '+f.title);}
if(params.get('date'))$$('input[name="session_date"]').forEach(x=>x.value=params.get('date'));
if(params.get('modalite'))$$('input[name="modalite"]').forEach(x=>x.value=params.get('modalite'));
$$('[data-calendar-filter]').forEach(btn=>btn.addEventListener('click',()=>{ $$('[data-calendar-filter]').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const filter=btn.dataset.calendarFilter;$$('.sp-session').forEach(row=>row.hidden=filter!=='all'&&row.dataset.cat!==filter); }));

const endpoints={
'CONTACT':'https://formspree.io/f/xeaqlbvg',
'PREINSCRIPTION FORMATION':'https://formspree.io/f/xeaqlbvg',
'BESOIN RECRUTEMENT':'https://formspree.io/f/xeaqlbvg',
'PROJET ENTREPRISE':'https://formspree.io/f/xeaqlbvg',
'PRESCRIPTEUR':'https://formspree.io/f/xeaqlbvg',
'ORIENTATION FINANCEMENT':'https://formspree.io/f/xeaqlbvg',
'AIDE FINANCEMENT':'https://formspree.io/f/xeaqlbvg',
'NEWSLETTER':'https://formspree.io/f/xeaqlbvg'
};
const PHONE_RE=/^(?:\+|00)?\d{8,15}$/;
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function subjectFor(kind,fd){
  const get=k=>String(fd.get(k)||'').trim();
  const nom=get('nom'),prenom=get('prenom'),fullName=[prenom,nom].filter(Boolean).join(' '),formation=get('formation'),date=get('session_date'),org=get('organisation'),profil=get('profil');
  switch(kind){
    case'PREINSCRIPTION FORMATION':return `PREINSCRIPTION FORMATION | ${formation} | ${date} | ${fullName||nom}`;
    case'BESOIN RECRUTEMENT':return `BESOIN RECRUTEMENT | ${org} | ${fullName||nom}`;
    case'PROJET ENTREPRISE':return `PROJET ENTREPRISE | ${org} | ${get('type_projet')||get('pays')||'Projet'}`;
    case'PRESCRIPTEUR':return `PRESCRIPTEUR | ${org} | ${get('situation')||fullName}`;
    case'ORIENTATION FINANCEMENT':return `ORIENTATION FINANCEMENT | ${fullName||nom} | ${profil}`;
    case'AIDE FINANCEMENT':return `AIDE FINANCEMENT | ${fullName||nom} | ${profil}`;
    case'NEWSLETTER':return `INSCRIPTION ACTUALITÉS | ${get('email')}`;
    default:return `CONTACT | ${get('sujet')||'Demande générale'} | ${fullName||nom}`;
  }
}

function validateControl(el){
  if(!el||el.disabled||el.type==='hidden'||el.type==='submit'||el.type==='button'||el.name==='website'||el.name==='_gotcha'||el.name==='_language'||el.name==='form_type'||el.closest('[hidden]'))return '';
  if(el.type==='checkbox')return el.required&&!el.checked?'Veuillez accepter le traitement de vos données personnelles.':'';
  const val=String(el.value||'').trim();
  if(el.required&&!val)return el.tagName==='SELECT'?'Veuillez sélectionner une option.':'Ce champ est obligatoire.';
  if(!val)return '';
  if(el.type==='email'&&!EMAIL_RE.test(val))return 'Veuillez saisir une adresse email valide (ex : nom@domaine.fr).';
  if((el.type==='tel'||el.name==='telephone')&&!PHONE_RE.test(val.replace(/[\s().-]/g,'')))return 'Veuillez saisir un numéro de téléphone valide (8 à 15 chiffres, ex : +33 6 12 34 56 78).';
  if(el.minLength>0&&val.length<el.minLength)return `Veuillez saisir au moins ${el.minLength} caractères.`;
  return '';
}

function setControlError(el,message,form){
  const fieldWrap=el.closest('.sp-field');
  const checkWrap=el.type==='checkbox'?el.closest('.sp-check, label'):null;
  el.classList.remove('is-invalid');
  el.removeAttribute('aria-invalid');
  if(fieldWrap)fieldWrap.classList.remove('is-invalid');
  if(checkWrap)checkWrap.classList.remove('is-invalid');
  const prevId=el.getAttribute('aria-describedby');
  if(prevId){
    const prevErr=document.getElementById(prevId);
    if(prevErr&&prevErr.classList.contains('sp-field-error'))prevErr.remove();
    el.removeAttribute('aria-describedby');
  }
  if(!message)return;
  el.classList.add('is-invalid');
  el.setAttribute('aria-invalid','true');
  if(fieldWrap)fieldWrap.classList.add('is-invalid');
  if(checkWrap)checkWrap.classList.add('is-invalid');
  const inGridCheck=checkWrap&&checkWrap.parentElement?.matches('.fin-help-grid,.fin-help-two,.intl-form-grid');
  const canRenderInline=Boolean(fieldWrap)||(Boolean(checkWrap&&checkWrap.classList.contains('sp-check')&&!inGridCheck));
  if(!canRenderInline)return;
  const errId=`sp-err-${(form.id||'form')}-${el.id||el.name||'field'}`;
  const errEl=document.createElement('span');
  errEl.className='sp-field-error';
  errEl.id=errId;
  errEl.setAttribute('role','alert');
  errEl.textContent=message;
  el.setAttribute('aria-describedby',errId);
  if(fieldWrap)fieldWrap.appendChild(errEl);
  else checkWrap.insertAdjacentElement('afterend',errEl);
}

$$('[data-sp-form]').forEach(form=>{
  form.noValidate=true;
  const msg=$('.sp-form-message',form),btn=$('button[type="submit"]',form),kind=form.dataset.kind||'CONTACT';
  if(btn&&!btn.dataset.originalHtml)btn.dataset.originalHtml=btn.innerHTML;
  const revalidateTarget=e=>{
    const el=e.target;
    if(el&&el.getAttribute&&el.getAttribute('aria-invalid')==='true')setControlError(el,validateControl(el),form);
  };
  form.addEventListener('input',revalidateTarget);
  form.addEventListener('change',revalidateTarget);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(form.dataset.submitting==='1')return;
    if(msg){msg.className='sp-form-message';msg.textContent='';msg.removeAttribute('role');}
    if($('input[name="website"]',form)?.value||$('input[name="_gotcha"]',form)?.value)return;
    let firstInvalid=null,firstErrMsg='';
    Array.from(form.elements).forEach(el=>{
      const err=validateControl(el);
      setControlError(el,err,form);
      if(err&&!firstInvalid){firstInvalid=el;firstErrMsg=err;}
    });
    if(firstInvalid){
      if(msg){
        msg.className='sp-form-message error';
        msg.setAttribute('role','alert');
        msg.textContent=firstInvalid.getAttribute('aria-describedby')?'Veuillez vérifier et corriger les champs signalés en rouge.':firstErrMsg;
      }
      firstInvalid.focus({preventScroll:false});
      return;
    }
    const fd=new FormData(form),email=String(fd.get('email')||'').trim();
    fd.delete('website');
    fd.set('_subject',subjectFor(kind,fd).slice(0,250));
    if(email)fd.set('_replyto',email);else fd.delete('_replyto');
    fd.set('_language','fr');
    fd.set('form_type',kind);
    fd.set('submitted_from',location.href);
    fd.set('consentement_rgpd',fd.get('rgpd')==='on'?'oui':'non');
    form.dataset.submitting='1';
    if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Envoi en cours…';}
    const endpoint=endpoints[kind]||form.getAttribute('action')||endpoints.CONTACT;
    try{
      const r=await fetch(endpoint,{method:'POST',body:fd,headers:{Accept:'application/json'}});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||j.ok===false){
        const detail=Array.isArray(j.errors)&&j.errors.length?j.errors.map(x=>x.message).filter(Boolean).join(' '):(j.error||'');
        throw new Error(detail||'Impossible d’envoyer la demande.');
      }
      Array.from(form.elements).forEach(el=>setControlError(el,'',form));
      if(msg){
        msg.className='sp-form-message success';
        msg.setAttribute('role','status');
        msg.tabIndex=-1;
        msg.textContent=(form.id==='contact-form'&&form.dataset.kind!=='PREINSCRIPTION FORMATION')?'Votre demande a bien été envoyée. Un conseiller vous répondra sous 24h ouvrées.':'Votre demande a bien été envoyée. Nous revenons vers vous après traitement.';
        msg.scrollIntoView({behavior:'smooth',block:'nearest'});
        msg.focus({preventScroll:true});
      }
      form.reset();
      if(f&&$('input[name="formation"]',form))$('input[name="formation"]',form).value=f.code+' — '+f.title;
      if(params.get('date')&&$('input[name="session_date"]',form))$('input[name="session_date"]',form).value=params.get('date');
      if(params.get('modalite')&&$('input[name="modalite"]',form))$('input[name="modalite"]',form).value=params.get('modalite');
    }catch(err){
      if(msg){
        msg.className='sp-form-message error';
        msg.setAttribute('role','alert');
        msg.tabIndex=-1;
        msg.textContent=(err&&err.message&&err.message!=='Failed to fetch')?err.message:'Erreur réseau lors de l’envoi. Veuillez réessayer ou nous contacter au +33 9 72 22 65 26.';
        msg.scrollIntoView({behavior:'smooth',block:'nearest'});
        msg.focus({preventScroll:true});
      }
    }finally{
      delete form.dataset.submitting;
      if(btn){btn.disabled=false;btn.innerHTML=btn.dataset.originalHtml||(form.dataset.kind==='PREINSCRIPTION FORMATION'?'Envoyer ma préinscription':'Envoyer la demande');}
    }
  });
});
})();
