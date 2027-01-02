(() => {
  const input = document.getElementById('search');
  const status = document.getElementById('search-status');
  const chapters = Array.from(document.querySelectorAll('article .chapter'));
  const links = Array.from(document.querySelectorAll('.toc li'));
  input.addEventListener('input', () => {
    const q = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    chapters.forEach(chapter => {
      const haystack = chapter.textContent.toLocaleLowerCase();
      const match = q.every(word => haystack.includes(word));
      chapter.hidden = !match;
      if (match) count++;
    });
    links.forEach(li => {
      const target = document.getElementById(li.querySelector('a').hash.slice(1));
      li.hidden = target.hidden;
    });
    status.textContent = q.length ? count + ' matching topics' : '';
  });
  // Preserve the caller's language when returning to the existing multilingual site.
  const lang = new URL(location.href).searchParams.get('lang');
  if (['en','es','ja','ko','zh-Hans','zh-Hant'].includes(lang)) {
    document.querySelectorAll('a[href="index.html"],a[href="support.html"],a[href="privacy.html"],a[href="terms.html"]').forEach(a => {
      const u = new URL(a.href); u.searchParams.set('lang',lang); a.href = u.href;
    });
  }
})();
