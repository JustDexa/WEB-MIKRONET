(() => {
  const toggle = document.querySelector('.lab-toggle');
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
  }

  const cari = document.querySelector('#lab-cari');
  if (!cari) return;
  const daftar = [...document.querySelectorAll('.lab-item')];
  cari.addEventListener('input', () => {
    const kata = cari.value.toLowerCase().trim().split(/\s+/);
    let jumlah = 0;
    for (const baris of daftar) {
      baris.hidden = !kata.every(k => baris.textContent.toLowerCase().includes(k));
      if (!baris.hidden) jumlah++;
    }
    document.querySelector('#lab-jumlah').textContent = jumlah ? jumlah + ' hasil' : 'Tidak ada hasil. Coba istilah lain.';
  });
  document.querySelectorAll('[data-salin-lab]').forEach(btn => {
    btn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(btn.previousElementSibling.textContent);
        btn.textContent = 'Tersalin';
      } catch { btn.textContent = 'Salin manual dari teks di atas'; }
      setTimeout(() => btn.textContent = 'Salin', 2200);
    };
  });
})();