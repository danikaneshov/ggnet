// ── STATE ──────────────────────────────────────
const TOTAL_SLIDES = 10;
let current = 0;
let isAnimating = false;

// ── DOM REFS ────────────────────────────────────
const progressBar   = document.getElementById('progressBar');
const currentSlideEl= document.getElementById('currentSlide');
const totalSlidesEl = document.getElementById('totalSlides');
const prevBtn       = document.getElementById('prevBtn');
const nextBtn       = document.getElementById('nextBtn');
const navDots       = document.getElementById('navDots');
const keyboardHint  = document.getElementById('keyboardHint');

// ── INIT ────────────────────────────────────────
function init() {
  totalSlidesEl.textContent = TOTAL_SLIDES;

  // Build nav dots
  for (let i = 0; i < TOTAL_SLIDES; i++) {
    const dot = document.createElement('div');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.id = `dot-${i}`;
    dot.title = getSlideTitle(i);
    dot.addEventListener('click', () => goTo(i));
    navDots.appendChild(dot);
  }

  // Activate first slide
  const firstSlide = document.getElementById('slide-0');
  if (firstSlide) firstSlide.classList.add('active');

  updateUI();

  // Hide keyboard hint after 5 seconds
  setTimeout(() => keyboardHint.classList.add('hidden'), 5000);
}

// ── SLIDE TITLES ────────────────────────────────
function getSlideTitle(i) {
  const titles = [
    'Титульный лист',
    'Цели и задачи',
    'Компания GGNETWORKS',
    'Стек технологий',
    'Подготовка окружения',
    'Архитектура модуля',
    'Разработка backend',
    'Конфигурация и тестирование',
    'Результаты',
    'Заключение',
  ];
  return titles[i] || `Слайд ${i + 1}`;
}

// ── NAVIGATE ────────────────────────────────────
function changeSlide(delta) {
  goTo(current + delta);
}

function goTo(target) {
  if (isAnimating) return;
  if (target < 0 || target >= TOTAL_SLIDES) return;
  if (target === current) return;

  isAnimating = true;

  const from = document.getElementById(`slide-${current}`);
  const to   = document.getElementById(`slide-${target}`);

  if (!from || !to) { isAnimating = false; return; }

  const direction = target > current ? 1 : -1;

  // Set up leaving animation
  from.classList.remove('active');
  from.classList.add('leaving');

  // Position incoming slide
  to.style.transform = `translateX(${direction * 60}px) scale(0.97)`;
  to.style.opacity = '0';
  to.style.pointerEvents = 'none';

  // Force reflow
  to.offsetHeight;

  // Animate in
  to.classList.add('active');
  to.style.transform = '';
  to.style.opacity = '';

  current = target;
  updateUI();

  setTimeout(() => {
    from.classList.remove('leaving');
    from.style.transform = '';
    from.style.opacity = '';
    to.style.pointerEvents = '';
    isAnimating = false;

    // Trigger skill bar animations if on results slide
    if (current === 8) triggerSkillBars();
  }, 520);
}

// ── UPDATE UI ────────────────────────────────────
function updateUI() {
  // Progress bar
  const pct = TOTAL_SLIDES > 1 ? (current / (TOTAL_SLIDES - 1)) * 100 : 100;
  progressBar.style.width = pct + '%';

  // Counter
  currentSlideEl.textContent = current + 1;

  // Dots
  document.querySelectorAll('.nav-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === current);
  });

  // Buttons
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === TOTAL_SLIDES - 1;
}

// ── SKILL BARS ANIMATION ─────────────────────────
function triggerSkillBars() {
  document.querySelectorAll('.skill-fill').forEach(bar => {
    const target = bar.style.getPropertyValue('--w');
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.width = target;
      });
    });
  });
}

// ── CODE TABS ────────────────────────────────────
function showCode(id) {
  document.querySelectorAll('.code-block').forEach(b => b.classList.add('hidden'));
  document.querySelectorAll('.code-tab').forEach(t => t.classList.remove('active'));

  const block = document.getElementById(`code-${id}`);
  if (block) block.classList.remove('hidden');

  // Find the clicked tab
  const tabs = document.querySelectorAll('.code-tab');
  tabs.forEach(t => {
    if (t.getAttribute('onclick') === `showCode('${id}')`) {
      t.classList.add('active');
    }
  });
}

// ── KEYBOARD NAVIGATION ──────────────────────────
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case ' ':
      e.preventDefault();
      changeSlide(1);
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      e.preventDefault();
      changeSlide(-1);
      break;
    case 'Home':
      e.preventDefault();
      goTo(0);
      break;
    case 'End':
      e.preventDefault();
      goTo(TOTAL_SLIDES - 1);
      break;
  }
  // Number keys 1-9 and 0
  if (e.key >= '1' && e.key <= '9') {
    const idx = parseInt(e.key) - 1;
    if (idx < TOTAL_SLIDES) goTo(idx);
  }
  if (e.key === '0') goTo(TOTAL_SLIDES - 1);
});

// ── TOUCH SWIPE ──────────────────────────────────
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
    changeSlide(dx < 0 ? 1 : -1);
  }
}, { passive: true });

// ── MOUSE WHEEL ──────────────────────────────────
let wheelCooldown = false;

document.addEventListener('wheel', (e) => {
  if (wheelCooldown) return;
  // Only navigate if not scrolling inside a scrollable element
  const scrollable = e.target.closest('.slide__content');
  if (scrollable) {
    const atTop    = scrollable.scrollTop === 0;
    const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 2;
    if (e.deltaY > 0 && !atBottom) return;
    if (e.deltaY < 0 && !atTop) return;
  }

  if (Math.abs(e.deltaY) < 20) return;

  changeSlide(e.deltaY > 0 ? 1 : -1);
  wheelCooldown = true;
  setTimeout(() => { wheelCooldown = false; }, 700);
}, { passive: true });

// ── BOOT ─────────────────────────────────────────
init();

// Trigger skill bars if starting on slide 8 (unlikely but safe)
if (current === 8) triggerSkillBars();
