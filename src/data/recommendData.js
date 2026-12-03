import { calculateOneRm, pctToIntensityScore } from "../utils/oneRm";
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

// 세부 근육 키 -> 한글 이름 (추천 탭 비율 표시용)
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

// 후면에 주로 보이는 세부 근육 키 목록 (운동 클릭 시 자동 시점 전환용)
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

// 추천 탭에서 큰 부위만 눌렀을 때 전체를 빨갛게 표시하기 위한 정확한 세부 부위 매핑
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
    const found = WORKOUT_PARTS.find((item) => item.id === partId);
    return found ? found.label : "기타";
}

export function formatWorkoutDetail(item) {
    const details = Array.isArray(item.setDetails) ? item.setDetails : [];

    if (details.length > 0) {
        const first = details[0];
        const allSame = details.every(
            (s) =>
                Number(s.weight || 0) === Number(first.weight || 0) &&
                Number(s.reps || 0) === Number(first.reps || 0)
        );

        if (allSame) {
            const w = Number(first.weight || 0);
            return w > 0
                ? `${w}kg x ${first.reps}회 x ${details.length}세트`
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

// 추천 탭 미리보기용: emgRatio(0~1)를 0~10 점수로 변환
export function getPreviewMuscleIntensities(exercise) {
    if (!exercise?.emgRatio) return {};
    const result = {};
    Object.entries(exercise.emgRatio).forEach(([muscleKey, ratio]) => {
        result[muscleKey] = Math.round(ratio * 10);
    });
    return result;
}

// 추천 탭 비율 배지용: 활성도 높은 순 정렬된 주동근/협력근 배열 반환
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

// 특정 운동의 최고 주동근이 전면인지 후면인지 판별
export function getPreferredViewForExercise(exercise) {
    const breakdown = getSortedMuscleBreakdown(exercise);
    if (breakdown.length === 0) return null;
    const topKey = breakdown[0].key;
    return BACK_VIEW_MUSCLES.has(topKey) ? "back" : "front";
}

// 기록 1개에서 해당 운동의 EMG 활성화 비율 객체 가져오기
export function getEmgRatioForRecord(record) {
    if (record?.customEmgRatio && Object.keys(record.customEmgRatio).length > 0) {
        return record.customEmgRatio;
    }
    const allExercises = Object.values(RECOMMEND_EXERCISES).flat();
    const matched = allExercises.find(
        (ex) => ex.name.trim() === (record.name || "").trim()
    );

    if (matched?.emgRatio) {
        return matched.emgRatio;
    }

    const fallback = {};
    (PART_TO_MUSCLES[record.part] || []).forEach((m) => {
        fallback[m] = 1.0;
    });
    return fallback;
}

export function calculateRecordPrimaryPct(record, allRecords = [], goals = []) {
    const name = (record.name || "").trim();
    const weight = Number(record.weight || 0);
    const reps = Math.max(1, Number(record.reps || 1));
    const sets = Math.max(1, Number(record.sets || 1));

    const sameExerciseRecords = allRecords.filter(
        (r) => (r.name || "").trim() === name
    );

    // 1. 맨몸 운동: 역대 최대 반복 횟수(maxReps) = 100% 최고강도 기준
    if (weight <= 0) {
        const maxReps = Math.max(
            reps,
            ...sameExerciseRecords.map((r) => Number(r.reps || 0))
        );
        return maxReps > 0 ? (reps / maxReps) * 100 : 0;
    }

    // 2. 등록된 1RM 목표(base1RM)가 있는 경우
    const matchedGoal = goals.find(
        (g) => (g.exerciseName || "").trim() === name && Number(g.base1RM) > 0
    );
    if (matchedGoal) {
        return (weight / Number(matchedGoal.base1RM)) * 100;
    }

    // 3. 1RM 미등록 중량 운동: 역대 최고 무게 기록 기준 Epley 추정 1RM + 세트 피로도 보정
    let maxWeightRecord = record;
    sameExerciseRecords.forEach((r) => {
        if (Number(r.weight || 0) > Number(maxWeightRecord.weight || 0)) {
            maxWeightRecord = r;
        }
    });

    const ref1RM = calculateOneRm(
        maxWeightRecord.weight,
        maxWeightRecord.reps
    );
    if (ref1RM <= 0) return 0;

    const basePct = (weight / ref1RM) * 100;
    const setBonus = sets >= 5 ? 8 : sets === 4 ? 4 : 0;

    return Math.min(100, basePct + setBonus);
}

export function calculateDailyMuscleIntensities(
    targetRecords = [],
    allRecords = [],
    goals = []
) {
    const muscleMaxPct = {};

    targetRecords.forEach((record) => {
        const primaryPct = calculateRecordPrimaryPct(record, allRecords, goals);
        const emgRatios = getEmgRatioForRecord(record);

        Object.entries(emgRatios).forEach(([muscleKey, ratio]) => {
            const effectivePct = primaryPct * ratio;
            muscleMaxPct[muscleKey] = Math.max(
                muscleMaxPct[muscleKey] || 0,
                effectivePct
            );
        });
    });

    const intensities = {};
    Object.entries(muscleMaxPct).forEach(([muscleKey, pct]) => {
        const score = pctToIntensityScore(pct);
        if (score > 0) {
            intensities[muscleKey] = score;
        }
    });

    return intensities;
}
