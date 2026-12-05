import { useState, useEffect, useMemo } from "react";
import BottomSheet from "./BottomSheet";
import {
    WORKOUT_PARTS,
    RECOMMEND_EXERCISES,
    PART_TO_MUSCLES,
    RIR_LEVELS,
    getRirConfig,
    getPartLabel
} from "../data/recommendData";
import { GOAL_PRESETS, DEFAULT_GOAL_PROFILE } from "../data/goalGuides";
import {
    getDefaultVariantOptions,
    resolveExerciseVariant
} from "../data/exerciseVariants";
import {
    normalizeExerciseKey,
    PART_DETAIL_MUSCLES,
    buildEmgFromSelectedChips,
    inferEmgRatioFromKeywords,
    findSimilarExercises
} from "../utils/textMatcher";
import {
    isAssistedExercise,
    isBilateralDumbbellExercise,
    getEffectiveWeightForLoad
} from "../utils/workoutAnalytics";
import {
    CARDIO_TYPES,
    CARDIO_INTENSITIES,
    getCardioTypeLabel,
    getEffectiveWeightInfo,
    calcCardioCalories
} from "../utils/calories";

function buildDefaultSetRows(preset) {
    const count = preset?.defaultSets || 4;
    const defaultReps = String(preset?.defaultReps || 10);
    return Array.from({ length: count }, (_, idx) => ({
        weight: "",
        reps: idx === 0 ? defaultReps : ""
    }));
}

function findLatestRecordByName(exerciseName, records = []) {
    const targetKey = normalizeExerciseKey(exerciseName);
    if (!targetKey || !Array.isArray(records) || records.length === 0) {
        return null;
    }
    return (
        records.find(
            (r) =>
                r.category !== "cardio" &&
                normalizeExerciseKey(r.name || "") === targetKey
        ) || null
    );
}

function buildRowsFromRecord(record, forceBodyweight = false) {
    if (Array.isArray(record.setDetails) && record.setDetails.length > 0) {
        return record.setDetails.map((s) => ({
            weight:
                forceBodyweight || Number(s.weight || 0) <= 0
                    ? ""
                    : String(s.weight),
            reps: String(s.reps || "")
        }));
    }
    const savedWeight = Number(record.weight || 0);
    const savedSets = Math.max(1, Number(record.sets || 1));
    return Array.from({ length: savedSets }, () => ({
        weight: forceBodyweight || savedWeight <= 0 ? "" : String(savedWeight),
        reps: String(record.reps || "")
    }));
}

function AddWorkoutSheet({
    isOpen,
    onClose,
    onSave,
    onNotify,
    prefill,
    editingRecord,
    targetDate,
    records = [],
    goalProfile
}) {
    const activeProfile = goalProfile || DEFAULT_GOAL_PROFILE;
    const currentPreset =
        GOAL_PRESETS[activeProfile.goalType] || GOAL_PRESETS.leanmass;
    const weightInfo = getEffectiveWeightInfo(activeProfile);

    // 웨이트 | 유산소 전환
    const [workoutCategory, setWorkoutCategory] = useState("weight");

    // 웨이트 상태
    const [part, setPart] = useState("chest");
    const [baseName, setBaseName] = useState("");
    const [customName, setCustomName] = useState("");
    const [isCustomName, setIsCustomName] = useState(false);
    const [customMuscleChips, setCustomMuscleChips] = useState([]);
    const [variantOptions, setVariantOptions] = useState({});
    const [isBodyweight, setIsBodyweight] = useState(false);
    const [effortLevel, setEffortLevel] = useState("hard");
    const [isPickerOpen, setIsPickerOpen] = useState(true);
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [setRows, setSetRows] = useState(() =>
        buildDefaultSetRows(currentPreset)
    );
    const [loadedHistoryDate, setLoadedHistoryDate] = useState(null);

    // 유산소 상태
    const [cardioType, setCardioType] = useState("walk_run");
    const [cardioCustomName, setCardioCustomName] = useState("");
    const [speedKmh, setSpeedKmh] = useState("6.0");
    const [inclinePct, setInclinePct] = useState("");
    const [isInclineOpen, setIsInclineOpen] = useState(false);
    const [cardioIntensity, setCardioIntensity] = useState("moderate");
    const [durationMin, setDurationMin] = useState("30");

    const [isSaving, setIsSaving] = useState(false);

    // 대표(인기) 종목 상단 우선 배치
    const partExercises = useMemo(() => {
        const raw = RECOMMEND_EXERCISES[part] || [];
        return [...raw].sort(
            (a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular))
        );
    }, [part]);

    const detailMuscleOptions = PART_DETAIL_MUSCLES[part] || [];

    const selectedExercise = !isCustomName
        ? partExercises.find((ex) => ex.name === baseName) || null
        : null;
    const resolvedExercise = selectedExercise
        ? resolveExerciseVariant(selectedExercise, variantOptions)
        : null;

    const hasVariantOptions =
        !isCustomName && Boolean(selectedExercise?.optionGroups?.length);
    const currentRirCfg = getRirConfig(effortLevel);

    const advancedSummaryText = useMemo(() => {
        if (hasVariantOptions && resolvedExercise?.name) {
            return `${resolvedExercise.name} · ${currentRirCfg.label}`;
        }
        return `체감 강도: ${currentRirCfg.label}`;
    }, [hasVariantOptions, resolvedExercise?.name, currentRirCfg.label]);

    const similarSuggestions = useMemo(() => {
        if (!isCustomName || !customName.trim()) return [];
        return findSimilarExercises(customName, RECOMMEND_EXERCISES, records);
    }, [isCustomName, customName, records]);

    // 유산소 실시간 예상 소비 칼로리
    const estimatedCardioKcal = useMemo(() => {
        return calcCardioCalories({
            cardioType,
            speedKmh: Number(speedKmh || 0),
            inclinePct: Number(inclinePct || 0),
            intensity: cardioIntensity,
            durationMin: Number(durationMin || 0),
            weightKg: weightInfo.weightKg
        });
    }, [
        cardioType,
        speedKmh,
        inclinePct,
        cardioIntensity,
        durationMin,
        weightInfo.weightKg
    ]);

    const applySmartSetRows = (exerciseName, isBw) => {
        const latest = findLatestRecordByName(exerciseName, records);
        if (latest) {
            const latestRows = buildRowsFromRecord(latest, isBw);
            setSetRows(latestRows);
            setLoadedHistoryDate(latest.date || "최근");
        } else {
            setSetRows(buildDefaultSetRows(currentPreset));
            setLoadedHistoryDate(null);
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        if (editingRecord) {
            if (editingRecord.category === "cardio") {
                setWorkoutCategory("cardio");
                setCardioType(editingRecord.cardioType || "walk_run");
                setCardioCustomName(
                    editingRecord.cardioType === "custom"
                        ? editingRecord.name || ""
                        : ""
                );
                setSpeedKmh(
                    editingRecord.speedKmh !== undefined &&
                        editingRecord.speedKmh !== null
                        ? String(editingRecord.speedKmh)
                        : "6.0"
                );
                setInclinePct(
                    Number(editingRecord.inclinePct || 0) > 0
                        ? String(editingRecord.inclinePct)
                        : ""
                );
                setIsInclineOpen(Number(editingRecord.inclinePct || 0) > 0);
                setCardioIntensity(editingRecord.intensity || "moderate");
                setDurationMin(String(editingRecord.durationMin || 30));
                return;
            }

            setWorkoutCategory("weight");
            const targetPart = editingRecord.part || "chest";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const lookupBase = editingRecord.baseName || editingRecord.name || "";
            const matchedEx = list.find((ex) => ex.name === lookupBase);

            const savedEffort = editingRecord.effortLevel || "hard";
            setPart(targetPart);
            setEffortLevel(savedEffort);
            setCustomMuscleChips(editingRecord.customMuscleChips || []);
            setIsAdvancedOpen(savedEffort !== "hard");

            if (matchedEx) {
                setIsCustomName(false);
                setBaseName(matchedEx.name);
                setCustomName("");
                setVariantOptions(
                    editingRecord.variantOptions ||
                        getDefaultVariantOptions(matchedEx)
                );
            } else {
                setIsCustomName(true);
                setBaseName("");
                setCustomName(editingRecord.name || "");
                setVariantOptions({});
            }

            const hasDetails =
                Array.isArray(editingRecord.setDetails) &&
                editingRecord.setDetails.length > 0;
            const allBodyweight = hasDetails
                ? editingRecord.setDetails.every((s) => Number(s.weight || 0) <= 0)
                : Number(editingRecord.weight || 0) <= 0;

            setIsBodyweight(allBodyweight);
            setSetRows(buildRowsFromRecord(editingRecord, allBodyweight));
            setLoadedHistoryDate(null);
            setIsPickerOpen(false);
        } else if (prefill) {
            setWorkoutCategory("weight");
            const targetPart = prefill.part || "chest";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const lookupBase = prefill.baseName || prefill.name || "";
            const matchedEx = list.find((ex) => ex.name === lookupBase);

            setPart(targetPart);
            setEffortLevel("hard");
            setCustomMuscleChips([]);
            setIsAdvancedOpen(false);

            if (matchedEx) {
                const opts =
                    prefill.variantOptions || getDefaultVariantOptions(matchedEx);
                const resolved = resolveExerciseVariant(matchedEx, opts);
                const bw = Boolean(resolved.isBodyweight);
                setIsCustomName(false);
                setBaseName(matchedEx.name);
                setCustomName("");
                setVariantOptions(opts);
                setIsBodyweight(bw);
                applySmartSetRows(resolved.name, bw);
                setIsPickerOpen(false);
            } else {
                const bw = Boolean(prefill.isBodyweight);
                setIsCustomName(Boolean(prefill.name));
                setBaseName("");
                setCustomName(prefill.name || "");
                setVariantOptions({});
                setIsBodyweight(bw);
                applySmartSetRows(prefill.name, bw);
                setIsPickerOpen(!prefill.name);
            }
        } else {
            setWorkoutCategory("weight");
            setPart("chest");
            setBaseName("");
            setCustomName("");
            setIsCustomName(false);
            setCustomMuscleChips([]);
            setVariantOptions({});
            setIsBodyweight(false);
            setEffortLevel("hard");
            setIsAdvancedOpen(false);
            setIsPickerOpen(true);
            setSetRows(buildDefaultSetRows(currentPreset));
            setLoadedHistoryDate(null);

            setCardioType("walk_run");
            setCardioCustomName("");
            setSpeedKmh("6.0");
            setInclinePct("");
            setIsInclineOpen(false);
            setCardioIntensity("moderate");
            setDurationMin("30");
        }
    }, [isOpen, prefill, editingRecord]);

    let prevWeightHint = "";
    let prevRepsHint = "";
    const rowHints = setRows.map((row) => {
        const hint = {
            weight: prevWeightHint,
            reps: prevRepsHint
        };
        if (!isBodyweight && row.weight !== "") {
            prevWeightHint = row.weight;
        }
        if (row.reps !== "") {
            prevRepsHint = row.reps;
        }
        return hint;
    });

    const handleSelectPart = (nextPartId) => {
        setPart(nextPartId);
        setCustomMuscleChips([]);
        if (!isCustomName) {
            setBaseName("");
            setVariantOptions({});
            setLoadedHistoryDate(null);
        }
    };

    const handleSelectPresetExercise = (exercise, forcedPart) => {
        if (forcedPart && forcedPart !== part) {
            setPart(forcedPart);
        }
        const defaults = getDefaultVariantOptions(exercise);
        const resolved = resolveExerciseVariant(exercise, defaults);
        const bw = Boolean(resolved.isBodyweight);

        setIsCustomName(false);
        setCustomName("");
        setCustomMuscleChips([]);
        setBaseName(exercise.name);
        setVariantOptions(defaults);
        setIsBodyweight(bw);
        setIsPickerOpen(false);

        if (!editingRecord) {
            applySmartSetRows(resolved.name, bw);
        } else if (bw) {
            setSetRows((prev) => prev.map((row) => ({ ...row, weight: "" })));
        }
    };

    const handleApplySuggestion = (suggestion) => {
        if (suggestion.type === "preset" && suggestion.exercise) {
            handleSelectPresetExercise(suggestion.exercise, suggestion.part);
            return;
        }
        if (suggestion.type === "history" && suggestion.record) {
            const rec = suggestion.record;
            setPart(rec.part || part);
            setCustomName(rec.name);
            if (Array.isArray(rec.customMuscleChips)) {
                setCustomMuscleChips(rec.customMuscleChips);
            }
            const bw = Number(rec.weight || 0) <= 0;
            setIsBodyweight(bw);
            setSetRows(buildRowsFromRecord(rec, bw));
            setLoadedHistoryDate(rec.date || "최근");
            setIsPickerOpen(false);
        }
    };

    const handleToggleCustomMuscleChip = (chipId) => {
        setCustomMuscleChips((prev) =>
            prev.includes(chipId)
                ? prev.filter((id) => id !== chipId)
                : [...prev, chipId]
        );
    };

    const handleChangeVariantOption = (groupId, optionId) => {
        const nextOptions = {
            ...variantOptions,
            [groupId]: optionId
        };
        setVariantOptions(nextOptions);

        if (selectedExercise) {
            const nextResolved = resolveExerciseVariant(
                selectedExercise,
                nextOptions
            );
            const group = selectedExercise.optionGroups?.find(
                (g) => g.id === groupId
            );
            const chosenOpt = group?.options?.find((o) => o.id === optionId);
            const nextBw =
                chosenOpt && typeof chosenOpt.isBodyweight === "boolean"
                    ? chosenOpt.isBodyweight
                    : isBodyweight;

            if (chosenOpt && typeof chosenOpt.isBodyweight === "boolean") {
                setIsBodyweight(nextBw);
            }

            if (!editingRecord) {
                const latest = findLatestRecordByName(nextResolved.name, records);
                if (latest) {
                    setSetRows(buildRowsFromRecord(latest, nextBw));
                    setLoadedHistoryDate(latest.date || "최근");
                } else if (loadedHistoryDate) {
                    setSetRows(buildDefaultSetRows(currentPreset));
                    setLoadedHistoryDate(null);
                } else if (nextBw) {
                    setSetRows((prev) =>
                        prev.map((row) => ({ ...row, weight: "" }))
                    );
                }
            }
        }
    };

    const handleEnableCustomInput = () => {
        setIsCustomName((prev) => !prev);
        setBaseName("");
        setCustomName("");
        setCustomMuscleChips([]);
        setVariantOptions({});
        setLoadedHistoryDate(null);
        setIsPickerOpen(true);
    };

    const handleToggleBodyweight = () => {
        setIsBodyweight((prev) => {
            const next = !prev;
            if (next) {
                setSetRows((rows) => rows.map((row) => ({ ...row, weight: "" })));
            }
            return next;
        });
    };

    const handleResetToDefault = () => {
        setSetRows(buildDefaultSetRows(currentPreset));
        setLoadedHistoryDate(null);
    };

    const handleChangeSetRow = (index, field, value) => {
        setSetRows((prev) =>
            prev.map((row, idx) =>
                idx === index ? { ...row, [field]: value } : row
            )
        );
    };

    const handleAddSetRow = () => {
        setSetRows((prev) => [...prev, { weight: "", reps: "" }]);
    };

    const handleRemoveSetRow = (index) => {
        if (setRows.length <= 1) return;
        setSetRows((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // ===== 유산소 저장 =====
        if (workoutCategory === "cardio") {
            const mins = Number(durationMin || 0);
            if (!mins || mins <= 0) {
                onNotify?.("운동 시간(분)을 1 이상 입력해 주세요.");
                return;
            }
            if (cardioType === "custom" && !cardioCustomName.trim()) {
                onNotify?.("유산소 운동 이름을 입력해 주세요.");
                return;
            }
            if (cardioType === "walk_run" && Number(speedKmh || 0) <= 0) {
                onNotify?.("속도(km/h)를 0보다 크게 입력해 주세요.");
                return;
            }

            const speedNum =
                cardioType === "walk_run" ? Number(speedKmh || 0) : null;
            const inclineNum =
                cardioType === "walk_run" ? Number(inclinePct || 0) : 0;

            let displayName = getCardioTypeLabel(cardioType);
            if (cardioType === "custom") {
                displayName = cardioCustomName.trim();
            } else if (cardioType === "walk_run") {
                displayName = speedNum >= 6.4 ? "러닝" : "걷기";
            }

            setIsSaving(true);
            const isSuccess = await onSave({
                category: "cardio",
                part: "cardio",
                name: displayName,
                cardioType,
                speedKmh: speedNum,
                inclinePct: inclineNum,
                intensity: cardioType === "walk_run" ? null : cardioIntensity,
                durationMin: mins,
                calories: estimatedCardioKcal,
                sets: 0,
                weight: 0,
                reps: 0
            });
            setIsSaving(false);

            if (isSuccess) {
                onClose();
            }
            return;
        }

        // ===== 웨이트 저장 =====
        const finalName = isCustomName
            ? customName.trim()
            : resolvedExercise?.name || "";

        if (!finalName) {
            onNotify?.("운동 이름을 선택하거나 입력해 주세요.");
            return;
        }

        let lastWeight = 0;
        let lastReps = 0;

        const resolvedSets = setRows.map((row) => {
            const hasWeight = !isBodyweight && row.weight !== "";
            const w = isBodyweight
                ? 0
                : hasWeight
                  ? Number(row.weight)
                  : lastWeight;
            if (hasWeight) lastWeight = w;

            const hasReps = row.reps !== "";
            const r = hasReps ? Number(row.reps) : lastReps;
            if (hasReps) lastReps = r;

            return { weight: w, reps: r };
        });

        if (resolvedSets.some((s) => !s.reps || s.reps <= 0)) {
            onNotify?.("1세트 횟수를 입력해 주세요.");
            return;
        }

        const bestSet = resolvedSets.reduce((best, cur) => {
            if (cur.weight > 0 && best.weight <= 0) return cur;
            if (cur.weight <= 0 && best.weight > 0) return best;
            const bestEff = getEffectiveWeightForLoad(
                best.weight,
                finalName,
                weightInfo.weightKg
            );
            const curEff = getEffectiveWeightForLoad(
                cur.weight,
                finalName,
                weightInfo.weightKg
            );
            const bestScore =
                bestEff > 0 ? bestEff * (1 + best.reps / 30) : best.reps;
            const curScore =
                curEff > 0 ? curEff * (1 + cur.reps / 30) : cur.reps;
            return curScore > bestScore ? cur : best;
        }, resolvedSets[0]);

        let finalCustomEmg = null;
        if (isCustomName) {
            const chipEmg = buildEmgFromSelectedChips(part, customMuscleChips);
            if (chipEmg) {
                finalCustomEmg = chipEmg;
            } else {
                const prevSame = findLatestRecordByName(finalName, records);
                if (
                    prevSame?.customEmgRatio &&
                    Object.keys(prevSame.customEmgRatio).length > 0
                ) {
                    finalCustomEmg = prevSame.customEmgRatio;
                } else {
                    finalCustomEmg = inferEmgRatioFromKeywords(
                        finalName,
                        part,
                        PART_TO_MUSCLES
                    );
                }
            }
        } else {
            finalCustomEmg = resolvedExercise?.emgRatio || null;
        }

        setIsSaving(true);
        const isSuccess = await onSave({
            category: "weight",
            part,
            name: finalName,
            baseName: isCustomName ? null : selectedExercise?.name || null,
            variantOptions:
                !isCustomName && selectedExercise?.optionGroups?.length
                    ? variantOptions
                    : null,
            customEmgRatio: finalCustomEmg,
            customMuscleChips: isCustomName ? customMuscleChips : [],
            effortLevel,
            weight: bestSet.weight,
            reps: bestSet.reps,
            sets: resolvedSets.length,
            setDetails: resolvedSets
        });
        setIsSaving(false);

        if (isSuccess) {
            onClose();
        }
    };

    const selectedDisplayName = isCustomName
        ? customName.trim()
        : resolvedExercise?.name || "";
    const isAssistedSelected = isAssistedExercise(selectedDisplayName);
    const isBilateralDbSelected =
        !isAssistedSelected && isBilateralDumbbellExercise(selectedDisplayName);
    const isUnilateralDbSelected =
        !isAssistedSelected &&
        !isBilateralDbSelected &&
        (selectedDisplayName.toLowerCase().includes("덤벨") ||
            selectedDisplayName.toLowerCase().includes("dumbbell"));
    const showWeightInputs = !isPickerOpen || isCustomName;
    const isWeightUnselected =
        workoutCategory === "weight" && !selectedDisplayName;

    const sheetTitle = editingRecord
        ? "운동 기록 수정"
        : targetDate
          ? `${targetDate} 기록 추가`
          : "운동 기록 추가";

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            title={sheetTitle}
            footer={
                <button
                    type="submit"
                    form="add-workout-form"
                    className="submit-btn"
                    disabled={isSaving || isWeightUnselected}
                >
                    {isSaving
                        ? "저장 중..."
                        : isWeightUnselected
                          ? "운동을 먼저 선택해 주세요"
                          : editingRecord
                            ? "수정 완료"
                            : "기록 저장하기"}
                </button>
            }
        >
            <form
                id="add-workout-form"
                className="workout-form"
                onSubmit={handleSubmit}
            >
                {/* 웨이트 | 유산소 전환 세그먼트 */}
                {!editingRecord && (
                    <div
                        className="category-segment"
                        role="tablist"
                        aria-label="운동 유형 선택"
                    >
                        <button
                            type="button"
                            className={`category-segment-btn ${
                                workoutCategory === "weight" ? "active" : ""
                            }`}
                            onClick={() => setWorkoutCategory("weight")}
                        >
                            웨이트
                        </button>
                        <button
                            type="button"
                            className={`category-segment-btn ${
                                workoutCategory === "cardio" ? "active" : ""
                            }`}
                            onClick={() => setWorkoutCategory("cardio")}
                        >
                            유산소
                        </button>
                    </div>
                )}

                {workoutCategory === "cardio" ? (
                    <div className="cardio-form-stack">
                        <div className="input-group">
                            <label>1. 유산소 종목</label>
                            <div className="cardio-type-grid">
                                {CARDIO_TYPES.map((ct) => (
                                    <button
                                        key={ct.id}
                                        type="button"
                                        className={`part-chip ${
                                            cardioType === ct.id ? "active" : ""
                                        }`}
                                        onClick={() => setCardioType(ct.id)}
                                    >
                                        {ct.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {cardioType === "custom" && (
                            <div className="input-group">
                                <label htmlFor="cardio-custom-name">
                                    유산소 이름
                                </label>
                                <input
                                    id="cardio-custom-name"
                                    type="text"
                                    placeholder="예: 로잉 머신, 줄넘기, 수영"
                                    value={cardioCustomName}
                                    onChange={(e) =>
                                        setCardioCustomName(e.target.value)
                                    }
                                    autoFocus
                                />
                            </div>
                        )}

                        {cardioType === "walk_run" ? (
                            <div className="input-group">
                                <label>2. 속도 · 시간</label>
                                <div className="onerm-input-grid">
                                    <div className="form-group">
                                        <label htmlFor="cardio-speed">
                                            속도 (km/h)
                                        </label>
                                        <input
                                            id="cardio-speed"
                                            type="number"
                                            step="0.1"
                                            min="1"
                                            max="25"
                                            placeholder="예: 6.0"
                                            value={speedKmh}
                                            onChange={(e) =>
                                                setSpeedKmh(e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="cardio-duration">
                                            시간 (분)
                                        </label>
                                        <input
                                            id="cardio-duration"
                                            type="number"
                                            min="1"
                                            max="300"
                                            placeholder="예: 30"
                                            value={durationMin}
                                            onChange={(e) =>
                                                setDurationMin(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className={`incline-toggle-link ${isInclineOpen ? "open" : ""}`}
                                    onClick={() =>
                                        setIsInclineOpen((prev) => !prev)
                                    }
                                >
                                    {isInclineOpen
                                        ? "경사도 입력 접기 ▴"
                                        : "+ 경사도(%) 추가 입력 (선택)"}
                                </button>

                                {isInclineOpen && (
                                    <div className="form-group">
                                        <label htmlFor="cardio-incline">
                                            경사도 (%, 평지면 0)
                                        </label>
                                        <input
                                            id="cardio-incline"
                                            type="number"
                                            step="0.5"
                                            min="0"
                                            max="20"
                                            placeholder="예: 3"
                                            value={inclinePct}
                                            onChange={(e) =>
                                                setInclinePct(e.target.value)
                                            }
                                        />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="input-group">
                                    <label>2. 체감 강도</label>
                                    <div className="rir-grid">
                                        {CARDIO_INTENSITIES.map((lv) => (
                                            <button
                                                key={lv.id}
                                                type="button"
                                                className={`rir-chip ${
                                                    cardioIntensity === lv.id
                                                        ? "active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setCardioIntensity(lv.id)
                                                }
                                            >
                                                <strong>{lv.label}</strong>
                                                <span>{lv.sub}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label htmlFor="cardio-duration-other">
                                        3. 운동 시간 (분)
                                    </label>
                                    <input
                                        id="cardio-duration-other"
                                        type="number"
                                        min="1"
                                        max="300"
                                        placeholder="예: 30"
                                        value={durationMin}
                                        onChange={(e) =>
                                            setDurationMin(e.target.value)
                                        }
                                    />
                                </div>
                            </>
                        )}

                        <div className="cardio-kcal-preview">
                            <div>
                                <span className="cardio-kcal-label">
                                    예상 소비 칼로리
                                </span>
                                <span className="cardio-kcal-sub">
                                    {weightInfo.isDefault
                                        ? `기본 ${weightInfo.weightKg}kg 기준 (목표 탭에서 체중 설정 가능)`
                                        : `내 체중 ${weightInfo.weightKg}kg 기준 (ACSM METs)`}
                                </span>
                            </div>
                            <strong className="cardio-kcal-value">
                                약 {estimatedCardioKcal.toLocaleString()} kcal
                            </strong>
                        </div>
                    </div>
                ) : (
                    <>
                        {!isPickerOpen && selectedDisplayName ? (
                            <div className="selected-exercise-section">
                                <div className="selected-exercise-bar">
                                    <div className="selected-exercise-info">
                                        <span className="part-badge">
                                            {getPartLabel(part)}
                                        </span>
                                        <strong className="selected-exercise-name">
                                            {selectedDisplayName}
                                        </strong>
                                    </div>
                                    <button
                                        type="button"
                                        className="selected-exercise-change-btn"
                                        onClick={() => setIsPickerOpen(true)}
                                    >
                                        종목 변경
                                    </button>
                                </div>

                                {!isCustomName && resolvedExercise?.tip && (
                                    <p className="exercise-tip-bar">
                                        💡 {resolvedExercise.tip}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="input-group">
                                    <label>1. 운동 부위</label>
                                    <div className="part-chip-group">
                                        {WORKOUT_PARTS.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`part-chip ${
                                                    part === item.id ? "active" : ""
                                                }`}
                                                onClick={() =>
                                                    handleSelectPart(item.id)
                                                }
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="input-group">
                                    <div className="exercise-picker-header">
                                        <label htmlFor="exercise-name">
                                            2. 운동 선택
                                        </label>
                                        <div className="picker-header-actions">
                                            {selectedDisplayName &&
                                                !isCustomName && (
                                                    <button
                                                        type="button"
                                                        className="custom-input-btn"
                                                        onClick={() =>
                                                            setIsPickerOpen(
                                                                false
                                                            )
                                                        }
                                                    >
                                                        선택 유지
                                                    </button>
                                                )}
                                            <button
                                                type="button"
                                                className={`custom-input-btn ${
                                                    isCustomName ? "active" : ""
                                                }`}
                                                onClick={handleEnableCustomInput}
                                            >
                                                ✎ 직접입력
                                            </button>
                                        </div>
                                    </div>

                                    {isCustomName ? (
                                        <div className="custom-input-stack">
                                            <input
                                                id="exercise-name"
                                                type="text"
                                                placeholder="예: 해머스트렝스 하이로우"
                                                value={customName}
                                                onChange={(e) =>
                                                    setCustomName(
                                                        e.target.value
                                                    )
                                                }
                                                autoFocus
                                            />

                                            {similarSuggestions.length > 0 && (
                                                <div className="similar-suggest-box">
                                                    <span className="similar-suggest-label">
                                                        혹시 이 종목을 찾으시나요? (누르면 기록 통합)
                                                    </span>
                                                    <div className="similar-suggest-list">
                                                        {similarSuggestions.map(
                                                            (item) => (
                                                                <button
                                                                    key={`${item.type}_${item.name}`}
                                                                    type="button"
                                                                    className="similar-suggest-chip"
                                                                    onClick={() =>
                                                                        handleApplySuggestion(
                                                                            item
                                                                        )
                                                                    }
                                                                >
                                                                    {item.name}
                                                                    <span>
                                                                        {item.type ===
                                                                        "preset"
                                                                            ? "기본 종목"
                                                                            : "이전 기록"}
                                                                    </span>
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {detailMuscleOptions.length > 0 && (
                                                <div className="custom-muscle-box">
                                                    <span className="custom-muscle-label">
                                                        자극 부위 선택 (비워두면 운동명으로 자동 추정)
                                                    </span>
                                                    <div className="variant-chip-list">
                                                        {detailMuscleOptions.map(
                                                            (chip) => (
                                                                <button
                                                                    key={chip.id}
                                                                    type="button"
                                                                    className={`variant-chip ${
                                                                        customMuscleChips.includes(
                                                                            chip.id
                                                                        )
                                                                            ? "active"
                                                                            : ""
                                                                    }`}
                                                                    onClick={() =>
                                                                        handleToggleCustomMuscleChip(
                                                                            chip.id
                                                                        )
                                                                    }
                                                                >
                                                                    {chip.label}
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div
                                            className="exercise-scroll-list expanded"
                                            role="listbox"
                                            aria-label="추천 운동 목록"
                                        >
                                            {partExercises.map((ex) => {
                                                const isSelected =
                                                    baseName === ex.name;
                                                return (
                                                    <button
                                                        key={ex.name}
                                                        type="button"
                                                        className={`exercise-option-btn ${
                                                            isSelected
                                                                ? "selected"
                                                                : ""
                                                        }`}
                                                        onClick={() =>
                                                            handleSelectPresetExercise(
                                                                ex
                                                            )
                                                        }
                                                    >
                                                        <span className="exercise-option-title-wrap">
                                                            <span className="exercise-option-name">
                                                                {ex.name}
                                                            </span>
                                                            {ex.isPopular && (
                                                                <span className="popular-mini-tag">
                                                                    대표
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="exercise-option-sub">
                                                            {ex.subTarget}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {showWeightInputs && (
                            <>
                                {/* 상세 설정 */}
                                <div className="advanced-disclosure">
                                    <button
                                        type="button"
                                        className={`advanced-toggle-btn ${
                                            isAdvancedOpen ? "open" : ""
                                        }`}
                                        onClick={() =>
                                            setIsAdvancedOpen((prev) => !prev)
                                        }
                                        aria-expanded={isAdvancedOpen}
                                    >
                                        <div className="advanced-toggle-left">
                                            <span className="advanced-toggle-title">
                                                {hasVariantOptions
                                                    ? `상세 설정 (${selectedExercise.optionGroups
                                                          .map((g) => g.label)
                                                          .join(" · ")} · 체감 강도)`
                                                    : "상세 설정 (체감 강도)"}
                                            </span>
                                            <span className="advanced-toggle-summary">
                                                {advancedSummaryText}
                                            </span>
                                        </div>
                                        <span className="advanced-toggle-badge">
                                            {isAdvancedOpen ? "접기 ▴" : "변경 ▾"}
                                        </span>
                                    </button>

                                    {isAdvancedOpen && (
                                        <div className="advanced-panel">
                                            {hasVariantOptions && (
                                                <div className="variant-panel compact">
                                                    <div className="variant-preview-title">
                                                        적용 운동:{" "}
                                                        <strong>
                                                            {resolvedExercise?.name}
                                                        </strong>
                                                    </div>
                                                    {selectedExercise.optionGroups.map(
                                                        (group) => (
                                                            <div
                                                                key={group.id}
                                                                className="variant-row"
                                                            >
                                                                <span className="variant-label">
                                                                    {group.label}
                                                                </span>
                                                                <div className="variant-chip-list">
                                                                    {group.options.map(
                                                                        (opt) => (
                                                                            <button
                                                                                key={
                                                                                    opt.id
                                                                                }
                                                                                type="button"
                                                                                className={`variant-chip ${
                                                                                    variantOptions[
                                                                                        group
                                                                                            .id
                                                                                    ] ===
                                                                                    opt.id
                                                                                        ? "active"
                                                                                        : ""
                                                                                }`}
                                                                                onClick={() =>
                                                                                    handleChangeVariantOption(
                                                                                        group.id,
                                                                                        opt.id
                                                                                    )
                                                                                }
                                                                            >
                                                                                {
                                                                                    opt.label
                                                                                }
                                                                            </button>
                                                                        )
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            )}

                                            <div className="input-group">
                                                <label>
                                                    얼마나 힘들었나요? (자극도 · 달성도 반영)
                                                </label>
                                                <div className="rir-grid">
                                                    {RIR_LEVELS.map((level) => (
                                                        <button
                                                            key={level.id}
                                                            type="button"
                                                            className={`rir-chip ${
                                                                effortLevel ===
                                                                level.id
                                                                    ? "active"
                                                                    : ""
                                                            }`}
                                                            onClick={() =>
                                                                setEffortLevel(
                                                                    level.id
                                                                )
                                                            }
                                                        >
                                                            <strong>
                                                                {level.label}
                                                            </strong>
                                                            <span>
                                                                {level.sub}
                                                            </span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="input-group">
                                    <div className="weight-header-row">
                                        <label>무게 · 횟수</label>
                                        <button
                                            type="button"
                                            className={`bodyweight-toggle ${
                                                isBodyweight ? "active" : ""
                                            }`}
                                            onClick={handleToggleBodyweight}
                                        >
                                            {isBodyweight ? "✓ 맨몸" : "맨몸"}
                                        </button>
                                    </div>

                                    <span className="weight-hint">
                                        무게·횟수가 이전 세트와 같으면 비워두셔도 자동 유지됩니다.
                                    </span>

                                    {loadedHistoryDate && (
                                        <div className="history-prefill-bar">
                                            <span>
                                                최근 기록({loadedHistoryDate}) 자동 불러옴
                                            </span>
                                            <button
                                                type="button"
                                                className="history-reset-btn"
                                                onClick={handleResetToDefault}
                                            >
                                                기본값 초기화
                                            </button>
                                        </div>
                                    )}

                                    {isAssistedSelected && (
                                        <span className="weight-load-guide">
                                            💡 보조 머신: 내 체중({weightInfo.weightKg}kg) - 보조 무게 = 실제 부하로 자동 계산됩니다.
                                        </span>
                                    )}
                                    {isBilateralDbSelected && (
                                        <span className="weight-load-guide">
                                            💡 덤벨 한 짝 무게를 입력하세요. (총 볼륨은 양손 ×2로 자동 합산)
                                        </span>
                                    )}
                                    {isUnilateralDbSelected && (
                                        <span className="weight-load-guide">
                                            💡 덤벨 한 짝 무게를 입력하세요. (편측·교대 운동으로 ×1 기준 계산)
                                        </span>
                                    )}

                                    <div className="set-editor-box">
                                        <div className="set-editor-head">
                                            <span>세트</span>
                                            <span>
                                                {isAssistedSelected
                                                    ? "보조 무게 (kg)"
                                                    : "무게 (kg)"}
                                            </span>
                                            <span>횟수 (회)</span>
                                            <span />
                                        </div>

                                        <div className="set-rows-list">
                                            {setRows.map((row, idx) => (
                                                <div key={idx} className="set-row">
                                                    <span className="set-index-badge">
                                                        {idx + 1}세트
                                                    </span>
                                                    <input
                                                        type="number"
                                                        step="0.5"
                                                        min="0"
                                                        placeholder={
                                                            isBodyweight
                                                                ? "맨몸"
                                                                : rowHints[idx]
                                                                      .weight
                                                                  ? `${rowHints[idx].weight}`
                                                                  : "kg"
                                                        }
                                                        value={
                                                            isBodyweight
                                                                ? ""
                                                                : row.weight
                                                        }
                                                        disabled={isBodyweight}
                                                        onChange={(e) =>
                                                            handleChangeSetRow(
                                                                idx,
                                                                "weight",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        placeholder={
                                                            rowHints[idx]
                                                                .reps ||
                                                            String(
                                                                currentPreset.defaultReps
                                                            )
                                                        }
                                                        value={row.reps}
                                                        onChange={(e) =>
                                                            handleChangeSetRow(
                                                                idx,
                                                                "reps",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                    <button
                                                        type="button"
                                                        className="remove-set-btn"
                                                        onClick={() =>
                                                            handleRemoveSetRow(
                                                                idx
                                                            )
                                                        }
                                                        disabled={
                                                            setRows.length <= 1
                                                        }
                                                        aria-label={`${idx + 1}세트 삭제`}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            className="add-set-btn"
                                            onClick={handleAddSetRow}
                                        >
                                            + 세트 추가 ({setRows.length + 1}세트)
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </>
                )}
            </form>
        </BottomSheet>
    );
}

export default AddWorkoutSheet;
