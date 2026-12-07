/*!
 * FAQ → WhatsApp widget (business-core-ai, v1)
 * Predesigned questions and answers with a booking CTA first and WhatsApp second.
 * Not AI: no network requests, no cookies, no storage, no text input, no personal data.
 * Usage: FaqBot(config) — see README.md and sites/*.json. Built per site by build.mjs.
 */
function FaqBot(C) {
  'use strict';
  if (!C || window.__faqbot) return;
  window.__faqbot = 1;
  var d = document;
  function pickLang() {
    var path = location.pathname, m = C.langPaths || {};
    for (var pre in m) if (path === pre || path.indexOf(pre + '/') === 0) return m[pre];
    return (d.documentElement.lang || '').slice(0, 2).toLowerCase();
  }
  function langPack(l) { return C.langs[l] || C.langs[C.defaultLang || 'en']; }
  var L = langPack(pickLang());
  if (!L || !L.items || !L.items.length) return;
  var P = C.prefix || 'fqb';
  var color = C.color || '#0b2a4a', colorText = C.colorText || '#fff';
  var accent = C.accent || color, accentText = C.accentText || colorText;
  var wa = 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, '');
  var side = C.position === 'left' ? 'left' : 'right';

  var css = '' +
    '.P-btn{position:fixed;' + side + ':16px;bottom:calc(16px + var(--P-lift,0px));z-index:' + (C.zIndex || 70) + ';display:flex;align-items:center;gap:8px;' +
    'border:0;border-radius:999px;padding:12px 16px;min-height:48px;background:' + color + ';color:' + colorText + ';' +
    'font:600 15px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.22);cursor:pointer}' +
    '.P-btn svg{width:20px;height:20px;fill:currentColor;flex:none}' +
    '.P-btn:focus-visible,.P-panel button:focus-visible,.P-panel a:focus-visible{outline:3px solid #ffbf47;outline-offset:2px}' +
    '.P-panel{position:fixed;' + side + ':16px;bottom:calc(76px + var(--P-lift,0px));z-index:' + ((C.zIndex || 70) + 1) + ';width:min(380px,calc(100vw - 32px));' +
    'max-height:min(560px,calc(100vh - 110px - var(--P-lift,0px)));display:flex;flex-direction:column;background:#fff;color:#1c2a39;' +
    'border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '.P-panel[hidden],.P-btn[hidden]{display:none}' +
    '.P-head{display:flex;align-items:flex-start;gap:8px;padding:14px 14px 12px 16px;background:' + color + ';color:' + colorText + '}' +
    '.P-head h2{margin:0;font-size:16px;line-height:1.3;color:inherit;font-weight:700}' +
    '.P-head p{margin:2px 0 0;font-size:13px;opacity:.9}' +
    '.P-x{margin-left:auto;background:transparent;border:0;color:inherit;width:36px;height:36px;border-radius:8px;font-size:22px;line-height:1;cursor:pointer;flex:none}' +
    '.P-body{overflow-y:auto;padding:12px 14px;overscroll-behavior:contain}' +
    '.P-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}' +
    '.P-q{width:100%;text-align:left;background:#f4f6f8;border:1px solid #dde3ea;color:#1c2a39;border-radius:12px;padding:11px 12px;min-height:44px;font:inherit;cursor:pointer}' +
    '.P-q:hover{background:#eaeef2}' +
    '.P-ask{margin:0 0 8px;font-weight:700}' +
    '.P-a{margin:0 0 12px;white-space:pre-line}' +
    '.P-cta{display:grid;gap:8px;margin-bottom:10px}' +
    '.P-cta a{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;text-decoration:none;border-radius:12px;padding:12px;min-height:44px;font-weight:700}' +
    '.P-main{background:' + accent + ';color:' + accentText + '}' +
    '.P-wa{background:#fff;color:#0b6b33;border:2px solid #1fa855}' +
    '.P-wa svg{width:18px;height:18px;fill:currentColor}' +
    '.P-back{background:none;border:0;color:' + color + ';font:inherit;font-weight:600;padding:8px 0;cursor:pointer;text-decoration:underline}' +
    '.P-foot{padding:10px 14px;border-top:1px solid #e6e9ee;font-size:12.5px;color:#5a6b7d}' +
    '.P-foot a{color:#0b6b33;font-weight:700}' +
    '@media (prefers-reduced-motion:no-preference){.P-panel{animation:P-in .16s ease-out}@keyframes P-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}' +
    '@media print{.P-btn,.P-panel{display:none!important}}' +
    /* host themes often style every button/link (hover colours, uppercase, shadows): pin ours */
    '.P-btn,.P-btn:hover,.P-btn:focus{background:' + color + '!important;color:' + colorText + '!important;text-transform:none!important;letter-spacing:normal!important;border:0!important;margin:0!important;width:auto!important;line-height:1.2!important}' +
    '.P-q,.P-q:hover,.P-q:focus,.P-q:active{color:#1c2a39!important;border:1px solid #dde3ea!important;text-transform:none!important;letter-spacing:normal!important;box-shadow:none!important;margin:0!important;font-weight:400!important;line-height:1.35!important}' +
    '.P-q,.P-q:focus,.P-q:active{background:#f4f6f8!important}.P-q:hover{background:#eaeef2!important}' +
    '.P-x,.P-x:hover,.P-x:focus{background:transparent!important;color:' + colorText + '!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 0 auto!important}' +
    '.P-back,.P-back:hover,.P-back:focus{background:none!important;color:' + color + '!important;border:0!important;box-shadow:none!important;text-transform:none!important;margin:0!important}' +
    '.P-main,.P-main:hover,.P-main:focus,.P-main:visited{background:' + accent + '!important;color:' + accentText + '!important;text-decoration:none!important}' +
    '.P-wa,.P-wa:hover,.P-wa:focus,.P-wa:visited{background:#fff!important;color:#0b6b33!important;text-decoration:none!important}' +
    '.P-panel h2,.P-panel p{text-transform:none!important;letter-spacing:normal!important}' +
    '.P-head h2{color:' + colorText + '!important;font-size:16px!important;margin:0!important}';
  var st = d.createElement('style');
  st.textContent = css.replace(/\.P-|--P-|P-in/g, function (m) { return m.replace('P', P); });
  d.head.appendChild(st);

  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.05 0A11.9 11.9 0 001.74 17.84L.06 24l6.3-1.65A11.9 11.9 0 1012.05 0zm0 21.8a9.9 9.9 0 01-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 1118.27-5.27 9.9 9.9 0 01-9.89 9.9z"/></svg>';
  var Q_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 2 2 5.9 2 10.7c0 2.6 1.3 4.9 3.4 6.5L4.5 22l4.6-2.6c.9.2 1.9.3 2.9.3 5.5 0 10-3.9 10-8.7S17.5 2 12 2zm1 13h-2v-2h2v2zm1.6-5.3l-.7.7c-.6.6-.9 1-.9 2.1h-2v-.5c0-.9.3-1.6.9-2.2l1.1-1.1c.3-.3.5-.7.5-1.1 0-.8-.7-1.5-1.5-1.5s-1.5.7-1.5 1.5H8.5a3.5 3.5 0 017 0c0 .8-.3 1.5-.9 2.1z"/></svg>';

  function el(tag, cls, text) {
    var e = d.createElement(tag);
    if (cls) e.className = P + '-' + cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function waLink(label) {
    var a = el('a', 'wa');
    a.href = wa + '?text=' + encodeURIComponent(L.waText);
    a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = WA_ICON;
    a.appendChild(d.createTextNode(label || L.waLabel));
    return a;
  }

  var btn = el('button', 'btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', P + '-panel');
  btn.innerHTML = Q_ICON;
  var btnText = d.createTextNode(L.launcher);
  btn.appendChild(btnText);

  var panel = el('div', 'panel');
  panel.id = P + '-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', P + '-title');
  var head = el('div', 'head');
  var ht = el('div');
  var h2 = el('h2'); h2.id = P + '-title';
  var sub = el('p');
  ht.appendChild(h2); ht.appendChild(sub);
  var x = el('button', 'x', '×'); x.type = 'button';
  head.appendChild(ht); head.appendChild(x);
  var body = el('div', 'body');
  body.setAttribute('aria-live', 'polite');
  var foot = el('div', 'foot');
  function texts() {
    btnText.nodeValue = L.launcher;
    h2.textContent = L.title;
    sub.textContent = L.subtitle || ''; sub.hidden = !L.subtitle;
    x.setAttribute('aria-label', L.close);
    foot.textContent = L.note || '';
  }
  texts();
  panel.appendChild(head); panel.appendChild(body); panel.appendChild(foot);

  function showList(focusId) {
    body.textContent = '';
    if (L.intro) body.appendChild(el('p', 'a', L.intro));
    var ul = el('ul', 'list');
    L.items.forEach(function (it, i) {
      var li = d.createElement('li');
      var b = el('button', 'q', it.q); b.type = 'button';
      b.setAttribute('data-i', i);
      b.addEventListener('click', function () { showAnswer(i); });
      li.appendChild(b); ul.appendChild(li);
    });
    body.appendChild(ul);
    var c = el('div', 'cta'); c.style.marginTop = '12px';
    c.appendChild(waLink(L.waOther || L.waLabel));
    body.appendChild(c);
    body.scrollTop = 0;
    var f = focusId != null ? body.querySelector('[data-i="' + focusId + '"]') : body.querySelector('button');
    if (f) f.focus();
  }
  function showAnswer(i) {
    var it = L.items[i];
    body.textContent = '';
    var q = el('p', 'ask', it.q); q.tabIndex = -1;
    body.appendChild(q);
    body.appendChild(el('p', 'a', it.a));
    var c = el('div', 'cta');
    if (it.cta && it.cta.href) {
      var m = el('a', 'main', it.cta.label);
      m.href = it.cta.href;
      if (/^https?:/.test(it.cta.href) && it.cta.href.indexOf(location.host) < 0) { m.target = '_blank'; m.rel = 'noopener'; }
      if (it.cta.book != null) m.setAttribute('data-book', it.cta.book);
      m.addEventListener('click', function () { setTimeout(close, 0); });
      c.appendChild(m);
    }
    if (it.wa !== false) c.appendChild(waLink());
    body.appendChild(c);
    var back = el('button', 'back', L.back); back.type = 'button';
    back.addEventListener('click', function () { showList(i); });
    body.appendChild(back);
    body.scrollTop = 0;
    q.focus();
  }

  function lift() {
    var px = 0;
    (C.avoid || []).forEach(function (s) {
      var e = d.querySelector(s);
      if (e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).position === 'fixed') { var r = e.getBoundingClientRect(); if (r.height) px = Math.max(px, Math.round(window.innerHeight - r.top)); }
    });
    d.documentElement.style.setProperty('--' + P + '-lift', px + 'px');
  }
  function hiddenHere() {
    return (C.hideOn || []).some(function (r) { return new RegExp(r).test(location.pathname); });
  }
  // Call after client-side navigation (SPA) so language and visibility follow the new path.
  function refresh() {
    var next = langPack(pickLang());
    if (next && next.items && next.items.length && next !== L) { L = next; texts(); if (!panel.hidden) showList(); }
    var hide = hiddenHere();
    if (hide) close();
    btn.hidden = hide;
    lift();
  }
  function open() { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); showList(); }
  function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }

  btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
  x.addEventListener('click', close);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });

  function mount() {
    d.body.appendChild(panel); d.body.appendChild(btn);
    refresh();
    window.addEventListener('resize', lift);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mount); else mount();
  window.FaqBotApi = { refresh: refresh, open: open, close: close };
  return window.FaqBotApi;
}

FaqBot({"prefix":"csfaq","whatsapp":"5216242261023","color":"#1f2a24","colorText":"#ffffff","accent":"#1F6F52","accentText":"#ffffff","position":"left","zIndex":55,"hideOn":["^/deposit/"],"defaultLang":"en","langs":{"en":{"launcher":"Questions?","title":"Quick answers","subtitle":"Cabo Surprise · prices in USD","intro":"Pick a question. For anything else, our team answers on WhatsApp.","close":"Close","back":"← All questions","waLabel":"Ask on WhatsApp","waOther":"My question is not here: WhatsApp","waText":"Hi, I'd like to plan a private experience in Cabo.","note":"Please don't send card numbers by WhatsApp. This list does not collect any data.","items":[{"q":"What do you offer and how much is it?","a":"Room and villa surprises: Welcome to Cabo from $190, Birthday from $290, Honeymoon Night from $340, Mariachi Surprise from $350, Girls Trip / Bachelorette from $390, Anniversary Dinner from $590.\nPrivate experiences: Anniversary Dinner from $790, Beach Horse Photoshoot from $999, Beach Horse Experience from $1,600, Bachelorette Ranch Party from $1,490, Ranch Cabin Stay from $425 per night, Ranch Wedding Reception from $6,500.","cta":{"label":"See all experiences","href":"/packages/"}},{"q":"How does payment work?","a":"You pay the package price in full when you book, with an optional tip for the team. We then confirm the details with you on WhatsApp. If we cannot provide your experience, we refund 100%. If you cancel more than 2 days before your date, your payment is refunded.\nThe ranch wedding reception is held with a 50% deposit.","cta":{"label":"Book an experience","href":"/packages/"}},{"q":"Can you set up at my hotel or villa?","a":"Where it applies, yes. We coordinate with your hotel, villa or residence so everything is ready. Share the name of the property and your dates. Some properties require approval, and we help arrange it.","cta":{"label":"See room & villa surprises","href":"/packages/"}},{"q":"How far in advance should I book?","a":"We recommend booking as early as you can, especially for weekends and sunset slots. Last-minute? Message us on WhatsApp and we will tell you what is possible.","cta":{"label":"Book an experience","href":"/packages/"}},{"q":"Do you plan proposals?","a":"Yes. Our photographer and videographer can blend in and capture the build-up, the question and the reaction. It is our most popular add-on.","cta":{"label":"Plan a proposal","href":"/proposals/"}},{"q":"Can we celebrate at Rancho McCoy?","a":"Yes: a private Bachelorette Ranch Party for 5 to 30 guests (from $1,490 per group), a Private Ranch Cabin Stay for up to four guests (from $425 per night) and the Exclusive Ranch Wedding Reception, six hours with dinner, DJ, lighting and service (from $6,500).","cta":{"label":"Get a ranch quote","href":"/quote/"}},{"q":"What if the weather changes?","a":"Rain is rare in Los Cabos, but we watch the forecast. If conditions are not right, we adjust the plan with you: a covered spot, a different time or a new date.","cta":{"label":"See all experiences","href":"/packages/"}}]}}});
