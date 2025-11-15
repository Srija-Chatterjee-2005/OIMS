// faq.js
// Handles: accordion open/close, search, category filters, icons, optional single-open behavior

document.addEventListener('DOMContentLoaded', () => {
  const faqContainer = document.getElementById('faqContainer');
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  const searchInput = document.getElementById('faqSearch');
  const chips = Array.from(document.querySelectorAll('.chip'));

  // --- Accordion behavior ---
  // Toggle item open/close. If you want only one open at a time, set singleOpen = true
  const singleOpen = false;

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      if (singleOpen) {
        faqItems.forEach(i => i.classList.remove('open'));
      }

      if (!isOpen) {
        item.classList.add('open');
      } else {
        item.classList.remove('open');
      }
    });
  });

  // --- Search ---
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    filterDisplay(q, getActiveFilter());
  });

  // --- Chips (category filters) ---
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.getAttribute('data-filter');
      const q = searchInput.value.trim().toLowerCase();
      filterDisplay(q, filter);
    });
  });

  // Activate 'All' by default
  const defaultChip = chips.find(c => c.dataset.filter === 'all');
  if (defaultChip) defaultChip.classList.add('active');

  // Helper to get active filter
  function getActiveFilter(){
    const active = chips.find(c => c.classList.contains('active'));
    return active ? active.getAttribute('data-filter') : 'all';
  }

  // filter display based on search + category
  function filterDisplay(query, category) {
    faqItems.forEach(item => {
      const qText = item.querySelector('.faq-question span').innerText.toLowerCase();
      const answerText = item.querySelector('.faq-answer').innerText.toLowerCase();
      const inSearch = (qText + ' ' + answerText).includes(query);
      const matchesCategory = (category === 'all') || (item.dataset.category === category);

      item.style.display = (inSearch && matchesCategory) ? '' : 'none';

      // collapse non-matching open items
      if (item.style.display === 'none') item.classList.remove('open');
    });
  }

  // initial display
  filterDisplay('', 'all');

  // Keyboard accessibility: Enter toggles focused question
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('faq-question')) {
      document.activeElement.click();
    }
  });
});
