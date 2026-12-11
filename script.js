/* ==========================================================================
   Laundry House — Interactive Pricing, Estimator & Pickup Booking
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '94720657687';

  // --- Mobile Navigation Drawer ---
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });
  }

  // --- Pricing Tabs ---
  const tabs = document.querySelectorAll('.tab[role="tab"]');
  const panels = document.querySelectorAll('.tab-panel[role="tabpanel"]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    });
  });

  // --- Interactive Cost Estimator ---
  const modeButtons = document.querySelectorAll('.mode-btn[data-calc-mode]');
  const calcKgControls = document.getElementById('calcKgControls');
  const calcPieceControls = document.getElementById('calcPieceControls');
  const calcKgService = document.getElementById('calcKgService');
  const calcWeightRange = document.getElementById('calcWeightRange');
  const weightReadout = document.getElementById('weightReadout');
  const calcArea = document.getElementById('calcArea');
  const counterRows = document.querySelectorAll('.counter-row');

  const estSubtotalEl = document.getElementById('estSubtotal');
  const estDeliveryEl = document.getElementById('estDelivery');
  const estTotalEl = document.getElementById('estTotal');
  const applyEstimateBtn = document.getElementById('applyEstimateBtn');

  let calcMode = 'kg';
  const pieceQty = {
    shirt: 2,
    shorts: 1,
    tshirt: 2,
    underwear: 0,
    socks: 0,
  };

  let latestEstimate = {
    summary: '',
    serviceValue: 'Wash, Dry & Press — Per Kg (Rs. 1,250.00/kg)',
    areaName: 'Dharga Town',
    total: 0,
  };

  function formatRs(amount) {
    return (
      'Rs. ' +
      Number(amount).toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function recalculateEstimate() {
    let subtotal = 0;
    let summaryText = '';
    let mappedService = 'Wash, Dry & Press — Per Kg (Rs. 1,250.00/kg)';

    if (calcMode === 'kg') {
      const ratePerKg = Number(calcKgService?.value || 1250);
      const weight = Number(calcWeightRange?.value || 2);
      subtotal = ratePerKg * weight;
      if (weightReadout) weightReadout.textContent = weight + ' kg';

      const selectedOpt = calcKgService?.options[calcKgService.selectedIndex];
      const pkgLabel = selectedOpt ? selectedOpt.dataset.label : 'Wash, Dry & Press (Rs. 1,250.00/kg)';
      summaryText = `${weight} kg • ${pkgLabel}`;
      mappedService = 'Wash, Dry & Press — Per Kg (Rs. 1,250.00/kg)';
    } else {
      const chosenParts = [];

      counterRows.forEach((row) => {
        const key = row.dataset.item;
        const count = pieceQty[key] || 0;
        const unitRate = Number(row.dataset.price || 0);
        subtotal += count * unitRate;
        if (count > 0) {
          chosenParts.push(`${count}× ${row.dataset.label}`);
        }
      });

      summaryText =
        chosenParts.length > 0
          ? `Wash, Dry & Press (Per Piece): ${chosenParts.join(', ')}`
          : 'Wash, Dry & Press (Per Piece — select items)';
      mappedService = 'Wash, Dry & Press — Per Piece';
    }

    const areaKey = calcArea?.value || 'dharga';
    const areaMap = { dharga: 'Dharga Town', aluthgama: 'Aluthgama', bentota: 'Bentota' };
    const deliveryFee = 0;
    const total = subtotal + deliveryFee;

    if (estSubtotalEl) estSubtotalEl.textContent = formatRs(subtotal);
    if (estDeliveryEl) {
      estDeliveryEl.textContent = subtotal === 0 ? '—' : 'FREE';
      estDeliveryEl.classList.add('delivery-free');
    }
    if (estTotalEl) estTotalEl.textContent = formatRs(total);

    latestEstimate = {
      summary: `${summaryText} • Est. Total ${formatRs(total)} (Free Local Pickup & Delivery)`,
      serviceValue: mappedService,
      areaName: areaMap[areaKey] || 'Dharga Town',
      total,
    };
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      calcMode = btn.dataset.calcMode;
      modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      calcKgControls.hidden = calcMode !== 'kg';
      calcPieceControls.hidden = calcMode !== 'piece';
      recalculateEstimate();
    });
  });

  [calcKgService, calcWeightRange, calcArea].forEach((el) => {
    if (el) el.addEventListener('input', recalculateEstimate);
    if (el) el.addEventListener('change', recalculateEstimate);
  });

  counterRows.forEach((row) => {
    const key = row.dataset.item;
    const valEl = row.querySelector('.step-val');
    row.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.step);
        const next = Math.max(0, Math.min(30, (pieceQty[key] || 0) + delta));
        pieceQty[key] = next;
        if (valEl) valEl.textContent = String(next);
        recalculateEstimate();
      });
    });
  });

  // --- Booking Form & Area Badge ---
  const pickupForm = document.getElementById('pickupForm');
  const custArea = document.getElementById('custArea');
  const serviceType = document.getElementById('serviceType');
  const pickupDate = document.getElementById('pickupDate');
  const orderNotes = document.getElementById('orderNotes');
  const formAreaBadge = document.getElementById('formAreaBadge');
  const estimateBanner = document.getElementById('estimateBanner');
  const estimateBannerText = document.getElementById('estimateBannerText');
  const clearEstimateBtn = document.getElementById('clearEstimateBtn');
  const formError = document.getElementById('formError');

  const orderConfirmation = document.getElementById('orderConfirmation');
  const confirmRef = document.getElementById('confirmRef');
  const confirmName = document.getElementById('confirmName');
  const confirmDetails = document.getElementById('confirmDetails');
  const whatsappDispatchBtn = document.getElementById('whatsappDispatchBtn');
  const newOrderBtn = document.getElementById('newOrderBtn');

  let attachedEstimateText = '';

  function updateAreaBadge() {
    if (!custArea || !formAreaBadge) return;
    formAreaBadge.textContent = `${custArea.value}: Free Local Pickup`;
  }

  if (custArea) {
    custArea.addEventListener('change', updateAreaBadge);
    updateAreaBadge();
  }

  // Default pickup date to today (local)
  if (pickupDate) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const isoToday = `${yyyy}-${mm}-${dd}`;
    pickupDate.min = isoToday;
    pickupDate.value = isoToday;
  }

  if (applyEstimateBtn) {
    applyEstimateBtn.addEventListener('click', () => {
      if (latestEstimate.total <= 0) {
        recalculateEstimate();
      }
      attachedEstimateText = latestEstimate.summary;
      if (estimateBanner && estimateBannerText) {
        estimateBannerText.textContent = attachedEstimateText;
        estimateBanner.hidden = false;
      }
      if (custArea) {
        custArea.value = latestEstimate.areaName;
        updateAreaBadge();
      }
      if (serviceType) {
        serviceType.value = latestEstimate.serviceValue;
      }
      const orderSection = document.getElementById('order');
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(() => {
        document.getElementById('custName')?.focus();
      }, 450);
    });
  }

  if (clearEstimateBtn) {
    clearEstimateBtn.addEventListener('click', () => {
      attachedEstimateText = '';
      if (estimateBanner) estimateBanner.hidden = true;
    });
  }

  if (pickupForm) {
    pickupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (formError) formError.hidden = true;

      const name = document.getElementById('custName').value.trim();
      const phone = document.getElementById('custPhone').value.trim();
      const area = custArea.value;
      const address = document.getElementById('custAddress').value.trim();
      const service = serviceType.value;
      const date = pickupDate.value;
      const slot = document.getElementById('pickupSlot').value;
      const notes = orderNotes.value.trim();

      if (!name || !phone || !address || !date) {
        if (formError) {
          formError.textContent = 'Please enter your name, mobile number, street address, and pickup date.';
          formError.hidden = false;
        }
        return;
      }

      const refNum = 'LH-' + Math.floor(1000 + Math.random() * 9000);
      confirmRef.textContent = `Ref #${refNum}`;
      confirmName.textContent = name;

      const rows = [
        ['Phone / WhatsApp', phone],
        ['Town & Address', `${area} — ${address}`],
        ['Service', service],
        ['Pickup Window', `${date} | ${slot}`],
      ];
      if (attachedEstimateText) rows.push(['Quote Estimate', attachedEstimateText]);
      if (notes) rows.push(['Care Notes', notes]);

      confirmDetails.innerHTML = '';
      rows.forEach(([label, value]) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'confirm-row';
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        wrapper.append(dt, dd);
        confirmDetails.appendChild(wrapper);
      });

      const waLines = [
        `*Laundry House Pickup Request (${refNum})*`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Town: ${area}`,
        `Address: ${address}`,
        `Service: ${service}`,
        `Pickup: ${date} (${slot})`,
      ];
      if (attachedEstimateText) waLines.push(`Estimate: ${attachedEstimateText}`);
      if (notes) waLines.push(`Notes: ${notes}`);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waLines.join('\n'))}`;
      whatsappDispatchBtn.href = waUrl;

      pickupForm.hidden = true;
      orderConfirmation.hidden = false;
    });
  }

  if (newOrderBtn) {
    newOrderBtn.addEventListener('click', () => {
      orderConfirmation.hidden = true;
      pickupForm.hidden = false;
    });
  }

  // --- Photo Gallery Filter & Lightbox ---
  const filterChips = document.querySelectorAll('.filter-chip[data-filter]');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('photoLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function applyGalleryFilter(filter) {
    galleryItems.forEach((item) => {
      const show =
        filter === 'featured'
          ? item.dataset.featured === 'true'
          : item.dataset.cat === filter;
      item.hidden = !show;
    });
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      applyGalleryFilter(filter);
    });
  });

  if (galleryItems.length > 0) {
    applyGalleryFilter('featured');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const cap = item.querySelector('figcaption');
      if (!lightbox || !lightboxImg || !img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) lightboxCaption.textContent = cap ? cap.textContent : '';
      lightbox.hidden = false;
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Initialize estimator & year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  recalculateEstimate();
})();
