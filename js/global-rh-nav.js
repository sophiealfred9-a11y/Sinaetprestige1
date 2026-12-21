(function(){
  var spLoaderStart=Date.now();
  function dismissSpPageLoader(immediate){
    var loader=document.getElementById('spPageLoader');
    if(!loader || loader.classList.contains('is-done')) return;
    var elapsed=Date.now()-spLoaderStart;
    var waitMs=immediate ? 0 : Math.max(0,380-elapsed);
    setTimeout(function(){
      loader.classList.add('is-done');
      setTimeout(function(){
        if(loader.parentNode) loader.style.display='none';
      },420);
    },waitMs);
  }
  if(document.readyState==='complete'){
    dismissSpPageLoader(false);
  }else{
    window.addEventListener('load',function(){dismissSpPageLoader(false);},{once:true});
    setTimeout(function(){dismissSpPageLoader(false);},1350);
  }
  window.addEventListener('pageshow',function(e){
    if(e && e.persisted) dismissSpPageLoader(true);
  });

  document.addEventListener('DOMContentLoaded',function(){
    var botWinkMap={
      'hero-bot-formations.webp':{left:'35.0%',top:'30.3%',width:'7.0%',height:'6.6%'},
      'hero-bot-recrutement.webp':{left:'38.8%',top:'29.0%',width:'8.4%',height:'9.0%'},
      'hero-bot-entreprise.webp':{left:'52.8%',top:'29.7%',width:'7.8%',height:'8.2%'},
      'hero-bot-qualite.webp':{left:'35.6%',top:'29.4%',width:'6.6%',height:'8.2%'},
      'hero-bot-medias.webp':{left:'37.3%',top:'28.9%',width:'8.8%',height:'9.6%'},
      'hero-bot-contact.webp':{left:'51.5%',top:'30.2%',width:'8.4%',height:'5.6%'}
    };
    document.querySelectorAll('.sp-hero-bot').forEach(function(botBox){
      var img=botBox.querySelector('img');
      if(!img || img.closest('.sp-bot-stage')) return;
      var stage=document.createElement('span');
      stage.className='sp-bot-stage';
      img.parentNode.insertBefore(stage,img);
      stage.appendChild(img);
      var src=(img.getAttribute('src')||'').split('?')[0].split('/').pop();
      if(src==='hero-sinabot-standing-3d.webp'){
        var faceSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        faceSvg.setAttribute('class','sp-bot-face-standing');
        faceSvg.setAttribute('viewBox','0 0 609 911');
        faceSvg.setAttribute('aria-hidden','true');
        faceSvg.innerHTML='<g transform="translate(274,316)"><ellipse cx="-58" cy="0" rx="19" ry="26" fill="#67e8f9"/><ellipse class="sp-bot-eye-wink-r" cx="56" cy="0" rx="19" ry="26" fill="#67e8f9"/><path d="M -30 56 Q 0 78 30 56" fill="none" stroke="#67e8f9" stroke-width="9" stroke-linecap="round"/></g>';
        stage.appendChild(faceSvg);
      }else if(botWinkMap[src]){
        var cfg=botWinkMap[src];
        var wink=document.createElement('span');
        wink.className='sp-bot-wink';
        wink.setAttribute('aria-hidden','true');
        wink.style.left=cfg.left;
        wink.style.top=cfg.top;
        wink.style.width=cfg.width;
        wink.style.height=cfg.height;
        wink.innerHTML='<svg viewBox="0 0 40 30"><path d="M 5 18 Q 20 8 35 18" fill="none" stroke="#7ef2ff" stroke-width="5.5" stroke-linecap="round"/></svg>';
        stage.appendChild(wink);
      }
    });
    var basePrefix = /\/formations\//.test(window.location.pathname) ? '../' : '';
    document.querySelectorAll('.top-bar-sticky').forEach(function(el){ el.remove(); });
    document.body.classList.remove('has-top-bar');
    function initLazyImages(root) {
      (root || document).querySelectorAll('img').forEach(function(image){
        if (!image.hasAttribute('decoding')) image.decoding = 'async';
        var isAboveFold = Boolean(image.closest('header, .site-head, #spPageLoader, .sp-hero, .rh-hero, .training-hero, .hero'));
        if (!image.hasAttribute('loading')) {
          if (isAboveFold) {
            image.loading = 'eager';
          } else {
            var rect = image.getBoundingClientRect();
            if (rect.top > window.innerHeight * 0.9 || !rect.height) image.loading = 'lazy';
          }
        }
        if (image.getAttribute('loading') === 'lazy' && !image.dataset.spLazyBound) {
          image.dataset.spLazyBound = '1';
          if (image.complete) return;
          image.classList.add('sp-lazy-pending');
          var finish = function(){
            image.classList.remove('sp-lazy-pending');
            image.classList.add('sp-lazy-ready');
          };
          image.addEventListener('load', finish, { once: true });
          image.addEventListener('error', finish, { once: true });
          window.setTimeout(function(){
            if (image.classList.contains('sp-lazy-pending') && (image.complete || image.naturalWidth > 0)) finish();
          }, 2200);
        }
      });
    }
    initLazyImages(document);
    if (window.MutationObserver && document.body) {
      new MutationObserver(function(muts){
        muts.forEach(function(m){
          m.addedNodes.forEach(function(n){
            if (n.nodeType === 1 && n.tagName === 'IMG') initLazyImages(n.parentNode);
            else if (n.nodeType === 1 && n.querySelector && n.querySelector('img')) initLazyImages(n);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
    document.querySelectorAll('a[href="tel:+33617420628"]').forEach(function(link){link.href='tel:+33972226526';link.textContent='+33 9 72 22 65 26';});
    var textWalker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    var textNodes=[];
    while(textWalker.nextNode()){
      if(textWalker.currentNode.parentElement && !/^(SCRIPT|STYLE)$/.test(textWalker.currentNode.parentElement.tagName))textNodes.push(textWalker.currentNode);
    }
    textNodes.forEach(function(node){node.nodeValue=node.nodeValue.replace(/06 17 42 06 28/g,'+33 9 72 22 65 26').replace(/Référente handicap : Varvara ALFRED/g,'Référente handicap : Varvara Alfred');});
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script){script.textContent=script.textContent.replace(/06 17 42 06 28/g,'+33 9 72 22 65 26');});
    var contactForm=document.querySelector('#contact-form');
    if(contactForm && !contactForm.querySelector('[name="profil"]')){
      var profileField=document.createElement('div');
      profileField.className='sp-field';
      profileField.innerHTML='<label for="contact-form-profil">Profil *</label><select id="contact-form-profil" name="profil" required><option value="">Sélectionnez votre profil</option><option value="Demandeur d’emploi">Demandeur d’emploi</option><option value="Cadre / Manager">Cadre / Manager</option><option value="Salarié">Salarié</option><option value="Indépendant / Freelance">Indépendant / Freelance</option><option value="Entreprise / RH">Entreprise / DRH</option><option value="Étudiant">Étudiant</option><option value="Autre">Autre</option></select>';
      (contactForm.querySelector('.sp-form-grid')||contactForm).appendChild(profileField);
    }
    if(document.querySelector('.sp-documents')){
      document.body.classList.add('resources-page');
      var resourcesStyles=document.createElement('link');
      resourcesStyles.rel='stylesheet';
      resourcesStyles.href=basePrefix+'css/ressources-home.css';
      document.head.appendChild(resourcesStyles);
    }
    if(!document.querySelector('link[href*="font-awesome"]')){
      var iconStyles=document.createElement('link');
      iconStyles.rel='stylesheet';
      iconStyles.href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css';
      document.head.appendChild(iconStyles);
    }
    if(!document.querySelector('link[href*="flag-icons"]')){
      var flagStyles=document.createElement('link');
      flagStyles.rel='stylesheet';
      flagStyles.href='https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.3.2/css/flag-icons.min.css';
      document.head.appendChild(flagStyles);
    }
    var aboutIconMap={'▣':'fa-solid fa-compass','♧':'fa-solid fa-users','⌕':'fa-solid fa-magnifying-glass','◎':'fa-solid fa-gears','✥':'fa-solid fa-lightbulb','↗':'fa-solid fa-arrow-up-right-from-square','▥':'fa-solid fa-list-check','🎓':'fa-solid fa-graduation-cap','♟':'fa-solid fa-user-tie','♙':'fa-solid fa-user-tie','◉':'fa-solid fa-chart-line','☼':'fa-solid fa-lightbulb','⌑':'fa-solid fa-store','♢':'fa-solid fa-handshake','▷':'fa-solid fa-play','▤':'fa-regular fa-file-lines','ⓘ':'fa-solid fa-circle-info','❝':'fa-solid fa-quote-left','❞':'fa-solid fa-quote-left','✣':'fa-solid fa-puzzle-piece','⌖':'fa-solid fa-location-dot','⌄':'fa-solid fa-chevron-down','☰':'fa-solid fa-bars'};
    var aboutPage=document.querySelector('.page-about-reference');
    if(aboutPage){
      Object.keys(aboutIconMap).forEach(function(symbol){
        aboutPage.querySelectorAll('i').forEach(function(icon){if(icon.textContent.trim()===symbol){icon.className=aboutIconMap[symbol];icon.setAttribute('aria-hidden','true');icon.textContent='';}});
        aboutPage.querySelectorAll('.sp-actions a,.orbit,.outline-btn,.event-card span,.about-cta span,.faq-item strong,.sp-toggle-global').forEach(function(element){element.innerHTML=element.innerHTML.split(symbol).join('<i class="'+aboutIconMap[symbol]+'" aria-hidden="true"></i>');});
      });
    }
    var header=document.querySelector('.site-head-global') || document.querySelector('.site-head');
    if(header){
      var nav=header.querySelector('.site-nav');
      if(nav){
        nav.setAttribute('aria-label','Navigation principale');
        var pathName = window.location.pathname.split('/').pop() || 'index.html';
        var current = decodeURIComponent(pathName).split('?')[0].replace(/\.html$/, '') || 'index';
        var resourcePages = ['ressources', 'catalogues-plaquettes', 'actualites', 'articles', 'videos', 'presse', 'faq', 'financements', 'international'];
        var isResourceActive = resourcePages.indexOf(current) > -1;

        var activeMap = {
          'index': 'index.html',
          'recrutement': 'recrutement.html', 'offres-emploi': 'recrutement.html', 'candidature': 'recrutement.html', 'poei-recrutement': 'recrutement.html',
          'webinaires-masterclass': 'webinaires-masterclass.html', 'evenements': 'webinaires-masterclass.html',
          'accompagnement-rh': 'accompagnement-rh.html', 'ingenierie-pedagogique': 'accompagnement-rh.html', 'employabilite': 'accompagnement-rh.html', 'veille-rh-juridique': 'accompagnement-rh.html',
          'formations': 'formations.html', 'calendrier-formations': 'formations.html', 'catalogues-plaquettes': 'formations.html',
          'entreprise': 'entreprise.html', 'partenaire': 'entreprise.html', 'publics': 'entreprise.html',
          'qualite-accessibilite': 'qualite-accessibilite.html', 'qualite': 'qualite-accessibilite.html', 'accessibilite': 'qualite-accessibilite.html', 'reclamations': 'qualite-accessibilite.html',
          'contact': 'contact.html'
        };
        var targetActiveHref = activeMap[current] || (/^f\d+$/i.test(current) ? 'formations.html' : (isResourceActive ? 'ressources.html' : 'a-propos.html'));

        nav.querySelectorAll('.nav-links > a, .nav-cta-desktop').forEach(function(a) {
          var href = (a.getAttribute('href') || '').split('?')[0].replace(/^\.\.\//, '');
          var isDesktopCta = a.classList.contains('nav-cta-desktop');
          var isCta = a.classList.contains('nav-cta');
          var isMatch = (href === targetActiveHref);
          if (isDesktopCta) {
            a.className = isMatch ? 'nav-cta nav-cta-desktop active' : 'nav-cta nav-cta-desktop';
          } else if (isCta) {
            a.className = isMatch ? 'nav-cta active' : 'nav-cta';
          } else {
            a.className = isMatch ? 'active' : '';
          }
        });
        var solLink = nav.querySelector('.solutions-link');
        if (solLink) {
          var isSolActive = ['recrutement.html','accompagnement-rh.html','entreprise.html','qualite-accessibilite.html'].indexOf(targetActiveHref) > -1;
          solLink.classList.toggle('active', isSolActive);
        }

        var resLink = nav.querySelector('.resources-link');
        if (resLink) {
          if (isResourceActive) {
            resLink.classList.add('active');
          } else {
            resLink.classList.remove('active');
          }
        }
      }
    }
    var oldFooter=document.querySelector('body > footer');
    if(oldFooter && !oldFooter.classList.contains('site-footer-unified')){
      var footerHtml='<footer class="site-footer-unified" role="contentinfo"><div class="site-footer-grid"><div class="site-footer-brand"><a href="index.html"><img src="images/logo.png?v=20261221-v24" alt="Sina &amp; Prestige" loading="lazy" decoding="async"><span>SINA &amp; PRESTIGE<small>ALFRED HR CONSULTING · FORMATIONS</small></span></a><p>Sina &amp; Prestige - Alfred HR Consulting</p><p>Organisme de formation certifié Qualiopi.</p><p>64 Rue Compans, 75019 Paris, France</p><p><a href="mailto:contact@sinaetprestige.fr">contact@sinaetprestige.fr</a><br><a href="tel:+33972226526">+33 9 72 22 65 26</a></p><p>Numéro de Déclaration d’Activité : 11757330575<br>SIREN : 808 790 943<br>SIRET : 808 790 943 00019</p><p>Référente handicap : <a href="mailto:varvara.alfred@sinaetprestige.fr">Varvara Alfred</a></p></div><div><h2>Services</h2><a href="formations.html">Formations</a><a href="recrutement.html">Recrutement</a><a href="accompagnement-rh.html">Accompagnement RH</a><a href="entreprise.html">Entreprises &amp; Partenaires</a><a href="employabilite.html">Employabilité</a></div><div><h2>Ressources</h2><a href="ressources.html">Toutes les ressources</a><a href="catalogues-plaquettes.html">Catalogues &amp; plaquettes</a><a href="actualites.html">Actualités, articles &amp; tribunes</a><a href="veille-rh-juridique.html">Veille RH &amp; juridique</a><a href="webinaires-masterclass.html">Webinaires &amp; masterclass</a><a href="videos.html">Vidéos</a><a href="presse.html">Presse &amp; médias</a><a href="financements.html">Financements</a></div><div><h2>Informations</h2><a href="financements.html">Dispositifs &amp; financements</a><a href="qualite-accessibilite.html">Qualité &amp; accessibilité</a><a href="contact.html">Contact</a><a href="mentions-legales.html">Mentions légales</a><a href="confidentialite.html">Confidentialité</a><a href="cgv.html">CGV / CGU</a></div></div><div class="site-footer-certification"><a href="pdfs/certificat-qualiopi-officiel.pdf" target="_blank" rel="noopener"><img src="images/qualiopi.webp" alt="Certification Qualiopi - certificat QUA009621" loading="lazy" decoding="async"><span>Certification Qualiopi<br><strong>Certificat en cours de validité</strong><br>N° certificat : QUA009621</span></a></div><div class="site-footer-bottom"><span>© 2026 Sina &amp; Prestige — Tous droits réservés.</span><span><a href="accessibilite.html">Accessibilité</a> · <a href="reclamations.html">Réclamations</a></span></div></footer>';
      if(basePrefix){
        footerHtml=footerHtml.replace(/(href|src)="(?!mailto:|tel:|https?:)([^"]+)"/g,'$1="'+basePrefix+'$2"');
      }
      oldFooter.outerHTML=footerHtml;
    }
    if(document.body && !document.body.dataset.spWidgetsInit){
      document.body.dataset.spWidgetsInit='1';
      document.querySelectorAll('.site-widgets,[data-panel="search"]').forEach(function(el){el.remove();});
      if(!localStorage.getItem('sina-cookie-choice')){
        document.body.insertAdjacentHTML('beforeend',
          '<aside class="site-cookie-banner" role="region" aria-label="Gestion des cookies et confidentialité">' +
            '<div class="site-cookie-header">' +
              '<div class="site-cookie-badge"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i></div>' +
              '<div class="site-cookie-title">' +
                '<strong>Respect de votre vie privée</strong>' +
                '<span class="site-cookie-subtitle"><i class="fa-solid fa-check" aria-hidden="true"></i> Conforme RGPD / CNIL</span>' +
              '</div>' +
              '<button type="button" class="site-cookie-close" data-cookie="refuse_all" aria-label="Fermer et refuser les cookies non essentiels">&times;</button>' +
            '</div>' +
            '<div class="site-cookie-body">' +
              '<p>Sina &amp; Prestige utilise des cookies strictement nécessaires au fonctionnement du site et à la mesure d’audience anonyme pour vous garantir une navigation sécurisée et optimale.</p>' +
            '</div>' +
            '<div class="site-cookie-preferences" hidden>' +
              '<div class="site-cookie-option">' +
                '<div class="site-cookie-opt-text"><strong>Cookies nécessaires</strong><small>Indispensables au fonctionnement du site et à la sécurité.</small></div>' +
                '<span class="site-cookie-tag required">Toujours actifs</span>' +
              '</div>' +
              '<div class="site-cookie-option">' +
                '<div class="site-cookie-opt-text"><strong>Mesure d’audience anonyme</strong><small>Statistiques de fréquentation pour optimiser nos services.</small></div>' +
                '<label class="site-cookie-toggle"><input type="checkbox" id="cookie-opt-analytics" checked><span class="slider"></span></label>' +
              '</div>' +
            '</div>' +
            '<div class="site-cookie-footer">' +
              '<div class="site-cookie-btn-group">' +
                '<button type="button" class="site-cookie-btn btn-accept" data-cookie="accept_all">Tout accepter</button>' +
                '<button type="button" class="site-cookie-btn btn-refuse" data-cookie="refuse_all">Tout refuser</button>' +
                '<button type="button" class="site-cookie-btn btn-config" data-cookie="config">Personnaliser</button>' +
                '<button type="button" class="site-cookie-btn btn-save" data-cookie="save" hidden>Enregistrer mes choix</button>' +
              '</div>' +
              '<div class="site-cookie-legal-link">' +
                '<a href="confidentialite.html#cookies">Politique de confidentialité &amp; Cookies</a>' +
              '</div>' +
            '</div>' +
          '</aside>'
        );
      }
      document.querySelectorAll('[data-cookie]').forEach(function(button){
        button.addEventListener('click',function(){
          var action = button.dataset.cookie;
          var banner = button.closest('.site-cookie-banner');
          if(!banner) return;
          if(action === 'config'){
            var prefs = banner.querySelector('.site-cookie-preferences');
            var isHidden = prefs.hidden;
            prefs.hidden = !isHidden;
            banner.querySelector('.btn-config').hidden = isHidden;
            banner.querySelector('.btn-save').hidden = !isHidden;
            return;
          }
          if(action === 'save'){
            var analytics = banner.querySelector('#cookie-opt-analytics')?.checked ? 'custom_accepted' : 'custom_refused';
            localStorage.setItem('sina-cookie-choice', analytics);
          } else {
            localStorage.setItem('sina-cookie-choice', action);
          }
          banner.classList.add('is-closing');
          setTimeout(function(){ banner.remove(); }, 300);
        });
      });
    }
    var btn=document.querySelector('.sp-toggle-global');
    var menu=document.getElementById('globalMenu');
    document.querySelectorAll('main > section:not(.rh-hero):not(.training-hero), main > .sp-section').forEach(function(section){
      section.classList.add('reveal-visible');
    });
    document.querySelectorAll('.sp-toggle-global').forEach(function(toggle){
      if(!toggle.querySelector('span')){
        toggle.innerHTML='<span></span><span></span><span></span>';
      }
    });
    if(aboutPage){
      aboutPage.querySelectorAll('i[class*="fa-"]').forEach(function(icon){
        icon.setAttribute('aria-hidden','true');
        icon.textContent='';
      });
      var menuToggle=aboutPage.querySelector('.sp-toggle-global');
      if(menuToggle)menuToggle.innerHTML='<i class="fa-solid fa-bars" aria-hidden="true"></i>';
      var iconTextWalker=document.createTreeWalker(aboutPage,NodeFilter.SHOW_TEXT);
      var iconTextNodes=[];
      while(iconTextWalker.nextNode()){
        if(/[♙❝❞ⓘ]/.test(iconTextWalker.currentNode.nodeValue))iconTextNodes.push(iconTextWalker.currentNode);
      }
      iconTextNodes.forEach(function(textNode){
        var fragment=document.createDocumentFragment();
        textNode.nodeValue.split(/([♙❝❞ⓘ])/).forEach(function(part){
          if(!part)return;
          if(!aboutIconMap[part]){fragment.appendChild(document.createTextNode(part));return;}
          var icon=document.createElement('i');
          icon.className=aboutIconMap[part];
          icon.setAttribute('aria-hidden','true');
          fragment.appendChild(icon);
        });
        textNode.parentNode.replaceChild(fragment,textNode);
      });
    }
    var setDrawerOpen=function(){};
    if(btn&&menu){
      var drawerBackdrop=document.querySelector('.sp-drawer-backdrop');
      if(!drawerBackdrop){
        drawerBackdrop=document.createElement('div');
        drawerBackdrop.className='sp-drawer-backdrop';
        drawerBackdrop.setAttribute('aria-hidden','true');
        document.body.appendChild(drawerBackdrop);
      }
      if(!menu.querySelector('.sp-drawer-head')){
        var drawerHead=document.createElement('div');
        drawerHead.className='sp-drawer-head';
        drawerHead.innerHTML=
          '<div class="sp-drawer-brand">'+
            '<img src="'+basePrefix+'images/logo.png?v=20261221-v24" alt="Sina &amp; Prestige">'+
            '<div class="sp-drawer-brand-text"><strong>SINA &amp; PRESTIGE</strong><span>Navigation</span></div>'+
          '</div>'+
          '<button type="button" class="sp-drawer-close" aria-label="Fermer le menu"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>';
        menu.insertBefore(drawerHead,menu.firstChild);
      }
      if(!menu.querySelector('.sp-drawer-foot')){
        var drawerFoot=document.createElement('div');
        drawerFoot.className='sp-drawer-foot';
        drawerFoot.innerHTML='<span>Certifié Qualiopi · Paris</span><a href="tel:+33972226526">09 72 22 65 26</a>';
        menu.appendChild(drawerFoot);
      }
      setDrawerOpen=function(open){
        var isOpen=Boolean(open);
        menu.classList.toggle('is-open',isOpen);
        drawerBackdrop.classList.toggle('is-open',isOpen);
        document.body.classList.toggle('sp-drawer-open',isOpen);
        btn.setAttribute('aria-expanded',isOpen?'true':'false');
        btn.setAttribute('aria-label',isOpen?'Fermer le menu':'Ouvrir le menu');
        btn.classList.toggle('is-open',isOpen);
      };
      btn.addEventListener('click',function(){
        setDrawerOpen(!menu.classList.contains('is-open'));
      });
      drawerBackdrop.addEventListener('click',function(){
        setDrawerOpen(false);
      });
      var closeBtn=menu.querySelector('.sp-drawer-close');
      if(closeBtn){
        closeBtn.addEventListener('click',function(){
          setDrawerOpen(false);
        });
      }
      document.addEventListener('keydown',function(e){
        if(e.key==='Escape' && menu.classList.contains('is-open')){
          setDrawerOpen(false);
        }
      });
      window.addEventListener('resize',function(){
        if(window.innerWidth>850 && menu.classList.contains('is-open')){
          setDrawerOpen(false);
        }
      });
      var touchStartX=0,touchStartY=0;
      menu.addEventListener('touchstart',function(e){
        if(!e.touches || !e.touches[0]) return;
        touchStartX=e.touches[0].clientX;
        touchStartY=e.touches[0].clientY;
      },{passive:true});
      menu.addEventListener('touchend',function(e){
        if(!e.changedTouches || !e.changedTouches[0] || !menu.classList.contains('is-open')) return;
        var dx=e.changedTouches[0].clientX-touchStartX;
        var dy=Math.abs(e.changedTouches[0].clientY-touchStartY);
        if(dx>64 && dy<56){
          setDrawerOpen(false);
        }
      },{passive:true});
      menu.addEventListener('click',function(e){
        var targetLink=e.target.closest('a');
        if(!targetLink) return;
        if(targetLink.classList.contains('solutions-link')) return;
        if(targetLink.classList.contains('resources-link') && !targetLink.closest('.resources-menu').classList.contains('is-open')) return;
        setDrawerOpen(false);
      });
    }

    var globalNav=document.querySelector('.site-head-global .nav-links');
    if(globalNav){
      var solutionMenu=globalNav.querySelector('.solutions-menu');
      if(!solutionMenu){
        var solutionLinks=['recrutement.html','accompagnement-rh.html','entreprise.html','qualite-accessibilite.html'];
        solutionMenu=document.createElement('div');
        solutionMenu.className='solutions-menu';
        solutionMenu.innerHTML='<a href="#" class="solutions-link" aria-haspopup="true" aria-expanded="false">Solutions <span aria-hidden="true">⌄</span></a><div class="solutions-dropdown" role="menu"></div>';
        var solutionDropdown=solutionMenu.querySelector('.solutions-dropdown');
        solutionLinks.forEach(function(href){
          var link=globalNav.querySelector(':scope > a[href="'+href+'"]');
          if(link){
            link.setAttribute('role','menuitem');
            solutionDropdown.appendChild(link);
          }
        });
        var formationsLink=globalNav.querySelector(':scope > a[href="formations.html"]');
        if(formationsLink)globalNav.insertBefore(solutionMenu,formationsLink);
        var webinairesLink=globalNav.querySelector(':scope > a[href="webinaires-masterclass.html"]');
        if(webinairesLink)webinairesLink.remove();
        var navCta=globalNav.querySelector(':scope > a.nav-cta');
        if(navCta && !nav.querySelector('.sp-header-actions')){
          var actionsWrap=document.createElement('div');
          actionsWrap.className='sp-header-actions';
          var desktopCta=navCta.cloneNode(true);
          desktopCta.className=navCta.classList.contains('active') ? 'nav-cta nav-cta-desktop active' : 'nav-cta nav-cta-desktop';
          actionsWrap.appendChild(desktopCta);
          nav.appendChild(actionsWrap);
          nav.classList.add('has-detached-cta');
        }
      }
      var solutionTrigger=solutionMenu ? solutionMenu.querySelector('.solutions-link') : null;
      if(solutionTrigger && solutionMenu){
        var solCloseTimer=null;
        var solPinned=false;
        var setSolutionsOpen=function(open){
          if(solCloseTimer){clearTimeout(solCloseTimer);solCloseTimer=null;}
          solutionMenu.classList.toggle('is-open',open);
          solutionTrigger.setAttribute('aria-expanded',open?'true':'false');
        };
        solutionTrigger.addEventListener('click',function(event){
          event.preventDefault();
          event.stopPropagation();
          if(window.matchMedia('(max-width: 850px)').matches){
            var mobileOpen=!solutionMenu.classList.contains('is-open');
            solPinned=mobileOpen;
            setSolutionsOpen(mobileOpen);
            return;
          }
          if(!solPinned){
            solPinned=true;
            setSolutionsOpen(true);
          }else{
            solPinned=false;
            setSolutionsOpen(false);
          }
        });
        solutionMenu.addEventListener('mouseenter',function(){
          if(!window.matchMedia('(max-width: 850px)').matches){
            if(solCloseTimer){clearTimeout(solCloseTimer);solCloseTimer=null;}
            setSolutionsOpen(true);
          }
        });
        solutionMenu.addEventListener('mouseleave',function(){
          if(!window.matchMedia('(max-width: 850px)').matches && !solPinned){
            if(solCloseTimer)clearTimeout(solCloseTimer);
            solCloseTimer=setTimeout(function(){
              if(!solPinned)setSolutionsOpen(false);
            },260);
          }
        });
        document.addEventListener('click',function(event){
          if(!solutionMenu.contains(event.target)){
            solPinned=false;
            setSolutionsOpen(false);
          }
        });
        document.addEventListener('keydown',function(event){
          if(event.key==='Escape'){
            solPinned=false;
            setSolutionsOpen(false);
          }
        });
      }
    }

    var searchNav=document.querySelector('.site-head-global .nav-links');
    if(searchNav){
      var searchPages=[
        ['Formations','formations.html','ia masterclass atelier certifiant qualiopi'],
        ['Recrutement','recrutement.html','emploi talent sourcing it data commerce'],
        ['Accompagnement RH','accompagnement-rh.html','conseil gepp rh qvct cse'],
        ['Employabilité','employabilite.html','insertion orientation bilan'],
        ['Entreprise & Partenaires','entreprise.html','entreprises partenaires b2b'],
        ['Webinaires & Masterclass','webinaires-masterclass.html','webinaire evenement live'],
        ['Catalogues & plaquettes','catalogues-plaquettes.html','catalogue pdf plaquette'],
        ['Ressources','ressources.html','guides outils ressources'],
        ['Actualités, articles & tribunes','actualites.html','actualite news rh tribune presse talentes adopt ai mureaux'],
        ['Veille RH & juridique','veille-rh-juridique.html','veille juridique droit social cnil entretien'],
        ['Presse & médias','presse.html','presse tribune interview kit media livre azria'],
        ['Vidéos','videos.html','video replay'],
        ['Financements','financements.html','opco cpf financement'],
        ['Qualité & accessibilité','qualite-accessibilite.html','qualiopi handicap accessibilite'],
        ['International','international.html','international'],
        ['À propos','a-propos.html','sina prestige alfred'],
        ['Contact','contact.html','contact devis rendez-vous echanger']
      ];
      var searchBox=searchNav.querySelector('.sp-nav-search');
      if(!searchBox){
        searchBox=document.createElement('div');
        searchBox.className='sp-nav-search';
        searchBox.setAttribute('role','search');
        searchBox.innerHTML='<form class="sp-nav-search-form" action="#" novalidate><i class="fa-solid fa-magnifying-glass sp-nav-search-ico" aria-hidden="true"></i><input class="sp-nav-search-input" type="search" placeholder="Rechercher…" aria-label="Rechercher sur le site" autocomplete="off"><button class="sp-nav-search-clear" type="button" aria-label="Effacer la recherche" hidden>&times;</button></form><div class="sp-nav-search-results" role="listbox" aria-live="polite" hidden></div>';
        var mobileCta=searchNav.querySelector(':scope > a.nav-cta');
        if(mobileCta){
          searchNav.insertBefore(searchBox,mobileCta);
        }else{
          searchNav.appendChild(searchBox);
        }
      }

      var searchForm=searchBox.querySelector('.sp-nav-search-form');
      var navSearchInput=searchBox.querySelector('.sp-nav-search-input');
      var navSearchClear=searchBox.querySelector('.sp-nav-search-clear');
      var navSearchResults=searchBox.querySelector('.sp-nav-search-results');

      if(nav && btn){
        var mobSearchBtn=nav.querySelector('.sp-mobile-search-btn');
        if(!mobSearchBtn){
          mobSearchBtn=document.createElement('button');
          mobSearchBtn.type='button';
          mobSearchBtn.className='sp-mobile-search-btn';
          mobSearchBtn.setAttribute('aria-label','Rechercher sur le site');
          mobSearchBtn.innerHTML='<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
          nav.insertBefore(mobSearchBtn,btn);
          nav.classList.add('has-mobile-search');
        }
        mobSearchBtn.addEventListener('click',function(){
          if(!menu.classList.contains('is-open')){
            setDrawerOpen(true);
          }
          window.setTimeout(function(){navSearchInput.focus();},120);
        });
      }

      var renderNavSearch=function(raw){
        var q=(raw||'').trim().toLowerCase();
        navSearchResults.innerHTML='';
        navSearchClear.hidden=!q;
        if(!q){
          navSearchResults.hidden=true;
          return;
        }
        var matches=searchPages.filter(function(item){
          return item[0].toLowerCase().indexOf(q)>-1 || item[2].indexOf(q)>-1;
        }).slice(0,7);
        if(!matches.length){
          var empty=document.createElement('div');
          empty.className='sp-nav-search-empty';
          empty.textContent='Aucun résultat pour « '+raw.trim()+' »';
          navSearchResults.appendChild(empty);
        }else{
          matches.forEach(function(item){
            var link=document.createElement('a');
            link.href=basePrefix+item[1];
            link.setAttribute('role','option');
            link.textContent=item[0];
            navSearchResults.appendChild(link);
          });
        }
        navSearchResults.hidden=false;
      };

      navSearchInput.addEventListener('input',function(){
        renderNavSearch(navSearchInput.value);
      });
      navSearchInput.addEventListener('focus',function(){
        if(navSearchInput.value.trim()) renderNavSearch(navSearchInput.value);
      });
      navSearchClear.addEventListener('click',function(){
        navSearchInput.value='';
        renderNavSearch('');
        navSearchInput.focus();
      });
      searchForm.addEventListener('submit',function(e){
        e.preventDefault();
        var firstLink=navSearchResults.querySelector('a');
        if(firstLink) window.location.href=firstLink.href;
      });
      document.addEventListener('click',function(e){
        if(!searchBox.contains(e.target)) navSearchResults.hidden=true;
      });
      navSearchInput.addEventListener('keydown',function(e){
        if(e.key==='Escape'){
          navSearchResults.hidden=true;
          navSearchInput.blur();
        }
      });
    }

    // Bouton rond de traduction Google Translate (toutes langues sauf français ; retour sur français = texte de base)
    if(nav){
      var FLAG_BY_LANG={
        en:'gb',es:'es',de:'de',it:'it',pt:'pt',nl:'nl',ar:'sa',ru:'ru','zh-CN':'cn','zh-TW':'tw',
        ja:'jp',ko:'kr',tr:'tr',pl:'pl',uk:'ua',sv:'se',da:'dk',fi:'fi',no:'no',el:'gr',cs:'cz',
        ro:'ro',hu:'hu',bg:'bg',hr:'hr',sr:'rs',sk:'sk',sl:'si',lt:'lt',lv:'lv',et:'ee',hi:'in',
        bn:'bd',ur:'pk',ta:'in',te:'in',mr:'in',gu:'in',pa:'in',kn:'in',ml:'in',vi:'vn',th:'th',
        id:'id',ms:'my',tl:'ph',sw:'ke',am:'et',ha:'ng',yo:'ng',ig:'ng',zu:'za',xh:'za',af:'za',
        so:'so',rw:'rw',sn:'zw',mg:'mg',fa:'ir',he:'il',iw:'il',ps:'af',ku:'iq',hy:'am',ka:'ge',
        az:'az',kk:'kz',uz:'uz',ky:'kg',tg:'tj',tk:'tm',mn:'mn',my:'mm',km:'kh',lo:'la',ne:'np',
        si:'lk',is:'is',ga:'ie',cy:'gb',gd:'gb',eu:'es',ca:'es',gl:'es',mt:'mt',sq:'al',mk:'mk',
        bs:'ba',be:'by',lb:'lu',ht:'ht',ln:'cd',wo:'sn',bm:'ml',ee:'tg',lg:'ug',ny:'mw',st:'ls',
        ti:'er',om:'et',tn:'bw',ts:'za',ak:'gh',tw:'gh',bho:'in',mai:'in',as:'in',or:'in',sa:'in',
        jv:'id',su:'id',ceb:'ph',ilo:'ph',haw:'us',sm:'ws',mi:'nz',fj:'fj',dz:'bt',dv:'mv',tt:'ru',
        ba:'ru',cv:'ru',os:'ge',ab:'ge',gn:'py',qu:'pe',ay:'bo'
      };
      var POPULAR_ORDER=['en','es','de','it','pt','ar','zh-CN','ja','ko','nl','ru','tr','pl','sw','hi'];
      var DEFAULT_LANGS=[
        ['en','English'],['es','Español'],['de','Deutsch'],['it','Italiano'],['pt','Português'],
        ['ar','العربية'],['zh-CN','中文（简体）'],['zh-TW','中文（繁體）'],['ja','日本語'],['ko','한국어'],
        ['nl','Nederlands'],['ru','Русский'],['tr','Türkçe'],['pl','Polski'],['uk','Українська'],
        ['sv','Svenska'],['da','Dansk'],['no','Norsk'],['fi','Suomi'],['el','Ελληνικά'],
        ['cs','Čeština'],['ro','Română'],['hu','Magyar'],['bg','Български'],['hr','Hrvatski'],
        ['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['vi','Tiếng Việt'],['th','ภาษาไทย'],
        ['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['sw','Kiswahili'],['am','አማርኛ'],
        ['yo','Yorùbá'],['ha','Hausa'],['ig','Igbo'],['ln','Lingála'],['wo','Wolof'],
        ['fa','فارسی'],['he','עברית']
      ];

      var getGoogCookieLang=function(){
        var m=document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
        if(!m)return 'fr';
        var parts=decodeURIComponent(m[1]).split('/');
        var tgt=parts[2]||'fr';
        return tgt==='fr'?'fr':tgt;
      };
      var clearGoogCookies=function(){
        var host=location.hostname;
        var domains=['',host,'.'+host];
        var parts=host.split('.');
        if(parts.length>=2){
          domains.push('.'+parts.slice(-2).join('.'));
        }
        domains.forEach(function(dom){
          var d=dom?'; domain='+dom:'';
          document.cookie='googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d;
        });
      };
      var setGoogCookie=function(lang){
        clearGoogCookies();
        if(lang && lang!=='fr'){
          document.cookie='googtrans=/fr/'+lang+'; path=/';
        }
      };
      var getFlagCode=function(lang){
        if(!lang)return 'fr';
        if(FLAG_BY_LANG[lang])return FLAG_BY_LANG[lang];
        var base=lang.split('-')[0].toLowerCase();
        if(FLAG_BY_LANG[base])return FLAG_BY_LANG[base];
        return /^[a-z]{2}$/.test(base)?base:'un';
      };

      var wrap=nav.querySelector('.sp-translate-wrap');
      var currentLang=getGoogCookieLang();
      if(!wrap){
        var actionsTarget=nav.querySelector('.sp-header-actions');
        if(!actionsTarget){
          actionsTarget=document.createElement('div');
          actionsTarget.className='sp-header-actions';
          nav.appendChild(actionsTarget);
        }
        wrap=document.createElement('div');
        wrap.className='sp-translate-wrap notranslate';
        wrap.setAttribute('translate','no');
        wrap.innerHTML=
          '<button type="button" class="sp-translate-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Traduire la page" title="Traduire le site">'+
            '<span class="sp-translate-flag fi fi-'+getFlagCode(currentLang)+' fis" aria-hidden="true"></span>'+
          '</button>'+
          '<div class="sp-translate-menu" role="dialog" aria-label="Choisir une langue" hidden>'+
            '<div class="sp-translate-head">'+
              '<span class="sp-translate-title">Traduire la page</span>'+
              '<span class="sp-translate-badge" hidden>Français = langue de base</span>'+
            '</div>'+
            '<button type="button" class="sp-translate-reset" hidden>'+
              '<span class="fi fi-fr fis" aria-hidden="true"></span>'+
              '<span>Français (texte d’origine)</span>'+
            '</button>'+
            '<div class="sp-translate-filter-box">'+
              '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>'+
              '<input type="search" class="sp-translate-filter" placeholder="Filtrer une langue…" aria-label="Filtrer les langues" autocomplete="off">'+
            '</div>'+
            '<div class="sp-translate-list" role="listbox" aria-label="Langues disponibles"></div>'+
          '</div>'+
          '<div id="google_translate_element" class="sp-gt-hidden" aria-hidden="true"></div>';
        var desktopCtaEl=actionsTarget.querySelector('.nav-cta-desktop');
        if(desktopCtaEl){
          actionsTarget.insertBefore(wrap,desktopCtaEl);
        }else{
          actionsTarget.appendChild(wrap);
        }
      }

      var tBtn=wrap.querySelector('.sp-translate-btn');
      var tFlag=wrap.querySelector('.sp-translate-flag');
      var tMenu=wrap.querySelector('.sp-translate-menu');
      var tBadge=wrap.querySelector('.sp-translate-badge');
      var tReset=wrap.querySelector('.sp-translate-reset');
      var tFilter=wrap.querySelector('.sp-translate-filter');
      var tList=wrap.querySelector('.sp-translate-list');

      var allLangs=DEFAULT_LANGS.slice();

      var updateButtonState=function(lang){
        currentLang=lang||'fr';
        var isOrig=(currentLang==='fr');
        tFlag.className='sp-translate-flag fi fi-'+getFlagCode(currentLang)+' fis';
        tBtn.setAttribute('aria-label',isOrig?'Traduire la page (langue actuelle : Français)':'Langue active : '+currentLang+' — Cliquer pour changer');
        tReset.hidden=isOrig;
        tBadge.hidden=!isOrig;
      };

      var triggerTranslate=function(lang){
        if(!lang || lang==='fr'){
          clearGoogCookies();
          document.documentElement.removeAttribute('lang');
          document.documentElement.lang='fr';
          updateButtonState('fr');
          tMenu.hidden=true;
          tBtn.setAttribute('aria-expanded','false');
          // Restaure le HTML d'origine exact sans artefacts Google Translate
          window.location.reload();
          return;
        }
        setGoogCookie(lang);
        updateButtonState(lang);
        tMenu.hidden=true;
        tBtn.setAttribute('aria-expanded','false');
        var combo=document.querySelector('#google_translate_element select.goog-te-combo');
        if(combo){
          combo.value=lang;
          combo.dispatchEvent(new Event('change',{bubbles:true}));
        }else{
          window.location.reload();
        }
      };

      var renderLangList=function(filterText){
        var q=(filterText||'').trim().toLowerCase();
        var filtered=allLangs.filter(function(item){
          if(!item[0] || item[0]==='fr')return false;
          if(!q)return true;
          return item[1].toLowerCase().indexOf(q)>-1 || item[0].toLowerCase().indexOf(q)>-1;
        });
        tList.innerHTML='';
        if(!filtered.length){
          var empty=document.createElement('div');
          empty.className='sp-translate-empty';
          empty.textContent='Aucune langue trouvée';
          tList.appendChild(empty);
          return;
        }
        filtered.forEach(function(item){
          var code=item[0],label=item[1];
          var opt=document.createElement('button');
          opt.type='button';
          opt.className='sp-translate-item'+(code===currentLang?' is-active':'');
          opt.setAttribute('role','option');
          opt.setAttribute('aria-selected',code===currentLang?'true':'false');
          var flagSpan=document.createElement('span');
          flagSpan.className='fi fi-'+getFlagCode(code)+' fis';
          flagSpan.setAttribute('aria-hidden','true');
          var nameSpan=document.createElement('span');
          nameSpan.className='sp-translate-name';
          nameSpan.textContent=label;
          opt.appendChild(flagSpan);
          opt.appendChild(nameSpan);
          opt.addEventListener('click',function(){triggerTranslate(code);});
          tList.appendChild(opt);
        });
      };

      var syncFromGoogleCombo=function(){
        var combo=document.querySelector('#google_translate_element select.goog-te-combo');
        if(!combo || combo.options.length<5)return false;
        var map={};
        Array.prototype.slice.call(combo.options).forEach(function(opt){
          var val=(opt.value||'').trim();
          var txt=(opt.textContent||'').trim();
          if(!val || val==='fr')return;
          map[val]=txt;
        });
        var codes=Object.keys(map);
        if(!codes.length)return false;
        codes.sort(function(a,b){
          var ia=POPULAR_ORDER.indexOf(a),ib=POPULAR_ORDER.indexOf(b);
          if(ia>-1 && ib>-1)return ia-ib;
          if(ia>-1)return -1;
          if(ib>-1)return 1;
          return map[a].localeCompare(map[b],'fr');
        });
        allLangs=codes.map(function(c){return [c,map[c]];});
        renderLangList(tFilter.value);
        return true;
      };

      updateButtonState(currentLang);
      renderLangList('');

      tBtn.addEventListener('click',function(e){
        e.stopPropagation();
        var willOpen=tMenu.hidden;
        tMenu.hidden=!willOpen;
        tBtn.setAttribute('aria-expanded',willOpen?'true':'false');
        var aiP=document.querySelector('.sp-ai-panel');
        if(willOpen && aiP && !aiP.hidden){
          aiP.hidden=true;
          document.querySelector('.sp-ai-btn')?.setAttribute('aria-expanded','false');
        }
        if(willOpen){
          syncFromGoogleCombo();
          renderLangList(tFilter.value);
          window.setTimeout(function(){tFilter.focus();},50);
        }
      });
      tReset.addEventListener('click',function(){triggerTranslate('fr');});
      tFilter.addEventListener('input',function(){renderLangList(tFilter.value);});
      tMenu.addEventListener('click',function(e){e.stopPropagation();});
      document.addEventListener('click',function(){
        if(!tMenu.hidden){
          tMenu.hidden=true;
          tBtn.setAttribute('aria-expanded','false');
        }
      });
      document.addEventListener('keydown',function(e){
        if(e.key==='Escape' && !tMenu.hidden){
          tMenu.hidden=true;
          tBtn.setAttribute('aria-expanded','false');
          tBtn.focus();
        }
      });

      window.spGoogleTranslateInit=function(){
        if(!window.google || !window.google.translate || !window.google.translate.TranslateElement)return;
        new window.google.translate.TranslateElement({
          pageLanguage:'fr',
          autoDisplay:false
        },'google_translate_element');
        var pollCount=0;
        var pollId=window.setInterval(function(){
          pollCount++;
          if(syncFromGoogleCombo() || pollCount>30) window.clearInterval(pollId);
        },250);
      };
      if(!document.querySelector('script[src*="translate.google.com/translate_a/element.js"]')){
        var gtScript=document.createElement('script');
        gtScript.src='https://translate.google.com/translate_a/element.js?cb=spGoogleTranslateInit';
        gtScript.async=true;
        document.body.appendChild(gtScript);
      }
    }

    // Assistant IA SinaBot (bouton rond tête de robot juste à côté du bouton traduction · Google Gemini Flash)
    if(nav){
      var aiWrap=nav.querySelector('.sp-ai-wrap');
      if(!aiWrap){
        var aiActionsTarget=nav.querySelector('.sp-header-actions');
        if(!aiActionsTarget){
          aiActionsTarget=document.createElement('div');
          aiActionsTarget.className='sp-header-actions';
          nav.appendChild(aiActionsTarget);
        }
        aiWrap=document.createElement('div');
        aiWrap.className='sp-ai-wrap notranslate';
        aiWrap.setAttribute('translate','no');
        aiWrap.innerHTML=
          '<button type="button" class="sp-ai-btn" aria-haspopup="dialog" aria-expanded="false" aria-label="Ouvrir SinaBot" title="SinaBot">'+
            '<img class="sp-ai-btn-img" src="'+basePrefix+'images/sinabot-head-icon.webp" alt="SinaBot" width="40" height="40">'+
            '<span class="sp-ai-dot" aria-hidden="true"></span>'+
          '</button>';
        var transEl=aiActionsTarget.querySelector('.sp-translate-wrap');
        if(transEl){
          aiActionsTarget.insertBefore(aiWrap,transEl);
        }else{
          aiActionsTarget.appendChild(aiWrap);
        }
      }
      if(!aiWrap.querySelector('.sp-ai-nudge')){
        aiWrap.insertAdjacentHTML('beforeend',
          '<div class="sp-ai-nudge" role="status" aria-live="polite" hidden>'+
            '<button type="button" class="sp-ai-nudge-trigger">'+
              '<strong>Besoin d’aide ?</strong>'+
              '<span>Posez vos questions à SinaBot</span>'+
            '</button>'+
            '<button type="button" class="sp-ai-nudge-close" aria-label="Fermer ce message">&times;</button>'+
          '</div>');
      }

      var aiPanel=document.querySelector('.sp-ai-panel');
      if(!aiPanel){
        aiPanel=document.createElement('section');
        aiPanel.className='sp-ai-panel notranslate';
        aiPanel.setAttribute('translate','no');
        aiPanel.setAttribute('role','dialog');
        aiPanel.setAttribute('aria-label','Assistant SinaBot');
        aiPanel.hidden=true;
        aiPanel.innerHTML=
          '<header class="sp-ai-head">'+
            '<div class="sp-ai-head-id">'+
              '<img class="sp-ai-head-avatar" src="'+basePrefix+'images/sinabot-head-icon.webp" alt="SinaBot" width="38" height="38">'+
              '<div class="sp-ai-head-title">'+
                '<strong>SinaBot</strong>'+
                '<span>Assistant Sina &amp; Prestige · En ligne</span>'+
              '</div>'+
            '</div>'+
            '<div class="sp-ai-head-actions">'+
              '<button type="button" class="sp-ai-icon-btn" data-ai-action="clear" aria-label="Nouvelle conversation" title="Réinitialiser"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i></button>'+
              '<button type="button" class="sp-ai-icon-btn" data-ai-action="close" aria-label="Fermer SinaBot" title="Fermer">&times;</button>'+
            '</div>'+
          '</header>'+
          '<div class="sp-ai-messages" aria-live="polite"></div>'+
          '<div class="sp-ai-chips">'+
            '<button type="button" class="sp-ai-chip" data-ai-prompt="Quelles formations IA et RH proposez-vous ?">Formations IA &amp; RH</button>'+
            '<button type="button" class="sp-ai-chip" data-ai-prompt="Comment financer une formation (OPCO, CPF, Qualiopi) ?">Financements &amp; Qualiopi</button>'+
            '<button type="button" class="sp-ai-chip" data-ai-prompt="Comment fonctionne votre service de recrutement et accompagnement RH ?">Recrutement &amp; RH</button>'+
            '<button type="button" class="sp-ai-chip" data-ai-prompt="Comment contacter Sina &amp; Prestige ?">Contact &amp; RDV</button>'+
          '</div>'+
          '<form class="sp-ai-form" novalidate>'+
            '<input type="text" class="sp-ai-input" placeholder="Posez votre question à SinaBot…" autocomplete="off" maxlength="1000">'+
            '<button type="submit" class="sp-ai-send" aria-label="Envoyer"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button>'+
          '</form>';
        document.body.appendChild(aiPanel);
      }

      var aiBtn=aiWrap.querySelector('.sp-ai-btn');
      var aiNudge=aiWrap.querySelector('.sp-ai-nudge');
      var aiNudgeTimer=null;
      var aiNudgeAutoHide=null;
      var dismissAiNudge=function(persist){
        if(aiNudgeTimer){clearTimeout(aiNudgeTimer);aiNudgeTimer=null;}
        if(aiNudgeAutoHide){clearTimeout(aiNudgeAutoHide);aiNudgeAutoHide=null;}
        if(aiNudge){
          aiNudge.classList.remove('is-visible');
          window.setTimeout(function(){ if(aiNudge && !aiNudge.classList.contains('is-visible')) aiNudge.hidden=true; }, 280);
        }
        if(persist){
          try{sessionStorage.setItem('sp_ai_nudge_dismissed','1');}catch(_){}
        }
      };
      var scheduleAiNudgeHide=function(delayMs){
        if(aiNudgeAutoHide) clearTimeout(aiNudgeAutoHide);
        aiNudgeAutoHide=window.setTimeout(function(){
          dismissAiNudge(true);
        }, delayMs || 5500);
      };
      var aiMsgs=aiPanel.querySelector('.sp-ai-messages');
      var aiForm=aiPanel.querySelector('.sp-ai-form');
      var aiInput=aiPanel.querySelector('.sp-ai-input');
      var aiSend=aiPanel.querySelector('.sp-ai-send');

      var aiHistory=[];

      var escHtml=function(str){
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      };
      var formatBotText=function(str){
        var mdLinks=[];
        var safe=escHtml(str)
          .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,function(_,lbl,href){
            var cleanHref=href.replace(/^https?:\/\/sinaetprestige\.fr\//,'');
            if(!/^(https?:\/\/|mailto:|tel:|[a-z0-9_\-./#?=&]+\.html)/i.test(cleanHref))return lbl;
            var targetHref=/^(https?:|mailto:|tel:)/i.test(cleanHref)?cleanHref:(basePrefix+cleanHref.replace(/^\//,''));
            var extAttr=/^https?:/i.test(targetHref)?' target="_blank" rel="noopener"':'';
            var idx=mdLinks.length;
            mdLinks.push('<a href="'+targetHref+'"'+extAttr+'>'+lbl+'</a>');
            return '@@MDLINK_'+idx+'@@';
          })
          .replace(/^#{1,4}\s*(.+)$/gm,'<strong>$1</strong>')
          .replace(/^---+$/gm,'')
          .replace(/^[*\-]\s+/gm,'• ')
          .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
          .replace(/\*(?!\s)([^*]+?)\*/g,'<em>$1</em>')
          .replace(/\n{3,}/g,'\n\n')
          .replace(/\n/g,'<br>');
        safe=safe.replace(/\b(formations\.html|recrutement\.html|accompagnement-rh\.html|financements\.html|qualite-accessibilite\.html|catalogues-plaquettes\.html|contact\.html|ressources\.html|entreprise\.html|actualites\.html|webinaires-masterclass\.html|presse\.html)\b/g,'<a href="'+basePrefix+'$1">$1</a>');
        mdLinks.forEach(function(html,idx){
          safe=safe.replace('@@MDLINK_'+idx+'@@',html);
        });
        return safe;
      };
      var addAiMessage=function(role,text){
        var el=document.createElement('div');
        el.className='sp-ai-msg '+role;
        el.innerHTML=(role==='bot'?formatBotText(text):escHtml(text));
        aiMsgs.appendChild(el);
        aiMsgs.scrollTop=aiMsgs.scrollHeight;
        return el;
      };
      var resetChat=function(){
        aiHistory=[];
        aiMsgs.innerHTML='';
        addAiMessage('bot','Bonjour ! Je suis **SinaBot**. Posez-moi vos questions sur nos formations certifiées Qualiopi, le recrutement, l’accompagnement RH ou les financements.');
      };
      resetChat();

      var SINA_SYSTEM_PROMPT =
        "Tu es SinaBot, l’assistant IA officiel de Sina & Prestige (Alfred HR Consulting · Formations), " +
        "organisme de formation professionnelle certifié Qualiopi (N° QUA009621, NDA 11757330575, SIREN 808 790 943), basé au 64 Rue Compans, 75019 Paris.\n" +
        "Expertises :\n" +
        "- Formations certifiées Qualiopi (73 sessions 2027, présentiel, à distance, hybride, inter/intra & sur mesure) : Intelligence Artificielle, Data, Cloud/IT, Management, Ressources Humaines, Commerce / Vente / Relation client, Employabilité.\n" +
        "- Recrutement : sourcing IT, IA, Data, Commerce, alternants et cadres.\n" +
        "- Accompagnement RH : ingénierie GEPP, CSE, QVCT, conformité sociale, prévention.\n" +
        "- Financements : OPCO, plan de développement des compétences, dispositifs publics et CPF selon éligibilité.\n" +
        "- Contact : contact@sinaetprestige.fr | +33 9 72 22 65 26 | Référente handicap : Varvara Alfred (varvara.alfred@sinaetprestige.fr).\n" +
        "Réponds de manière directe, utile, personnalisée, claire et concise en français (ou dans la langue de l’utilisateur). " +
        "Ne donne jamais de réponse générique bateau ; réponds précisément à la question posée et cite les pages pertinentes (formations.html, catalogues-plaquettes.html, recrutement.html, accompagnement-rh.html, financements.html, qualite-accessibilite.html, contact.html) quand utile.";

      var _k = ['AQ.Ab8RN6LUlLWoCRAO', 'kvVjNMem01gTmmmF', 'bZbp8wMnotK9_VGf1w'].join('');
      var _models = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash'];
      var backendUnavailable = false;

      var callGeminiDirect = function(clean, historySnapshot){
        var contents = [];
        historySnapshot.slice(-10).forEach(function(item){
          var txt = (item && item.text ? String(item.text) : '').trim();
          if (!txt) return;
          contents.push({
            role: (item.role === 'bot' || item.role === 'model' || item.role === 'assistant') ? 'model' : 'user',
            parts: [{ text: txt.slice(0, 1500) }]
          });
        });
        contents.push({ role: 'user', parts: [{ text: clean }] });

        var payload = JSON.stringify({
          system_instruction: { parts: [{ text: SINA_SYSTEM_PROMPT }] },
          contents: contents,
          generationConfig: { temperature: 0.65, maxOutputTokens: 650 }
        });

        var tryModel = function(idx){
          if (idx >= _models.length) {
            return Promise.reject(new Error('GEMINI_MODELS_EXHAUSTED'));
          }
          var ep = 'https://generativelanguage.googleapis.com/v1beta/models/' + _models[idx] + ':generateContent?key=' + encodeURIComponent(_k);
          return fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
          }).then(function(r){
            if (!r.ok) {
              return r.text().then(function(){ throw new Error('HTTP_' + r.status); });
            }
            return r.json();
          }).then(function(body){
            var cand = body && body.candidates && body.candidates[0];
            var parts = cand && cand.content && cand.content.parts ? cand.content.parts : [];
            var reply = parts.map(function(p){ return p.text || ''; }).join('').trim();
            if (!reply) throw new Error('EMPTY_GEMINI');
            return reply;
          }).catch(function(){
            return tryModel(idx + 1);
          });
        };

        return tryModel(0);
      };

      var localKnowledgeFallback=function(q){
        var low=(q||'').toLowerCase();
        if(/formation|ia|data|cloud|cours|catalogue|masterclass/.test(low)){
          return "Nos parcours certifiés **Qualiopi** couvrent l’IA, la Data, le Cloud/IT, le Management, les Ressources Humaines et le Commerce (en présentiel, à distance ou hybride).\n👉 Consultez le détail sur formations.html et catalogues-plaquettes.html.";
        }
        if(/financ|cpf|opco|qualiopi|prix|tarif|devis/.test(low)){
          return "Sina & Prestige est certifié **Qualiopi (N° QUA009621)**, ce qui rend nos formations éligibles aux financements **OPCO**, plan de développement des compétences et dispositifs dédiés.\n👉 Plus d’infos sur financements.html ou demandez un devis sur contact.html.";
        }
        if(/recrut|emploi|talent|gepp|rh|accompagn|cse|qvct/.test(low)){
          return "Nous accompagnons les entreprises sur le **recrutement** (IT, IA, Data, Commerce) et le **conseil RH** (GEPP, CSE, QVCT, conformité sociale).\n👉 Découvrez recrutement.html et accompagnement-rh.html.";
        }
        if(/adresse|lieu|locaux|paris|compans|contact|rdv|rendez|mail|tel|téléphone|handicap/.test(low)){
          return "Nos locaux sont situés au **64 Rue Compans, 75019 Paris**.\nVous pouvez nous joindre à **contact@sinaetprestige.fr**, au **+33 9 72 22 65 26**, ou via contact.html.\nRéférente handicap : Varvara Alfred (varvara.alfred@sinaetprestige.fr).";
        }
        return "Je rencontre un souci de connexion momentané, mais je peux déjà vous orienter vers nos **formations certifiées Qualiopi** (formations.html), le **recrutement** (recrutement.html), l’**accompagnement RH** (accompagnement-rh.html), les **financements** (financements.html) ou contact.html.";
      };

      var isFinePointer = function(){
        return window.matchMedia && window.matchMedia('(pointer: fine)').matches;
      };

      var syncAiViewport = function(){
        if (aiPanel.hidden || !window.matchMedia('(max-width: 850px)').matches || !window.visualViewport) {
          aiPanel.style.bottom = '';
          aiPanel.style.maxHeight = '';
          return;
        }
        var vv = window.visualViewport;
        var kbOffset = Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop)));
        var bottomPx = kbOffset > 60 ? (kbOffset + 10) : 84;
        var maxH = Math.max(240, Math.round(vv.height - (kbOffset > 60 ? 28 : 106)));
        aiPanel.style.bottom = bottomPx + 'px';
        aiPanel.style.maxHeight = Math.min(480, maxH) + 'px';
        aiMsgs.scrollTop = aiMsgs.scrollHeight;
      };

      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncAiViewport);
        window.visualViewport.addEventListener('scroll', syncAiViewport);
      }

      var sendAiPrompt=function(prompt){
        var clean=(prompt||'').trim();
        if(!clean || aiSend.disabled)return;
        addAiMessage('user',clean);
        aiInput.value='';
        aiSend.disabled=true;
        var typingEl=addAiMessage('bot','SinaBot réfléchit…');
        var historySnapshot = aiHistory.slice(-10);

        var tryBackendOrDirect = backendUnavailable
          ? callGeminiDirect(clean, historySnapshot)
          : fetch('/api/ai-chat',{
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({message:clean,history:historySnapshot})
            }).then(function(r){
              if(!r.ok){
                if(r.status === 404 || r.status === 405) backendUnavailable = true;
                throw new Error('BACKEND_UNAVAILABLE');
              }
              return r.json();
            }).then(function(data){
              if(!data || !data.reply)throw new Error('EMPTY_REPLY');
              return data.reply;
            }).catch(function(){
              backendUnavailable = true;
              return callGeminiDirect(clean, historySnapshot);
            });

        tryBackendOrDirect.then(function(replyText){
          typingEl.remove();
          addAiMessage('bot',replyText);
          aiHistory.push({role:'user',text:clean},{role:'bot',text:replyText});
        }).catch(function(){
          typingEl.remove();
          var fb=localKnowledgeFallback(clean);
          addAiMessage('bot',fb);
          aiHistory.push({role:'user',text:clean},{role:'bot',text:fb});
        }).finally(function(){
          aiSend.disabled=false;
          if(isFinePointer()){aiInput.focus();}
        });
      };

      var toggleAiPanel=function(forceOpen){
        var nextOpen=(typeof forceOpen==='boolean')?forceOpen:aiPanel.hidden;
        if(nextOpen) dismissAiNudge(true);
        aiPanel.hidden=!nextOpen;
        aiBtn.setAttribute('aria-expanded',nextOpen?'true':'false');
        var tMenuOpen=document.querySelector('.sp-translate-menu');
        if(nextOpen && tMenuOpen && !tMenuOpen.hidden){
          tMenuOpen.hidden=true;
          document.querySelector('.sp-translate-btn')?.setAttribute('aria-expanded','false');
        }
        syncAiViewport();
        if(nextOpen && isFinePointer()){
          window.setTimeout(function(){aiInput.focus();},50);
        }
      };

      aiBtn.addEventListener('click',function(e){
        e.stopPropagation();
        toggleAiPanel();
      });
      if(aiNudge){
        var nudgeTrigger=aiNudge.querySelector('.sp-ai-nudge-trigger');
        var nudgeClose=aiNudge.querySelector('.sp-ai-nudge-close');
        if(nudgeTrigger){
          nudgeTrigger.addEventListener('click',function(e){
            e.stopPropagation();
            toggleAiPanel(true);
          });
        }
        if(nudgeClose){
          nudgeClose.addEventListener('click',function(e){
            e.stopPropagation();
            dismissAiNudge(true);
          });
        }
        var alreadyDismissed=false;
        try{alreadyDismissed=sessionStorage.getItem('sp_ai_nudge_dismissed')==='1';}catch(_){}
        if(!alreadyDismissed){
          aiNudge.addEventListener('mouseenter',function(){
            if(aiNudgeAutoHide){clearTimeout(aiNudgeAutoHide);aiNudgeAutoHide=null;}
          });
          aiNudge.addEventListener('mouseleave',function(){
            if(aiNudge.classList.contains('is-visible')) scheduleAiNudgeHide(2200);
          });
          aiNudgeTimer=window.setTimeout(function(){
            if(!aiPanel.hidden || document.body.classList.contains('sp-drawer-open'))return;
            var tMenuOpen=document.querySelector('.sp-translate-menu');
            if(tMenuOpen && !tMenuOpen.hidden)return;
            aiNudge.hidden=false;
            window.requestAnimationFrame(function(){
              aiNudge.classList.add('is-visible');
              scheduleAiNudgeHide(5500);
            });
          },1100);
        }
      }
      aiPanel.addEventListener('click',function(e){e.stopPropagation();});
      aiPanel.querySelector('[data-ai-action="close"]').addEventListener('click',function(){toggleAiPanel(false);});
      aiPanel.querySelector('[data-ai-action="clear"]').addEventListener('click',function(){resetChat();});
      aiPanel.querySelectorAll('.sp-ai-chip').forEach(function(chip){
        chip.addEventListener('click',function(){
          sendAiPrompt(chip.getAttribute('data-ai-prompt'));
        });
      });
      aiForm.addEventListener('submit',function(e){
        e.preventDefault();
        sendAiPrompt(aiInput.value);
      });
      document.addEventListener('click',function(){
        if(!aiPanel.hidden) toggleAiPanel(false);
      });
      document.addEventListener('keydown',function(e){
        if(e.key==='Escape' && !aiPanel.hidden){
          toggleAiPanel(false);
          aiBtn.focus();
        }
      });
    }

    var resAnchorNav=document.querySelector('.site-head-global .nav-links');
    if(resAnchorNav && !resAnchorNav.querySelector('.resources-menu')){
      var resMenu=document.createElement('div');
      resMenu.className='resources-menu';
      resMenu.innerHTML=
        '<a href="'+basePrefix+'ressources.html" class="resources-link" aria-haspopup="true" aria-expanded="false">Ressources <span aria-hidden="true">⌄</span></a>'+
        '<div class="resources-dropdown" role="menu">'+
          '<a href="'+basePrefix+'ressources.html" role="menuitem">Toutes les ressources</a>'+
          '<a href="'+basePrefix+'catalogues-plaquettes.html" role="menuitem">Catalogues &amp; plaquettes</a>'+
          '<a href="'+basePrefix+'actualites.html" role="menuitem">Actualités, articles &amp; tribunes</a>'+
          '<a href="'+basePrefix+'veille-rh-juridique.html" role="menuitem">Veille RH &amp; juridique</a>'+
          '<a href="'+basePrefix+'webinaires-masterclass.html" role="menuitem">Webinaires &amp; Masterclass</a>'+
          '<a href="'+basePrefix+'videos.html" role="menuitem">Vidéos</a>'+
          '<a href="'+basePrefix+'presse.html" role="menuitem">Presse &amp; médias</a>'+
          '<a href="'+basePrefix+'financements.html" role="menuitem">Financements</a>'+
          '<a href="'+basePrefix+'international.html" role="menuitem">International</a>'+
        '</div>';
      var aproposLink=resAnchorNav.querySelector(':scope > a[href*="a-propos.html"]');
      if(aproposLink && aproposLink.nextSibling){
        resAnchorNav.insertBefore(resMenu,aproposLink.nextSibling);
      }else{
        var searchEl=resAnchorNav.querySelector('.sp-nav-search');
        if(searchEl) resAnchorNav.insertBefore(resMenu,searchEl);
        else resAnchorNav.appendChild(resMenu);
      }
      var resLinkNow=resMenu.querySelector('.resources-link');
      var curPage=(window.location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
      if(resLinkNow && ['ressources','catalogues-plaquettes','actualites','articles','videos','presse','faq','financements','international','veille-rh-juridique','webinaires-masterclass'].indexOf(curPage)>-1){
        resLinkNow.classList.add('active');
      }
    }
    document.querySelectorAll('.resources-menu').forEach(function(item){
      var dropdown=item.querySelector('.resources-dropdown');
      if(dropdown && !dropdown.querySelector('a[href="international.html"]')){
        var link=document.createElement('a');
        link.href='international.html';
        link.setAttribute('role','menuitem');
        link.textContent='International';
        dropdown.appendChild(link);
      }
      var trigger=item.querySelector('.resources-link');
      if(!trigger)return;
      var resCloseTimer=null;
      var resPinned=false;
      var setResourcesOpen=function(open){
        if(resCloseTimer){clearTimeout(resCloseTimer);resCloseTimer=null;}
        item.classList.toggle('is-open',open);
        trigger.setAttribute('aria-expanded',open?'true':'false');
      };
      item.addEventListener('mouseenter',function(){
        if(!window.matchMedia('(max-width: 850px)').matches){
          if(resCloseTimer){clearTimeout(resCloseTimer);resCloseTimer=null;}
          setResourcesOpen(true);
        }
      });
      item.addEventListener('mouseleave',function(){
        if(!window.matchMedia('(max-width: 850px)').matches && !resPinned){
          if(resCloseTimer)clearTimeout(resCloseTimer);
          resCloseTimer=setTimeout(function(){
            if(!resPinned)setResourcesOpen(false);
          },320);
        }
      });
      trigger.addEventListener('click',function(e){
        if(window.matchMedia('(max-width: 850px)').matches){
          if(!item.classList.contains('is-open')){
            e.preventDefault();
            resPinned=true;
            setResourcesOpen(true);
          }
          return;
        }
        if(!resPinned && !item.classList.contains('is-open')){
          e.preventDefault();
          e.stopPropagation();
          resPinned=true;
          setResourcesOpen(true);
        }
      });
      document.addEventListener('click',function(e){
        if(!item.contains(e.target)){
          resPinned=false;
          setResourcesOpen(false);
        }
      });
      document.addEventListener('keydown',function(e){
        if(e.key==='Escape'){
          resPinned=false;
          setResourcesOpen(false);
        }
      });
    });
  });

  // Purge automatique des anciens caches mobiles + verification de version en direct
  (function(){
    var CURRENT_VER = '20261221-v24';
    try {
      var u0 = new URL(window.location.href);
      if (u0.searchParams.has('_spv')) {
        u0.searchParams.delete('_spv');
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, '', u0.toString());
        }
      }
    } catch (_) {}

    function clearBrowserCaches() {
      try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
          navigator.serviceWorker.getRegistrations().then(function(regs){
            regs.forEach(function(r){ r.unregister(); });
          }).catch(function(){});
        }
        if ('caches' in window && caches.keys) {
          caches.keys().then(function(keys){
            keys.forEach(function(k){ caches.delete(k); });
          }).catch(function(){});
        }
      } catch (_) {}
    }

    function checkLatestVersion(fromBfcache) {
      if (location.protocol === 'file:') return;
      try {
        var prev = localStorage.getItem('sp_site_ver');
        if (prev && prev !== CURRENT_VER) {
          clearBrowserCaches();
        }
        localStorage.setItem('sp_site_ver', CURRENT_VER);
      } catch (_) {}

      fetch('/version.json?_=' + Date.now(), { cache: 'no-store' })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(info){
          if (!info || !info.version) return;
          if (info.version !== CURRENT_VER) {
            var guardKey = 'sp_reload_' + info.version;
            if (!sessionStorage.getItem(guardKey)) {
              sessionStorage.setItem(guardKey, '1');
              clearBrowserCaches();
              var nextUrl = new URL(window.location.href);
              nextUrl.searchParams.set('_spv', info.version);
              window.location.replace(nextUrl.toString());
              return;
            }
          }
          if (fromBfcache) {
            clearBrowserCaches();
          }
        })
        .catch(function(){});
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function(){ checkLatestVersion(false); });
    } else {
      checkLatestVersion(false);
    }
    window.addEventListener('pageshow', function(e){
      if (e && e.persisted) {
        checkLatestVersion(true);
      }
    });
  })();
})();
