// Navigation cache revision: 2026-11-04-5
(function(){'use strict';

// Hamburger menu
var hamburger=document.getElementById('hamburger');
var categoryMenu=document.querySelector('.category-menu');

// Keep the Roma Tarihi subcategory available across legacy static pages.
if (categoryMenu){
    var historyMenu=categoryMenu.querySelector('.has-dropdown > a[href$="tarih"] + .dropdown-menu');
    if (historyMenu&&!historyMenu.querySelector('a[href$="roma-tarihi"]')){
        var egyptLink=historyMenu.querySelector('a[href$="antik-misir-tarihi"]');
        var romaItem=document.createElement('li');
        var romaLink=document.createElement('a');
        var prefix=egyptLink&&egyptLink.getAttribute('href').indexOf('../')===0?'../':'';
        romaLink.href=prefix+'roma-tarihi';
        romaLink.textContent='Roma Tarihi';
        romaItem.appendChild(romaLink);
        historyMenu.appendChild(romaItem);
    }
}

if (hamburger&&categoryMenu){
    if (!categoryMenu.id) categoryMenu.id='category-menu';
    hamburger.setAttribute('aria-controls',categoryMenu.id);
    hamburger.setAttribute('aria-expanded','false');

    hamburger.addEventListener('click',function(){
        hamburger.classList.toggle('active');
        categoryMenu.classList.toggle('active');
        var isOpen=categoryMenu.classList.contains('active');
        hamburger.setAttribute('aria-expanded',isOpen?'true':'false');
        document.body.style.overflow=isOpen?'hidden':'';
    });

    categoryMenu.querySelectorAll('a').forEach(function(link){
        link.addEventListener('click',function(){
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded','false');
            categoryMenu.classList.remove('active');
            document.body.style.overflow='';
            document.querySelectorAll('.has-dropdown.mobile-open').forEach(function(el){
                el.classList.remove('mobile-open');
                var button=el.querySelector(':scope > .dropdown-toggle');
                if (button) button.setAttribute('aria-expanded','false');
            });
        });
    });
}

// Dropdown buttons keep category links navigable
document.querySelectorAll('.has-dropdown').forEach(function(item,index){
    var trigger=item.querySelector(':scope > a');
    var menu=item.querySelector(':scope > .dropdown-menu');
    if (!trigger||!menu) return;

    var arrow=trigger.querySelector('.dropdown-arrow');
    var toggle=document.createElement('button');
    var label=trigger.textContent.replace('▼','').trim();
    toggle.type='button';
    toggle.className='dropdown-toggle';
    toggle.setAttribute('aria-label',label+' alt kategorilerini aç');
    toggle.setAttribute('aria-expanded','false');

    if (!menu.id) menu.id='submenu-'+(index+1);
    toggle.setAttribute('aria-controls',menu.id);

    if (arrow){
        trigger.removeChild(arrow);
        toggle.appendChild(arrow);
    } else {
        toggle.innerHTML='<span class="dropdown-arrow" aria-hidden="true">&#9660;</span>';
    }
    item.insertBefore(toggle,menu);

    item.addEventListener('mouseenter',function(){
        if (window.innerWidth>992) item.classList.add('hover-open');
    });
    item.addEventListener('mouseleave',function(){
        item.classList.remove('hover-open');
    });

    toggle.addEventListener('click',function(e){
        e.preventDefault();
        e.stopPropagation();
        var mobile=window.innerWidth<=992;
        var activeClass=mobile?'mobile-open':'open';
        var isOpen=item.classList.contains(activeClass);

        document.querySelectorAll('.has-dropdown.open,.has-dropdown.mobile-open').forEach(function(el){
            el.classList.remove('open','mobile-open');
            var button=el.querySelector(':scope > .dropdown-toggle');
            if (button) button.setAttribute('aria-expanded','false');
        });

        if (!isOpen){
            item.classList.add(activeClass);
            toggle.setAttribute('aria-expanded','true');
        }
    });
});

// Close menus on outside click
document.addEventListener('click',function(e){
    if (!e.target.closest('.has-dropdown')){
        document.querySelectorAll('.has-dropdown.open,.has-dropdown.mobile-open').forEach(function(el){
            el.classList.remove('open','mobile-open');
            var button=el.querySelector(':scope > .dropdown-toggle');
            if (button) button.setAttribute('aria-expanded','false');
        });
    }
});

// Close navigation with Escape
document.addEventListener('keydown',function(e){
    if (e.key!=='Escape') return;

    document.querySelectorAll('.has-dropdown.open,.has-dropdown.mobile-open').forEach(function(el){
        el.classList.remove('open','mobile-open');
        var button=el.querySelector(':scope > .dropdown-toggle');
        if (button) button.setAttribute('aria-expanded','false');
    });

    if (categoryMenu&&categoryMenu.classList.contains('active')){
        categoryMenu.classList.remove('active');
        if (hamburger){
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded','false');
            hamburger.focus();
        }
        document.body.style.overflow='';
    }
});

// Contact form
var contactForm=document.querySelector('.contact-form');
if (contactForm){
    contactForm.addEventListener('submit',function(e){
        if (!this.action.startsWith('mailto:')) return;
        e.preventDefault();
        var formData=new FormData(this);
        var subject='Antik Bilge iletişim mesajı';
        var body='Adınız: '+formData.get('name')+'\r\n'+
            'E-posta adresiniz: '+formData.get('email')+'\r\n\r\n'+formData.get('message');
        var status=this.querySelector('.contact-status');
        if (status) status.textContent='E-posta uygulamanız açılmadıysa iletişim adresine doğrudan yazabilirsiniz.';
        window.location.href=this.action+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    });
}

// Shared back-to-top control, independent of legacy stylesheet versions.
if (!document.getElementById('back-to-top')){
    var backToTopStyle=document.createElement('style');
    backToTopStyle.textContent=`
        .back-to-top{position:fixed;right:16px;right:max(16px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);z-index:999;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:1px solid #d4b896;border-radius:50%;background:#f5e8c8;color:#1e3a5f;box-shadow:0 2px 8px rgba(0,0,0,.16);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .back-to-top[hidden]{display:none}
        .back-to-top svg{width:24px;height:24px;pointer-events:none}
        .back-to-top:focus-visible{outline:3px solid #1e3a5f;outline-offset:3px}
        @media(hover:hover){.back-to-top:hover{background:#1e3a5f;color:#fff}}
        @media(max-width:600px){.back-to-top{right:8px;right:max(8px,env(safe-area-inset-right))}}
    `;
    document.head.appendChild(backToTopStyle);
    var backToTop=document.createElement('button');
    backToTop.id='back-to-top';
    backToTop.className='back-to-top';
    backToTop.type='button';
    backToTop.hidden=true;
    backToTop.setAttribute('aria-label','Sayfanın başına dön');
    backToTop.title='Sayfanın başına dön';
    backToTop.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(backToTop);
    var backToTopFrame=0;
    function updateBackToTop(){
        backToTopFrame=0;
        backToTop.hidden=window.scrollY<=300;
    }
    window.addEventListener('scroll',function(){
        if (!backToTopFrame) backToTopFrame=window.requestAnimationFrame(updateBackToTop);
    },{passive:true});
    window.addEventListener('pageshow',updateBackToTop);
    backToTop.addEventListener('click',function(){
        var reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({top:0,left:0,behavior:reduceMotion?'instant':'smooth'});
        // Keep keyboard focus near the destination after the button is hidden.
        var destination=document.querySelector('.top-nav a,.logo a,a.logo,main,h1');
        if (destination){
            var temporaryFocus=!destination.matches('a[href],button,input,select,textarea,[tabindex]');
            if (temporaryFocus){
                destination.setAttribute('tabindex','-1');
                destination.addEventListener('blur',function(){destination.removeAttribute('tabindex');},{once:true});
            }
            destination.focus({preventScroll:true});
        }
    });
    updateBackToTop();
}

// Article reading time
var articleBody=document.querySelector('.article-body');
if (articleBody){
    var text=articleBody.textContent||articleBody.innerText;
    var wordCount=text.trim().split(/\s+/).length;
    var readingTime=Math.ceil(wordCount/200);
    var readTimeEl=document.querySelector('.article-header .read-time');
    if (readTimeEl){
        readTimeEl.textContent=readingTime+' dk okuma';
    }
}

// Protect images from right-click
var protectedImages=document.querySelectorAll('.about-logo,.protected-image');
protectedImages.forEach(function(img){
    img.addEventListener('contextmenu',function(e){
        e.preventDefault();
        return false;
    });
    img.addEventListener('dragstart',function(e){
        e.preventDefault();
        return false;
    });
});

// İskandinav Mitolojisi category link
document.querySelectorAll('.dropdown-menu').forEach(function(menu){
    var mythologyLink=menu.querySelector('a[href$="mezopotamya-mitolojisi"]');
    if(mythologyLink&&!menu.querySelector('a[href$="iskandinav-mitolojisi"]')){
        var item=document.createElement('li');
        var link=document.createElement('a');
        var isArticle=window.location.pathname.indexOf('/articles/')!==-1;
        link.href=(isArticle?'../':'')+'iskandinav-mitolojisi';
        link.textContent='İskandinav Mitolojisi';
        item.appendChild(link);
        mythologyLink.parentNode.insertAdjacentElement('afterend',item);
    }
});


// Odin article listing for the newly opened Scandinavian mythology category
(function(){
    if(document.querySelector('a[href="articles/odin-kimdir"]')) return;
    var card='<article class="article-card-horizontal"><a class="article-thumb" href="articles/odin-kimdir"><img alt="Lejre’de bulunan gümüş Odin figürini" height="900" loading="lazy" src="images/odin-lejre-figurini-kapak.webp" style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" width="1600"><span class="article-category">İskandinav Mitolojisi</span></a><div class="article-content"><h3><a href="articles/odin-kimdir">Odin Kimdir? İskandinav Mitolojisinin Baş Tanrısının Gerçek Hikâyesi</a></h3><p>Tek gözün bedelinden rünlere, Valhalla’dan Ragnarök’e: Edda metinleri ve tarihî eserlerle Odin’in gerçek hikâyesi.</p><div class="article-meta"><time datetime="2026-11-02">2 Kasım 2026</time><span class="read-time">28 dk okuma</span></div></div></article>';
    var path=window.location.pathname.replace(/\/$/,'');
    if(path.endsWith('/iskandinav-mitolojisi')){
        var empty=document.querySelector('.empty-category');
        if(empty) empty.outerHTML=card;
    }else if(path.endsWith('/index')||path===''){
        var list=document.querySelector('.main-content .articles-list');
        if(list) list.insertAdjacentHTML('afterbegin',card);
    }else if(path.endsWith('/mitoloji')){
        var main=document.querySelector('.main-content');
        if(main) main.insertAdjacentHTML('afterbegin','<div class="content-section"><div class="section-header"><h2><a href="iskandinav-mitolojisi">İskandinav Mitolojisi</a></h2><a class="view-all" href="iskandinav-mitolojisi">Tümünü Gör</a></div><div class="articles-list">'+card+'</div></div>');
    }
})();


// Thor and Loki article listing
(function(){
    if(document.querySelector('a[href="articles/thor-ve-loki-marveldan-farklari"]')) return;
    var card='<article class="article-card-horizontal"><a class="article-thumb" href="articles/thor-ve-loki-marveldan-farklari"><img alt="Eyrarland Thor heykelciği ve Snaptun Taşı" height="900" loading="lazy" src="images/thor-ve-loki-marveldan-farklari-kapak.webp" style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" width="1600"><span class="article-category">İskandinav Mitolojisi</span></a><div class="article-content"><h3><a href="articles/thor-ve-loki-marveldan-farklari">Thor ve Loki: Marvel’dan Farkları ve Gerçek Mitolojik Hikâyeleri</a></h3><p>Gerçekte kardeşler mi? Mjölnir’in layıklık kuralından Hel ve Hela’ya, Edda metinleriyle Marvel’ın değiştirdiği ayrıntılar.</p><div class="article-meta"><time datetime="2026-11-03">3 Kasım 2026</time><span class="read-time">28 dk okuma</span></div></div></article>';
    var path=window.location.pathname.replace(/\/$/,'');
    if(path.endsWith('/iskandinav-mitolojisi')){
        var list=document.querySelector('.main-content .articles-list');
        if(list) list.insertAdjacentHTML('afterbegin',card);
    }else if(path.endsWith('/index')||path===''||path==='/'){
        var homeList=document.querySelector('.main-content .articles-list');
        if(homeList) homeList.insertAdjacentHTML('afterbegin',card);
    }else if(path.endsWith('/mitoloji')){
        var scandi=Array.from(document.querySelectorAll('.content-section')).find(function(section){var a=section.querySelector('.section-header a[href="iskandinav-mitolojisi"]');return !!a;});
        if(scandi){var articles=scandi.querySelector('.articles-list');if(articles) articles.insertAdjacentHTML('afterbegin',card);}
        else{var main=document.querySelector('.main-content');if(main) main.insertAdjacentHTML('afterbegin','<div class="content-section"><div class="section-header"><h2><a href="iskandinav-mitolojisi">İskandinav Mitolojisi</a></h2><a class="view-all" href="iskandinav-mitolojisi">Tümünü Gör</a></div><div class="articles-list">'+card+'</div></div>');}
    }
})();


// Ragnarök article listing
(function(){
    if(document.querySelector('a[href="articles/ragnarok-nedir"]')) return;
    var card='<article class="article-card-horizontal"><a class="article-thumb" href="articles/ragnarok-nedir"><img alt="George Wright’ın Ragnarök savaşını betimleyen 1908 tarihli çizimi" height="900" loading="lazy" src="images/ragnarok-nedir-tanrilarin-sonu-kapak.webp" style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" width="1600"><span class="article-category">İskandinav Mitolojisi</span></a><div class="article-content"><h3><a href="articles/ragnarok-nedir">Ragnarök Nedir? İskandinav Mitolojisinde Tanrıların Sonu</a></h3><p>Tanrıların son savaşından yeni dünyanın doğuşuna; Odin, Thor, Loki, Fenrir ve Surtr’ın kaderini Edda kaynaklarıyla inceleyin.</p><div class="article-meta"><time datetime="2026-11-04">4 Kasım 2026</time><span class="read-time">29 dk okuma</span></div></div></article>';
    var path=window.location.pathname.replace(/\/$/,'');
    if(path.endsWith('/iskandinav-mitolojisi')){
        var list=document.querySelector('.main-content .articles-list');
        if(list) list.insertAdjacentHTML('afterbegin',card);
    }else if(path.endsWith('/index')||path===''||path==='/'){
        var homeList=document.querySelector('.main-content .articles-list');
        if(homeList) homeList.insertAdjacentHTML('afterbegin',card);
    }else if(path.endsWith('/mitoloji')){
        var scandi=Array.from(document.querySelectorAll('.content-section')).find(function(section){return !!section.querySelector('.section-header a[href="iskandinav-mitolojisi"]');});
        if(scandi){var articles=scandi.querySelector('.articles-list');if(articles) articles.insertAdjacentHTML('afterbegin',card);}
        else{var main=document.querySelector('.main-content');if(main) main.insertAdjacentHTML('afterbegin','<div class="content-section"><div class="section-header"><h2><a href="iskandinav-mitolojisi">İskandinav Mitolojisi</a></h2><a class="view-all" href="iskandinav-mitolojisi">Tümünü Gör</a></div><div class="articles-list">'+card+'</div></div>');}
    }
})();


// Bizans Tarihi category link
document.querySelectorAll('.dropdown-menu').forEach(function(menu){
    var ottomanLink=menu.querySelector('a[href$="osmanli-tarihi"]');
    if(ottomanLink&&!menu.querySelector('a[href$="bizans-tarihi"]')){
        var item=document.createElement('li');
        var link=document.createElement('a');
        var isArticle=window.location.pathname.indexOf('/articles/')!==-1;
        link.href=(isArticle?'../':'')+'bizans-tarihi';
        link.textContent='Bizans Tarihi';
        item.appendChild(link);
        ottomanLink.parentNode.insertAdjacentElement('afterend',item);
    }
});


// Ayasofya article listing
(function(){
    if(document.querySelector('a[href="articles/ayasofyanin-hikayesi-bizanstan-bugune"]')) return;
    var card='<article class="article-card-horizontal"><a class="article-thumb" href="articles/ayasofyanin-hikayesi-bizanstan-bugune"><img alt="Ayasofya’nın dış görünüşü" height="900" loading="lazy" src="images/ayasofyanin-hikayesi-bizanstan-bugune-kapak.webp" style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" width="1600"><span class="article-category">Bizans Tarihi</span></a><div class="article-content"><h3><a href="articles/ayasofyanin-hikayesi-bizanstan-bugune">Ayasofya’nın Hikâyesi: Bizans’tan Bugüne</a></h3><p>Üç Ayasofya’dan Justinianus’un kubbesine, Bizans mozaiklerinden Osmanlı müdahalelerine ve bugünkü kullanımına uzanan 1.500 yıllık hikâye.</p><div class="article-meta"><time datetime="2026-11-04">4 Kasım 2026</time><span class="read-time">30 dk okuma</span></div></div></article>';
    var path=window.location.pathname.replace(/\/$/,'');
    if(path.endsWith('/bizans-tarihi')){var list=document.querySelector('.main-content .articles-list');if(list)list.insertAdjacentHTML('afterbegin',card);}
    else if(path.endsWith('/index')||path===''||path==='/'){var list=document.querySelector('.main-content .articles-list');if(list)list.insertAdjacentHTML('afterbegin',card);}
})();

})();
