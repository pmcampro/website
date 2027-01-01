(() => {
  "use strict";
  const locales = ["en", "es", "ja", "ko", "zh-Hans", "zh-Hant"];
  const storageKey = "pmcampro.website.language";
  const select = document.getElementById("site-language");
  const picker = document.querySelector(".language-picker");
  const source = new URL(".", document.currentScript.src);
  const nodes = [...document.querySelectorAll("[data-i18n]")];
  const original = nodes.map(el => {
    const attr = el.dataset.i18nAttr;
    return { el, attr, value: attr ? el.getAttribute(attr) : el.innerHTML };
  });
  let current = "en", generation = 0;
  function localeOf(value) {
    if (typeof value !== "string") return null;
    const tag = value.replaceAll("_", "-").toLowerCase();
    if (tag === "zh" || tag.startsWith("zh-")) {
      return /(?:^|-)(hant|tw|hk|mo)(?:-|$)/.test(tag) ? "zh-Hant" : "zh-Hans";
    }
    const base = tag.split("-")[0];
    return locales.includes(base) ? base : null;
  }
  function stored() { try { return localeOf(localStorage.getItem(storageKey)); } catch { return null; } }
  function save(lang) { try { localStorage.setItem(storageKey, lang); } catch {} }
  function initial() {
    return localeOf(new URL(location.href).searchParams.get("lang")) || stored()
      || (navigator.languages || [navigator.language]).map(localeOf).find(Boolean) || "en";
  }
  function updateLinks() {
    document.querySelectorAll("a[href]").forEach(a => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      let u;
      try { u = new URL(href, location.href); } catch { return; }
      // Only rewrite local links between these four pages. Do not touch Apple links or mailto.
      if (u.origin !== location.origin || !["index.html","support.html","privacy.html","terms.html"].includes(u.pathname.split("/").pop())) return;
      u.searchParams.set("lang", current);
      a.href = u.href;
    });
  }
  function apply(lang, dict) {
    original.forEach(({el, attr, value}) => {
      const v = dict && typeof dict[el.dataset.i18n] === "string" ? dict[el.dataset.i18n] : value;
      if (attr) el.setAttribute(attr,v); else el.innerHTML=v;
    });
    current=lang; document.documentElement.lang=lang;
    select.value=lang; updateLinks();
  }
  async function change(lang, manual=false) {
    if (!locales.includes(lang)) lang="en";
    const epoch=++generation;
    if (lang==="en") {
      apply("en",null);
    } else {
      try {
        const response=await fetch(new URL(lang+".json",source),{credentials:"same-origin"});
        if (!response.ok) throw new Error("Language unavailable");
        const dict=await response.json();
        if (!nodes.every(el=>typeof dict[el.dataset.i18n]==="string")) throw new Error("Incomplete translation");
        if (epoch!==generation) return;
        apply(lang,dict);
      } catch {
        if (epoch!==generation) return;
        apply("en",null);
      }
    }
    if (epoch!==generation) return;
    if (manual) {
      save(current);
      try { const url=new URL(location.href); url.searchParams.set("lang",current); history.replaceState(null,"",url.href); } catch {}
    }
    document.documentElement.dataset.languageReady="true";
  }
  if (!select || !picker) return;
  picker.hidden=false;
  select.addEventListener("change",()=>change(select.value,true));
  window.addEventListener("pageshow",event=>{if(event.persisted) change(initial());});
  change(initial());
})();
