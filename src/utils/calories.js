export const DEFAULT_WEIGHT_KG = 70;

export const CARDIO_TYPES = [
    { id: "walk_run", label: "걷기 · 러닝", usesSpeed: true },
    { id: "cycle", label: "실내 사이클", usesSpeed: false },
    { id: "stairmill", label: "스텝밀", usesSpeed: false },
    { id: "elliptical", label: "일립티컬", usesSpeed: false },
    { id: "custom", label: "직접입력", usesSpeed: false }
];

export const CARDIO_INTENSITIES = [
    { id: "light", label: "가볍게", sub: "대화 가능" },
    { id: "moderate", label: "보통", sub: "약간 숨참" },
    { id: "vigorous", label: "힘들게", sub: "숨이 턱까지" }
];

const CARDIO_MET_TABLE = {
    cycle: { light: 4.8, moderate: 6.8, vigorous: 9.0 },
    stairmill: { light: 6.0, moderate: 8.5, vigorous: 11.0 },
    elliptical: { light: 4.5, moderate: 6.5, vigorous: 8.5 },
    custom: { light: 4.0, moderate: 6.0, vigorous: 8.0 }
};

const WEIGHT_RIR_MET = {
    warmup: 3.5,
    hard: 5.0,
    failure: 6.0
};

// 출생연도 기준 현재 연도 자동 계산 (기존 age 단독 저장 사용자도 하위 호환)
export function getAgeFromProfile(profile) {
    const currentYear = new Date().getFullYear();
    const birthYear = Number(profile?.birthYear || 0);
    if (birthYear >= 1930 && birthYear <= currentYear - 10) {
        return currentYear - birthYear;
    }
    const legacyAge = Number(profile?.age || 0);
    if (legacyAge >= 10 && legacyAge <= 100) {
        return legacyAge;
    }
    return 0;
}

export function getEffectiveWeightInfo(profile) {
    const raw = Number(profile?.weightKg || 0);
    if (raw >= 30 && raw <= 200) {
        return { weightKg: raw, isDefault: false };
    }
    return { weightKg: DEFAULT_WEIGHT_KG, isDefault: true };
}

export function getCardioTypeLabel(typeId) {
    const found = CARDIO_TYPES.find((t) => t.id === typeId);
    return found ? found.label : "유산소";
}

export function getCardioIntensityLabel(intensityId) {
    const found = CARDIO_INTENSITIES.find((i) => i.id === intensityId);
    return found ? found.label : "보통";
}

// ACSM 대사 공식 기반 유산소 MET 계산
export function calcCardioMet({
    cardioType = "walk_run",
    speedKmh = 6,
    inclinePct = 0,
    intensity = "moderate"
}) {
    if (cardioType === "walk_run") {
        const speed = Math.max(0, Number(speedKmh || 0));
        const grade = Math.max(0, Math.min(25, Number(inclinePct || 0))) / 100;
        if (speed <= 0) return 3.5;

        const speedMMin = (speed * 1000) / 60;
        // 6.4 km/h 미만: 걷기 공식, 이상: 러닝 공식 (ACSM)
        const vo2 =
            speed < 6.4
                ? 3.5 + 0.1 * speedMMin + 1.8 * speedMMin * grade
                : 3.5 + 0.2 * speedMMin + 0.9 * speedMMin * grade;
        return Math.max(2.0, Math.min(20.0, vo2 / 3.5));
    }

    const table = CARDIO_MET_TABLE[cardioType] || CARDIO_MET_TABLE.custom;
    return table[intensity] || table.moderate;
}

export function calcCardioCalories({
    cardioType = "walk_run",
    speedKmh = 6,
    inclinePct = 0,
    intensity = "moderate",
    durationMin = 0,
    weightKg = DEFAULT_WEIGHT_KG
}) {
    const mins = Math.max(0, Number(durationMin || 0));
    if (mins <= 0) return 0;

    const w = Number(weightKg) > 0 ? Number(weightKg) : DEFAULT_WEIGHT_KG;
    const met = calcCardioMet({ cardioType, speedKmh, inclinePct, intensity });
    return Math.round(met * w * (mins / 60) * 1.05);
}

// 웨이트 소비 칼로리 보수적 추정: 세트 수 × RIR별 MET × 세트당 평균 2.5분(수행+휴식)
export function calcWeightCalories(record, weightKg = DEFAULT_WEIGHT_KG) {
    if (!record || record.category === "cardio") return 0;
    const sets = Math.max(0, Number(record.sets || 0));
    if (sets <= 0) return 0;

    const w = Number(weightKg) > 0 ? Number(weightKg) : DEFAULT_WEIGHT_KG;
    const met = WEIGHT_RIR_MET[record.effortLevel] || WEIGHT_RIR_MET.hard;
    const estHours = (sets * 2.5) / 60;
    return Math.round(met * w * estHours * 1.05);
}

export function calcRecordCalories(record, weightKg = DEFAULT_WEIGHT_KG) {
    if (!record) return 0;
    if (record.category === "cardio") {
        if (Number(record.durationMin || 0) > 0) {
            return calcCardioCalories({
                cardioType: record.cardioType || "walk_run",
                speedKmh: record.speedKmh,
                inclinePct: record.inclinePct,
                intensity: record.intensity || "moderate",
                durationMin: record.durationMin,
                weightKg
            });
        }
        return Math.round(Number(record.calories || 0));
    }
    return calcWeightCalories(record, weightKg);
}

export function calcDailyCalorieSummary(records = [], profile = null) {
    const { weightKg, isDefault } = getEffectiveWeightInfo(profile);
    let weightKcal = 0;
    let cardioKcal = 0;

    records.forEach((item) => {
        const kcal = calcRecordCalories(item, weightKg);
        if (item.category === "cardio") {
            cardioKcal += kcal;
        } else {
            weightKcal += kcal;
        }
    });

    return {
        totalKcal: weightKcal + cardioKcal,
        weightKcal,
        cardioKcal,
        weightKg,
        isDefaultWeight: isDefault
    };
}
