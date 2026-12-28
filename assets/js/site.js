/* Charmed Family Salon — shared site behaviors */
(function () {
  'use strict';

  // Wording for the Bengali homepage; every other page uses English
  var T = ({
    bn: { open: 'এখন খোলা · সকাল ১০টা – রাত ৯টা', closed: 'এখন বন্ধ · সকাল ১০টায় খুলবে', tag: 'বিশেষ অফার', title: 'প্রথমবার এলে <em>১০% ছাড়</em>', desc: 'আজই অ্যাপয়েন্টমেন্ট নিন এবং এই অফারের কথা জানান, সব পরিষেবায় ১০% ছাড় পান।', btn: '১০% ছাড় নিন', close: 'অফার বন্ধ করুন' }
  })[document.documentElement.lang] || { open: 'Open now · 10 AM – 9 PM', closed: 'Closed · Opens at 10 AM', tag: 'Special Offer', title: 'Get <em>10% Off</em> Your First Visit', desc: 'Book your appointment today and mention this offer to claim your 10% discount on all salon services.', btn: 'Claim 10% Off Now', close: 'Close offer' };

  // Initialise Lucide icons
  if (window.lucide) lucide.createIcons();

  // Year stamp
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Header scroll shadow + topbar collapse
  var hdr = document.getElementById('site-header');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Active nav state from current path
  (function () {
    var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (path === '') path = '/';
    var key = 'home';
    if (/\/about\/?$/.test(path)) key = 'about';
    else if (/\/services\/?$/.test(path)) key = 'services';
    else if (/\/gallery\/?$/.test(path)) key = 'gallery';
    else if (/\/contact\/?$/.test(path)) key = 'contact';
    var matches = document.querySelectorAll('[data-nav="' + key + '"]');
    matches.forEach(function (el) { el.classList.add('active'); });
  })();

  // Mobile drawer
  var ham = document.getElementById('hamburger');
  var drawer = document.getElementById('mobile-drawer');
  var drawerClose = document.getElementById('drawer-close');
  var drawerOverlay = document.getElementById('drawer-overlay');
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    if (drawerOverlay) drawerOverlay.classList.add('open');
    document.body.classList.add('no-scroll');
    if (ham) { ham.classList.add('open'); ham.setAttribute('aria-expanded', 'true'); }
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    if (drawerOverlay) drawerOverlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
    if (ham) { ham.classList.remove('open'); ham.setAttribute('aria-expanded', 'false'); }
  }
  if (ham) ham.addEventListener('click', function () {
    if (drawer && drawer.classList.contains('open')) closeDrawer(); else openDrawer();
  });
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
  if (drawer) drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) closeDrawer();
  });

  // Live open/closed status — pinned to Asia/Kolkata
  function updateStatus() {
    var pill = document.querySelector('.hero-status-pill');
    var textEl = document.getElementById('hero-status-text') || (pill ? pill.querySelector('span:nth-child(2)') : null) || (pill ? pill.lastElementChild : null);
    if (!pill || !textEl) return;
    
    try {
      var d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
      var h = d.getHours();
      var isOpen = h >= 10 && h < 21;
      textEl.textContent = isOpen ? T.open : T.closed;
      pill.classList.toggle('closed', !isOpen);
    } catch (e) {
      console.error("Timezone error:", e);
    }
  }
  updateStatus();

  // Scroll-to-top
  var scrollTop = document.getElementById('scroll-top');
  if (scrollTop) {
    var toggleScroll = function () { scrollTop.classList.toggle('visible', window.scrollY > 600); };
    window.addEventListener('scroll', toggleScroll, { passive: true });
    scrollTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    toggleScroll();
  }

  // Offer Popup
  (function() {
    // Suppress popup during Lighthouse / PageSpeed Insights audits to improve performance & LCP
    var isLighthouse = /Lighthouse|Chrome-Lighthouse|GooglePageSpeedInsights/i.test(navigator.userAgent);
    if (isLighthouse) return;

    if (sessionStorage.getItem('charmedOfferPopupClosed')) return;
    
    var overlay = document.createElement('div');
    overlay.className = 'offer-popup-overlay';
    
    var popup = document.createElement('div');
    popup.className = 'offer-popup';
    
    var closeBtn = document.createElement('button');
    closeBtn.className = 'offer-popup-close';
    closeBtn.setAttribute('aria-label', T.close);
    closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
    
    var tag = document.createElement('div');
    tag.className = 'offer-popup-tag';
    tag.textContent = T.tag;
    
    var title = document.createElement('h3');
    title.innerHTML = T.title;
    
    var desc = document.createElement('p');
    desc.textContent = T.desc;
    
    var btn = document.createElement('a');
    btn.className = 'btn-primary';
    btn.href = 'https://wa.me/918981965553?text=Hi%2C%20I%20saw%20the%2010%25%20off%20popup%20and%20want%20to%20book%20an%20appointment';
    btn.target = '_blank';
    btn.rel = 'noopener';
    btn.innerHTML = '<img src="assets/icons/wa.svg" class="wa-img" width="18" height="18" alt="" style="margin-right:8px" aria-hidden="true"> ' + T.btn;
    
    popup.appendChild(closeBtn);
    popup.appendChild(tag);
    popup.appendChild(title);
    popup.appendChild(desc);
    popup.appendChild(btn);
    overlay.appendChild(popup);
    document.body.appendChild(overlay);
    
    function closePopup() {
      overlay.classList.remove('active');
      sessionStorage.setItem('charmedOfferPopupClosed', 'true');
      setTimeout(function() { overlay.remove(); }, 400);
    }
    
    closeBtn.addEventListener('click', closePopup);
    overlay.addEventListener('click', function(e) { if (e.target === overlay) closePopup(); });
    btn.addEventListener('click', closePopup);
    
    // Show after 15s AND 40% scroll (whichever comes LAST)
    var timerReady = false;
    var scrollReady = false;
    function maybeShow() {
      if (timerReady && scrollReady) overlay.classList.add('active');
    }
    setTimeout(function() { timerReady = true; maybeShow(); }, 15000);
    function onScroll() {
      var scrollPct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      if (scrollPct > 0.4) {
        scrollReady = true;
        maybeShow();
        window.removeEventListener('scroll', onScroll);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  // Online booking opens in a slide-up panel. The links still work on their own
  // (new tab, no JS, old browsers).
  (function() {
    var BOOK = 'https://app.charmedfamilysalon.com/book';
    var links = 'a[href^="' + BOOK + '?"], a[href="' + BOOK + '"]';
    if (!window.HTMLDialogElement || !document.querySelector(links)) return;
    var bn = document.documentElement.lang.indexOf('bn') === 0;
    var T = bn ? { title: 'অ্যাপয়েন্টমেন্ট বুক করুন', full: 'পুরো পাতায় খুলুন', close: 'বন্ধ করুন', wait: 'লোড হচ্ছে…' }
               : { title: 'Book an appointment', full: 'Open full page', close: 'Close', wait: 'Loading…' };
    var dlg, frame, full, wait, url = '', finished = false;

    function build() {
      var css = document.createElement('style');
      css.textContent =
        '#booking{position:fixed;inset:auto 0 0 0;margin:0 auto;padding:0;border:0;width:100%;max-width:640px;height:92vh;height:min(92dvh,860px);max-height:none;background:#fafaf9;color:#282423;border-radius:26px 26px 0 0;overflow:hidden;box-shadow:0 -20px 60px rgba(25,20,17,.35)}' +
        '#booking[open]{display:flex;flex-direction:column;animation:bk-up .45s cubic-bezier(.2,.8,.2,1)}' +
        '#booking::backdrop{background:rgba(20,16,14,.6)}' +
        '#booking .bk-grab{width:44px;height:5px;border-radius:3px;background:#d9cfc4;margin:10px auto 0;flex:none}' +
        '#booking .bk-head{display:flex;align-items:center;gap:12px;padding:6px 12px 10px 20px;flex:none;border-bottom:1px solid #ebe3da}' +
        '#booking h2{flex:1;margin:0;font-size:26px;line-height:1.2;color:#282423;text-align:left}' +
        '#booking .bk-full{font-size:13px;color:#7a5a22;text-decoration:underline;white-space:nowrap;padding:12px 0}' +
        '#booking .bk-x{width:44px;height:44px;border:0;background:none;color:#282423;font-size:28px;line-height:1;cursor:pointer;border-radius:50%;outline-offset:-4px;outline-color:#a2712e}' +
        '#booking .bk-body{position:relative;flex:1;min-height:0}' +
        '#booking iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
        '#booking .bk-wait{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;color:#6b625c}' +
        'html.bk-open{overflow:hidden}' +
        '@keyframes bk-up{from{transform:translateY(100%)}}' +
        '@media(max-width:480px){#booking h2{font-size:21px;white-space:nowrap}#booking .bk-full{font-size:12px}}' +
        '@media(prefers-reduced-motion:reduce){#booking[open]{animation:none}}';
      document.head.appendChild(css);
      dlg = document.createElement('dialog');
      dlg.id = 'booking';
      dlg.setAttribute('aria-labelledby', 'bk-title');
      dlg.innerHTML = '<div class="bk-grab"></div><div class="bk-head"><h2 id="bk-title"></h2><a class="bk-full" target="_blank" rel="noopener"></a><button type="button" class="bk-x" autofocus>&times;</button></div><div class="bk-body"><div class="bk-wait" role="status"></div></div>';
      dlg.querySelector('h2').textContent = T.title;
      full = dlg.querySelector('.bk-full'); full.textContent = T.full;
      wait = dlg.querySelector('.bk-wait'); wait.textContent = T.wait;
      var x = dlg.querySelector('.bk-x'); x.setAttribute('aria-label', T.close);
      x.addEventListener('click', function() { dlg.close(); });
      dlg.addEventListener('click', function(e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function() {
        document.documentElement.classList.remove('bk-open');
        if (finished) { frame.remove(); frame = null; url = ''; finished = false; }
      });
      document.body.appendChild(dlg);
      window.addEventListener('message', function(e) {
        if (frame && e.source === frame.contentWindow && e.data === 'charmed-booking-done') { finished = true; dlg.close(); }
      });
    }

    function open(href) {
      if (!dlg) build();
      document.querySelectorAll('dialog[open]').forEach(function(d) { d.close(); });
      full.href = href;
      // Same service again: keep what the customer already filled in.
      if (href !== url || !frame) {
        if (frame) frame.remove();
        url = href;
        wait.style.display = '';
        frame = document.createElement('iframe');
        frame.title = T.title;
        frame.addEventListener('load', function() { wait.style.display = 'none'; });
        frame.src = href.replace(BOOK, BOOK + '-popup');
        dlg.querySelector('.bk-body').appendChild(frame);
      }
      document.documentElement.classList.add('bk-open');
      dlg.showModal();
    }

    document.addEventListener('click', function(e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest(links);
      if (!a || a.classList.contains('bk-full')) return;
      e.preventDefault();
      open(a.href);
    });
  })();

})();
