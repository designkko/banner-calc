// 핵심 가격 계산 엔진 (소재별 사이즈·할인 계산식 + 커스텀 디자인비/할증 지원)
window.BannerCalculator = (function () {
  function floorUnit(amount, unit) {
    if (!unit || unit <= 1) return Math.floor(amount);
    return Math.floor(amount / unit) * unit;
  }

  function ceilUnit(amount, unit) {
    if (!unit || unit <= 1) return Math.ceil(amount);
    return Math.ceil(amount / unit) * unit;
  }

  function lookupTierRate(tiers, value) {
    if (!Array.isArray(tiers) || tiers.length === 0) return 0;
    const sorted = [...tiers].sort((a, b) => Number(a.min) - Number(b.min));
    let rate = 0;
    for (const tier of sorted) {
      if (value >= Number(tier.min)) {
        rate = Number(tier.rate) || 0;
      } else {
        break;
      }
    }
    return rate;
  }

  /**
   * 단품 견적 계산
   * @param {Object} params
   * @param {Object} config
   */
  function calculateItem(params, config) {
    const unit = Number(config.currencyUnit) || 1000;
    const material = config.materials.find((m) => m.id === params.materialId) || config.materials[0];
    const rawW = Math.max(0, Number(params.width) || 0);
    const rawH = Math.max(0, Number(params.height) || 0);
    const qty = Math.max(1, Math.floor(Number(params.qty) || 1));

    const finishingUnitPrice = Math.max(0, Number(params.finishingPrice) || 0);
    const accessoryPrice = Math.max(0, Number(params.accessoryPrice) || 0);
    const designFee = Math.max(0, Number(params.designFee) || 0);
    const extraSurchargeRate = Math.max(0, Number(params.extraSurchargeRate) || 0); // 선택 할증 % (예: 비규격 폭 +10%)

    if (!material || rawW <= 0 || rawH <= 0) {
      return {
        valid: false,
        material,
        rawW,
        rawH,
        effW: 0,
        effH: 0,
        areaSqm: 0,
        effAreaSqm: 0,
        basePriceRaw: 0,
        basePriceA: 0,
        priceDiscountRate: 0,
        priceDiscountAmt: 0,
        qtyDiscountRate: 0,
        qtyDiscountAmt: 0,
        totalDiscountRounded: 0,
        unitPrintPrice: 0,
        printSubtotal: 0,
        surchargeAmt: 0,
        finishingSubtotal: 0,
        accessoryPrice: 0,
        designFee: 0,
        totalPrice: 0,
        clampedByMinDim: false,
        clampedByMinPrice: false
      };
    }

    const minDim = Number(material.minDim) || 0;
    const minPrice = Number(material.minPrice) || 0;
    const rate = Number(material.rate) || 0;

    // 1. 최소 치수 보정
    const effW = Math.max(rawW, minDim);
    const effH = Math.max(rawH, minDim);
    const clampedByMinDim = effW !== rawW || effH !== rawH;

    // 2. 기본가 A 계산 (최소금액 적용 후 1,000원 단위 버림)
    const basePriceRaw = effW * effH * rate;
    let basePriceA = basePriceRaw;
    let clampedByMinPrice = false;
    if (basePriceA < minPrice) {
      basePriceA = minPrice;
      clampedByMinPrice = true;
    }
    basePriceA = floorUnit(basePriceA, unit);

    // 3. 가격대별 할인(B) + 수량별 할인(C)
    let priceDiscountRate = lookupTierRate(config.priceTiers, basePriceA);
    let priceDiscountAmt = (basePriceA * priceDiscountRate) / 100;

    const qtyDiscountRate = lookupTierRate(config.qtyTiers, qty);
    const qtyDiscountAmt = (basePriceA * qtyDiscountRate) / 100;

    const totalDiscountRounded = ceilUnit(priceDiscountAmt + qtyDiscountAmt, unit);

    // 4. 1장 출력 단가 (step1Price)
    let unitPrintPrice = floorUnit(basePriceA - totalDiscountRounded, unit);
    if (unitPrintPrice < 0) unitPrintPrice = 0;

    // 수량 1개일 때 최소금액 하한 보장 (원본 로직 동일)
    if (qty <= 1 && unitPrintPrice < minPrice) {
      unitPrintPrice = minPrice;
      priceDiscountRate = 0;
      priceDiscountAmt = 0;
      clampedByMinPrice = true;
    }

    // 5. 출력 소계 (step2Price)
    const printSubtotal = floorUnit(unitPrintPrice * qty, unit);

    // 선택 할증 (예: 비규격 폭 +10% 또는 정밀재단 +20%)
    const surchargeAmt = extraSurchargeRate > 0 ? floorUnit((printSubtotal * extraSurchargeRate) / 100, unit) : 0;

    // 6. 마감방식 (수량 곱셈) & 부자재 (1회 합산) & 디자인비 (1회 합산)
    const finishingSubtotal = floorUnit(finishingUnitPrice * qty, unit);
    const accessoryTotal = floorUnit(accessoryPrice, unit);

    let totalPrice = printSubtotal + surchargeAmt + finishingSubtotal + accessoryTotal + designFee;
    if (qty <= 1 && totalPrice < minPrice) {
      totalPrice = minPrice;
    }

    return {
      valid: true,
      material,
      rawW,
      rawH,
      effW,
      effH,
      areaSqm: (rawW * rawH) / 10000,
      effAreaSqm: (effW * effH) / 10000,
      basePriceRaw,
      basePriceA,
      priceDiscountRate,
      priceDiscountAmt,
      qtyDiscountRate,
      qtyDiscountAmt,
      totalDiscountRounded,
      unitPrintPrice,
      printSubtotal,
      surchargeAmt,
      extraSurchargeRate,
      finishingUnitPrice,
      finishingSubtotal,
      accessoryPrice: accessoryTotal,
      designFee,
      totalPrice,
      clampedByMinDim,
      clampedByMinPrice
    };
  }

  return {
    calculateItem,
    floorUnit,
    ceilUnit,
    lookupTierRate
  };
})();
