import { calcEstimated1RM } from "../data/goalGuides";
import { getRirConfig } from "../data/recommendData";
import { normalizeExerciseKey } from "./textMatcher";

export function calcRecordVolume(record) {
    if (!record || record.category === "cardio") return 0;
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        return Math.round(
            record.setDetails.reduce(
                (sum, s) => sum + Number(s.weight || 0) * Number(s.reps || 0),
                0
            )
        );
    }
    return Math.round(
        Number(record.weight || 0) *
            Number(record.reps || 0) *
            Number(record.sets || 0)
    );
}

export function calcRecord1RM(record) {
    if (!record || record.category === "cardio") return 0;
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        const scores = record.setDetails.map((s) =>
            calcEstimated1RM(s.weight, s.reps)
        );
        return scores.length > 0 ? Math.max(...scores) : 0;
    }
    return calcEstimated1RM(record.weight, record.reps);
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
        return record.setDetails.reduce((sum, s) => sum + Number(s.reps || 0), 0);
    }
    return Number(record.reps || 0) * Number(record.sets || 0);
}

// 유효 세트(Hard Sets) 계산: 적정·한계 자극 = 1.0, 여유·웜업 = 0.5
export function calcEffectiveSets(records = []) {
    const sum = records.reduce((acc, item) => {
        if (item?.category === "cardio") return acc;
        const cfg = getRirConfig(item?.effortLevel);
        return acc + Number(item?.sets || 0) * cfg.effectiveWeight;
    }, 0);
    return Math.round(sum * 10) / 10;
}

// 이전 기록을 경신한 PR 기록 ID 집합 반환 (한글 정규화 키 기준 병합)
export function getPrRecordIds(records = []) {
    const prIds = new Set();
    if (!Array.isArray(records) || records.length === 0) return prIds;

    const sorted = [...records].sort((a, b) => {
        const dateCmp = String(a.date || "").localeCompare(String(b.date || ""));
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

        const oneRm = calcRecord1RM(record);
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
export function buildExerciseAnalytics(records = []) {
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
        const oneRm = calcRecord1RM(record);
        const volume = calcRecordVolume(record);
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
export function getAutoEstimated1RMList(records = [], limit = 4) {
    return buildExerciseAnalytics(records)
        .filter((item) => !item.isBodyweightOnly && item.best1RM > 0)
        .slice(0, limit);
}
