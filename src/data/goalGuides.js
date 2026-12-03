export const GOAL_PRESETS = {
    cut: {
        id: "cut",
        label: "체지방 감량",
        shortDesc: "근손실은 줄이고 소비 칼로리를 극대화하는 구성",
        intensityMin: 0.65,
        intensityMax: 0.75,
        repsGuide: "12 ~ 15회",
        setsGuide: "종목당 3 ~ 4세트",
        restGuide: "45 ~ 60초 (짧게 유지)",
        cardioGuide: "웨이트 직후 25 ~ 40분 (중강도 유산소)",
        hrMinRatio: 0.65,
        hrMaxRatio: 0.75,
        defaultDailySets: 12,
        defaultWeeklyDays: 4,
        defaultSets: 3,
        defaultReps: 12,
        tip: "중량을 무리하게 올리기보다 세트 간 휴식을 짧게 가져가 심박수를 유지하는 게 핵심입니다."
    },
    leanmass: {
        id: "leanmass",
        label: "린매스",
        shortDesc: "체지방 증가를 억제하면서 순수 근비대를 노리는 구성",
        intensityMin: 0.75,
        intensityMax: 0.82,
        repsGuide: "8 ~ 12회",
        setsGuide: "종목당 4세트",
        restGuide: "60 ~ 90초",
        cardioGuide: "주 2 ~ 3회, 15 ~ 25분 (경~중강도)",
        hrMinRatio: 0.6,
        hrMaxRatio: 0.7,
        defaultDailySets: 16,
        defaultWeeklyDays: 4,
        defaultSets: 4,
        defaultReps: 10,
        tip: "점진적 과부하에 집중하되, 유산소는 웨이트 수행 능력을 해치지 않는 선에서 가볍게 붙이세요."
    },
    bulk: {
        id: "bulk",
        label: "벌크업",
        shortDesc: "고중량·스트렝스 중심의 최대 근성장 구성",
        intensityMin: 0.8,
        intensityMax: 0.9,
        repsGuide: "5 ~ 8회",
        setsGuide: "종목당 4 ~ 5세트",
        restGuide: "2 ~ 3분 (충분한 회복)",
        cardioGuide: "주 1 ~ 2회, 15분 이내 (심폐 유지용)",
        hrMinRatio: 0.55,
        hrMaxRatio: 0.65,
        defaultDailySets: 18,
        defaultWeeklyDays: 5,
        defaultSets: 4,
        defaultReps: 6,
        tip: "세트 간 충분한 휴식으로 다음 세트 중량 수행력을 최대치로 끌어올리는 게 우선입니다."
    }
};

// 처음 접속한 유저에게 바로 적용되는 기본 목표 (별도 설정 없이 바로 사용 가능)
export const DEFAULT_GOAL_PROFILE = {
    goalType: "leanmass",
    dailyTargetSets: 16,
    weeklyTargetDays: 4,
    age: "",
    isDefault: true
};

// 추정 1RM 계산 (Epley 공식)
export const calcEstimated1RM = (weight, reps) => {
    const w = Number(weight || 0);
    const r = Number(reps || 0);
    if (w <= 0 || r <= 0) return 0;
    if (r === 1) return Math.round(w * 10) / 10;
    return Math.round(w * (1 + r / 30) * 10) / 10;
};

// 헬스장 원판 기준 2.5kg 단위로 반올림
export const roundToPlate = (kg) => Math.round(kg / 2.5) * 2.5;

// 목표 %1RM에 맞춘 권장 작업 중량 범위 계산
export const calcWorkingWeightRange = (oneRm, preset) => {
    if (!oneRm || oneRm <= 0 || !preset) return null;
    const minKg = roundToPlate(oneRm * preset.intensityMin);
    const maxKg = roundToPlate(oneRm * preset.intensityMax);
    return { minKg, maxKg };
};

// 나이 기반 목표 유산소 심박수 구간 (bpm)
export const calcTargetHeartRate = (age, preset) => {
    const parsedAge = Number(age);
    if (!parsedAge || parsedAge < 10 || parsedAge > 100 || !preset) return null;
    const maxHr = 220 - parsedAge;
    return {
        minBpm: Math.round(maxHr * preset.hrMinRatio),
        maxBpm: Math.round(maxHr * preset.hrMaxRatio)
    };
};