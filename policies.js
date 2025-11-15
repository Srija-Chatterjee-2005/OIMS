// InsurEdge Policies JS

// Function to open policy detail page
function openPolicy(page) {
  window.location.href = page;
}

// Optional: Highlight active sidebar button
const buttons = document.querySelectorAll('.nav button');
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    buttons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});
