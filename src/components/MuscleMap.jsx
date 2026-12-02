import { useEffect, useMemo, useRef } from "react";
import { BodyChart, ViewSide } from "@emmorts/body-muscles";
import { PART_TO_MUSCLES } from "../data/recommendData";

// @emmorts/body-muscles 실제 89개 ID에 1:1 정확히 대응하는 좌/우 매핑 테이블
const MUSCLE_KEY_TO_IDS = {
    // 가슴
    "chest-upper": ["chest-upper-left", "chest-upper-right"],
    "chest-lower": ["chest-lower-left", "chest-lower-right"],
    "serratus-anterior": ["serratus-anterior-left", "serratus-anterior-right"],

    // 등 (승모 · 광배 · 기립근 · 요방형근)
    "traps-upper": ["traps-upper-left", "traps-upper-right"],
    "traps-mid": ["traps-mid-left", "traps-mid-right"],
    "traps-lower": ["traps-lower-left", "traps-lower-right"],
    "lats-upper": ["lats-upper-left", "lats-upper-right"],
    "lats-mid": ["lats-mid-left", "lats-mid-right"],
    "lats-lower": ["lats-lower-left", "lats-lower-right"],
    "lower-back-erectors": ["lower-back-erectors-left", "lower-back-erectors-right"],
    "lower-back-ql": ["lower-back-ql-left", "lower-back-ql-right"],
    spine: ["spine"],

    // 어깨
    "shoulder-front": ["shoulder-front-left", "shoulder-front-right"],
    "shoulder-side": ["shoulder-side-left", "shoulder-side-right"],
    "deltoid-rear": ["deltoid-rear-left", "deltoid-rear-right"],

    // 팔
    biceps: ["biceps-left", "biceps-right"],
    "triceps-long": ["triceps-long-left", "triceps-long-right"],
    "triceps-lateral": ["triceps-lateral-left", "triceps-lateral-right"],
    forearm: ["forearm-left", "forearm-right"],
    "forearm-flexors": ["forearm-flexors-left", "forearm-flexors-right"],
    "forearm-extensors": ["forearm-extensors-left", "forearm-extensors-right"],

    // 복근 · 코어
    "abs-upper": ["abs-upper-left", "abs-upper-right"],
    "abs-lower": ["abs-lower-left", "abs-lower-right"],
    obliques: ["obliques-left", "obliques-right"],
    "hip-flexor": ["hip-flexor-left", "hip-flexor-right"],

    // 하체
    quads: ["quads-left", "quads-right"],
    adductors: ["adductors-left", "adductors-right"],
    "tibialis-anterior": ["tibialis-anterior-left", "tibialis-anterior-right"],
    "gluteus-maximus": ["gluteus-maximus-left", "gluteus-maximus-right"],
    "gluteus-medius": ["gluteus-medius-left", "gluteus-medius-right"],
    "hamstrings-medial": ["hamstrings-medial-left", "hamstrings-medial-right"],
    "hamstrings-lateral": ["hamstrings-lateral-left", "hamstrings-lateral-right"],
    "calves-gastroc": [
        "calves-gastroc-medial-left",
        "calves-gastroc-lateral-left",
        "calves-gastroc-medial-right",
        "calves-gastroc-lateral-right"
    ],
    "calves-soleus": ["calves-soleus-left", "calves-soleus-right"]
};

// 클릭된 regionId -> 6대 부위(chest, back, legs, shoulders, arms, core) 역매핑
const REGION_ID_TO_APP_PART = {};
Object.entries(PART_TO_MUSCLES).forEach(([partId, muscleKeys]) => {
    muscleKeys.forEach((mKey) => {
        const ids = MUSCLE_KEY_TO_IDS[mKey] || [mKey];
        ids.forEach((rid) => {
            REGION_ID_TO_APP_PART[rid] = partId;
        });
    });
});
// 고관절 굴곡근 클릭 시 코어/하체 중 하체 또는 복근으로 연결
REGION_ID_TO_APP_PART["hip-flexor-left"] = "core";
REGION_ID_TO_APP_PART["hip-flexor-right"] = "core";
REGION_ID_TO_APP_PART["serratus-anterior-left"] = "chest";
REGION_ID_TO_APP_PART["serratus-anterior-right"] = "chest";

function resolveRegionIds(muscleKey) {
    if (MUSCLE_KEY_TO_IDS[muscleKey]) {
        return MUSCLE_KEY_TO_IDS[muscleKey];
    }
    return [muscleKey];
}

// 강도(0~10)를 3단계 코랄 색상으로 변환
function resolveThreeStepColor(intensity) {
    const v = Math.min(10, Math.max(0, Math.round(Number(intensity) || 0)));
    if (v === 0) return "var(--muscle-idle)";
    if (v <= 3) return "var(--muscle-lv1)";
    if (v <= 7) return "var(--muscle-lv2)";
    return "var(--muscle-lv3)";
}

function MuscleMap({
    view = "front",
    selectedPart,
    muscleIntensities = {},
    primaryMuscles = [],
    secondaryMuscles = [],
    onSelectPart
}) {
    const containerRef = useRef(null);
    const chartRef = useRef(null);
    const onSelectRef = useRef(onSelectPart);
    onSelectRef.current = onSelectPart;

    const chartView = view === "back" ? ViewSide.BACK : ViewSide.FRONT;
    const isInteractive = Boolean(onSelectPart);

    const bodyState = useMemo(() => {
        const nextState = {};

        const applyMuscle = (muscleKey, intensity, selected = false) => {
            const clamped = Math.min(10, Math.max(0, Math.round(Number(intensity) || 0)));
            if (clamped <= 0) return;

            const regionIds = resolveRegionIds(muscleKey);
            regionIds.forEach((rid) => {
                const prev = nextState[rid];
                nextState[rid] = {
                    intensity: Math.max(prev?.intensity || 0, clamped),
                    selected: Boolean(prev?.selected || selected)
                };
            });
        };

        secondaryMuscles.forEach((m) => applyMuscle(m, 3, false));
        primaryMuscles.forEach((m) => applyMuscle(m, 9, false));

        Object.entries(muscleIntensities).forEach(([m, score]) => {
            applyMuscle(m, score, false);
        });

        // 큰 부위만 선택된 경우 해당 부위 전체를 3단계(9점)로 표시
        if (
            Object.keys(nextState).length === 0 &&
            selectedPart &&
            PART_TO_MUSCLES[selectedPart]
        ) {
            PART_TO_MUSCLES[selectedPart].forEach((m) => applyMuscle(m, 9, false));
        }

        return nextState;
    }, [selectedPart, muscleIntensities, primaryMuscles, secondaryMuscles]);

    const latestStateRef = useRef(bodyState);
    latestStateRef.current = bodyState;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return undefined;

        const chart = new BodyChart(container, {
            view: chartView,
            bodyState: latestStateRef.current,
            interactive: isInteractive,
            showTooltip: isInteractive,
            showViewLabel: false,
            intensityColor: resolveThreeStepColor,
            onMuscleClick(regionId) {
                if (!onSelectRef.current) return;
                const matchedPart = REGION_ID_TO_APP_PART[regionId];
                if (matchedPart) {
                    onSelectRef.current(matchedPart);
                }
            }
        });

        chartRef.current = chart;
        return () => {
            chart.destroy();
            chartRef.current = null;
        };
    }, [chartView, isInteractive]);

    useEffect(() => {
        chartRef.current?.update({ bodyState });
    }, [bodyState]);

    return (
        <div
            ref={containerRef}
            className={`muscle-map-wrap ${isInteractive ? "clickable" : ""}`}
        />
    );
}

export default MuscleMap;
