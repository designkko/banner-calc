(function () {
  const STORAGE_KEY_CONFIG = 'banner_calc_config_v1';
  const STORAGE_KEY_CART = 'banner_calc_cart_v1';
  const STORAGE_KEY_PW = 'banner_calc_pw_hash_v1';
  const DEFAULT_PASSWORD = '1234';

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  async function hashPassword(pw) {
    const text = 'banner_calc_salt::' + String(pw);
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return simpleHash(text);
  }

  async function getStoredPasswordHash() {
    const saved = localStorage.getItem(STORAGE_KEY_PW);
    if (saved) return saved;
    return await hashPassword(DEFAULT_PASSWORD);
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatWon(n) {
    return `${Math.round(Number(n) || 0).toLocaleString('ko-KR')}원`;
  }

  function formatNum(n) {
    return (Number(n) || 0).toLocaleString('ko-KR');
  }

  function splitVat(totalInclVat) {
    const supply = Math.round(totalInclVat / 1.1);
    const vat = totalInclVat - supply;
    return { supply, vat };
  }

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.materials) && parsed.materials.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('설정 로드 실패, 기본값 사용:', e);
    }
    return deepClone(window.DEFAULT_CONFIG);
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(state.config));
    } catch (e) {
      console.warn('설정 저장 실패:', e);
    }
  }

  function loadCart() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('장바구니 로드 실패:', e);
    }
    return [];
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(state.cart));
    } catch (e) {
      console.warn('장바구니 저장 실패:', e);
    }
  }

  const state = {
    config: loadConfig(),
    cart: loadCart(),
    selectedMaterialId: null,
    width: 200,
    height: 150,
    qty: 1,
    finishingId: null,
    accessoryId: null,
    designId: null,
    designFee: 0,
    extraSurchargeRate: 0,
    memo: '',
    settingsUnlocked: false
  };

  function ensureSelections() {
    const { materials, finishingOptions, accessoryOptions, designFeePresets } = state.config;
    if (!materials.some((m) => m.id === state.selectedMaterialId)) {
      state.selectedMaterialId = materials[0]?.id || null;
    }
    if (!finishingOptions.some((o) => o.id === state.finishingId)) {
      state.finishingId = finishingOptions[0]?.id || null;
    }
    if (!accessoryOptions.some((o) => o.id === state.accessoryId)) {
      state.accessoryId = accessoryOptions[0]?.id || null;
    }
    if (!designFeePresets.some((o) => o.id === state.designId)) {
      state.designId = designFeePresets[0]?.id || null;
      state.designFee = Number(designFeePresets[0]?.price) || 0;
    }
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // DOM refs
  const els = {
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    materialGrid: document.getElementById('material-grid'),
    materialMetaBadge: document.getElementById('material-meta-badge'),
    inputWidth: document.getElementById('input-width'),
    inputHeight: document.getElementById('input-height'),
    inputQty: document.getElementById('input-qty'),
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    sizeHints: document.getElementById('size-hints'),
    selectFinishing: document.getElementById('select-finishing'),
    selectAccessory: document.getElementById('select-accessory'),
    selectDesign: document.getElementById('select-design'),
    inputDesignCustom: document.getElementById('input-design-custom'),
    selectSurcharge: document.getElementById('select-surcharge'),
    inputMemo: document.getElementById('input-memo'),
    liveTotalPrice: document.getElementById('live-total-price'),
    liveVatNote: document.getElementById('live-vat-note'),
    discountPills: document.getElementById('discount-pills'),
    breakdownList: document.getElementById('breakdown-list'),
    btnAddCart: document.getElementById('btn-add-cart'),
    cartCount: document.getElementById('cart-count'),
    cartEmpty: document.getElementById('cart-empty'),
    cartList: document.getElementById('cart-list'),
    cartFooter: document.getElementById('cart-footer'),
    cartGrandTotal: document.getElementById('cart-grand-total'),
    cartSupply: document.getElementById('cart-supply'),
    cartVat: document.getElementById('cart-vat'),
    btnClearCart: document.getElementById('btn-clear-cart'),
    btnCopyQuote: document.getElementById('btn-copy-quote'),
    btnPrintQuote: document.getElementById('btn-print-quote'),
    printDate: document.getElementById('print-date'),
    compareSubtitle: document.getElementById('compare-subtitle'),
    compareTbody: document.getElementById('compare-tbody'),
    // Settings
    settingsLockScreen: document.getElementById('settings-lock-screen'),
    settingsContent: document.getElementById('settings-content'),
    settingsUnlockForm: document.getElementById('settings-unlock-form'),
    inputSettingsPw: document.getElementById('input-settings-pw'),
    settingsPwError: document.getElementById('settings-pw-error'),
    btnChangePw: document.getElementById('btn-change-pw'),
    btnLockSettings: document.getElementById('btn-lock-settings'),
    pwChangePanel: document.getElementById('pw-change-panel'),
    btnClosePwPanel: document.getElementById('btn-close-pw-panel'),
    pwChangeForm: document.getElementById('pw-change-form'),
    inputPwCurrent: document.getElementById('input-pw-current'),
    inputPwNew: document.getElementById('input-pw-new'),
    inputPwConfirm: document.getElementById('input-pw-confirm'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),
    btnResetDefaults: document.getElementById('btn-reset-defaults'),
    btnAddMaterial: document.getElementById('btn-add-material'),
    btnAddQtyTier: document.getElementById('btn-add-qty-tier'),
    btnAddPriceTier: document.getElementById('btn-add-price-tier'),
    btnAddFinishing: document.getElementById('btn-add-finishing'),
    btnAddAccessory: document.getElementById('btn-add-accessory'),
    btnAddDesign: document.getElementById('btn-add-design'),
    settingsMaterialsTbody: document.getElementById('settings-materials-tbody'),
    settingsQtyTbody: document.getElementById('settings-qty-tbody'),
    settingsPriceTbody: document.getElementById('settings-price-tbody'),
    settingsFinishingTbody: document.getElementById('settings-finishing-tbody'),
    settingsAccessoryTbody: document.getElementById('settings-accessory-tbody'),
    settingsDesignTbody: document.getElementById('settings-design-tbody')
  };

  function getCurrentParams(overrideMaterialId) {
    const fin = state.config.finishingOptions.find((o) => o.id === state.finishingId);
    const acc = state.config.accessoryOptions.find((o) => o.id === state.accessoryId);
    return {
      materialId: overrideMaterialId || state.selectedMaterialId,
      width: state.width,
      height: state.height,
      qty: state.qty,
      finishingPrice: fin ? Number(fin.price) : 0,
      finishingName: fin ? fin.name : '',
      accessoryPrice: acc ? Number(acc.price) : 0,
      accessoryName: acc ? acc.name : '',
      designFee: state.designFee,
      extraSurchargeRate: state.extraSurchargeRate
    };
  }

  function renderMaterialGrid() {
    els.materialGrid.innerHTML = '';
    state.config.materials.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'material-card' + (m.id === state.selectedMaterialId ? ' selected' : '');
      btn.innerHTML = `
        <span class="m-name">${escapeHtml(m.name)}</span>
        <span class="m-meta">요율 ${m.rate} · 최소 ${m.minDim}cm · ${formatNum(m.minPrice)}원~</span>
      `;
      btn.addEventListener('click', () => {
        state.selectedMaterialId = m.id;
        renderMaterialGrid();
        updateCalculation();
      });
      els.materialGrid.appendChild(btn);
    });
  }

  function renderOptionSelects() {
    els.selectFinishing.innerHTML = state.config.finishingOptions
      .map((o) => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.name)}${o.price > 0 ? ` (+${formatWon(o.price)})` : ''}</option>`)
      .join('');
    els.selectFinishing.value = state.finishingId || '';

    els.selectAccessory.innerHTML = state.config.accessoryOptions
      .map((o) => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.name)}${o.price > 0 ? ` (+${formatWon(o.price)})` : ''}</option>`)
      .join('');
    els.selectAccessory.value = state.accessoryId || '';

    els.selectDesign.innerHTML = state.config.designFeePresets
      .map((o) => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.name)}${o.price > 0 ? ` (+${formatWon(o.price)})` : ''}</option>`)
      .join('');
    els.selectDesign.value = state.designId || '';
    els.inputDesignCustom.value = state.designFee;
  }

  function updateCalculation() {
    ensureSelections();
    const params = getCurrentParams();
    const res = window.BannerCalculator.calculateItem(params, state.config);

    if (res.material) {
      els.materialMetaBadge.textContent = `단가 ${res.material.rate} (${formatNum(res.material.rate * 10000)}원/㎡) · 최소 ${res.material.minDim}cm · 최소금액 ${formatWon(res.material.minPrice)}`;
    }

    // Size hints
    const hints = [];
    if (res.valid) {
      hints.push(`<span class="hint-tag">실제 면적 ${res.areaSqm.toFixed(2)}㎡</span>`);
      if (res.clampedByMinDim) {
        hints.push(`<span class="hint-tag warn">최소 치수 보정 적용: ${res.effW}×${res.effH}cm (${res.effAreaSqm.toFixed(2)}㎡)</span>`);
      }
      if (res.material && res.material.maxWidth > 0 && Math.min(res.rawW, res.rawH) > res.material.maxWidth) {
        hints.push(`<span class="hint-tag warn">롤 최대 폭(${res.material.maxWidth}cm) 초과 → 분할/이어붙임 필요</span>`);
      }
      if (res.material && res.material.note) {
        hints.push(`<span class="hint-tag">${escapeHtml(res.material.note)}</span>`);
      }
    }
    els.sizeHints.innerHTML = hints.join('');

    // Live total
    els.liveTotalPrice.textContent = formatWon(res.totalPrice);
    const { supply, vat } = splitVat(res.totalPrice);
    els.liveVatNote.textContent = `공급가액 ${formatWon(supply)} + 부가세 ${formatWon(vat)}`;

    // Discount pills
    const pills = [];
    if (res.valid) {
      if (res.priceDiscountRate > 0) {
        pills.push(`<span class="pill">가격대별 할인 ${res.priceDiscountRate}%</span>`);
      }
      if (res.qtyDiscountRate > 0) {
        pills.push(`<span class="pill">동일상품 ${state.qty}개 할인 ${res.qtyDiscountRate}%</span>`);
      }
      if (res.clampedByMinPrice && state.qty <= 1) {
        pills.push(`<span class="pill info">소재 최소금액(${formatWon(res.material.minPrice)}) 적용</span>`);
      }
      if (state.designFee > 0) {
        pills.push(`<span class="pill info">디자인비 ${formatWon(state.designFee)} 포함</span>`);
      }
    }
    els.discountPills.innerHTML = pills.join('');

    // Breakdown list
    if (!res.valid) {
      els.breakdownList.innerHTML = '<dt>가로·세로 사이즈를 입력해 주세요.</dt><dd>-</dd>';
    } else {
      const rows = [
        `<dt>계산 기준 치수 (${res.material.name})</dt><dd>${res.effW} × ${res.effH} cm</dd>`,
        `<dt>원가 (${res.effW}×${res.effH}×${res.material.rate})</dt><dd>${formatWon(res.basePriceRaw)}</dd>`,
        `<dt>기본가 A (최소금액·천원절사)</dt><dd>${formatWon(res.basePriceA)}</dd>`
      ];
      if (res.priceDiscountRate > 0) {
        rows.push(`<dt>가격대별 할인 B (${res.priceDiscountRate}%)</dt><dd class="neg">-${formatWon(res.priceDiscountAmt)}</dd>`);
      }
      if (res.qtyDiscountRate > 0) {
        rows.push(`<dt>수량별 할인 C (${res.qtyDiscountRate}%)</dt><dd class="neg">-${formatWon(res.qtyDiscountAmt)}</dd>`);
      }
      if (res.totalDiscountRounded > 0 && !(res.clampedByMinPrice && state.qty <= 1)) {
        rows.push(`<dt>합산 할인액 (천원 올림)</dt><dd class="neg">-${formatWon(res.totalDiscountRounded)}</dd>`);
      }
      rows.push(`<div class="breakdown-divider"></div>`);
      rows.push(`<dt>1장 출력 단가</dt><dd class="accent">${formatWon(res.unitPrintPrice)}</dd>`);
      rows.push(`<dt>출력 소계 (${state.qty}매)</dt><dd>${formatWon(res.printSubtotal)}</dd>`);
      if (res.surchargeAmt > 0) {
        rows.push(`<dt>추가 할증 (+${res.extraSurchargeRate}%)</dt><dd>+${formatWon(res.surchargeAmt)}</dd>`);
      }
      if (res.finishingSubtotal > 0) {
        rows.push(`<dt>마감방식 (${formatWon(res.finishingUnitPrice)} × ${state.qty})</dt><dd>+${formatWon(res.finishingSubtotal)}</dd>`);
      }
      if (res.accessoryPrice > 0) {
        rows.push(`<dt>부자재 (1회)</dt><dd>+${formatWon(res.accessoryPrice)}</dd>`);
      }
      if (res.designFee > 0) {
        rows.push(`<dt>디자인비 (편집비)</dt><dd>+${formatWon(res.designFee)}</dd>`);
      }
      els.breakdownList.innerHTML = rows.join('');
    }

    renderCompareTable();
  }

  function renderCompareTable() {
    els.compareSubtitle.textContent = `기준: 가로 ${state.width}cm × 세로 ${state.height}cm · 수량 ${state.qty}매${state.designFee > 0 ? ` · 디자인비 ${formatWon(state.designFee)}` : ''}`;
    els.compareTbody.innerHTML = '';

    state.config.materials.forEach((m) => {
      const params = getCurrentParams(m.id);
      const res = window.BannerCalculator.calculateItem(params, state.config);
      const tr = document.createElement('tr');
      if (m.id === state.selectedMaterialId) tr.className = 'active-row';

      const discountText = [];
      if (res.priceDiscountRate > 0) discountText.push(`가격 ${res.priceDiscountRate}%`);
      if (res.qtyDiscountRate > 0) discountText.push(`수량 ${res.qtyDiscountRate}%`);

      tr.innerHTML = `
        <td><strong>${escapeHtml(m.name)}</strong></td>
        <td class="num">${m.rate}</td>
        <td class="num">${res.effW}×${res.effH}cm</td>
        <td class="num">${formatWon(res.basePriceA)}</td>
        <td class="num">${discountText.length ? discountText.join(' + ') : '-'}</td>
        <td class="num">${formatWon(res.unitPrintPrice)}</td>
        <td class="num">${formatWon(res.printSubtotal)}</td>
        <td class="num"><strong>${formatWon(res.totalPrice)}</strong></td>
        <td class="center"><button type="button" class="btn btn-sm ${m.id === state.selectedMaterialId ? 'btn-primary' : 'btn-outline'}">선택</button></td>
      `;

      tr.querySelector('button').addEventListener('click', () => {
        state.selectedMaterialId = m.id;
        renderMaterialGrid();
        updateCalculation();
        switchTab('calculator');
        showToast(`${m.name} 소재가 선택되었습니다.`);
      });
      els.compareTbody.appendChild(tr);
    });
  }

  // Cart functions
  function addCurrentToCart() {
    const params = getCurrentParams();
    const res = window.BannerCalculator.calculateItem(params, state.config);
    if (!res.valid) {
      showToast('가로·세로 사이즈를 올바르게 입력해 주세요.');
      return;
    }

    const item = {
      id: 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      memo: state.memo.trim(),
      materialName: res.material.name,
      rawW: res.rawW,
      rawH: res.rawH,
      effW: res.effW,
      effH: res.effH,
      qty: state.qty,
      unitPrintPrice: res.unitPrintPrice,
      printSubtotal: res.printSubtotal,
      surchargeRate: res.extraSurchargeRate,
      surchargeAmt: res.surchargeAmt,
      finishingName: params.finishingName,
      finishingSubtotal: res.finishingSubtotal,
      accessoryName: params.accessoryPrice > 0 ? params.accessoryName : '',
      accessoryPrice: res.accessoryPrice,
      designFee: res.designFee,
      totalPrice: res.totalPrice
    };

    state.cart.push(item);
    saveCart();
    renderCart();
    showToast('견적 장바구니에 담았습니다.');
  }

  function renderCart() {
    els.cartCount.textContent = state.cart.length;
    els.cartList.innerHTML = '';

    if (state.cart.length === 0) {
      els.cartEmpty.classList.remove('hidden');
      els.cartFooter.classList.add('hidden');
      return;
    }

    els.cartEmpty.classList.add('hidden');
    els.cartFooter.classList.remove('hidden');

    let grandTotal = 0;
    state.cart.forEach((item, idx) => {
      grandTotal += item.totalPrice;
      const div = document.createElement('div');
      div.className = 'cart-item';

      const details = [
        `${item.materialName} · ${item.rawW}×${item.rawH}cm · ${item.qty}매 (출력 ${formatWon(item.printSubtotal)})`
      ];
      if (item.surchargeAmt > 0) details.push(`할증 +${item.surchargeRate}% (${formatWon(item.surchargeAmt)})`);
      if (item.finishingSubtotal > 0) details.push(`마감: ${item.finishingName} (${formatWon(item.finishingSubtotal)})`);
      if (item.accessoryPrice > 0) details.push(`부자재: ${item.accessoryName} (${formatWon(item.accessoryPrice)})`);
      if (item.designFee > 0) details.push(`디자인비: ${formatWon(item.designFee)}`);

      div.innerHTML = `
        <div class="cart-item-top">
          <div class="cart-item-title">${idx + 1}. ${escapeHtml(item.memo || `${item.materialName} (${item.rawW}×${item.rawH}cm)`)}</div>
          <div class="cart-item-price">${formatWon(item.totalPrice)}</div>
        </div>
        <div class="cart-item-meta">${details.map(escapeHtml).join(' / ')}</div>
        <div class="cart-item-actions no-print">
          <button type="button" class="btn-text danger" data-remove="${item.id}">삭제</button>
        </div>
      `;

      div.querySelector('[data-remove]').addEventListener('click', () => {
        state.cart = state.cart.filter((c) => c.id !== item.id);
        saveCart();
        renderCart();
      });
      els.cartList.appendChild(div);
    });

    els.cartGrandTotal.textContent = formatWon(grandTotal);
    const { supply, vat } = splitVat(grandTotal);
    els.cartSupply.textContent = formatWon(supply);
    els.cartVat.textContent = formatWon(vat);
  }

  function buildQuoteText() {
    const today = new Date().toLocaleDateString('ko-KR');
    const lines = [`[실사출력 · 현수막 견적서] (${today})`, '----------------------------------------'];
    let grandTotal = 0;

    state.cart.forEach((item, idx) => {
      grandTotal += item.totalPrice;
      const title = item.memo ? `${item.memo} (${item.materialName})` : item.materialName;
      lines.push(`${idx + 1}. ${title}`);
      lines.push(`   - 규격/수량: ${item.rawW} × ${item.rawH} cm / ${item.qty}매 (1장 ${formatWon(item.unitPrintPrice)})`);
      if (item.surchargeAmt > 0) lines.push(`   - 할증(+${item.surchargeRate}%): ${formatWon(item.surchargeAmt)}`);
      if (item.finishingSubtotal > 0) lines.push(`   - 마감: ${item.finishingName} (${formatWon(item.finishingSubtotal)})`);
      if (item.accessoryPrice > 0) lines.push(`   - 부자재: ${item.accessoryName} (${formatWon(item.accessoryPrice)})`);
      if (item.designFee > 0) lines.push(`   - 디자인비: ${formatWon(item.designFee)}`);
      lines.push(`   - 소계: ${formatWon(item.totalPrice)}`);
    });

    const { supply, vat } = splitVat(grandTotal);
    lines.push('----------------------------------------');
    lines.push(`총 합계 금액: ${formatWon(grandTotal)} (VAT 포함)`);
    lines.push(`(공급가액 ${formatWon(supply)} + 부가세 ${formatWon(vat)})`);
    return lines.join('\n');
  }

  // Settings Editor
  function renderSettings() {
    // 1. Materials
    els.settingsMaterialsTbody.innerHTML = '';
    state.config.materials.forEach((m, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="text" value="${escapeHtml(m.name)}" data-field="name" /></td>
        <td><input type="number" step="0.01" min="0" value="${m.rate}" data-field="rate" /></td>
        <td><input type="number" step="1" min="0" value="${m.minDim}" data-field="minDim" /></td>
        <td><input type="number" step="1000" min="0" value="${m.minPrice}" data-field="minPrice" /></td>
        <td><input type="number" step="1" min="0" value="${m.maxWidth || 0}" data-field="maxWidth" /></td>
        <td><input type="text" value="${escapeHtml(m.note || '')}" data-field="note" /></td>
        <td class="center"><button type="button" class="btn-text danger">삭제</button></td>
      `;
      tr.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('change', () => {
          const f = inp.dataset.field;
          m[f] = inp.type === 'number' ? Number(inp.value) || 0 : inp.value;
          onConfigMutated();
        });
      });
      tr.querySelector('button').addEventListener('click', () => {
        if (state.config.materials.length <= 1) {
          showToast('최소 1개 이상의 소재가 필요합니다.');
          return;
        }
        state.config.materials.splice(idx, 1);
        onConfigMutated(true);
      });
      els.settingsMaterialsTbody.appendChild(tr);
    });

    // 2. Qty Tiers
    renderTierTable(els.settingsQtyTbody, state.config.qtyTiers, 1);

    // 3. Price Tiers
    renderTierTable(els.settingsPriceTbody, state.config.priceTiers, 10000);

    // 4. Finishing / Accessory / Design options
    renderSimpleOptionTable(els.settingsFinishingTbody, state.config.finishingOptions);
    renderSimpleOptionTable(els.settingsAccessoryTbody, state.config.accessoryOptions);
    renderSimpleOptionTable(els.settingsDesignTbody, state.config.designFeePresets);
  }

  function renderTierTable(tbody, list, stepMin) {
    tbody.innerHTML = '';
    list.forEach((tier, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="number" step="${stepMin}" min="0" value="${tier.min}" data-field="min" /></td>
        <td><input type="number" step="1" min="0" max="100" value="${tier.rate}" data-field="rate" /></td>
        <td class="center"><button type="button" class="btn-text danger">삭제</button></td>
      `;
      tr.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('change', () => {
          tier[inp.dataset.field] = Number(inp.value) || 0;
          onConfigMutated();
        });
      });
      tr.querySelector('button').addEventListener('click', () => {
        list.splice(idx, 1);
        onConfigMutated(true);
      });
      tbody.appendChild(tr);
    });
  }

  function renderSimpleOptionTable(tbody, list) {
    tbody.innerHTML = '';
    list.forEach((opt, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="text" value="${escapeHtml(opt.name)}" data-field="name" /></td>
        <td><input type="number" step="1000" min="0" value="${opt.price}" data-field="price" /></td>
        <td class="center"><button type="button" class="btn-text danger">삭제</button></td>
      `;
      tr.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('change', () => {
          opt[inp.dataset.field] = inp.type === 'number' ? Number(inp.value) || 0 : inp.value;
          onConfigMutated();
        });
      });
      tr.querySelector('button').addEventListener('click', () => {
        if (list.length <= 1) {
          showToast('최소 1개 이상의 항목이 필요합니다.');
          return;
        }
        list.splice(idx, 1);
        onConfigMutated(true);
      });
      tbody.appendChild(tr);
    });
  }

  function onConfigMutated(rerenderSettings = false) {
    saveConfig();
    ensureSelections();
    renderMaterialGrid();
    renderOptionSelects();
    updateCalculation();
    if (rerenderSettings) renderSettings();
  }

  function updateSettingsLockUI() {
    if (state.settingsUnlocked) {
      els.settingsLockScreen.classList.add('hidden');
      els.settingsContent.classList.remove('hidden');
      renderSettings();
    } else {
      els.settingsLockScreen.classList.remove('hidden');
      els.settingsContent.classList.add('hidden');
      els.pwChangePanel.classList.add('hidden');
      els.inputSettingsPw.value = '';
      els.settingsPwError.classList.add('hidden');
    }
  }

  function switchTab(tabName) {
    els.tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    els.tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
    if (tabName === 'settings') {
      updateSettingsLockUI();
      if (!state.settingsUnlocked) {
        setTimeout(() => els.inputSettingsPw.focus(), 30);
      }
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Event bindings
  function bindEvents() {
    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.width = Number(btn.dataset.w);
        state.height = Number(btn.dataset.h);
        els.inputWidth.value = state.width;
        els.inputHeight.value = state.height;
        updateCalculation();
      });
    });

    els.inputWidth.addEventListener('input', () => {
      state.width = Math.max(0, Number(els.inputWidth.value) || 0);
      updateCalculation();
    });

    els.inputHeight.addEventListener('input', () => {
      state.height = Math.max(0, Number(els.inputHeight.value) || 0);
      updateCalculation();
    });

    els.inputQty.addEventListener('input', () => {
      state.qty = Math.max(1, Math.floor(Number(els.inputQty.value) || 1));
      updateCalculation();
    });

    els.qtyMinus.addEventListener('click', () => {
      state.qty = Math.max(1, state.qty - 1);
      els.inputQty.value = state.qty;
      updateCalculation();
    });

    els.qtyPlus.addEventListener('click', () => {
      state.qty = state.qty + 1;
      els.inputQty.value = state.qty;
      updateCalculation();
    });

    els.selectFinishing.addEventListener('change', () => {
      state.finishingId = els.selectFinishing.value;
      updateCalculation();
    });

    els.selectAccessory.addEventListener('change', () => {
      state.accessoryId = els.selectAccessory.value;
      updateCalculation();
    });

    els.selectDesign.addEventListener('change', () => {
      state.designId = els.selectDesign.value;
      const preset = state.config.designFeePresets.find((d) => d.id === state.designId);
      if (preset && preset.id !== 'custom') {
        state.designFee = Number(preset.price) || 0;
        els.inputDesignCustom.value = state.designFee;
      } else {
        els.inputDesignCustom.focus();
      }
      updateCalculation();
    });

    els.inputDesignCustom.addEventListener('input', () => {
      state.designFee = Math.max(0, Number(els.inputDesignCustom.value) || 0);
      const customOpt = state.config.designFeePresets.find((d) => d.id === 'custom');
      if (customOpt) {
        state.designId = 'custom';
        els.selectDesign.value = 'custom';
      }
      updateCalculation();
    });

    els.selectSurcharge.addEventListener('change', () => {
      state.extraSurchargeRate = Number(els.selectSurcharge.value) || 0;
      updateCalculation();
    });

    els.inputMemo.addEventListener('input', () => {
      state.memo = els.inputMemo.value;
    });

    els.btnAddCart.addEventListener('click', addCurrentToCart);

    els.btnClearCart.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      state.cart = [];
      saveCart();
      renderCart();
      showToast('장바구니를 비웠습니다.');
    });

    els.btnCopyQuote.addEventListener('click', async () => {
      if (state.cart.length === 0) return;
      const text = buildQuoteText();
      try {
        await navigator.clipboard.writeText(text);
        showToast('견적서 텍스트가 클립보드에 복사되었습니다.');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('견적서 텍스트가 복사되었습니다.');
      }
    });

    els.btnPrintQuote.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      els.printDate.textContent = `발행일: ${new Date().toLocaleDateString('ko-KR')}`;
      window.print();
    });

    // Settings lock & password change
    els.settingsUnlockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inputHash = await hashPassword(els.inputSettingsPw.value);
      const storedHash = await getStoredPasswordHash();
      if (inputHash === storedHash) {
        state.settingsUnlocked = true;
        els.settingsPwError.classList.add('hidden');
        updateSettingsLockUI();
        showToast('설정 잠금이 해제되었습니다.');
      } else {
        els.settingsPwError.classList.remove('hidden');
        els.inputSettingsPw.select();
      }
    });

    els.btnLockSettings.addEventListener('click', () => {
      state.settingsUnlocked = false;
      updateSettingsLockUI();
      showToast('설정이 잠겼습니다.');
    });

    els.btnChangePw.addEventListener('click', () => {
      els.pwChangePanel.classList.toggle('hidden');
      if (!els.pwChangePanel.classList.contains('hidden')) {
        els.pwChangeForm.reset();
        els.inputPwCurrent.focus();
      }
    });

    els.btnClosePwPanel.addEventListener('click', () => {
      els.pwChangePanel.classList.add('hidden');
    });

    els.pwChangeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curHash = await hashPassword(els.inputPwCurrent.value);
      const storedHash = await getStoredPasswordHash();
      if (curHash !== storedHash) {
        showToast('현재 암호가 일치하지 않습니다.');
        els.inputPwCurrent.focus();
        return;
      }
      if (els.inputPwNew.value !== els.inputPwConfirm.value) {
        showToast('새 암호 확인이 일치하지 않습니다.');
        els.inputPwConfirm.focus();
        return;
      }
      const newHash = await hashPassword(els.inputPwNew.value);
      localStorage.setItem(STORAGE_KEY_PW, newHash);
      els.pwChangeForm.reset();
      els.pwChangePanel.classList.add('hidden');
      showToast('관리자 암호가 변경되었습니다.');
    });

    // Settings toolbar actions
    els.btnAddMaterial.addEventListener('click', () => {
      state.config.materials.push({
        id: 'mat_' + Date.now(),
        name: '신규 소재',
        rate: 2.0,
        minDim: 60,
        minPrice: 30000,
        maxWidth: 180,
        note: ''
      });
      onConfigMutated(true);
    });

    els.btnAddQtyTier.addEventListener('click', () => {
      state.config.qtyTiers.push({ min: 10, rate: 0 });
      onConfigMutated(true);
    });

    els.btnAddPriceTier.addEventListener('click', () => {
      state.config.priceTiers.push({ min: 100000, rate: 0 });
      onConfigMutated(true);
    });

    els.btnAddFinishing.addEventListener('click', () => {
      state.config.finishingOptions.push({ id: 'fin_' + Date.now(), name: '신규 마감', price: 0 });
      onConfigMutated(true);
    });

    els.btnAddAccessory.addEventListener('click', () => {
      state.config.accessoryOptions.push({ id: 'acc_' + Date.now(), name: '신규 부자재', price: 0 });
      onConfigMutated(true);
    });

    els.btnAddDesign.addEventListener('click', () => {
      state.config.designFeePresets.push({ id: 'des_' + Date.now(), name: '신규 디자인 항목', price: 10000 });
      onConfigMutated(true);
    });

    els.btnExportJson.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.config, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `banner-calc-config-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('설정 JSON 파일을 다운로드했습니다.');
    });

    els.inputImportJson.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.materials)) {
            throw new Error('올바른 설정 형식이 아닙니다.');
          }
          state.config = parsed;
          onConfigMutated(true);
          showToast('설정을 불러왔습니다.');
        } catch (err) {
          showToast('JSON 파일을 읽는 데 실패했습니다.');
        }
        els.inputImportJson.value = '';
      };
      reader.readAsText(file);
    });

    els.btnResetDefaults.addEventListener('click', () => {
      if (!confirm('모든 단가·할인율·옵션 설정을 주품디자인 기본값으로 초기화할까요?')) return;
      state.config = deepClone(window.DEFAULT_CONFIG);
      onConfigMutated(true);
      showToast('주품 기본값으로 초기화되었습니다.');
    });
  }

  // Init
  ensureSelections();
  renderMaterialGrid();
  renderOptionSelects();
  renderCart();
  updateCalculation();
  bindEvents();
})();
