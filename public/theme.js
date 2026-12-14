try {
  if (localStorage.getItem('sk-theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch {}
document.documentElement.classList.add('js')
