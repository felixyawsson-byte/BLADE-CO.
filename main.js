/* ============================================================
   BLADE & CO. — Main JavaScript
   ============================================================ */

// ── NAV: scroll state & hamburger ──────────────────────────
const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// Smooth scroll helper used in HTML attributes
function scrollTo(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
}

// ── BOOKING FORM: multi-step ────────────────────────────────
let currentStep = 1;
const TOTAL_STEPS = 3;

// Set minimum date to today
const dateInput = document.getElementById('date');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

function updateStepIndicator(step) {
  document.querySelectorAll('.step').forEach((el, i) => {
    const n = i / 2 + 1; // steps are every other element (lines in between)
    if (Number.isInteger(n)) {
      el.classList.remove('active', 'done');
      if (n < step) el.classList.add('done');
      if (n === step) el.classList.add('active');
    }
  });

  // Cleaner: target only .step elements with data-step
  document.querySelectorAll('[data-step]').forEach(el => {
    const n = parseInt(el.dataset.step);
    el.classList.remove('active', 'done');
    if (n < step) el.classList.add('done');
    if (n === step) el.classList.add('active');
  });
}

function showStep(step) {
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const el = document.getElementById(`step${i}`);
    el.classList.remove('active');
  }
  document.getElementById(`step${step}`).classList.add('active');
  updateStepIndicator(step);
  currentStep = step;
}

function validateStep(step) {
  let valid = true;

  if (step === 1) {
    const selected = document.querySelector('input[name="service"]:checked');
    const err = document.getElementById('serviceError');
    if (!selected) { err.classList.remove('hidden'); valid = false; }
    else err.classList.add('hidden');
  }

  if (step === 2) {
    const barber = document.querySelector('input[name="barber"]:checked');
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;

    const barberErr = document.getElementById('barberError');
    const dateErr = document.getElementById('dateError');
    const timeErr = document.getElementById('timeError');

    if (!barber) { barberErr.classList.remove('hidden'); valid = false; }
    else barberErr.classList.add('hidden');

    if (!date) { dateErr.classList.remove('hidden'); valid = false; }
    else dateErr.classList.add('hidden');

    if (!time) { timeErr.classList.remove('hidden'); valid = false; }
    else timeErr.classList.add('hidden');
  }

  if (step === 3) {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName  = document.getElementById('lastName').value.trim();
    const email     = document.getElementById('email').value.trim();

    const fnErr  = document.getElementById('firstNameError');
    const lnErr  = document.getElementById('lastNameError');
    const emErr  = document.getElementById('emailError');

    if (!firstName) { fnErr.classList.remove('hidden'); valid = false; }
    else fnErr.classList.add('hidden');

    if (!lastName) { lnErr.classList.remove('hidden'); valid = false; }
    else lnErr.classList.add('hidden');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) { emErr.classList.remove('hidden'); valid = false; }
    else emErr.classList.add('hidden');
  }

  return valid;
}

function nextStep(from) {
  if (!validateStep(from)) return;
  if (from === 2) buildSummary();
  showStep(from + 1);
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevStep(from) {
  showStep(from - 1);
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildSummary() {
  const service = document.querySelector('input[name="service"]:checked')?.value || '—';
  const barber  = document.querySelector('input[name="barber"]:checked')?.value || '—';
  const date    = document.getElementById('date').value;
  const time    = document.getElementById('time').value;

  const formatted = date
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  const summary = document.getElementById('bookingSummary');
  summary.innerHTML = `
    <strong>Booking Summary</strong><br/>
    Service: ${service}<br/>
    Barber: ${barber}<br/>
    Date: ${formatted}<br/>
    Time: ${time}
  `;
  summary.classList.add('visible');
}

// Booking form submission
document.getElementById('bookingForm').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!validateStep(3)) return;

  const firstName = document.getElementById('firstName').value.trim();
  const service   = document.querySelector('input[name="service"]:checked')?.value || '';
  const barber    = document.querySelector('input[name="barber"]:checked')?.value || '';
  const date      = document.getElementById('date').value;
  const time      = document.getElementById('time').value;
  const formatted = date
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : '';

  // Hide all steps
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    document.getElementById(`step${i}`).classList.remove('active');
  }

  const successStep = document.getElementById('stepSuccess');
  successStep.classList.remove('hidden');
  successStep.classList.add('active');

  document.getElementById('successMsg').textContent =
    `${firstName}, you're booked in for ${service} with ${barber} on ${formatted} at ${time}.`;

  // Update step indicators to all done
  document.querySelectorAll('[data-step]').forEach(el => {
    el.classList.remove('active');
    el.classList.add('done');
  });
});

function resetForm() {
  document.getElementById('bookingForm').reset();
  document.getElementById('bookingSummary').classList.remove('visible');
  document.getElementById('stepSuccess').classList.remove('active');
  document.getElementById('stepSuccess').classList.add('hidden');
  showStep(1);
}

// ── CONTACT FORM ────────────────────────────────────────────
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const name    = document.getElementById('cName').value.trim();
  const email   = document.getElementById('cEmail').value.trim();
  const subject = document.getElementById('cSubject').value;
  const message = document.getElementById('cMessage').value.trim();

  let valid = true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name)  { show('cNameError'); valid = false; } else hide('cNameError');
  if (!email || !emailRegex.test(email)) { show('cEmailError'); valid = false; } else hide('cEmailError');
  if (!subject) { show('cSubjectError'); valid = false; } else hide('cSubjectError');
  if (!message) { show('cMessageError'); valid = false; } else hide('cMessageError');

  if (!valid) return;

  // Simulate send
  const btn = this.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = 'Send Message';
    btn.disabled = false;
    document.getElementById('contactSuccess').classList.remove('hidden');
    this.reset();
    setTimeout(() => hide('contactSuccess'), 6000);
  }, 1000);
});

// Helpers
function show(id) { document.getElementById(id)?.classList.remove('hidden'); }
function hide(id) { document.getElementById(id)?.classList.add('hidden'); }

// ── SCROLL REVEAL (lightweight) ─────────────────────────────
const revealEls = document.querySelectorAll('.service-card, .pricing-card, .stat');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
