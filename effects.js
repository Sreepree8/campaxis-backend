/* =========================================================
   CAMPAXIS EFFECTS ENGINE
   Interactive JavaScript Animations & UI Effects
========================================================= */

(function () {
  'use strict';

  /* ===============================
     TOAST NOTIFICATION SYSTEM
  ================================ */
  window.showToast = function (message, type = 'info', duration = 3000) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${getToastIcon(type)}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

    document.body.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  function getToastIcon(type) {
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    return icons[type] || icons.info;
  }

  /* ===============================
     BUTTON RIPPLE EFFECT
  ================================ */
  function createRipple(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    const rect = button.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple-effect');

    const ripple = button.getElementsByClassName('ripple-effect')[0];
    if (ripple) ripple.remove();

    button.appendChild(circle);
  }

  /* ===============================
     ANIMATED COUNTER
  ================================ */
  window.animateCounter = function (element, target, duration = 1500) {
    let start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * target);

      element.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  };

  /* ===============================
     SMOOTH SCROLL
  ================================ */
  window.smoothScrollTo = function (element, offset = 0) {
    const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  };

  /* ===============================
     ELEMENT VISIBILITY ANIMATION
  ================================ */
  function animateOnScroll() {
    const elements = document.querySelectorAll('.animate-on-scroll');

    elements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight - 100;

      if (isVisible && !el.classList.contains('animated')) {
        el.classList.add('animated', 'animate-on-load');
      }
    });
  }

  /* ===============================
     TYPING EFFECT
  ================================ */
  window.typeWriter = function (element, text, speed = 50) {
    let i = 0;
    element.textContent = '';

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    }

    type();
  };

  /* ===============================
     SHAKE ELEMENT (ERROR FEEDBACK)
  ================================ */
  window.shakeElement = function (element) {
    element.classList.add('shake');
    setTimeout(() => element.classList.remove('shake'), 500);
  };

  /* ===============================
     LOADING BUTTON STATE
  ================================ */
  window.setButtonLoading = function (button, isLoading) {
    if (isLoading) {
      button.dataset.originalText = button.textContent;
      button.innerHTML = '<span class="btn-spinner"></span> Loading...';
      button.disabled = true;
      button.classList.add('loading');
    } else {
      button.textContent = button.dataset.originalText || 'Submit';
      button.disabled = false;
      button.classList.remove('loading');
    }
  };

  /* ===============================
     CONFETTI EFFECT
  ================================ */
  window.showConfetti = function () {
    const colors = ['#4da3ff', '#6cb6ff', '#ffd84d', '#4ade80', '#f472b6'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti-piece';
      confetti.style.cssText = `
        position: fixed;
        width: 10px;
        height: 10px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}vw;
        top: -10px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
        z-index: 10000;
      `;
      document.body.appendChild(confetti);

      setTimeout(() => confetti.remove(), 4000);
    }
  };

  /* ===============================
     PARTICLE BACKGROUND
  ================================ */
  window.initParticles = function (container) {
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.cssText = `
        position: absolute;
        width: ${2 + Math.random() * 4}px;
        height: ${2 + Math.random() * 4}px;
        background: rgba(77, 163, 255, ${0.1 + Math.random() * 0.3});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
        animation-delay: ${Math.random() * 2}s;
      `;
      container.appendChild(particle);
    }
  };

  /* ===============================
     PROGRESS BAR ANIMATION
  ================================ */
  window.animateProgress = function (element, percentage) {
    element.style.width = '0%';
    setTimeout(() => {
      element.style.transition = 'width 1s ease-out';
      element.style.width = percentage + '%';
    }, 100);
  };

  /* ===============================
     INITIALIZE ON DOM READY
  ================================ */
  document.addEventListener('DOMContentLoaded', function () {
    // Add ripple effect to all buttons
    document.querySelectorAll('button, .btn').forEach(button => {
      button.addEventListener('click', createRipple);
    });

    // Initialize scroll animations
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Run once on load

    // Add animate-on-load class to cards
    document.querySelectorAll('.card').forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
      card.classList.add('animate-on-load');
    });

    // Initialize any counters
    document.querySelectorAll('[data-count-to]').forEach(el => {
      const target = parseInt(el.dataset.countTo);
      animateCounter(el, target);
    });

    console.log('🎨 CAMPAXIS Effects Engine loaded');
  });

  /* ===============================
     ADD REQUIRED STYLES
  ================================ */
  // Styles moved to animations.css


})();
