/* ==========================================================================
   Laundry House — Interactive Pricing, Estimator & Pickup Booking
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '94771234567';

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
  const calcExpress = document.getElementById('calcExpress');
  const calcArea = document.getElementById('calcArea');
  const pieceTypeRadios = document.querySelectorAll('input[name="pieceServiceType"]');
  const counterRows = document.querySelectorAll('.counter-row');

  const estSubtotalEl = document.getElementById('estSubtotal');
  const estDeliveryEl = document.getElementById('estDelivery');
  const estTotalEl = document.getElementById('estTotal');
  const applyEstimateBtn = document.getElementById('applyEstimateBtn');

  let calcMode = 'kg';
  const pieceQty = {
    shirt: 3,
    trousers: 2,
    saree: 0,
    sheet: 0,
  };

  let latestEstimate = {
    summary: '',
    serviceValue: 'Wash, Dry & Steam Iron (Rs. 650/kg)',
    areaName: 'Dharga Town',
    total: 0,
  };

  function formatRs(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-LK');
  }

  function computeDeliveryFee(area, subtotal) {
    if (subtotal === 0) return 0;
    if (area === 'dharga') return 0;
    if (area === 'aluthgama') return subtotal >= 1500 ? 0 : 200;
    if (area === 'bentota') return subtotal >= 2000 ? 0 : 300;
    return 0;
  }

  function updatePieceRateLabels() {
    const pieceType = document.querySelector('input[name="pieceServiceType"]:checked')?.value || 'washIron';
    counterRows.forEach((row) => {
      const rate = pieceType === 'ironOnly' ? Number(row.dataset.iron) : Number(row.dataset.wash);
      const rateEl = row.querySelector('.counter-rate');
      if (rateEl) rateEl.textContent = formatRs(rate) + ' each';
    });
  }

  function recalculateEstimate() {
    let subtotal = 0;
    let summaryText = '';
    let mappedService = 'Wash, Dry & Steam Iron (Rs. 650/kg)';

    if (calcMode === 'kg') {
      const ratePerKg = Number(calcKgService.value);
      const weight = Number(calcWeightRange.value);
      const expressAdd = calcExpress.checked ? 200 : 0;
      subtotal = (ratePerKg + expressAdd) * weight;
      weightReadout.textContent = weight + ' kg';

      const selectedOpt = calcKgService.options[calcKgService.selectedIndex];
      const pkgLabel = selectedOpt ? selectedOpt.dataset.label : 'Per-Kg Laundry';
      summaryText = `${weight} kg • ${pkgLabel}${calcExpress.checked ? ' + Same-Day Express' : ''}`;

      if (ratePerKg === 450) mappedService = 'Wash & Fold (Rs. 450/kg)';
      else if (ratePerKg === 650) mappedService = 'Wash, Dry & Steam Iron (Rs. 650/kg)';
      else if (ratePerKg === 300) mappedService = 'Tumble Dry Only (Rs. 300/kg)';
      else mappedService = 'Per-Piece Garments / Ironing';
    } else {
      const pieceType = document.querySelector('input[name="pieceServiceType"]:checked')?.value || 'washIron';
      const chosenParts = [];

      counterRows.forEach((row) => {
        const key = row.dataset.item;
        const count = pieceQty[key] || 0;
        const unitRate = pieceType === 'ironOnly' ? Number(row.dataset.iron) : Number(row.dataset.wash);
        subtotal += count * unitRate;
        if (count > 0) {
          chosenParts.push(`${count}× ${row.dataset.label}`);
        }
      });

      const modeLabel = pieceType === 'ironOnly' ? 'Iron Only' : 'Wash & Steam Iron';
      summaryText = chosenParts.length > 0
        ? `${modeLabel}: ${chosenParts.join(', ')}`
        : `${modeLabel} (select items)`;
      mappedService = 'Per-Piece Garments / Ironing';
    }

    const areaKey = calcArea.value;
    const areaMap = { dharga: 'Dharga Town', aluthgama: 'Aluthgama', bentota: 'Bentota' };
    const deliveryFee = computeDeliveryFee(areaKey, subtotal);
    const total = subtotal + deliveryFee;

    estSubtotalEl.textContent = formatRs(subtotal);
    if (deliveryFee === 0) {
      estDeliveryEl.textContent = subtotal === 0 ? '—' : 'FREE';
      estDeliveryEl.classList.add('delivery-free');
    } else {
      estDeliveryEl.textContent = formatRs(deliveryFee);
      estDeliveryEl.classList.remove('delivery-free');
    }
    estTotalEl.textContent = formatRs(total);

    latestEstimate = {
      summary: `${summaryText} • Est. Total ${formatRs(total)} (${deliveryFee === 0 ? 'Free Pickup' : 'Incl. ' + formatRs(deliveryFee) + ' pickup'})`,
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

  [calcKgService, calcWeightRange, calcExpress, calcArea].forEach((el) => {
    if (el) el.addEventListener('input', recalculateEstimate);
    if (el) el.addEventListener('change', recalculateEstimate);
  });

  pieceTypeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      updatePieceRateLabels();
      recalculateEstimate();
    });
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
    const val = custArea.value;
    if (val === 'Dharga Town') {
      formAreaBadge.textContent = 'Dharga Town: Free Pickup';
    } else if (val === 'Aluthgama') {
      formAreaBadge.textContent = 'Aluthgama: Free Rs. 1,500+';
    } else {
      formAreaBadge.textContent = 'Bentota: Free Rs. 2,000+';
    }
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

  // Initialize estimator & year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  updatePieceRateLabels();
  recalculateEstimate();
})();
