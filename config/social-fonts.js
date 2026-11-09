/* WWW Reader font controls, adapted to Social. Catalogue comes only from built CSS. */
(() => {
 'use strict';
    // Custom font chooser: native select remains the settings adapter.
    const enhanceFontSelect = (select, storageKey, loadPreview = () => {}) => {
        const systemFamily = 'system-ui, sans-serif';
        let favorites = new Set();
        const read = () => {
            try { const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
                favorites = new Set(Array.isArray(data) ? data.filter(v => typeof v === 'string') : []);
            } catch (_) { favorites = new Set(); }
        };
        const shell = document.createElement('div'); shell.className = 'y1-font-picker';
        const trigger = document.createElement('button'); trigger.type = 'button';
        trigger.className = 'y1-font-trigger'; trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', select.id + '-choices');
        const label = document.querySelector(`label[for="${select.id}"]`);
        if (label) { label.id = select.id + '-label'; trigger.setAttribute('aria-labelledby', label.id + ' ' + select.id + '-value'); }
        const caption = document.createElement('span'); caption.id = select.id + '-value';
        trigger.append(caption, document.createTextNode(' ▾'));
        const list = document.createElement('div'); list.id = select.id + '-choices';
        list.className = 'y1-font-choices'; list.hidden = true;
        select.after(shell); shell.append(trigger, list); select.hidden = true;
        const close = () => {list.hidden = true; trigger.setAttribute('aria-expanded', 'false');};
        const refresh = () => {
            const option = select.selectedOptions[0];
            caption.textContent = option?.textContent || '';
            trigger.style.fontFamily = option?.value === 'system' ? systemFamily : option?.style.fontFamily || systemFamily;
            close();
        };
        const render = () => {
            list.replaceChildren();
            const options = [...select.options];
            options.sort((a,b) => Number(favorites.has(b.value)) - Number(favorites.has(a.value)));
            options.forEach(option => {
                const row = document.createElement('div'); row.className = 'y1-font-choice';
                const choose = document.createElement('button'); choose.type = 'button';
                choose.textContent = option.textContent; choose.style.fontFamily = option.value === 'system' ? systemFamily : option.style.fontFamily || systemFamily;
                choose.setAttribute('aria-pressed', String(select.value === option.value));
                choose.addEventListener('click', () => {select.value = option.value; select.dispatchEvent(new Event('change', {bubbles:true})); refresh(); trigger.focus();});
                const star = document.createElement('button'); star.type = 'button'; star.className = 'y1-font-star';
                const active = favorites.has(option.value); star.textContent = active ? '★' : '☆';
                star.setAttribute('aria-pressed', String(active)); star.setAttribute('aria-label', (active ? 'Remove favorite: ' : 'Add favorite: ') + option.textContent);
                star.addEventListener('click', () => {
                    if (favorites.has(option.value)) favorites.delete(option.value); else favorites.add(option.value);
                    try {localStorage.setItem(storageKey, JSON.stringify([...favorites]));} catch (error) {console.warn('Font favorites could not be saved', error);}
                    render(); [...list.querySelectorAll('.y1-font-star')].find(b => b.dataset.value === option.value)?.focus();
                }); star.dataset.value = option.value;
                row.append(choose, star); list.append(row); loadPreview(option.value);
            });
        };
        trigger.addEventListener('click', () => {if (!list.hidden) {close(); return;} read(); render(); list.hidden = false; trigger.setAttribute('aria-expanded','true');});
        shell.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !list.hidden) {event.preventDefault(); event.stopPropagation(); close(); trigger.focus();}
            if (['ArrowDown','ArrowUp','Home','End'].includes(event.key) && !list.hidden) {
                event.preventDefault(); const buttons = [...list.querySelectorAll('button')]; const index = buttons.indexOf(document.activeElement);
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
                buttons[next]?.focus();
            }
        });
        document.addEventListener('click', event => {if (!shell.contains(event.target)) close();});
        select.addEventListener('change', refresh);
        read(); refresh(); return refresh;
    };

 const $ = selector => document.querySelector(selector);
 const $$ = selector => [...document.querySelectorAll(selector)];
 const modal = $('#social-font-modal');
 const toggle = $('#social-font-toggle');
 // The backend writes the chosen default into built social.css at build time.
 // Browser overrides remain personal; Default returns to that CSS value.
 const cssAccent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
 const DEFAULT_THEME = /^#[0-9a-fA-F]{6}$/.test(cssAccent) ? cssAccent.toUpperCase() : '#F5005F';
 const themeKey = 'y1-social-v1-theme-color';
 const themePicker = $('#social-theme-picker');
 const themeHex = $('#social-theme-hex');
 let themeColor = DEFAULT_THEME;
 function setTheme(value, persist = false) {
   if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
     themeHex.value = themeColor;
     return;
   }
   themeColor = value.toUpperCase();
   document.documentElement.style.setProperty('--accent', themeColor);
   themePicker.value = themeColor;
   themeHex.value = themeColor;
   if (persist) {
     try {localStorage.setItem(themeKey, themeColor);} catch { /* private browsing */ }
   }
 }
 try {setTheme(localStorage.getItem(themeKey) || DEFAULT_THEME);} catch {setTheme(DEFAULT_THEME);}
 themePicker.addEventListener('input', () => setTheme(themePicker.value, true));
 themeHex.addEventListener('change', () => setTheme(themeHex.value.trim(), true));
 $('#social-theme-default').addEventListener('click', () => {
   setTheme(DEFAULT_THEME);
   try {localStorage.removeItem(themeKey);} catch { /* private browsing */ }
 });

 const fields = {
   en: ['social-font-en', 'english', 'system'],
   enSize: ['social-font-size-en', 'size', 'm'],
   enLine: ['social-font-line-en', 'lineHeight', 'system'],
   zh: ['social-font-zh', 'chinese', 'system'],
   zhSize: ['social-font-size-zh', 'size', 'm'],
   zhLine: ['social-font-line-zh', 'lineHeight', 'system']
 };
 const prefix = 'y1-social-v1-font-';
 const get = key => {try {return localStorage.getItem(prefix + key);} catch {return null;}};
 const put = (key, value) => {try {localStorage.setItem(prefix + key, value);} catch { /* private browser */ }};

 function catalogueFromCSS() {
   const source = getComputedStyle(document.documentElement)
     .getPropertyValue('--social-font-catalog').trim().replace(/^['"]|['"]$/g, '');
   if (!source || !/^[\w+/=]+$/.test(source)) throw Error('WWW font catalogue missing from Social CSS');
   const bytes = Uint8Array.from(atob(source), char => char.charCodeAt(0));
   const data = JSON.parse(new TextDecoder().decode(bytes));
   if (!['english', 'chinese', 'size', 'lineHeight'].every(key => Array.isArray(data[key]) && data[key].length))
     throw Error('WWW font catalogue invalid');
   return data;
 }

 let catalogue;
 try {catalogue = catalogueFromCSS();}
 catch (error) {console.warn('Social reading fonts:', error); toggle.disabled = true; return;}

 const option = (list, value) => catalogue[list].find(item => item.value === value);
 const selected = Object.fromEntries(Object.entries(fields).map(([key, [, list, fallback]]) =>
   [key, option(list, get(key)) ? get(key) : fallback]));

 function familyOf(item) {
   const name = String(item?.googleFamily || '');
   if (!name || !/^[\w\d -]+$/.test(name)) return '';
   const fallback = /^(sans-serif|serif|monospace|cursive|system-ui)$/.test(item.fallback)
     ? item.fallback : 'sans-serif';
   return `"${name}", ${fallback}`;
 }

 function loadFont(item) {
   const name = String(item?.googleFamily || '');
   if (!/^[\w\d -]+$/.test(name) || !name || document.querySelector(`link[data-social-google-font="${name}"]`)) return;
   const link = document.createElement('link');
   link.rel = 'stylesheet';
   link.dataset.socialGoogleFont = name;
   link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}&display=swap`;
   document.head.append(link);
 }

 function apply() {
   const style = document.documentElement.style;
   for (const language of ['en', 'zh']) {
     const list = language === 'en' ? 'english' : 'chinese';
     const font = option(list, selected[language]);
     const fontFamily = familyOf(font);
     const size = option('size', selected[language + 'Size']);
     const line = option('lineHeight', selected[language + 'Line']);
     const name = '--social-font-family-' + language;
     if (fontFamily) {style.setProperty(name, fontFamily); loadFont(font);}
     else style.removeProperty(name);
     style.setProperty('--social-font-size-' + language, (Number(size?.scale) || 1.1) + 'rem');
     style.setProperty('--social-font-line-' + language, line?.css || '1.75');
   }

   // WWW Reader's majority-CJK classification for an entire text block.
   $$('.social-content').forEach(block => {
     const value = block.textContent || '';
     const cjk = (value.match(/[\u2e80-\u2fff\u3000-\u303f\u3040-\u30ff\u3100-\u312f\u3130-\u318f\u31a0-\u31bf\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
     const latin = (value.match(/[A-Za-z]/g) || []).length;
     block.dataset.socialFontLang = cjk > latin ? 'zh' : 'en';
   });
 }

 window.Y1SocialFonts = {apply};

 function fillOptions() {
   Object.entries(fields).forEach(([, [id, list]]) => {
     const select = $('#' + id);
     catalogue[list].forEach(item => {
       const element = document.createElement('option');
       element.value = item.value;
       element.textContent = item.name;
       const font = familyOf(item);
       if (font) element.style.fontFamily = font;
       select.append(element);
     });
   });
 }

 function currentValues() {
   return Object.fromEntries(Object.entries(fields).map(([key, [id]]) => [key, $('#' + id).value]));
 }

 function updatePreview() {
   const values = currentValues();
   for (const language of ['en', 'zh']) {
     const list = language === 'en' ? 'english' : 'chinese';
     const item = option(list, values[language]);
     const family = familyOf(item);
     const size = Number(option('size', values[language + 'Size'])?.scale) || 1.1;
     const line = option('lineHeight', values[language + 'Line'])?.css || '1.75';
     const preview = $('#social-font-preview-' + language);
     const parts = language === 'en' ? [preview, $('#social-font-preview-note')] : [preview];
     parts.forEach(part => {
       part.style.fontFamily = family || '';
       part.style.fontSize = (16 * size) + 'px';
       part.style.lineHeight = line;
     });
     const select = $('#' + fields[language][0]);
     select.style.fontFamily = family || '';
     loadFont(item);
   }
 }

 fillOptions();
 const refreshFontPickers = ['en','zh'].map(language => enhanceFontSelect(
   $('#' + fields[language][0]), prefix + 'favorites-' + language,
   value => loadFont(option(language === 'en' ? 'english' : 'chinese', value))
 ));
 Object.values(fields).forEach(([id]) => $('#' + id).addEventListener('change', updatePreview));
 toggle.addEventListener('click', () => {
   Object.entries(fields).forEach(([key, [id]]) => {$('#' + id).value = selected[key];});
   updatePreview();
   refreshFontPickers.forEach(refresh => refresh());
   modal.showModal();
   toggle.setAttribute('aria-expanded', 'true');
 });
 $('#social-font-ok').addEventListener('click', () => {
   const values = currentValues();
   Object.entries(fields).forEach(([key, [, list, fallback]]) => {
     selected[key] = option(list, values[key]) ? values[key] : fallback;
     put(key, selected[key]);
   });
   apply();
   modal.close();
 });
 modal.addEventListener('close', () => {toggle.setAttribute('aria-expanded', 'false');toggle.focus();});
 modal.addEventListener('click', event => {if (event.target === modal) modal.close();});
 apply();
})();
