import { calculateOneRm, pctToIntensityScore } from "../utils/oneRm";
import {
    normalizeExerciseKey,
    inferEmgRatioFromKeywords
} from "../utils/textMatcher";
import { getCardioIntensityLabel } from "../utils/calories";
import { CHEST_EXERCISES } from "./exercises/chest";
import { BACK_EXERCISES } from "./exercises/back";
import { LEGS_EXERCISES } from "./exercises/legs";
import { SHOULDERS_EXERCISES } from "./exercises/shoulders";
import { ARMS_EXERCISES } from "./exercises/arms";
import { CORE_EXERCISES } from "./exercises/core";

export const WORKOUT_PARTS = [
    { id: "chest", label: "가슴", defaultView: "front" },
    { id: "back", label: "등", defaultView: "back" },
    { id: "legs", label: "하체", defaultView: "front" },
    { id: "shoulders", label: "어깨", defaultView: "front" },
    { id: "arms", label: "팔", defaultView: "front" },
    { id: "core", label: "복근", defaultView: "front" }
];

// ACSM / RIR(실패 지점 근접도) 기반 3단계 체감 강도 정의
export const RIR_LEVELS = [
    {
        id: "warmup",
        label: "가볍게",
        shortLabel: "웜업",
        sub: "웜업 · 달성도 미포함 (RPE ≤6)",
        effectiveWeight: 0,
        stimulusPct: 45
    },
    {
        id: "hard",
        label: "적당히 힘듦",
        shortLabel: "적당히",
        sub: "1~3회 남김 (RIR 1~3)",
        effectiveWeight: 1.0,
        stimulusPct: 76
    },
    {
        id: "failure",
        label: "한계까지",
        shortLabel: "한계",
        sub: "더 못 듦 (RIR 0)",
        effectiveWeight: 1.0,
        stimulusPct: 96
    }
];

export function getRirConfig(effortId) {
    return RIR_LEVELS.find((item) => item.id === effortId) || RIR_LEVELS[1];
}

export const EQUIPMENT_FILTERS = [
    { id: "all", label: "전체" },
    { id: "popular", label: "인기" },
    { id: "freeweight", label: "프리웨이트" },
    { id: "machine", label: "머신" },
    { id: "cable", label: "케이블" },
    { id: "bodyweight", label: "맨몸" }
];

export const EQUIPMENT_LABELS = {
    freeweight: "프리웨이트",
    machine: "머신",
    cable: "케이블",
    bodyweight: "맨몸"
};

export const MUSCLE_LABELS = {
    "chest-upper": "윗가슴",
    "chest-lower": "아랫가슴",
    "serratus-anterior": "전거근",
    "traps-upper": "상부 승모",
    "traps-mid": "중부 승모",
    "traps-lower": "하부 승모",
    "lats-upper": "상부 광배",
    "lats-mid": "중부 광배",
    "lats-lower": "하부 광배",
    "lower-back-erectors": "척추기립근",
    "lower-back-ql": "요방형근",
    spine: "척추",
    "shoulder-front": "전면 삼각근",
    "shoulder-side": "측면 삼각근",
    "deltoid-rear": "후면 삼각근",
    biceps: "이두근",
    "triceps-long": "삼두 장두",
    "triceps-lateral": "삼두 외측두",
    forearm: "전완근",
    "forearm-flexors": "전완 굴곡근",
    "forearm-extensors": "전완 신전근",
    "abs-upper": "상복부",
    "abs-lower": "하복부",
    obliques: "복사근",
    "hip-flexor": "장요근",
    quads: "대퇴사두",
    adductors: "내전근",
    "tibialis-anterior": "전경골근",
    "gluteus-maximus": "대둔근",
    "gluteus-medius": "중둔근",
    "hamstrings-medial": "내측 햄스트링",
    "hamstrings-lateral": "외측 햄스트링",
    "calves-gastroc": "비복근",
    "calves-soleus": "가자미근"
};

const BACK_VIEW_MUSCLES = new Set([
    "traps-upper",
    "traps-mid",
    "traps-lower",
    "lats-upper",
    "lats-mid",
    "lats-lower",
    "lower-back-erectors",
    "lower-back-ql",
    "spine",
    "deltoid-rear",
    "triceps-long",
    "triceps-lateral",
    "forearm-flexors",
    "forearm-extensors",
    "gluteus-maximus",
    "gluteus-medius",
    "hamstrings-medial",
    "hamstrings-lateral",
    "calves-gastroc",
    "calves-soleus"
]);

export const PART_TO_MUSCLES = {
    chest: ["chest-upper", "chest-lower"],
    back: [
        "traps-upper",
        "traps-mid",
        "traps-lower",
        "lats-upper",
        "lats-mid",
        "lats-lower",
        "lower-back-erectors",
        "lower-back-ql",
        "spine"
    ],
    legs: [
        "quads",
        "adductors",
        "tibialis-anterior",
        "gluteus-maximus",
        "gluteus-medius",
        "hamstrings-medial",
        "hamstrings-lateral",
        "calves-gastroc",
        "calves-soleus"
    ],
    shoulders: ["shoulder-front", "shoulder-side", "deltoid-rear"],
    arms: [
        "biceps",
        "triceps-long",
        "triceps-lateral",
        "forearm",
        "forearm-flexors",
        "forearm-extensors"
    ],
    core: ["abs-upper", "abs-lower", "obliques"]
};

export const RECOMMEND_EXERCISES = {
    chest: CHEST_EXERCISES,
    back: BACK_EXERCISES,
    legs: LEGS_EXERCISES,
    shoulders: SHOULDERS_EXERCISES,
    arms: ARMS_EXERCISES,
    core: CORE_EXERCISES
};

export function getPartLabel(partId) {
    if (partId === "cardio") return "유산소";
    const found = WORKOUT_PARTS.find((item) => item.id === partId);
    return found ? found.label : "기타";
}

export function formatWorkoutDetail(item) {
    if (item?.category === "cardio") {
        const parts = [];
        if (item.cardioType === "walk_run" && Number(item.speedKmh || 0) > 0) {
            parts.push(`${item.speedKmh}km/h`);
            if (Number(item.inclinePct || 0) > 0) {
                parts.push(`경사 ${item.inclinePct}%`);
            }
        } else if (item.intensity) {
            parts.push(`${getCardioIntensityLabel(item.intensity)} 강도`);
        }
        if (Number(item.durationMin || 0) > 0) {
            parts.push(`${item.durationMin}분`);
        }
        if (Number(item.calories || 0) > 0) {
            parts.push(`약 ${Math.round(Number(item.calories))} kcal`);
        }
        return parts.join(" · ") || "유산소 기록";
    }

    const details = Array.isArray(item.setDetails) ? item.setDetails : [];

    if (details.length > 0) {
        const first = details[0];
        const allSame = details.every(
            (s) =>
                Number(s.weight || 0) === Number(first.weight || 0) &&
                Number(s.reps || 0) === Number(first.reps || 0)
        );

        const lowerName = String(item?.name || "").toLowerCase();
        const isAssist =
            lowerName.includes("어시스트") ||
            lowerName.includes("assist") ||
            lowerName.includes("보조 풀업") ||
            lowerName.includes("보조 딥스");
        const wPrefix = isAssist ? "보조 " : "";

        if (allSame) {
            const w = Number(first.weight || 0);
            return w > 0
                ? `${wPrefix}${w}kg x ${first.reps}회 x ${details.length}세트`
                : `맨몸 x ${first.reps}회 x ${details.length}세트`;
        }

        const allSameWeight = details.every(
            (s) => Number(s.weight || 0) === Number(first.weight || 0)
        );

        if (allSameWeight) {
            const w = Number(first.weight || 0);
            const label = w > 0 ? `${w}kg` : "맨몸";
            const repsText = details.map((s) => s.reps).join("/");
            return `${label} · ${repsText}회 (${details.length}세트)`;
        }

        const grouped = [];
        details.forEach((s) => {
            const w = Number(s.weight || 0);
            const r = Number(s.reps || 0);
            const last = grouped[grouped.length - 1];
            if (last && last.weight === w && last.reps === r) {
                last.count += 1;
            } else {
                grouped.push({ weight: w, reps: r, count: 1 });
            }
        });

        const summary = grouped
            .map((g) => {
                const base = g.weight > 0 ? `${g.weight}kg×${g.reps}` : `맨몸×${g.reps}`;
                return g.count > 1 ? `${base}(${g.count})` : base;
            })
            .join(" · ");

        return `${summary} (총 ${details.length}세트)`;
    }

    const weight = Number(item.weight || 0);
    if (weight > 0) {
        return `${weight}kg x ${item.reps}회 x ${item.sets}세트`;
    }
    return `맨몸 x ${item.reps}회 x ${item.sets}세트`;
}

export function getPreviewMuscleIntensities(exercise) {
    if (!exercise?.emgRatio) return {};
    const result = {};
    Object.entries(exercise.emgRatio).forEach(([muscleKey, ratio]) => {
        result[muscleKey] = Math.round(ratio * 10);
    });
    return result;
}

export function getSortedMuscleBreakdown(exercise) {
    if (!exercise?.emgRatio) return [];
    return Object.entries(exercise.emgRatio)
        .map(([key, ratio]) => {
            const pct = Math.round(ratio * 100);
            const level = pct >= 80 ? 3 : pct >= 40 ? 2 : 1;
            const role = level === 3 ? "주동" : level === 2 ? "협력" : "보조";
            return {
                key,
                label: MUSCLE_LABELS[key] || key,
                pct,
                level,
                role
            };
        })
        .sort((a, b) => b.pct - a.pct);
}

export function getPreferredViewForExercise(exercise) {
    const breakdown = getSortedMuscleBreakdown(exercise);
    if (breakdown.length === 0) return null;
    const topKey = breakdown[0].key;
    return BACK_VIEW_MUSCLES.has(topKey) ? "back" : "front";
}

// 기록 1개에서 해당 운동의 EMG 활성화 비율 가져오기
// 1) customEmgRatio -> 2) 정규화 종목 매칭 -> 3) 키워드 자동 추론 -> 4) 부위 기본값
export function getEmgRatioForRecord(record) {
    if (record?.customEmgRatio && Object.keys(record.customEmgRatio).length > 0) {
        return record.customEmgRatio;
    }

    const allExercises = Object.values(RECOMMEND_EXERCISES).flat();
    const recordKey = normalizeExerciseKey(record?.baseName || record?.name || "");

    const matched = allExercises.find(
        (ex) => normalizeExerciseKey(ex.name) === recordKey
    );

    if (matched?.emgRatio) {
        return matched.emgRatio;
    }

    return inferEmgRatioFromKeywords(record?.name || "", record?.part || "chest", PART_TO_MUSCLES);
}

// ACSM 기준 반영: %1RM 단독 평가 대신 실패 지점 근접도(RIR) + 세트 볼륨과 결합
export function calculateRecordPrimaryPct(record, allRecords = [], goals = []) {
    const rirCfg = getRirConfig(record?.effortLevel);
    const sets = Math.max(1, Number(record?.sets || 1));

    // 사용자가 명시적으로 '여유·웜업'을 선택했다면 저자극 범위로 제한
    if (rirCfg.id === "warmup") {
        return Math.min(55, rirCfg.stimulusPct + (sets >= 3 ? 6 : 0));
    }

    const recordKey = normalizeExerciseKey(record?.name || "");
    const baseKey = normalizeExerciseKey(record?.baseName || "");
    const weight = Number(record?.weight || 0);
    const reps = Math.max(1, Number(record?.reps || 1));

    const sameExerciseRecords = allRecords.filter((r) => {
        const k = normalizeExerciseKey(r.name || "");
        return k === recordKey || (baseKey && normalizeExerciseKey(r.baseName || "") === baseKey);
    });

    let loadBasedPct = 0;

    if (weight <= 0) {
        const maxReps = Math.max(
            reps,
            ...sameExerciseRecords.map((r) => Number(r.reps || 0))
        );
        loadBasedPct = maxReps > 0 ? (reps / maxReps) * 100 : 0;
    } else {
        const matchedGoal = goals.find((g) => {
            const gKey = normalizeExerciseKey(g.exerciseName || g.name || "");
            return (
                Number(g.base1RM) > 0 &&
                (gKey === recordKey || (baseKey && gKey === baseKey) || gKey.includes(baseKey || "___"))
            );
        });

        if (matchedGoal) {
            loadBasedPct = (weight / Number(matchedGoal.base1RM)) * 100;
        } else {
            let maxEst1RM = calculateOneRm(weight, reps);
            sameExerciseRecords.forEach((r) => {
                const est = calculateOneRm(r.weight, r.reps);
                if (est > maxEst1RM) maxEst1RM = est;
            });
            loadBasedPct = maxEst1RM > 0 ? (weight / maxEst1RM) * 100 : 0;
        }
    }

    // 저중량 고반복이더라도 RIR(실패 지점 근접도)가 높으면 고자극으로 인정
    const setBonus = sets >= 4 ? 8 : sets === 3 ? 4 : 0;
    const rirBasedPct = Math.min(100, rirCfg.stimulusPct + setBonus);

    return Math.min(100, Math.max(loadBasedPct + (sets >= 4 ? 4 : 0), rirBasedPct));
}

export function calculateDailyMuscleIntensities(
    targetRecords = [],
    allRecords = [],
    goals = []
) {
    const muscleMaxPct = {};
    const muscleSetAccum = {};

    targetRecords.forEach((record) => {
        if (record?.category === "cardio") return;
        const primaryPct = calculateRecordPrimaryPct(record, allRecords, goals);
        const emgRatios = getEmgRatioForRecord(record);
        const rirCfg = getRirConfig(record?.effortLevel);
        const effectiveSets = Number(record?.sets || 1) * rirCfg.effectiveWeight;

        Object.entries(emgRatios).forEach(([muscleKey, ratio]) => {
            const effectivePct = primaryPct * ratio;
            muscleMaxPct[muscleKey] = Math.max(
                muscleMaxPct[muscleKey] || 0,
                effectivePct
            );
            muscleSetAccum[muscleKey] =
                (muscleSetAccum[muscleKey] || 0) + effectiveSets * ratio;
        });
    });

    const intensities = {};
    Object.entries(muscleMaxPct).forEach(([muscleKey, pct]) => {
        // 같은 근육에 유효 세트가 6세트 이상 누적되면 근피로/자극 보너스 적용
        const accumSets = muscleSetAccum[muscleKey] || 0;
        const volumeBonus = accumSets >= 6 ? 8 : accumSets >= 3 ? 4 : 0;
        const score = pctToIntensityScore(Math.min(100, pct + volumeBonus));
        if (score > 0) {
            intensities[muscleKey] = score;
        }
    });

    return intensities;
}
