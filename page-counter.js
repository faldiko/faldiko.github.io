async function showPageLoadCount() {
  const counter = document.getElementById('page-load-count');

  try {
    const response = await fetch('/api/page-load-count', {
      method: 'POST',
      cache: 'no-store',
    });
    if (!response.ok) return;

    const { count } = await response.json();
    if (!Number.isSafeInteger(count) || count < 1) return;

    counter.textContent = `Загрузок страницы: ${count.toLocaleString('ru-RU')}`;
    counter.hidden = false;
  } catch {
    // The rest of the site works even when the counter is unavailable.
  }
}

if (location.origin === 'https://faldiko.ru') {
  void showPageLoadCount();
}
