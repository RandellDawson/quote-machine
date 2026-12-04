document.addEventListener('DOMContentLoaded', () => {
  const quoteBox = document.querySelector('.quote');
  const prev = document.querySelector('.previous');
  const next = document.querySelector('.next');
  const history = [{ quote: "If you can't explain it simply, you don't understand it well enough.", author: 'Albert Einstein' }];
  let index = 0, loading = false;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  quoteBox.parentElement.append(status);
  function plainText(value) {
    const doc = new DOMParser().parseFromString(value, 'text/html');
    return doc.body.textContent.trim();
  }
  function display() {
    const { quote, author } = history[index];
    quoteBox.replaceChildren(document.createTextNode('“' + quote + '”'), document.createElement('br'), document.createElement('br'), document.createTextNode('-- ' + author));
    prev.style.display = index > 0 ? 'inline-block' : 'none';
    next.style.display = 'inline-block';
  }
  prev.addEventListener('click', () => {
    if (!loading && index > 0) { index--; display(); }
  });
  next.addEventListener('click', async () => {
    if (loading) return;
    if (index < history.length - 1) { index++; display(); return; }
    loading = true;
    next.setAttribute('aria-disabled', 'true');
    status.textContent = 'Loading quote…';
    try {
      const response = await fetch('https://quotesondesign.com/wp-json/wp/v2/posts?orderby=rand&filter', { cache: 'no-store', credentials: 'omit' });
      if (!response.ok) throw new Error('Quote request failed');
      const data = await response.json();
      const quote = plainText(data[0].content.rendered);
      const author = plainText(data[0].title.rendered);
      if (!quote || !author) throw new Error('Empty quote');
      history.push({ quote, author });
      index = history.length - 1;
      display();
      status.textContent = '';
    } catch {
      status.textContent = 'Unable to load a new quote. Please try again.';
    } finally {
      loading = false;
      next.removeAttribute('aria-disabled');
    }
  });
  display();
});
