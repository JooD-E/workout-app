import { calcEstimated1RM, GOAL_PRESETS } from "../data/goalGuides";
import { getRirConfig } from "../data/recommendData";
import { normalizeExerciseKey } from "./textMatcher";

const UNILATERAL_KEYWORDS = [
    "원암",
    "원 암",
    "한팔",
    "한 팔",
    "싱글",
    "컨센트레이션",
    "컬",
    "킥백",
    "해머",
    "사이드벤드",
    "사이드 벤드"
];

export function isAssistedExercise(name = "") {
    const lower = String(name || "").toLowerCase();
    return (
        lower.includes("어시스트") ||
        lower.includes("assist") ||
        lower.includes("보조 풀업") ||
        lower.includes("보조 딥스")
    );
}

export function isBilateralDumbbellExercise(name = "") {
    const lower = String(name || "").toLowerCase();
    const compact = lower.replace(/\s+/g, "");
    if (!lower.includes("덤벨") && !lower.includes("dumbbell")) return false;
    return !UNILATERAL_KEYWORDS.some((kw) =>
        compact.includes(kw.replace(/\s+/g, ""))
    );
}

export function getEffectiveWeightForLoad(
    rawWeight,
    exerciseName = "",
    bodyWeightKg = 70
) {
    const w = Number(rawWeight || 0);
    if (w <= 0) return 0;
    if (isAssistedExercise(exerciseName)) {
        const bw = Number(bodyWeightKg || 70);
        return Math.max(5, Math.round((bw - w) * 10) / 10);
    }
    return w;
}

export function calcRecordVolume(record, bodyWeightKg = 70) {
    if (!record || record.category === "cardio") return 0;
    const name = record.name || "";
    const isAssist = isAssistedExercise(name);
    const isBilateralDb = !isAssist && isBilateralDumbbellExercise(name);
    const multiplier = isBilateralDb ? 2 : 1;

    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        return Math.round(
            record.setDetails.reduce((sum, s) => {
                const effW = getEffectiveWeightForLoad(
                    s.weight,
                    name,
                    bodyWeightKg
                );
                return sum + effW * multiplier * Number(s.reps || 0);
            }, 0)
        );
    }

    const effW = getEffectiveWeightForLoad(record.weight, name, bodyWeightKg);
    return Math.round(
        effW * multiplier * Number(record.reps || 0) * Number(record.sets || 0)
    );
}

export function calcRecord1RM(record, bodyWeightKg = 70) {
    if (!record || record.category === "cardio") return 0;
    const name = record.name || "";
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        const scores = record.setDetails.map((s) => {
            const effW = getEffectiveWeightForLoad(
                s.weight,
                name,
                bodyWeightKg
            );
            return calcEstimated1RM(effW, s.reps);
        });
        return scores.length > 0 ? Math.max(...scores) : 0;
    }
    const effW = getEffectiveWeightForLoad(record.weight, name, bodyWeightKg);
    return calcEstimated1RM(effW, record.reps);
}

export function calcRecordMaxReps(record) {
    if (!record) return 0;
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        const repsList = record.setDetails.map((s) => Number(s.reps || 0));
        return repsList.length > 0 ? Math.max(...repsList) : 0;
    }
    return Number(record.reps || 0);
}

export function calcRecordTotalReps(record) {
    if (!record) return 0;
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        return record.setDetails.reduce(
            (sum, s) => sum + Number(s.reps || 0),
            0
        );
    }
    return Number(record.reps || 0) * Number(record.sets || 0);
}

// 유효 세트(Hard Sets) 계산: 적정·한계 자극 = 1.0, 웜업 = 0 (제외)
export function calcEffectiveSets(records = []) {
    const sum = records.reduce((acc, item) => {
        if (item?.category === "cardio") return acc;
        const cfg = getRirConfig(item?.effortLevel);
        return acc + Number(item?.sets || 0) * cfg.effectiveWeight;
    }, 0);
    return Math.round(sum * 10) / 10;
}

// 이전 기록을 경신한 PR 기록 ID 집합 반환 (한글 정규화 키 기준 병합)
export function getPrRecordIds(records = [], bodyWeightKg = 70) {
    const prIds = new Set();
    if (!Array.isArray(records) || records.length === 0) return prIds;

    const sorted = [...records].sort((a, b) => {
        const dateCmp = String(a.date || "").localeCompare(
            String(b.date || "")
        );
        if (dateCmp !== 0) return dateCmp;
        const tA = new Date(a.createdAt || 0).getTime() || 0;
        const tB = new Date(b.createdAt || 0).getTime() || 0;
        return tA - tB;
    });

    const bestScoreMap = {};

    sorted.forEach((record) => {
        if (record?.category === "cardio") return;
        const key = normalizeExerciseKey(record.name || "");
        if (!key || !record.id) return;

        const oneRm = calcRecord1RM(record, bodyWeightKg);
        const score = oneRm > 0 ? oneRm : calcRecordMaxReps(record);
        if (score <= 0) return;

        if (bestScoreMap[key] !== undefined) {
            if (score > bestScoreMap[key]) {
                prIds.add(record.id);
                bestScoreMap[key] = score;
            }
        } else {
            bestScoreMap[key] = score;
        }
    });

    return prIds;
}

// 종목별 날짜 추이 & 최고 기록(PR 보드) 요약 (랫풀다운/렛풀다운 자동 통합)
export function buildExerciseAnalytics(records = [], bodyWeightKg = 70) {
    const map = {};

    records.forEach((record) => {
        if (record?.category === "cardio") return;
        const rawName = record.name?.trim();
        if (!rawName || !record.date) return;
        const key = normalizeExerciseKey(rawName);
        if (!key) return;

        if (!map[key]) {
            map[key] = {
                key,
                name: rawName,
                baseName: record.baseName || "",
                part: record.part || "chest",
                byDate: {}
            };
        }

        const dateKey = record.date;
        const oneRm = calcRecord1RM(record, bodyWeightKg);
        const volume = calcRecordVolume(record, bodyWeightKg);
        const maxReps = calcRecordMaxReps(record);
        const totalReps = calcRecordTotalReps(record);
        const sets = Number(record.sets || 0);

        if (!map[key].byDate[dateKey]) {
            map[key].byDate[dateKey] = {
                date: dateKey,
                oneRm,
                volume,
                maxReps,
                totalReps,
                sets
            };
        } else {
            const cur = map[key].byDate[dateKey];
            cur.oneRm = Math.max(cur.oneRm, oneRm);
            cur.volume += volume;
            cur.maxReps = Math.max(cur.maxReps, maxReps);
            cur.totalReps += totalReps;
            cur.sets += sets;
        }
    });

    return Object.values(map)
        .map((entry) => {
            const points = Object.values(entry.byDate).sort((a, b) =>
                a.date.localeCompare(b.date)
            );
            const isBodyweightOnly = points.every((p) => p.oneRm <= 0);
            const best1RM = Math.max(...points.map((p) => p.oneRm), 0);
            const bestVolume = Math.max(...points.map((p) => p.volume), 0);
            const bestReps = Math.max(...points.map((p) => p.maxReps), 0);
            const latestPoint = points[points.length - 1] || null;

            return {
                key: entry.key,
                name: entry.name,
                baseName: entry.baseName,
                part: entry.part,
                points,
                sessionCount: points.length,
                isBodyweightOnly,
                best1RM,
                bestVolume,
                bestReps,
                latestDate: latestPoint?.date || ""
            };
        })
        .sort((a, b) => {
            if (b.sessionCount !== a.sessionCount) {
                return b.sessionCount - a.sessionCount;
            }
            return b.latestDate.localeCompare(a.latestDate);
        });
}

// 1RM 목표 미등록 시 기록에서 자동 추정 1RM 상위 종목 추출 (3단계 폴백용)
export function getAutoEstimated1RMList(
    records = [],
    limit = 4,
    bodyWeightKg = 70
) {
    return buildExerciseAnalytics(records, bodyWeightKg)
        .filter((item) => !item.isBodyweightOnly && item.best1RM > 0)
        .slice(0, limit);
}

function getRecordMaxEffectiveWeight(record, bodyWeightKg = 70) {
    if (!record || record.category === "cardio") return 0;
    const name = record.name || "";
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        const weights = record.setDetails.map((s) =>
            getEffectiveWeightForLoad(s.weight, name, bodyWeightKg)
        );
        return weights.length > 0 ? Math.max(...weights) : 0;
    }
    return getEffectiveWeightForLoad(record.weight, name, bodyWeightKg);
}

// 40 / 40 / 20 종합 일일 목표 달성도 계산
// - 볼륨 (40점): 웜업 제외 유효 세트 / 일일 목표 세트
// - 강도 (40점): 내 기존 최고 추정 1RM(PR) 대비 목표 권장 강도 구간 적합도
// - 특화 (20점): 다이어트=소비 칼로리(400kcal 기준), 린매스·벌크=직전 동일 종목 대비 점진적 과부하
export function calcDailyGoalScore({
    targetRecords = [],
    allRecords = [],
    goalProfile = null,
    dailyTargetSets = 0,
    totalKcal = 0,
    targetDate = "",
    bodyWeightKg = 70
} = {}) {
    if (!goalProfile?.goalType || dailyTargetSets <= 0) return null;

    const goalType = goalProfile.goalType;
    const preset = GOAL_PRESETS[goalType] || GOAL_PRESETS.leanmass;
    const isDiet = goalType === "diet";
    const bonusLabel = isDiet ? "칼로리" : "과부하";
    const effectiveSets = calcEffectiveSets(targetRecords);

    if (!Array.isArray(targetRecords) || targetRecords.length === 0) {
        return {
            totalScore: 0,
            volumeScore: 0,
            intensityScore: 0,
            bonusScore: 0,
            bonusLabel,
            effectiveSets: 0,
            dailyTargetSets
        };
    }

    // 1) 유효 세트 볼륨 (40점)
    const volumeScore = Math.min(
        40,
        Math.round((effectiveSets / dailyTargetSets) * 40)
    );

    const weightRecords = targetRecords.filter((r) => r?.category !== "cardio");

    // 과거 기록에서 종목별 최고 1RM 및 직전 기록 추출 (targetDate 이전 날짜 기준)
    const priorBest1RM = {};
    const latestPriorByKey = {};

    const sortedPrior = [...(allRecords || [])]
        .filter(
            (r) =>
                r &&
                r.category !== "cardio" &&
                r.date &&
                (!targetDate || r.date < targetDate)
        )
        .sort((a, b) => {
            const cmp = String(a.date).localeCompare(String(b.date));
            if (cmp !== 0) return cmp;
            const tA = new Date(a.createdAt || 0).getTime() || 0;
            const tB = new Date(b.createdAt || 0).getTime() || 0;
            return tA - tB;
        });

    sortedPrior.forEach((r) => {
        const key = normalizeExerciseKey(r.name || "");
        if (!key) return;
        const rm = calcRecord1RM(r, bodyWeightKg);
        if (rm > (priorBest1RM[key] || 0)) {
            priorBest1RM[key] = rm;
        }
        latestPriorByKey[key] = r;
    });

    // 2) PR(1RM) 대비 상대 강도 (40점)
    let intensityScore = 0;
    const workingRecords = weightRecords.filter(
        (r) => r.effortLevel !== "warmup"
    );
    const evalRecords =
        workingRecords.length > 0 ? workingRecords : weightRecords;

    if (evalRecords.length > 0) {
        const minPct = preset.intensityMin || 0.65;
        let weightedSum = 0;
        let totalWeight = 0;

        evalRecords.forEach((rec) => {
            const sets = Math.max(1, Number(rec.sets || 1));
            const key = normalizeExerciseKey(rec.name || "");
            const recMaxLoad = getRecordMaxEffectiveWeight(rec, bodyWeightKg);
            const recOneRm = calcRecord1RM(rec, bodyWeightKg);
            const priorRm = priorBest1RM[key] || 0;

            let ratioScore = 0;

            if (rec.effortLevel === "warmup") {
                ratioScore = 0.2;
            } else if (priorRm > 0 && recMaxLoad > 0) {
                const ref1RM = Math.max(priorRm, recOneRm);
                const loadPct = ref1RM > 0 ? recMaxLoad / ref1RM : 0;
                if (loadPct >= minPct) {
                    ratioScore = 1.0;
                } else {
                    ratioScore = Math.max(
                        0,
                        Math.pow(loadPct / minPct, 1.5)
                    );
                }
            } else {
                // 첫 기록 종목 또는 맨몸 운동: RIR 기반 보정
                ratioScore = rec.effortLevel === "failure" ? 1.0 : 0.9;
            }

            weightedSum += ratioScore * sets;
            totalWeight += sets;
        });

        const avgIntensity = totalWeight > 0 ? weightedSum / totalWeight : 0;
        intensityScore = Math.min(40, Math.round(avgIntensity * 40));
    }

    // 3) 목표 특화 지표 (20점)
    let bonusScore = 0;
    if (isDiet) {
        const targetKcal = 400;
        bonusScore = Math.min(
            20,
            Math.round((Number(totalKcal || 0) / targetKcal) * 20)
        );
    } else if (evalRecords.length > 0) {
        let weightedOverload = 0;
        let totalWeight = 0;

        evalRecords.forEach((rec) => {
            const sets = Math.max(1, Number(rec.sets || 1));
            const key = normalizeExerciseKey(rec.name || "");
            const prev = latestPriorByKey[key];
            let overloadScore = 0;

            if (rec.effortLevel === "warmup") {
                overloadScore = 0.2;
            } else if (prev) {
                const curRm = calcRecord1RM(rec, bodyWeightKg);
                const prevRm = calcRecord1RM(prev, bodyWeightKg);
                const curVol = calcRecordVolume(rec, bodyWeightKg);
                const prevVol = calcRecordVolume(prev, bodyWeightKg);

                let bestRatio = 0;
                if (curRm > 0 || prevRm > 0) {
                    const rmR = prevRm > 0 ? curRm / prevRm : 1;
                    const volR = prevVol > 0 ? curVol / prevVol : 1;
                    bestRatio = Math.max(rmR, volR);
                } else {
                    const curReps = calcRecordTotalReps(rec);
                    const prevReps = calcRecordTotalReps(prev);
                    bestRatio = prevReps > 0 ? curReps / prevReps : 1;
                }

                if (bestRatio >= 0.98) {
                    overloadScore = 1.0;
                } else if (bestRatio >= 0.88) {
                    overloadScore = 0.82;
                } else if (bestRatio >= 0.72) {
                    overloadScore = 0.55;
                } else {
                    overloadScore = Math.max(0, bestRatio * 0.5);
                }
            } else {
                // 첫 기록 종목
                overloadScore = rec.effortLevel === "failure" ? 0.95 : 0.85;
            }

            weightedOverload += overloadScore * sets;
            totalWeight += sets;
        });

        const avgOverload =
            totalWeight > 0 ? weightedOverload / totalWeight : 0;
        bonusScore = Math.min(20, Math.round(avgOverload * 20));
    }

    const totalScore = Math.min(
        100,
        volumeScore + intensityScore + bonusScore
    );

    return {
        totalScore,
        volumeScore,
        intensityScore,
        bonusScore,
        bonusLabel,
        effectiveSets,
        dailyTargetSets
    };
}
