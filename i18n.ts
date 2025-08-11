
document.addEventListener('DOMContentLoaded', () => {
  const LS_KEY = 'lang';
  const getPreferred = () => localStorage.getItem(LS_KEY) || (navigator.language || 'es').slice(0,2);
  const langSelect = document.getElementById('lang-switcher');

  const q = (sel) => document.querySelector(sel);

  const setOptionTexts = (selectId, items) => {
    const sel = document.getElementById(selectId);
    if (!sel || !Array.isArray(items)) return;
    const options = Array.from(sel.options);
    options.forEach((opt, idx) => {
      if (items[idx]) opt.textContent = items[idx];
    });
  };

  const setLanguage = async (lang) => {
    const safeLang = ['es','en'].includes(lang) ? lang : 'en';
    try {
      const res = await fetch(`/locales/${safeLang}.json`, { cache: 'no-store' });
      const t = await res.json();

      document.documentElement.lang = safeLang;
      if (t.document_title) document.title = t.document_title;

      // Header
      const h1 = q('header h1');
      if (h1) h1.textContent = t.app_title;
      const sub = q('header p');
      if (sub) sub.textContent = t.app_subtitle;

      // Labels
      const label = (forId) => document.querySelector(`label[for="${forId}"]`);
      const setText = (el, val) => { if (el && typeof val === 'string') el.textContent = val; };

      setText(label('area_de_negocio'), t.label_area);
      setText(label('reto'), t.label_reto);
      setText(label('tipo_de_pyme'), t.label_tipo_pyme);
      setText(label('tecnica_prompting'), t.label_tecnica);
      setText(label('tono'), t.label_tono);

      // Placeholders
      const reto = document.getElementById('reto');
      if (reto && t.placeholder_reto) reto.placeholder = t.placeholder_reto;
      const tipo = document.getElementById('tipo_de_pyme');
      if (tipo && t.placeholder_tipo_pyme) tipo.placeholder = t.placeholder_tipo_pyme;

      // Select option texts
      setOptionTexts('area_de_negocio', t.area_options);
      setOptionTexts('tecnica_prompting', t.tecnica_options);
      setOptionTexts('tono', t.tono_options);

      // Buttons
      const genText = q('#generate-button .button-text');
      if (genText) genText.textContent = t.generate_button;

      // Result header
      const resTitle = q('.result-header h2');
      if (resTitle) resTitle.textContent = t.result_title;

      // Copy button
      const copyBtn = document.getElementById('copy-button');
      if (copyBtn) {
        copyBtn.title = t.copy_title || '';
        const span = copyBtn.querySelector('span');
        if (span) span.textContent = t.copy_button;
      }

      // Default helper text
      const pre = document.getElementById('prompt-output');
      if (pre && t.prompt_default_text) pre.textContent = t.prompt_default_text;

      // Update selector value
      if (langSelect) langSelect.value = safeLang;

      // Persist
      localStorage.setItem(LS_KEY, safeLang);
    } catch (e) {
      console.error('i18n load error', e);
    }
  };

  if (langSelect) {
    langSelect.addEventListener('change', (e) => setLanguage(e.target.value));
  }

  setLanguage(getPreferred());
});
