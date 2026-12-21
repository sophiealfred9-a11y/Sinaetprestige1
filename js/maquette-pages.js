(function(){
  const qs=(s,c=document)=>c && c.querySelector ? c.querySelector(s) : null, qsa=(s,c=document)=>c && c.querySelectorAll ? Array.from(c.querySelectorAll(s)) : [];
  const data=window.SINA_DATA||{};
  const forms=data.formations||[];
  const sessions=data.sessions||{};
  const sessions2027=Array.isArray(data.sessions2027)?data.sessions2027:[];
  const pdfMap={};
  forms.forEach(f=>{pdfMap[f.code]=f.programmePdf||`pdfs/${f.code.toLowerCase()}.pdf`;});
  sessions2027.forEach(s=>{if(s.code&&s.programme_pdf)pdfMap[s.code]=s.programme_pdf;});

  const imageForFamily=(family, title='')=>{
    const combined = `${family} ${title}`.toLowerCase();
    if(/data|analyses/i.test(combined)) return 'images/formation-data.webp';
    if(/développement|codage|génie logiciel|assistant de code/i.test(combined)) return 'images/formation-Ia.digi.webp';
    if(/bureautique|productivité|collaboratif/i.test(combined)) return 'images/formation-gestion.webp';
    if(/emploi|employabil|insertion|cadre|cv|ats|linkedin/i.test(combined)) return 'images/formation-career.webp';
    if(/commerce|vente|prospection/i.test(combined)) return 'images/formation-vente.webp';
    if(/recrut|rh|harcèlement|cse|qvct|prévention|égalité/i.test(combined)) return 'images/formation-rh.webp';
    if(/projet|management|leadership|agile|transition/i.test(combined)) return 'images/formation-gestiondeprojet.webp';
    if(/ia/i.test(combined)) return 'images/formation-Ia.digi.webp';
    return 'images/formation-gestiondeprojet.webp';
  };

  const publicFor=(f)=>{
    if(/management|manager/i.test(f.family)) return 'Managers';
    if(/commerce|vente|prospection/i.test(f.family)) return 'Commerciaux';
    if(/rh|recrut|cse|qvct|prévention/i.test(f.family)) return 'Professionnels RH';
    return 'Tout public';
  };

  const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const mIndex={'janvier':0,'février':1,'mars':2,'avril':3,'mai':4,'juin':5,'juillet':6,'août':7,'septembre':8,'octobre':9,'novembre':10,'décembre':11};
  const shortMonths=['JAN','FÉV','MAR','AVR','MAI','JUIN','JUIL','AOÛT','SEP','OCT','NOV','DÉC'];

  const parseDateInfo=(str)=>{
    if(!str) return null;
    const clean = str.trim();
    const mRange = clean.match(/(?:du\s+)?(\d+)\s+au\s+(\d+)\s+([^\s]+)\s+(20\d{2})/i);
    if(mRange){
      const sDay = Number(mRange[1]), eDay = Number(mRange[2]);
      const mStr = mRange[3].toLowerCase();
      const yr = Number(mRange[4]);
      const mi = mIndex[mStr] ?? -1;
      return {
        startDay: sDay,
        endDay: eDay,
        displayDay: `${sDay}–${eDay}`,
        shortMonth: mi >= 0 ? shortMonths[mi] : '',
        monthName: mi >= 0 ? `${months[mi]} ${yr}` : '',
        monthNum: mi,
        year: yr,
        dateObj: mi >= 0 ? new Date(yr, mi, sDay) : null,
        endDateObj: mi >= 0 ? new Date(yr, mi, eDay) : null
      };
    }
    const mSingle = clean.match(/(\d+)\s+([^\s]+)\s+(20\d{2})/i);
    if(mSingle){
      const sDay = Number(mSingle[1]);
      const mStr = mSingle[2].toLowerCase();
      const yr = Number(mSingle[3]);
      const mi = mIndex[mStr] ?? -1;
      return {
        startDay: sDay,
        endDay: null,
        displayDay: String(sDay).padStart(2, '0'),
        shortMonth: mi >= 0 ? shortMonths[mi] : '',
        monthName: mi >= 0 ? `${months[mi]} ${yr}` : '',
        monthNum: mi,
        year: yr,
        dateObj: mi >= 0 ? new Date(yr, mi, sDay) : null,
        endDateObj: mi >= 0 ? new Date(yr, mi, sDay) : null
      };
    }
    return null;
  };

  const monthNumber=(date)=>{
    const info = parseDateInfo(date);
    return info ? info.monthNum : -1;
  };
  const monthName=(date)=>{
    const info = parseDateInfo(date);
    return info ? info.monthName : '';
  };
  const parseDate=(date)=>{
    const info = parseDateInfo(date);
    return info ? info.dateObj : null;
  };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const rawEvents=[];
  if(sessions2027.length){
    sessions2027.forEach(s=>{
      const dStr=s.frDate||s.start;
      const dInfo=parseDateInfo(dStr);
      const modeStr=s.modeDisplay||(s.location?`${s.mode} — ${s.location}`:s.mode);
      const isDist=/distanciel|en ligne/i.test(`${s.mode} ${s.location}`);
      const locLabel=/normandie/i.test(s.location||'')?'Normandie':(isDist?'France entière':(s.location||'France entière'));
      rawEvents.push({
        code:s.code,
        title:s.title,
        type:s.type||'Formation',
        niveau:s.niveau||'',
        family:s.theme||'IA et numérique',
        duration:s.duration||'7 h · 1 jour',
        price:s.cost||'Nous consulter',
        status:s.status||'Confirmée · Inscriptions ouvertes',
        programme_pdf:s.programme_pdf||pdfMap[s.code],
        conventionne:/dokelio/i.test(`${s.status} ${s.cost}`),
        date:dStr,
        displayDay:dInfo?dInfo.displayDay:'',
        startDay:dInfo?dInfo.startDay:1,
        endDay:dInfo?dInfo.endDay:null,
        shortMonth:dInfo?dInfo.shortMonth:'',
        year:dInfo?dInfo.year:2027,
        dateObj:dInfo?dInfo.dateObj:null,
        endDateObj:dInfo?dInfo.endDateObj:null,
        mode:modeStr,
        public:s.public||'Tout public',
        location:locLabel,
        month:dInfo?dInfo.monthName:monthName(dStr),
        monthNum:dInfo?dInfo.monthNum:monthNumber(dStr)
      });
    });
  }else{
    forms.forEach(f => (sessions[f.code] || []).forEach(pair => {
      const dInfo = parseDateInfo(pair[0]);
      rawEvents.push({
        code: f.code,
        title: f.title,
        type: f.type || 'Formation',
        family: f.family,
        duration: f.duration || '35 h - 5 jours',
        price: f.price || '700 € HT / participant',
        programme_pdf: f.programmePdf || pdfMap[f.code],
        conventionne: !!f.conventionne,
        date: pair[0],
        displayDay: dInfo ? dInfo.displayDay : '',
        startDay: dInfo ? dInfo.startDay : 1,
        endDay: dInfo ? dInfo.endDay : null,
        shortMonth: dInfo ? dInfo.shortMonth : '',
        year: dInfo ? dInfo.year : 2026,
        dateObj: dInfo ? dInfo.dateObj : null,
        endDateObj: dInfo ? dInfo.endDateObj : null,
        mode: pair[1],
        public: publicFor(f),
        location: pair[1].includes('Distanciel') ? 'France entière' : 'Normandie',
        month: dInfo ? dInfo.monthName : monthName(pair[0]),
        monthNum: dInfo ? dInfo.monthNum : monthNumber(pair[0])
      });
    }));
  }

  // Ne conserver comme ouvertes que les sessions non expirées
  const upcomingEvents = rawEvents.filter(x => !x.endDateObj || x.endDateObj >= todayStart);
  const events = upcomingEvents.length ? upcomingEvents : rawEvents;

  // Tri chronologique strict de toutes les sessions
  events.sort((a, b) => {
    const tA = a.dateObj ? a.dateObj.getTime() : 0;
    const tB = b.dateObj ? b.dateObj.getTime() : 0;
    return tA - tB;
  });

  const list=qs('#session-list');
  const listView = list, calView = qs('#calendar-view');
  const isV2Cards=Boolean(qs('.sp-f-shell')&&list);
  let visibleLimit=15;
  let BATCH_SIZE=isV2Cards?6:15;
  const MANUAL_BATCH_SIZE=15;
  const AUTO_SCROLL_CAP=12;
  let renderedCount=0;
  let filteredEvents=[];
  let activeChipGroup='all';
  let loadMoreContainer=null, loadMoreButton=null;
  let loaderEl=null, endMsgEl=null, batchStatusEl=null, sentinelEl=null, isLoadingMore=false;

  const extractShortPrice=(costStr)=>{
    const m=String(costStr||'').match(/([\d\s\u00a0]+€\s*HT)/i);
    return m ? m[1].replace(/\s+/g,' ').trim() : String(costStr||'Sur devis');
  };

  const makeV2Card=(x, animOffset)=>{
    const isDist=/distanciel|en ligne/i.test(x.mode);
    const progUrl=x.programme_pdf||pdfMap[x.code]||'#';
    const card=document.createElement('article');
    card.className='sp-f-card'+(animOffset>=0?' is-entering':'');
    if(animOffset>=0){
      card.style.animationDelay=`${Math.min(animOffset,5)*45}ms`;
    }
    const modeLabel=isDist?'Distanciel':(/normandie/i.test(x.location)?'Présentiel Normandie':'Présentiel');
    const shortPrice=extractShortPrice(x.price);
    const durationClean=String(x.duration||'7 h').replace(/\s*·\s*/g,' · ');
    const cardImg=imageForFamily(x.family,x.title);

    card.innerHTML=`
      <div>
        <div class="sp-f-card-media">
          <img src="${cardImg}" alt="" aria-hidden="true" loading="lazy" decoding="async">
          <div class="sp-f-card-scrim" aria-hidden="true"></div>
          <div class="sp-f-card-toptags">
            <span class="sp-f-code-tag">${x.code} · ${x.family}</span>
            <span class="sp-f-mode-tag ${isDist?'is-dist':'is-pres'}">${modeLabel}</span>
          </div>
          <div class="sp-f-card-date">${x.date} · ${durationClean}</div>
        </div>
        <div class="sp-f-card-body">
          <h3>${x.title}</h3>
          <div class="sp-f-card-meta">
            <span>${x.public}</span>
            ${x.conventionne?'<span class="sp-f-conv-pill">Dokelio IDF</span>':''}
          </div>
        </div>
      </div>
      <div class="sp-f-card-foot">
        <div class="sp-f-price-block">
          <div class="sp-f-price-val">${shortPrice}</div>
          <div class="sp-f-price-unit">par participant</div>
        </div>
        <div class="sp-f-card-actions">
          <a class="sp-f-btn-pdf" href="${progUrl}" target="_blank" rel="noopener">PDF</a>
          <a class="sp-f-btn-signup cal-signup" href="#inscription" data-code="${x.code}" data-date="${x.date}" data-mode="${x.mode}">S’inscrire</a>
        </div>
      </div>
    `;
    const signupBtn=qs('.cal-signup',card);
    if(signupBtn){
      signupBtn.addEventListener('click',e=>{e.preventDefault();fillQuick(signupBtn.dataset.code,signupBtn.dataset.date,signupBtn.dataset.mode);});
    }
    return card;
  };

  // Carrousel horizontal 5s « Prochains départs 2027 » (entre par la droite, attend 5s au centre, passe à gauche)
  const upcomingRail=qs('#spUpcomingRail'), upcomingDots=qs('#spUpcomingDots');
  if(upcomingRail&&events.length){
    const depItems=events.slice(0,Math.min(6,events.length));
    upcomingRail.innerHTML=depItems.map(x=>{
      const isDist=/distanciel|en ligne/i.test(x.mode);
      const modeShort=x.type==='Masterclass'?'Masterclass':(isDist?'Distanciel':(/normandie/i.test(x.location)?'Normandie':'Présentiel'));
      const shortPrice=extractShortPrice(x.price);
      return `
        <article class="sp-f-dep-card">
          <div>
            <div class="sp-f-dep-top">
              <span class="sp-f-dep-date">${x.date}</span>
              <span class="sp-f-dep-mode">${modeShort}</span>
            </div>
            <h3>${x.title} (${x.code})</h3>
            <div class="sp-f-dep-meta">${x.duration} · ${x.public}</div>
          </div>
          <div class="sp-f-dep-foot">
            <span class="sp-f-dep-price">${shortPrice}</span>
            <a class="sp-f-dep-cta cal-signup" href="#inscription" data-code="${x.code}" data-date="${x.date}" data-mode="${x.mode}">S’inscrire</a>
          </div>
          <div class="sp-f-dep-timer" aria-hidden="true"><span class="sp-f-dep-timer-fill"></span></div>
        </article>
      `;
    }).join('');

    const depCards=qsa('.sp-f-dep-card',upcomingRail);
    const totalDep=depCards.length;
    let depIdx=0, depTimer=null, depStart=Date.now(), depRemaining=5000, depPaused=false;
    const DEP_DURATION=5000;
    const stateClasses=['is-dep-active','is-dep-prev','is-dep-next','is-dep-off-left','is-dep-off-right','is-dep-hidden','is-dep-timer-run'];

    const dotBtns=[];
    if(upcomingDots){
      upcomingDots.innerHTML='';
      depItems.forEach((item,i)=>{
        const b=document.createElement('button');
        b.type='button';
        b.setAttribute('aria-label',`Voir le départ ${item.code}`);
        b.addEventListener('click',()=>goDep(i));
        upcomingDots.appendChild(b);
        dotBtns.push(b);
      });
    }

    const syncStageHeight=()=>{
      let maxH=196;
      depCards.forEach(c=>{maxH=Math.max(maxH,c.offsetHeight||0);});
      upcomingRail.style.height=(maxH+24)+'px';
    };

    const scheduleDep=(ms)=>{
      if(depTimer) window.clearTimeout(depTimer);
      if(depPaused||totalDep<2) return;
      depRemaining=typeof ms==='number'?Math.max(120,ms):DEP_DURATION;
      depStart=Date.now();
      depTimer=window.setTimeout(()=>goDep((depIdx+1)%totalDep),depRemaining);
    };

    const goDep=(next)=>{
      depIdx=((next%totalDep)+totalDep)%totalDep;
      depCards.forEach((card,i)=>{
        let diff=i-depIdx;
        if(diff>totalDep/2) diff-=totalDep;
        if(diff<-totalDep/2) diff+=totalDep;
        card.classList.remove(...stateClasses);
        if(diff===0) card.classList.add('is-dep-active');
        else if(diff===-1) card.classList.add('is-dep-prev');
        else if(diff===1) card.classList.add('is-dep-next');
        else if(diff===-2) card.classList.add('is-dep-off-left');
        else if(diff===2) card.classList.add('is-dep-off-right');
        else card.classList.add('is-dep-hidden');
      });
      void depCards[depIdx].offsetWidth;
      depCards[depIdx].classList.add('is-dep-timer-run');
      dotBtns.forEach((b,i)=>{
        b.classList.toggle('is-on',i===depIdx);
        b.setAttribute('aria-pressed',i===depIdx?'true':'false');
      });
      scheduleDep(DEP_DURATION);
    };

    depCards.forEach((card,i)=>{
      card.addEventListener('click',e=>{
        if(e.target&&e.target.closest('.cal-signup')) return;
        if(i!==depIdx){
          e.preventDefault();
          goDep(i);
        }
      });
    });

    qsa('.cal-signup',upcomingRail).forEach(btn=>{
      btn.addEventListener('click',e=>{e.preventDefault();fillQuick(btn.dataset.code,btn.dataset.date,btn.dataset.mode);});
    });

    const setPaused=(pause)=>{
      if(pause===depPaused) return;
      depPaused=pause;
      upcomingRail.classList.toggle('is-paused',pause);
      if(pause){
        const spent=Date.now()-depStart;
        depRemaining=Math.max(200,depRemaining-spent);
        if(depTimer) window.clearTimeout(depTimer);
      }else{
        scheduleDep(depRemaining);
      }
    };

    upcomingRail.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') setPaused(true);});
    upcomingRail.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch') setPaused(false);});

    let sx=0,sy=0;
    upcomingRail.addEventListener('touchstart',e=>{
      if(!e.touches||!e.touches[0]) return;
      sx=e.touches[0].clientX; sy=e.touches[0].clientY;
      setPaused(true);
    },{passive:true});
    upcomingRail.addEventListener('touchend',e=>{
      const t=e.changedTouches&&e.changedTouches[0];
      setPaused(false);
      if(!t) return;
      const dx=t.clientX-sx, dy=t.clientY-sy;
      if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)){
        goDep(dx<0?depIdx+1:depIdx-1);
      }
    },{passive:true});

    syncStageHeight();
    goDep(0);
    window.addEventListener('resize',syncStageHeight);
  }

  const makeRow=(x)=>{
    const dInfo = parseDateInfo(x.date);
    const day = dInfo ? dInfo.displayDay : (x.displayDay || '');
    const mon = dInfo ? dInfo.shortMonth : (x.shortMonth || '');
    const yr = dInfo ? dInfo.year : '';
    const row = document.createElement('article');
    row.className = 'calendar-row';
    row.dataset.category = x.family;
    row.dataset.public = x.public;
    row.dataset.mode = x.mode.includes('Distanciel') ? 'Distanciel' : 'Présentiel';
    row.dataset.location = x.location;
    row.dataset.month = x.month;
    row.dataset.funding = x.conventionne ? 'Conventionné' : 'À préciser';
    row.dataset.code = x.code;

    const isMultiDay = /35\s*h|5\s*jours/i.test(x.duration);
    const hoursRange = isMultiDay ? '09h00 – 17h00' : '09h00 – 17h30';
    const timeMeta = `${x.duration} · ${hoursRange}`;
    const convBadge = x.conventionne ? '<span class="badge-dokelio-row" style="background:#071b46;color:#ffffff;font-size:9px;font-weight:800;padding:3px 4px;border-radius:4px;margin-top:4px;display:block;text-align:center;line-height:1.2;"></span>' : '';
    const placesMeta = x.conventionne 
      ? '<strong style="color:#0a45a2;font-size:8px">Conventionné Dokelio IDF</strong>' 
      : 'Places disponibles';

    const progUrl = x.programme_pdf || pdfMap[x.code] || '#';
    const typeLabel = x.niveau ? `${x.type} · ${x.niveau}` : (x.type || 'Formation');
    const statusText = x.status ? `Statut : ${x.status}` : placesMeta;
    row.innerHTML = `<div class="datebox"><strong>${day}</strong><span>${mon}</span><small>${yr}</small><span class="status gold-status">${x.code}</span>${convBadge}</div><img class="cal-thumb" src="${imageForFamily(x.family, x.title)}" alt="" aria-hidden="true" loading="lazy" decoding="async"><div class="cal-info"><h3>${x.title}</h3><div class="family">${x.family} · ${typeLabel}</div><p>${x.price}</p><div class="meta"><span>Durée : ${x.duration}</span><span>${/distanciel|en ligne/i.test(x.mode) ? 'Distanciel' : 'Présentiel'}</span><span>Public : ${x.public}</span>${x.conventionne ? '<span style="color:#0a45a2;font-weight:700">Dokelio IDF</span>' : ''}</div></div><div class="cal-meta">Lieu : ${x.mode}<br>Horaires : ${timeMeta}<br>${statusText}</div><div class="cal-actions"><a class="m-btn light small" href="${progUrl}" target="_blank" rel="noopener">Programme (PDF)</a><a class="m-btn gold small cal-signup" href="#inscription" data-code="${x.code}" data-date="${x.date}" data-mode="${x.mode}">S’inscrire</a></div>`;
    return row;
  };

  const updateProgressUI=()=>{
    const total=filteredEvents.length;
    const shown=Math.min(renderedCount,total);
    const progText=qs('#spProgressText'), progFill=qs('#spProgressFill');
    if(progText){
      progText.textContent=total===0?'0 session trouvée':`${shown} sur ${total} session${total>1?'s':''} chargée${shown>1?'s':''}`;
    }
    if(progFill){
      progFill.style.width=(total>0?Math.round((shown/total)*100):0)+'%';
    }
    const isCalMode=calView&&!calView.hidden;
    const remaining=Math.max(0,total-shown);
    const allShown=remaining===0;
    if(loadMoreContainer){
      loadMoreContainer.hidden=isCalMode||total===0;
    }
    if(loadMoreButton){
      loadMoreButton.hidden=allShown||isCalMode;
      loadMoreButton.innerHTML=`<span>Charger plus</span> <small style="opacity:0.78;font-size:12px;">(${remaining} restante${remaining>1?'s':''})</small>`;
    }
    if(batchStatusEl){
      batchStatusEl.hidden=allShown||isCalMode;
      batchStatusEl.textContent=(shown<Math.min(AUTO_SCROLL_CAP,total))
        ? `Défilement automatique jusqu’à ${AUTO_SCROLL_CAP} sessions (${shown}/${total})`
        : `Cliquez sur le bouton ci-dessus pour afficher plus de formations (${shown}/${total})`;
    }
    if(endMsgEl){
      endMsgEl.hidden=!allShown||isCalMode||total===0;
      endMsgEl.innerHTML=`<span class="end-check" aria-hidden="true">✓</span> Toutes les sessions correspondantes sont chargées (${total})`;
    }
    if(sentinelEl){
      sentinelEl.hidden=shown>=Math.min(AUTO_SCROLL_CAP,total)||allShown||isCalMode||total===0;
    }
  };

  const appendNextV2Batch=(animateNew,stepSize)=>{
    if(!list||!isV2Cards) return;
    if(filteredEvents.length===0){
      list.innerHTML='<div class="sp-f-empty"><h3>Aucune session ne correspond à ces critères</h3><p>Essayez d’élargir votre recherche ou de réinitialiser les filtres actifs.</p><button type="button" class="sp-f-empty-btn" id="spEmptyReset">Voir toutes les sessions (73)</button></div>';
      qs('#spEmptyReset',list)?.addEventListener('click',()=>qs('#reset-filters')?.click());
      updateProgressUI();
      return;
    }
    const count=typeof stepSize==='number'?stepSize:BATCH_SIZE;
    const slice=filteredEvents.slice(renderedCount,renderedCount+count);
    const frag=document.createDocumentFragment();
    slice.forEach((ev,idx)=>{
      frag.appendChild(makeV2Card(ev,animateNew?idx:-1));
    });
    list.appendChild(frag);
    renderedCount+=slice.length;
    updateProgressUI();
  };

  const triggerLoadMoreV2=(stepSize)=>{
    if(!isV2Cards||isLoadingMore||renderedCount>=filteredEvents.length) return;
    const isCalMode=calView&&!calView.hidden;
    if(isCalMode) return;
    isLoadingMore=true;
    if(loadMoreButton) loadMoreButton.classList.add('is-loading');
    if(loaderEl) loaderEl.hidden=false;
    window.setTimeout(()=>{
      appendNextV2Batch(true,stepSize);
      if(loaderEl) loaderEl.hidden=true;
      if(loadMoreButton) loadMoreButton.classList.remove('is-loading');
      isLoadingMore=false;
    },240);
  };

  if(list){
    list.innerHTML='';
    if(!isV2Cards){
      events.forEach(e=>list.appendChild(makeRow(e)));
    }

    // ── Load-more container under list ──
    loadMoreContainer=document.createElement('div');
    loadMoreContainer.className='load-more-container';

    loaderEl=document.createElement('div');
    loaderEl.className='formations-loader';
    loaderEl.setAttribute('aria-live','polite');
    loaderEl.hidden=true;
    loaderEl.innerHTML='<div class="formations-spinner" aria-hidden="true"></div><span class="formations-loader-text">Chargement des formations suivantes…</span>';
    loadMoreContainer.appendChild(loaderEl);

    loadMoreButton=document.createElement('button');
    loadMoreButton.type='button';
    loadMoreButton.className='load-more-sessions';
    loadMoreButton.innerHTML='<span>Charger la suite</span>';
    loadMoreContainer.appendChild(loadMoreButton);

    if(isV2Cards){
      batchStatusEl=document.createElement('div');
      batchStatusEl.className='sp-f-batch-status';
      loadMoreContainer.appendChild(batchStatusEl);
    }

    endMsgEl=document.createElement('div');
    endMsgEl.className='formations-end-msg';
    endMsgEl.hidden=true;
    endMsgEl.innerHTML='<span class="end-check" aria-hidden="true">✓</span> Toutes les sessions sont affichées';
    loadMoreContainer.appendChild(endMsgEl);

    if(isV2Cards){
      sentinelEl=document.createElement('div');
      sentinelEl.className='sp-f-sentinel';
      sentinelEl.setAttribute('aria-hidden','true');
      list.insertAdjacentElement('afterend',sentinelEl);
      sentinelEl.insertAdjacentElement('afterend',loadMoreContainer);

      if('IntersectionObserver' in window){
        const batchObserver=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{
            if(entry.isIntersecting&&renderedCount>0&&renderedCount<Math.min(AUTO_SCROLL_CAP,filteredEvents.length)){
              triggerLoadMoreV2();
            }
          });
        },{rootMargin:'0px 0px 40px 0px',threshold:0});
        batchObserver.observe(sentinelEl);
      }
    }else{
      list.insertAdjacentElement('afterend',loadMoreContainer);
    }

    loadMoreButton.addEventListener('click',()=>{
      if(isV2Cards){
        triggerLoadMoreV2(MANUAL_BATCH_SIZE);
        return;
      }
      if(isLoadingMore) return;
      isLoadingMore=true;
      loadMoreButton.classList.add('is-loading');
      loaderEl.hidden=false;
      setTimeout(()=>{
        visibleLimit+=BATCH_SIZE;
        applyFilters();
        loaderEl.hidden=true;
        loadMoreButton.classList.remove('is-loading');
        isLoadingMore=false;
      },300);
    });
  }

  const selectOptions={
    '#filter-theme':['',...Array.from(new Set(events.map(e=>e.family)))],
    '#filter-public':['',...Array.from(new Set(events.map(e=>e.public)))],
    '#filter-mode':['','Présentiel','Distanciel'],
    '#filter-location':['',...Array.from(new Set(events.map(e=>e.location)))],
    '#filter-month':['',...Array.from(new Set(events.map(e=>e.month)))],
    '#filter-funding':['','À préciser','Conventionné','OPCO','France Travail','Entreprise','Financement personnel']
  };
  Object.entries(selectOptions).forEach(([sel,opts])=>{const el=qs(sel);if(!el)return; const first=el.options[0]; el.innerHTML=''; const ph=first?.textContent||'Filtrer'; const o0=document.createElement('option');o0.value='';o0.textContent=ph;el.appendChild(o0); opts.slice(1).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o);});});

  const domainGroups={
    ia:[
      'IA et numérique',
      'IA, emploi & insertion',
      'Entrepreneuriat, IA & commercial',
      'IA, développement & codage',
      'Data, IA & analyses métiers',
      'IA, productivité & bureautique',
      'Commerce, prospection & IA',
      'Ressources humaines & IA',
      'Recrutement & IA'
    ],
    rh:[
      'RH et management',
      'Prévention et inclusion',
      'Ressources humaines & IA',
      'Recrutement & IA',
      'Recrutement & onboarding',
      'RH, conformité & égalité',
      'QVCT, santé & prévention',
      'QVCT & transformation du travail',
      'CSE, prévention & conformité',
      'Prévention, harcèlement & conformité',
      'CSE, santé & prévention',
      'Prévention des risques professionnels'
    ],
    management:[
      'RH et management',
      'Management & leadership',
      'Management & coopération',
      'Transition numérique, méthodes Agiles et pilotage de projet'
    ],
    commerce:[
      'Commerce et entrepreneuriat',
      'Commerce, prospection & IA',
      'Commerce, vente & négociation',
      'Entrepreneuriat, IA & commercial'
    ],
    projet:[
      'Gestion de projet & changement',
      'Management & leadership',
      'Transition numérique, méthodes Agiles et pilotage de projet'
    ],
    emploi:[
      'Emploi et insertion',
      'Employabilité & insertion',
      'IA, emploi & insertion',
      'Employabilité & cadres',
      'Compétences & employabilité'
    ],
    entrepreneuriat:[
      'Commerce et entrepreneuriat',
      'Entrepreneuriat, IA & commercial'
    ],
    education:['Éducation & pédagogie'],
    public:['Administrations & secteur public'],
    international:['International']
  };
  const domainLabels={
    ia:'Intelligence Artificielle', rh:'Ressources Humaines', management:'Management & Leadership',
    commerce:'Commerce & Expérience Client', projet:'Gestion de Projet',
    emploi:'Employabilité & Recrutement', entrepreneuriat:'Entrepreneuriat & Business',
    education:'Éducation & Pédagogie', public:'Administrations & Secteur Public',
    international:'International'
  };
  const urlParams=new URLSearchParams(location.search);
  let activeDomain=(urlParams.get('domaine')||'').toLowerCase();
  if(activeDomain && !['ia','rh','commerce','prevention','emploi'].includes(activeDomain)){
    if(activeDomain==='management') activeDomain='rh';
    if(activeDomain==='entrepreneuriat') activeDomain='commerce';
  }
  const matchesChipGroup=(x,grp)=>{
    if(!grp||grp==='all') return true;
    const fam=(x.family||'').toLowerCase();
    if(grp==='ia') return /\bia\b|data|numérique|pédagogie/.test(fam);
    if(grp==='rh') return /rh|management/.test(fam);
    if(grp==='commerce') return /commerce|entrepreneuriat|vente/.test(fam);
    if(grp==='prevention') return /prévention|cse|qvct|inclusion/.test(fam);
    if(grp==='emploi') return /emploi|insertion|employabilité/.test(fam);
    return true;
  };
  const getMatchingEvents=()=>{
    const search=(qs('#filter-search')?.value||'').trim().toLowerCase();
    const theme=qs('#filter-theme')?.value||'', pub=qs('#filter-public')?.value||'', mode=qs('#filter-mode')?.value||'', loc=qs('#filter-location')?.value||'', month=qs('#filter-month')?.value||'', funding=qs('#filter-funding')?.value||'';
    const professionalContext=['professionnels','entreprise','entreprises'].includes((urlParams.get('public')||'').toLowerCase());
    const domainThemes=domainGroups[activeDomain]||[];
    return events.filter(x=>{
      const xMode=x.mode.includes('Distanciel')?'Distanciel':'Présentiel';
      const xFunding=x.conventionne?'Conventionné':'À préciser';
      const haystack=`${x.code} ${x.title} ${x.family} ${x.public} ${x.mode} ${x.location} ${x.price} ${x.date}`.toLowerCase();
      const okDomain=!domainThemes.length||domainThemes.includes(x.family);
      const okContext=!professionalContext||x.public!=='Tout public';
      const okChip=!isV2Cards||matchesChipGroup(x,activeChipGroup);
      return okDomain && okContext && okChip && (!search||haystack.includes(search)) && (!theme||x.family===theme) && (!pub||x.public===pub) && (!mode||xMode===mode) && (!loc||x.location===loc) && (!month||x.month===month) && (!funding||xFunding===funding);
    });
  };
  const applyFilters=()=>{
    const isCalMode = calView && !calView.hidden;
    if(isV2Cards){
      filteredEvents=getMatchingEvents();
      if(list){
        list.innerHTML='';
        renderedCount=0;
        appendNextV2Batch(false);
      }
      if(isCalMode){ renderRealCalendar(); }
      return;
    }
    const search=(qs('#filter-search')?.value||'').trim().toLowerCase();
    const theme=qs('#filter-theme')?.value||'', pub=qs('#filter-public')?.value||'', mode=qs('#filter-mode')?.value||'', loc=qs('#filter-location')?.value||'', month=qs('#filter-month')?.value||'', funding=qs('#filter-funding')?.value||'';
    const professionalContext=['professionnels','entreprise','entreprises'].includes((urlParams.get('public')||'').toLowerCase());
    const domainThemes=domainGroups[activeDomain]||[];
    const matchingRows=[];
    qsa('.calendar-row').forEach(r=>{
      const txt=r.innerText.toLowerCase();
      const okDomain=!domainThemes.length || domainThemes.includes(r.dataset.category);
      const okContext=!professionalContext || r.dataset.public!=='Tout public';
      const matches=okDomain && okContext && (!search||txt.includes(search)) && (!theme||r.dataset.category===theme) && (!pub||r.dataset.public===pub) && (!mode||r.dataset.mode===mode) && (!loc||r.dataset.location===loc) && (!month||r.dataset.month===month) && (!funding||r.dataset.funding===funding);
      r.dataset.filterMatch=matches?'true':'false';
      if(matches)matchingRows.push(r);
    });
    qsa('.calendar-row').forEach(r=>{
      const idx=matchingRows.indexOf(r);
      const wasHidden=r.hidden;
      r.hidden=r.dataset.filterMatch!=='true'||idx>=visibleLimit;
      if(wasHidden && !r.hidden && idx>=BATCH_SIZE){
        r.classList.remove('fade-in-up');
        void r.offsetWidth;
        r.classList.add('fade-in-up');
      }
    });
    const remaining = matchingRows.length - visibleLimit;
    const allShown = remaining <= 0;

    if(loadMoreContainer){
      loadMoreContainer.hidden = isCalMode || matchingRows.length === 0;
    }
    if(loadMoreButton){
      loadMoreButton.hidden = allShown || isCalMode;
      const nextBatch = Math.min(BATCH_SIZE, remaining);
      loadMoreButton.innerHTML = `<span>Afficher les ${nextBatch} sessions suivantes</span> <small style="opacity:0.8;font-size:11px;">(${remaining} restante${remaining>1?'s':''})</small>`;
    }
    if(endMsgEl){
      endMsgEl.hidden = !allShown || isCalMode || matchingRows.length === 0;
      endMsgEl.innerHTML = `<span class="end-check" aria-hidden="true">✓</span> Toutes les sessions sont affichées (${matchingRows.length} au planning)`;
    }
    const label=qs('#active-domain-label');
    if(label){
      label.hidden=!activeDomain||!domainLabels[activeDomain];
      if(domainLabels[activeDomain]) label.textContent='Domaine actif : '+domainLabels[activeDomain];
    }
    if(isCalMode){ renderRealCalendar(); }
  };
  ['#filter-search','#filter-theme','#filter-public','#filter-mode','#filter-location','#filter-month','#filter-funding'].forEach(s=>qs(s)?.addEventListener('input',()=>{
    visibleLimit=BATCH_SIZE;
    if(s==='#filter-mode'){
      const v=qs('#filter-mode')?.value||'';
      qsa('[data-mode-pill]').forEach(b=>b.classList.toggle('is-active',b.dataset.modePill===v));
    }
    applyFilters();
  }));
  // Pilules rapides V2 (Format + Thématiques + Filtres avancés)
  qsa('[data-mode-pill]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const val=btn.dataset.modePill||'';
      const selMode=qs('#filter-mode');
      if(selMode) selMode.value=val;
      qsa('[data-mode-pill]').forEach(b=>b.classList.toggle('is-active',b===btn));
      applyFilters();
    });
  });
  qsa('[data-theme-pill]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      activeChipGroup=btn.dataset.themePill||'all';
      activeDomain='';
      const selTheme=qs('#filter-theme');
      if(selTheme) selTheme.value='';
      qsa('[data-theme-pill]').forEach(b=>b.classList.toggle('is-active',b===btn));
      applyFilters();
    });
  });
  const advToggle=qs('#spAdvToggle'), advPanel=qs('#spAdvFilters');
  if(advToggle&&advPanel){
    advToggle.addEventListener('click',()=>{
      const nextOpen=advPanel.hidden;
      advPanel.hidden=!nextOpen;
      advToggle.setAttribute('aria-expanded',String(nextOpen));
    });
  }
  qs('#reset-filters')?.addEventListener('click',()=>{
    ['#filter-search','#filter-theme','#filter-public','#filter-mode','#filter-location','#filter-month','#filter-funding'].forEach(s=>{const e=qs(s);if(e)e.value='';});
    activeDomain='';
    activeChipGroup='all';
    qsa('[data-mode-pill]').forEach(b=>b.classList.toggle('is-active',(b.dataset.modePill||'')===''));
    qsa('[data-theme-pill]').forEach(b=>b.classList.toggle('is-active',(b.dataset.themePill||'')==='all'));
    visibleLimit=BATCH_SIZE;
    const u=new URL(location.href); u.search=''; history.replaceState({},'',u);
    applyFilters();
  });

  const quick=qs('#inscription');
  const quickCard=quick?.closest('.quick-card');
  let signupModal=null, selectedSession=null;
  const isFinePointer=()=>typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const setChipSelection=(groupEl, value)=>{
    if(!groupEl) return;
    const hiddenInput=qs('#'+groupEl.dataset.spChips, quick);
    const chips=qsa('.sp-bs-chip', groupEl);
    let matched=false;
    chips.forEach(c=>{
      const hit=c.dataset.val===value;
      c.classList.toggle('is-selected', hit);
      c.setAttribute('aria-pressed', String(hit));
      if(hit) matched=true;
    });
    if(!matched && chips[0]){
      chips[0].classList.add('is-selected');
      chips[0].setAttribute('aria-pressed', 'true');
      if(hiddenInput) hiddenInput.value=chips[0].dataset.val||'';
      return;
    }
    if(hiddenInput && value) hiddenInput.value=value;
  };

  if(quick&&quickCard){
    signupModal=document.createElement('div');
    signupModal.className='sp-bs-modal';
    signupModal.hidden=true;
    signupModal.setAttribute('aria-hidden','true');
    signupModal.innerHTML=
      '<div class="sp-bs-backdrop" data-signup-close></div>'+
      '<div class="sp-bs-sheet" role="dialog" aria-modal="true" aria-labelledby="formation-signup-title">'+
        '<div class="sp-bs-head">'+
          '<div class="sp-bs-grabber" aria-hidden="true"></div>'+
          '<div class="sp-bs-head-row">'+
            '<div>'+
              '<span class="sp-bs-kicker">Préinscription · Réponse sous 24h</span>'+
              '<h2 id="formation-signup-title">S’inscrire à cette session</h2>'+
            '</div>'+
            '<button class="sp-bs-close" type="button" aria-label="Fermer" data-signup-close>&times;</button>'+
          '</div>'+
          '<div class="sp-bs-session-card" aria-live="polite">'+
            '<div class="sp-bs-session-info"><strong id="sp-bs-title">Session de formation</strong><span id="sp-bs-meta">Date et format à confirmer</span></div>'+
            '<button type="button" class="sp-bs-change" id="spBsChange" aria-expanded="false" aria-controls="sp-bs-select-wrap">Changer</button>'+
          '</div>'+
        '</div>'+
      '</div>';
    document.body.appendChild(signupModal);
    const signupSheet=qs('.sp-bs-sheet',signupModal);
    if(signupSheet){
      signupSheet.appendChild(quick);
      quickCard.remove();
    }
    const closeSignup=()=>{
      signupModal.hidden=true;
      signupModal.setAttribute('aria-hidden','true');
      document.body.classList.remove('signup-modal-open');
    };
    signupModal.querySelectorAll('[data-signup-close]').forEach(control=>control.addEventListener('click',closeSignup));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&signupModal&&!signupModal.hidden)closeSignup();});

    // Pilules tactiles Statut & Financement synchronisées avec champs cachés
    qsa('[data-sp-chips]', quick).forEach(group=>{
      qsa('.sp-bs-chip', group).forEach(btn=>{
        btn.addEventListener('click',()=>{
          setChipSelection(group, btn.dataset.val||'');
        });
      });
    });

    // Bouton "Changer" pour déplier le sélecteur uniquement si l'utilisateur change de session
    const changeBtn=qs('#spBsChange', signupModal);
    const selectWrap=qs('#sp-bs-select-wrap', quick);
    const selForm=qs('#quick-formation', quick);
    if(changeBtn && selectWrap){
      changeBtn.addEventListener('click',()=>{
        const willShow=selectWrap.hidden;
        selectWrap.hidden=!willShow;
        changeBtn.setAttribute('aria-expanded', String(willShow));
      });
    }
    if(selForm){
      selForm.addEventListener('change',()=>{
        const chosenOpt=selForm.options[selForm.selectedIndex];
        const chosenCode=selForm.value;
        const optDate=chosenOpt?.dataset?.date||'';
        const optMode=chosenOpt?.dataset?.mode||'';
        const matchEv=events.find(ev=>ev.code===chosenCode && (!optDate || ev.date===optDate)) || forms.find(f=>f.code===chosenCode);
        const titleEl=qs('#sp-bs-title', signupModal);
        const metaEl=qs('#sp-bs-meta', signupModal);
        const dateIn=qs('input[name="session_date"]', quick);
        const modeIn=qs('input[name="modalite"]', quick);
        if(matchEv){
          if(titleEl) titleEl.textContent=`${matchEv.code} · ${matchEv.title}`;
          const dStr=optDate||matchEv.date||'Date à confirmer';
          const mStr=optMode||matchEv.mode||'Distanciel ou présentiel';
          const pStr=matchEv.price?` · ${matchEv.price}`:'';
          if(metaEl) metaEl.textContent=`${dStr} · ${mStr}${pStr}`;
          if(dateIn) dateIn.value=dStr;
          if(modeIn) modeIn.value=mStr;
        }
        if(selectWrap && changeBtn){
          selectWrap.hidden=true;
          changeBtn.setAttribute('aria-expanded','false');
        }
      });
    }

    // Toggle note / besoin facultatif
    const noteToggle=qs('#spBsNoteToggle', quick);
    const noteWrap=qs('#sp-bs-note-wrap', quick);
    if(noteToggle && noteWrap){
      noteToggle.addEventListener('click',()=>{
        const open=noteWrap.hidden;
        noteWrap.hidden=!open;
        noteToggle.setAttribute('aria-expanded', String(open));
      });
    }

    // Garder les puces synchronisées après form.reset()
    quick.addEventListener('reset',()=>{
      setTimeout(()=>{
        setChipSelection(qs('[data-sp-chips="sp-bs-profil-val"]', quick), 'Salarié(e)');
        setChipSelection(qs('[data-sp-chips="sp-bs-fin-val"]', quick), 'OPCO');
      }, 0);
    });
  }

  const openSignup=()=>{
    if(!signupModal)return;
    signupModal.hidden=false;
    signupModal.setAttribute('aria-hidden','false');
    document.body.classList.add('signup-modal-open');
    const bodyEl=qs('.sp-bs-body', signupModal);
    if(bodyEl) bodyEl.scrollTop=0;
    if(isFinePointer()){
      qs('input[name="prenom"]', quick)?.focus();
    }
  };
  const populateQuickSelect=(sel, targetCode, targetDate)=>{
    if(!sel) return;
    if(!sel.options.length){
      const srcList=events.length ? events : forms;
      srcList.forEach(item=>{
        const o=document.createElement('option');
        o.value=item.code;
        o.dataset.date=item.date||'';
        o.dataset.mode=item.mode||'';
        o.textContent=item.date ? `${item.code} · ${item.title} (${item.date})` : `${item.code} · ${item.title}`;
        sel.appendChild(o);
      });
    }
    const opts=Array.from(sel.options);
    const exact=opts.find(o=>o.value===targetCode && (!targetDate || o.dataset.date===targetDate)) || opts.find(o=>o.value===targetCode);
    if(exact) sel.selectedIndex=opts.indexOf(exact);
    else if(targetCode) sel.value=targetCode;
  };
  function fillQuick(code,date,mode){
    if(!quick)return;
    const evMatch=events.find(ev=>ev.code===code && (!date || ev.date===date)) || forms.find(f=>f.code===code);
    selectedSession={code,date:date||evMatch?.date||'',mode:mode||evMatch?.mode||'',title:evMatch?.title||code,price:evMatch?.price||'',duration:evMatch?.duration||''};
    const sel=qs('#quick-formation',quick);
    populateQuickSelect(sel, code, selectedSession.date);
    const selectWrap=qs('#sp-bs-select-wrap', quick);
    const changeBtn=qs('#spBsChange', signupModal);
    if(selectWrap) selectWrap.hidden=true;
    if(changeBtn) changeBtn.setAttribute('aria-expanded','false');
    const dateInput=qs('input[name="session_date"]',quick), modeInput=qs('input[name="modalite"]',quick);
    if(dateInput)dateInput.value=selectedSession.date;
    if(modeInput)modeInput.value=selectedSession.mode;
    const titleEl=qs('#sp-bs-title', signupModal);
    const metaEl=qs('#sp-bs-meta', signupModal);
    if(titleEl) titleEl.textContent=`${selectedSession.code} · ${selectedSession.title}`;
    if(metaEl){
      const metaParts=[selectedSession.date||'Date à confirmer', selectedSession.mode||'Format à confirmer', selectedSession.price||''].filter(Boolean);
      metaEl.textContent=metaParts.join(' · ');
    }
    openSignup();
  }
  qsa('.cal-signup').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();fillQuick(a.dataset.code,a.dataset.date,a.dataset.mode);}));
  if(quick){
    const sel=qs('#quick-formation',quick);
    populateQuickSelect(sel, '', '');
  }
  const params=new URLSearchParams(location.search); if(params.get('formation')&&quick)setTimeout(()=>fillQuick(params.get('formation').toUpperCase(),params.get('date')||'',params.get('modalite')||''),30);
  setTimeout(()=>applyFilters(),40);

    // =========================================================
  // VRAI CALENDRIER MENSUEL INTERACTIF & STYLISÉ
  // =========================================================

  const CAL_MONTHS = [];
  const seenCalMonths = new Set();
  events.forEach(x => {
    if (x.monthNum >= 0 && x.year) {
      const key = `${x.year}-${x.monthNum}`;
      if (!seenCalMonths.has(key)) {
        seenCalMonths.add(key);
        const cap = months[x.monthNum].charAt(0).toUpperCase() + months[x.monthNum].slice(1);
        CAL_MONTHS.push({ year: x.year, monthIdx: x.monthNum, label: `${cap} ${x.year}` });
      }
    }
  });
  if (!CAL_MONTHS.length) {
    CAL_MONTHS.push({ year: todayStart.getFullYear(), monthIdx: todayStart.getMonth(), label: `${months[todayStart.getMonth()].charAt(0).toUpperCase() + months[todayStart.getMonth()].slice(1)} ${todayStart.getFullYear()}` });
  }

  let currentCalMonthIndex = 0; // Premier mois à venir par défaut
  let selectedCalDay = null; // Aucun jour filtré par défaut (vue mensuelle)

  const getPillClass = (family) => {
    if(/ia|data|codage|bureautique/i.test(family)) return 'cal-pill-ia';
    if(/commerce|vente|prospection/i.test(family)) return 'cal-pill-commerce';
    if(/rh|recrut|harcèlement|cse|qvct|égalité/i.test(family)) return 'cal-pill-rh';
    if(/projet|management|leadership|agile/i.test(family)) return 'cal-pill-management';
    if(/emploi|insertion|cadre/i.test(family)) return 'cal-pill-emploi';
    return '';
  };

  const getMonthMatrix = (year, monthIdx) => {
    const firstDate = new Date(year, monthIdx, 1);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const startDayOfWeek = (firstDate.getDay() + 6) % 7; // 0=Lun, 6=Dim
    const prevMonthDays = new Date(year, monthIdx, 0).getDate();
    const cells = [];

    // Jours du mois précédent
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      cells.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        isWeekend: false
      });
    }

    // Jours du mois courant
    for (let d = 1; d <= daysInMonth; d++) {
      const dayOfWeek = (startDayOfWeek + d - 1) % 7;
      cells.push({
        day: d,
        isCurrentMonth: true,
        isWeekend: dayOfWeek === 5 || dayOfWeek === 6
      });
    }

    // Jours du mois suivant pour compléter la grille (35 ou 42 cellules)
    const totalCells = cells.length <= 35 ? 35 : 42;
    const remaining = totalCells - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        day: d,
        isCurrentMonth: false,
        isWeekend: false
      });
    }

    return cells;
  };

  function renderRealCalendar() {
    if(!calView) return;

    // Synchroniser avec le filtre mois si l'utilisateur l'a sélectionné dans la barre d'outils
    const filterMonthVal = qs('#filter-month')?.value || '';
    if (filterMonthVal) {
      const foundIdx = CAL_MONTHS.findIndex(m => m.label.toLowerCase() === filterMonthVal.toLowerCase());
      if (foundIdx >= 0 && foundIdx !== currentCalMonthIndex) {
        currentCalMonthIndex = foundIdx;
        selectedCalDay = null;
      }
    }

    const curMonth = CAL_MONTHS[currentCalMonthIndex];

    // Sessions correspondant aux filtres actifs (sans dépendre du DOM paginé)
    const activeSessions = getMatchingEvents();

    // Sessions du mois en cours d'affichage
    const monthSessions = activeSessions.filter(x => x.year === curMonth.year && x.monthNum === curMonth.monthIdx);

    // Déterminer les sessions à afficher dans la barre latérale
    let displayedSessions = monthSessions;
    if (selectedCalDay !== null) {
      displayedSessions = monthSessions.filter(x => {
        const end = x.endDay ? Number(x.endDay) : Number(x.startDay);
        const start = Number(x.startDay);
        return selectedCalDay >= start && selectedCalDay <= end;
      });
    }

    // Construire le HTML complet du vrai calendrier
    const cells = getMonthMatrix(curMonth.year, curMonth.monthIdx);

    let html = `
      <div class="cal-nav-bar">
        <div class="cal-nav-controls">
          <button type="button" class="cal-nav-btn" id="cal-prev-btn" aria-label="Mois précédent" ${currentCalMonthIndex === 0 ? 'disabled' : ''}>&lsaquo;</button>
          <div class="cal-month-title-wrap">
            <select class="cal-month-select" id="cal-month-picker" aria-label="Sélectionner le mois">
              ${CAL_MONTHS.map((m, idx) => `<option value="${idx}" ${idx === currentCalMonthIndex ? 'selected' : ''}>${m.label}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="cal-nav-btn" id="cal-next-btn" aria-label="Mois suivant" ${currentCalMonthIndex === CAL_MONTHS.length - 1 ? 'disabled' : ''}>&rsaquo;</button>
        </div>
        <div class="cal-nav-badge">
          <span class="cal-nav-badge-dot"></span>
          <span>${monthSessions.length} session${monthSessions.length > 1 ? 's' : ''} au planning</span>
        </div>
      </div>

      <div class="cal-layout">
        <!-- Grille calendaire 7 jours -->
        <div class="cal-grid-wrapper">
          <div class="cal-weekdays">
            <div class="cal-weekday">Lun</div>
            <div class="cal-weekday">Mar</div>
            <div class="cal-weekday">Mer</div>
            <div class="cal-weekday">Jeu</div>
            <div class="cal-weekday">Ven</div>
            <div class="cal-weekday is-weekend">Sam</div>
            <div class="cal-weekday is-weekend">Dim</div>
          </div>
          <div class="cal-days-matrix">
    `;

    cells.forEach(cell => {
      if (!cell.isCurrentMonth) {
        html += `
          <div class="cal-cell is-other-month">
            <div class="cal-cell-header"><span class="cal-cell-num">${cell.day}</span></div>
          </div>
        `;
        return;
      }

      // Sessions couvrant ce jour
      const daySessions = monthSessions.filter(x => {
        const start = Number(x.startDay);
        const end = x.endDay ? Number(x.endDay) : start;
        return cell.day >= start && cell.day <= end;
      });

      const hasSess = daySessions.length > 0;
      const isSel = selectedCalDay === cell.day;
      const cellClasses = [
        'cal-cell',
        cell.isWeekend ? 'is-weekend' : '',
        hasSess ? 'has-session' : '',
        isSel ? 'is-selected' : ''
      ].filter(Boolean).join(' ');

      html += `
        <div class="${cellClasses}" data-day="${cell.day}" role="${hasSess ? 'button' : 'gridcell'}" tabindex="${hasSess ? '0' : '-1'}" title="${hasSess ? daySessions.map(s => s.title).join(' | ') : ''}">
          <div class="cal-cell-header">
            <span class="cal-cell-num">${cell.day}</span>
            ${daySessions.length > 1 ? `<span class="cal-session-dot-count">${daySessions.length}</span>` : ''}
          </div>
          <div class="cal-cell-events">
            ${daySessions.slice(0, 3).map(s => `
              <div class="cal-pill ${getPillClass(s.family)}" data-code="${s.code}" data-date="${s.date}" data-mode="${s.mode}" title="${s.code} · ${s.title} (${s.date})">
                <span style="font-weight:900;flex-shrink:0;">${s.code}</span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.title}</span>
              </div>
            `).join('')}
            ${daySessions.length > 3 ? `<div class="cal-pill-more">+${daySessions.length - 3} autre${daySessions.length - 3 > 1 ? 's' : ''}</div>` : ''}
          </div>
        </div>
      `;
    });

    html += `
          </div>
        </div>

        <!-- Panneau latéral : Détails et inscription -->
        <aside class="cal-sidebar" aria-label="Sessions disponibles">
          <div class="cal-sidebar-head">
            <h4 class="cal-sidebar-title">
              ${selectedCalDay !== null 
                ? `Sessions du ${selectedCalDay} ${curMonth.label}` 
                : `Sessions de ${curMonth.label} (${monthSessions.length})`}
            </h4>
            ${selectedCalDay !== null ? `<button type="button" class="cal-reset-day-btn" id="cal-view-all-month">Voir tout le mois</button>` : ''}
          </div>

          <div class="cal-sidebar-cards">
            ${displayedSessions.length === 0 ? `
              <div class="cal-empty-state">
                <p><strong>Aucune session programmée à cette date</strong></p>
                <p style="margin-top: 6px; color: #64748b;">Sélectionnez une date numérotée dans le calendrier ou cliquez sur « Voir tout le mois » pour consulter les sessions disponibles.</p>
              </div>
            ` : displayedSessions.map(s => {
              const convBadge = s.conventionne ? '<span class="cal-detail-badge-conv">Conventionné Dokelio IDF</span>' : '';
              return `
                <article class="cal-detail-card">
                  <div class="cal-detail-date-badge">
                    ${s.date}
                  </div>
                  <h5 class="cal-detail-title">${s.title}</h5>
                  <div class="cal-detail-family">${s.code} · ${s.family}</div>
                  <div class="cal-detail-meta">
                    <span>Durée : ${s.duration}</span>
                    <span>·</span>
                    <span>Format : ${s.mode.includes('Distanciel') ? 'Distanciel' : 'Présentiel'}</span>
                    ${convBadge}
                  </div>
                  <div class="cal-detail-price">
                    ${s.price}
                  </div>
                  <div class="cal-detail-actions">
                    <a class="m-btn gold small cal-signup" href="#inscription" data-code="${s.code}" data-date="${s.date}" data-mode="${s.mode}">S’inscrire</a>
                    <a class="m-btn light small" href="${s.programme_pdf || pdfMap[s.code]}" target="_blank" rel="noopener">PDF</a>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </aside>
      </div>
    `;

    calView.innerHTML = html;

    // Attacher les événements du calendrier
    qs('#cal-prev-btn', calView)?.addEventListener('click', () => {
      if (currentCalMonthIndex > 0) {
        currentCalMonthIndex--;
        selectedCalDay = null;
        renderRealCalendar();
      }
    });

    qs('#cal-next-btn', calView)?.addEventListener('click', () => {
      if (currentCalMonthIndex < CAL_MONTHS.length - 1) {
        currentCalMonthIndex++;
        selectedCalDay = null;
        renderRealCalendar();
      }
    });

    qs('#cal-month-picker', calView)?.addEventListener('change', (e) => {
      currentCalMonthIndex = Number(e.target.value);
      selectedCalDay = null;
      renderRealCalendar();
    });

    qs('#cal-view-all-month', calView)?.addEventListener('click', () => {
      selectedCalDay = null;
      renderRealCalendar();
    });

    // Clic sur les jours ayant des sessions
    qsa('.cal-cell.has-session', calView).forEach(cell => {
      cell.addEventListener('click', () => {
        const day = Number(cell.dataset.day);
        selectedCalDay = (selectedCalDay === day) ? null : day;
        renderRealCalendar();
      });
    });

    // Clic direct sur une pastille de session
    qsa('.cal-pill[data-code]', calView).forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        fillQuick(pill.dataset.code, pill.dataset.date, pill.dataset.mode);
      });
    });

    // Clic sur les boutons S'inscrire du calendrier
    qsa('.cal-signup', calView).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        fillQuick(btn.dataset.code, btn.dataset.date, btn.dataset.mode);
      });
    });
  }

  // Bascule garantie entre Vue Liste et Vrai Calendrier
  const showView = (which) => {
    const listBtn = qs('#view-list'), calBtn = qs('#view-calendar');
    const isCal = which === 'calendar';

    if (listView) {
      listView.hidden = isCal;
      listView.style.display = isCal ? 'none' : '';
    }
    if (calView) {
      calView.hidden = !isCal;
      calView.style.display = isCal ? 'block' : 'none';
    }
    if (loadMoreContainer) {
      const matchCount = isV2Cards ? filteredEvents.length : qsa('.calendar-row[data-filter-match="true"]').length;
      loadMoreContainer.hidden = isCal || (matchCount === 0);
      loadMoreContainer.style.display = isCal ? 'none' : '';
    }

    listBtn?.classList.toggle('active', !isCal);
    calBtn?.classList.toggle('active', isCal);

    if (isCal) {
      renderRealCalendar();
    } else if (isV2Cards) {
      updateProgressUI();
    } else {
      applyFilters();
    }
  };

  qs('#view-list')?.addEventListener('click', () => showView('list'));
  qs('#view-calendar')?.addEventListener('click', () => showView('calendar'));


  // Preserve published session badge label per item (code or status).

  const revealItems=qsa(isV2Cards?'.rh-hero-copy > *, .below-three > *, .docs-box, .question-box':'.rh-hero-copy > *, .calendar-filters, .calendar-toolbar, .calendar-row, .load-more-sessions, .below-three > *, .docs-box, .question-box');
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
    revealItems.forEach((item,index)=>{item.classList.add('formation-reveal');item.style.setProperty('--reveal-delay',`${Math.min(index%6,5)*70}ms`);});
    const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -40px'});
    revealItems.forEach(item=>revealObserver.observe(item));
  }

  const partnerCarousel=qs('.partner-ecosystem-carousel');
  const partnerTrack=qs('.partner-ecosystem-grid',partnerCarousel);
  if(partnerTrack){
    Array.from(partnerTrack.children).forEach(card=>{
      const clone=card.cloneNode(true);
      clone.setAttribute('aria-hidden','true');
      clone.querySelectorAll('a,button').forEach(control=>{control.tabIndex=-1;});
      partnerTrack.appendChild(clone);
    });
  }

  const catalogueCarousel=qs('.catalogue-carousel');
  const catalogueTrack=qs('.cat-grid',catalogueCarousel);
  if(catalogueTrack){
    const catalogueCards=Array.from(catalogueTrack.children);
    catalogueCards.forEach(card=>{
      const clone=card.cloneNode(true);
      clone.classList.add('catalogue-carousel-clone');
      clone.setAttribute('aria-hidden','true');
      clone.querySelectorAll('a,button').forEach(control=>{control.tabIndex=-1;});
      catalogueTrack.appendChild(clone);
    });
    const mobileCatalogue=window.matchMedia('(max-width: 600px)');
    let catalogueIndex=0;
    let catalogueTimer;
    const catalogueDots=document.createElement('div');
    catalogueDots.className='catalogue-dots';
    catalogueDots.setAttribute('aria-label','Navigation des catalogues');
    catalogueCards.forEach((card,index)=>{
      const dot=document.createElement('button');
      dot.type='button';
      dot.className='catalogue-dot';
      dot.setAttribute('aria-label',`Afficher le catalogue ${index+1}`);
      dot.addEventListener('click',()=>{catalogueIndex=index;showMobileCatalogue();startMobileCatalogue();});
      catalogueDots.appendChild(dot);
    });
    catalogueCarousel.appendChild(catalogueDots);
    const catalogueToggle=document.createElement('button');
    catalogueToggle.type='button';
    catalogueToggle.className='catalogue-toggle';
    catalogueToggle.setAttribute('aria-label','Mettre en pause le défilement');
    catalogueToggle.textContent='||';
    catalogueCarousel.appendChild(catalogueToggle);
    let cataloguePaused=false;
    const showMobileCatalogue=()=>{
      if(!mobileCatalogue.matches)return;
      catalogueCards.forEach((card,index)=>card.classList.toggle('is-mobile-active',index===catalogueIndex));
      catalogueDots.querySelectorAll('.catalogue-dot').forEach((dot,index)=>{
        dot.classList.toggle('is-active',index===catalogueIndex);
        dot.setAttribute('aria-current',index===catalogueIndex?'true':'false');
      });
    };
    const startMobileCatalogue=()=>{
      clearInterval(catalogueTimer);
      showMobileCatalogue();
      if(cataloguePaused||!mobileCatalogue.matches||catalogueCards.length<2)return;
      catalogueTimer=setInterval(()=>{catalogueIndex=(catalogueIndex+1)%catalogueCards.length;showMobileCatalogue();},3000);
    };
    catalogueToggle.addEventListener('click',()=>{
      cataloguePaused=!cataloguePaused;
      catalogueToggle.textContent=cataloguePaused?'>':'||';
      catalogueToggle.setAttribute('aria-label',cataloguePaused?'Relancer le défilement':'Mettre en pause le défilement');
      startMobileCatalogue();
    });
    let catalogueTouchStartX=0;
    catalogueCarousel.addEventListener('touchstart',event=>{
      catalogueTouchStartX=event.changedTouches[0].clientX;
    },{passive:true});
    catalogueCarousel.addEventListener('touchend',event=>{
      const touchDelta=event.changedTouches[0].clientX-catalogueTouchStartX;
      if(Math.abs(touchDelta)<40)return;
      catalogueIndex=(catalogueIndex+(touchDelta<0?1:-1)+catalogueCards.length)%catalogueCards.length;
      showMobileCatalogue();
      startMobileCatalogue();
    },{passive:true});
    mobileCatalogue.addEventListener('change',startMobileCatalogue);
    startMobileCatalogue();
  }
  const filterGroup=qs('.calendar-filters'), searchInput=qs('#filter-search');
  const filterLabels={
    'filter-theme':'Thématique',
    'filter-public':'Public',
    'filter-mode':'Présentiel ou distanciel',
    'filter-location':'Lieu',
    'filter-month':'Mois',
    'filter-funding':'Financement ou dispositif'
  };
  qsa('.calendar-filters select').forEach(select=>{
    if(filterLabels[select.id])select.setAttribute('aria-label',filterLabels[select.id]);
  });
  qsa('a[href*="%3F"]').forEach(link=>{
    let href=link.getAttribute('href');
    try{href=decodeURIComponent(href);}catch(_){return;}
    href=href.replace(/^contact\?/,'contact.html?').replace(/\.html(?=([&#]|$))/g,'');
    link.setAttribute('href',href);
  });
  if(filterGroup&&searchInput&&!qs('.search-toolbar')&&!qs('.sp-f-pillbar')){
    filterGroup.id='formation-filters';
    const toolbar=document.createElement('div'); toolbar.className='search-toolbar';
    const label=document.createElement('label'); label.className='search-field'; label.htmlFor='filter-search';
    const icon=document.createElement('span'); icon.className='search-icon'; icon.setAttribute('aria-hidden','true');
    const toggle=document.createElement('button'); toggle.className='filters-toggle'; toggle.type='button'; toggle.textContent='Afficher les filtres'; toggle.setAttribute('aria-expanded','true'); toggle.setAttribute('aria-controls','formation-filters');
    label.append(icon,searchInput); toolbar.append(label,toggle); filterGroup.parentNode.insertBefore(toolbar,filterGroup);
  }
  const filterToggle=qs('.filters-toggle'), filters=qs('#formation-filters');
  if(filterToggle&&filters){
    filterToggle.addEventListener('click',()=>{
      const collapsed=filters.classList.toggle('is-collapsed');
      filterToggle.setAttribute('aria-expanded',String(!collapsed));
      filterToggle.textContent=collapsed?'Afficher les filtres':'Masquer les filtres';
    });
  }
})();
