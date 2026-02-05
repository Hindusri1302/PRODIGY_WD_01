// Interactive nav + booking modal + lightbox + simple form handling

document.addEventListener('DOMContentLoaded', function () {
  const nav = document.querySelector('.site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const toggleBtn = document.querySelector('.nav-toggle');
  const navLinksContainer = document.querySelector('.nav-links');
  const YEAR = document.getElementById('year');
  if (YEAR) YEAR.textContent = new Date().getFullYear();

  // NAV: scrolled state
  const SCROLL_THRESHOLD = 60;
  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Mobile toggle
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!expanded));
      navLinksContainer.classList.toggle('open');
      toggleBtn.classList.toggle('open');
    });
  }

  // Close mobile menu when link clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinksContainer.classList.contains('open')) {
        navLinksContainer.classList.remove('open');
        if (toggleBtn) { toggleBtn.setAttribute('aria-expanded','false'); toggleBtn.classList.remove('open'); }
      }
    });
  });

  // Active link highlighting (Intersection Observer)
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.id;
        const link = document.querySelector(`.nav-link[href="#${id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { root: null, rootMargin: '0px 0px -40% 0px', threshold: 0 });
    sections.forEach(s => observer.observe(s));
  } else {
    // fallback
    function fallbackActive() {
      const fromTop = window.scrollY + (window.innerHeight / 3);
      let current = sections[0];
      for (const sec of sections) if (sec.offsetTop <= fromTop) current = sec;
      navLinks.forEach(l => l.classList.remove('active'));
      const curLink = document.querySelector(`.nav-link[href="#${current.id}"]`);
      if (curLink) curLink.classList.add('active');
    }
    window.addEventListener('scroll', fallbackActive, {passive:true});
    fallbackActive();
  }

  // Modal / Lightbox
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modalContent');
  const modalClose = document.querySelector('.modal-close');
  function openModal(html) {
    modalContent.innerHTML = html;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    modalContent.innerHTML = '';
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-large]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const large = btn.getAttribute('data-large');
      openModal(`<img src="${large}" alt="">`);
    });
  });
  // Book buttons open booking form modal prefilled
  document.querySelectorAll('.book-tour').forEach(b => {
    b.addEventListener('click', (e) => {
      const card = e.currentTarget.closest('.card');
      const title = card ? (card.querySelector('h3')?.textContent || '') : '';
      openModal(`<div style="padding:1rem"><h3 style="margin-top:0">${title || 'Book a Tour'}</h3>
        <form id="modalBookingForm">
          <label style="display:block;margin-top:0.5rem">Name <input name="name" required style="width:100%;padding:0.5rem;margin-top:0.25rem"></label>
          <label style="display:block;margin-top:0.5rem">Email <input name="email" type="email" required style="width:100%;padding:0.5rem;margin-top:0.25rem"></label>
          <label style="display:block;margin-top:0.5rem">Date <input name="date" type="date" required style="width:100%;padding:0.5rem;margin-top:0.25rem"></label>
          <input type="hidden" name="tour" value="${title}">
          <div style="margin-top:0.75rem;display:flex;gap:0.5rem">
            <button class="btn primary" type="submit">Request Booking</button>
            <button class="btn ghost" type="button" id="modalCancel">Cancel</button>
          </div>
          <div id="modalMsg" style="margin-top:0.5rem;color:${getComputedStyle(document.documentElement).getPropertyValue('--accent-2') || '#06b6d4'}"></div>
        </form></div>`);
      // attach form handler after opening
      const modalForm = document.getElementById('modalBookingForm');
      const modalCancel = document.getElementById('modalCancel');
      if (modalCancel) modalCancel.addEventListener('click', closeModal);
      if (modalForm) {
        modalForm.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const data = new FormData(modalForm);
          // Basic validation & simulate submit
          if (!data.get('name') || !data.get('email') || !data.get('date')) {
            document.getElementById('modalMsg').textContent = 'Please complete required fields.';
            return;
          }
          document.getElementById('modalMsg').textContent = 'Thanks — booking request sent. We will contact you soon.';
          setTimeout(closeModal, 1400);
        });
      }
    });
  });

  // Modal controls
  if (modalClose) modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target.matches('[data-dismiss="modal"]') || e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Booking form (inline)
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(bookingForm);
      if (!data.get('name') || !data.get('email') || !data.get('tour') || !data.get('date')) {
        document.getElementById('bookingMsg').textContent = 'Please fill required fields.';
        return;
      }
      document.getElementById('bookingMsg').textContent = 'Request received. We will email confirmation shortly.';
      bookingForm.reset();
    });
  }

  // Contact form
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      if (!data.get('name') || !data.get('email') || !data.get('message')) {
        document.getElementById('contactMsg').textContent = 'Please fill required fields.';
        return;
      }
      document.getElementById('contactMsg').textContent = 'Thanks — we received your message.';
      contactForm.reset();
    });
  }

  // Quick "Book Now" hero button opens modal
  const bookNowBtn = document.getElementById('bookNowBtn');
  if (bookNowBtn) bookNowBtn.addEventListener('click', () => {
    openModal(`<div style="padding:1rem"><h3 style="margin-top:0">Request a Booking</h3>
      <form id="modalBookingFormHero">
        <label style="display:block;margin-top:0.5rem">Name <input name="name" required style="width:100%;padding:0.5rem;margin-top:0.25rem"></label>
        <label style="display:block;margin-top:0.5rem">Email <input name="email" type="email" required style="width:100%;padding:0.5rem;margin-top:0.25rem"></label>
        <div style="margin-top:0.75rem;display:flex;gap:0.5rem">
          <button class="btn primary" type="submit">Request Booking</button>
          <button class="btn ghost" type="button" id="modalCancelHero">Cancel</button>
        </div>
        <div id="modalMsgHero" style="margin-top:0.5rem;color:${getComputedStyle(document.documentElement).getPropertyValue('--accent-2') || '#06b6d4'}"></div>
      </form></div>`);
    const mh = document.getElementById('modalBookingFormHero');
    const mc = document.getElementById('modalCancelHero');
    if (mc) mc.addEventListener('click', closeModal);
    if (mh) mh.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const d = new FormData(mh);
      if (!d.get('name') || !d.get('email')) {
        document.getElementById('modalMsgHero').textContent = 'Please complete required fields.';
        return;
      }
      document.getElementById('modalMsgHero').textContent = 'Thanks — we will reach out soon.';
      setTimeout(closeModal, 1200);
    });
  });

  // Accessibility: close mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-nav') && navLinksContainer.classList.contains('open')) {
      navLinksContainer.classList.remove('open');
      if (toggleBtn) { toggleBtn.setAttribute('aria-expanded','false'); toggleBtn.classList.remove('open'); }
    }
  });
});

// Hide / show multiple sections when hovering/focusing the "Destinations" nav link
const destNavLink = document.querySelector('.nav-link[href="#destinations"]');
const sectionsToToggle = ['tours', 'booking', 'contact']
  .map(id => document.getElementById(id))
  .filter(Boolean);

if (destNavLink && sectionsToToggle.length) {
  const hideSections = () => sectionsToToggle.forEach(s => s.classList.add('hidden-on-hover'));
  const showSections = () => sectionsToToggle.forEach(s => s.classList.remove('hidden-on-hover'));

  destNavLink.addEventListener('mouseenter', hideSections);
  destNavLink.addEventListener('mouseleave', showSections);
  destNavLink.addEventListener('focus', hideSections);   // keyboard accessible
  destNavLink.addEventListener('blur', showSections);

  // For touch devices: toggle on touchstart then restore after a short timeout if needed
  let touchTimer = null;
  destNavLink.addEventListener('touchstart', (e) => {
    hideSections();
    clearTimeout(touchTimer);
    touchTimer = setTimeout(showSections, 2500);
  }, {passive:true});
}