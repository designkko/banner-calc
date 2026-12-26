// 기본 설정값 (언제든 UI에서 수정 및 초기화 가능)
window.DEFAULT_CONFIG = {
  currencyUnit: 1000, // 1,000원 단위 절사/올림
  materials: [
    { id: 'graphic', name: '그래픽천', rate: 1.05, minDim: 60, minPrice: 27000, maxWidth: 180, note: '규격 폭 외 +10% 할증 안내' },
    { id: 'uv_canvas', name: 'UV캔버스 278cm', rate: 3.3, minDim: 120, minPrice: 47000, maxWidth: 278, note: '미리봄 서비스 무료' },
    { id: 'uv_tent', name: 'UV텐트 258cm', rate: 2.75, minDim: 120, minPrice: 43000, maxWidth: 258, note: '' },
    { id: 'uv_blackout', name: 'UV암막 258cm', rate: 3.3, minDim: 120, minPrice: 47000, maxWidth: 258, note: '' },
    { id: 'uv_pet', name: 'UV페트', rate: 3.75, minDim: 60, minPrice: 44000, maxWidth: 125, note: '' },
    { id: 'uv_sheet', name: 'UV시트', rate: 4.0, minDim: 60, minPrice: 35000, maxWidth: 125, note: '' },
    { id: 'uv_mesh', name: 'UV메쉬', rate: 3.74, minDim: 60, minPrice: 44000, maxWidth: 180, note: '' },
    { id: 'uv_banner', name: 'UV현수막 318cm', rate: 2.3, minDim: 90, minPrice: 39000, maxWidth: 318, note: '' },
    { id: 'flag', name: '깃발천', rate: 2.3, minDim: 60, minPrice: 39000, maxWidth: 180, note: '' }
  ],
  // 가격대별 할인율 (기본가 A 이상 ~ 다음 구간 미만)
  priceTiers: [
    { min: 0, rate: 0 },
    { min: 30000, rate: 1 },
    { min: 40000, rate: 2 },
    { min: 50000, rate: 3 },
    { min: 60000, rate: 4 },
    { min: 70000, rate: 5 },
    { min: 80000, rate: 6 },
    { min: 90000, rate: 7 },
    { min: 100000, rate: 8 },
    { min: 110000, rate: 9 },
    { min: 120000, rate: 10 },
    { min: 130000, rate: 11 },
    { min: 150000, rate: 12 },
    { min: 170000, rate: 13 },
    { min: 190000, rate: 14 },
    { min: 210000, rate: 15 },
    { min: 230000, rate: 16 },
    { min: 250000, rate: 17 },
    { min: 270000, rate: 18 },
    { min: 290000, rate: 19 },
    { min: 320000, rate: 20 },
    { min: 360000, rate: 21 },
    { min: 400000, rate: 22 },
    { min: 450000, rate: 23 },
    { min: 500000, rate: 24 },
    { min: 550000, rate: 25 },
    { min: 600000, rate: 26 },
    { min: 700000, rate: 27 },
    { min: 800000, rate: 28 },
    { min: 900000, rate: 29 },
    { min: 1000000, rate: 30 },
    { min: 1200000, rate: 31 },
    { min: 1400000, rate: 32 },
    { min: 1600000, rate: 33 },
    { min: 1800000, rate: 34 },
    { min: 2000000, rate: 35 }
  ],
  // 수량별 할인율 (수량 이상 ~ 다음 구간 미만)
  qtyTiers: [
    { min: 1, rate: 0 },
    { min: 2, rate: 7 },
    { min: 3, rate: 14 },
    { min: 4, rate: 20 },
    { min: 5, rate: 23 },
    { min: 6, rate: 26 },
    { min: 7, rate: 29 },
    { min: 8, rate: 32 },
    { min: 9, rate: 35 },
    { min: 10, rate: 38 },
    { min: 20, rate: 41 },
    { min: 30, rate: 44 },
    { min: 50, rate: 48 },
    { min: 100, rate: 52 },
    { min: 150, rate: 56 },
    { min: 200, rate: 60 }
  ],
  // 마감방식 (수량 곱셈)
  finishingOptions: [
    { id: 'heat_cut', name: '열재단 (추가비용 없음)', price: 0 },
    { id: 'eyelet_4', name: '쇠고리 4군데', price: 2000 },
    { id: 'eyelet_rope', name: '쇠고리 4군데 + 로프 16m', price: 4000 },
    { id: 'string_loop', name: '끈고리 4군데', price: 4000 },
    { id: 'string_tie', name: '끈묶음 4군데 (끈 길이 40cm)', price: 4000 },
    { id: 'wood_90', name: '각목+로프 (90폭 이하)', price: 5000 },
    { id: 'wood_120', name: '각목+로프 (~120폭)', price: 6000 },
    { id: 'wood_150', name: '각목+로프 (~150폭)', price: 9000 },
    { id: 'wood_180', name: '각목+로프 (~180폭)', price: 12000 },
    { id: 'fold_eyelet', name: '접어서 미싱 + 쇠고리 (접수 후 추가)', price: 4000 },
    { id: 'fold_sew', name: '사방 접어서 미싱·봉미싱 (접수 후 추가)', price: 2000 },
    { id: 'rope_sew_s', name: '사방로프미싱 (15헤베 미만)', price: 18000 },
    { id: 'rope_sew_l', name: '사방로프미싱 (15헤베 이상)', price: 30000 },
    { id: 'rope_wood', name: '로프미싱 + 각목마감', price: 36000 }
  ],
  // 부자재 (주문당 1회 합산)
  accessoryOptions: [
    { id: 'none', name: '선택 안함', price: 0 },
    { id: 'rope_16m', name: '로프 16m', price: 2000 },
    { id: 'gel_tape', name: '강력접착 젤테이프 20p', price: 4000 },
    { id: 'foam_tape', name: '3M 양면폼테이프 1.2m', price: 3000 },
    { id: 'cable_tie', name: '케이블타이 40p', price: 3000 },
    { id: 'spring_4p', name: '철재배너용 스프링 4p', price: 4000 },
    { id: 'suction_4p', name: '투명큐방 4p', price: 3000 },
    { id: 'suction_hd', name: '강력큐방 4p (유리·차량용)', price: 17000 },
    { id: 'nd_magnet', name: '초강력 ND자석 4p', price: 15000 },
    { id: 'quick_banner', name: '실내거치대 (일체형 퀵배너 60×180)', price: 21000 },
    { id: 'water_stand', name: '물통거치대 (60×180)', price: 32000 }
  ],
  // 디자인비(편집비) 프리셋 (품목당 1회 합산)
  designFeePresets: [
    { id: 'none', name: '디자인비 없음 (완성파일 / 기본시안)', price: 0 },
    { id: 'basic', name: '기본 문구·레이아웃 편집', price: 10000 },
    { id: 'standard', name: '신규 디자인 작업 (일반)', price: 20000 },
    { id: 'premium', name: '고급·대형 포토존 맞춤 디자인', price: 30000 },
    { id: 'extra_rev', name: '추가 시안 수정 (4회차~)', price: 5000 },
    { id: 'custom', name: '직접 입력', price: 0 }
  ]
};
