import { useState, useEffect } from "react";
import { WORKOUT_PARTS, RECOMMEND_EXERCISES } from "../data/recommendData";
import { GOAL_PRESETS, DEFAULT_GOAL_PROFILE } from "../data/goalGuides";
import {
    getDefaultVariantOptions,
    resolveExerciseVariant
} from "../data/exerciseVariants";

function buildDefaultSetRows(preset) {
    const count = preset?.defaultSets || 4;
    const defaultReps = String(preset?.defaultReps || 10);
    return Array.from({ length: count }, (_, idx) => ({
        weight: "",
        reps: idx === 0 ? defaultReps : ""
    }));
}

function findLatestRecordByName(exerciseName, records = []) {
    if (!exerciseName || !Array.isArray(records) || records.length === 0) {
        return null;
    }
    const target = exerciseName.trim().toLowerCase();
    return (
        records.find((r) => r.name?.trim().toLowerCase() === target) || null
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
    prefill,
    editingRecord,
    targetDate,
    records = [],
    goalProfile
}) {
    const activeProfile = goalProfile || DEFAULT_GOAL_PROFILE;
    const currentPreset =
        GOAL_PRESETS[activeProfile.goalType] || GOAL_PRESETS.leanmass;

    const [part, setPart] = useState("chest");
    const [baseName, setBaseName] = useState("");
    const [customName, setCustomName] = useState("");
    const [isCustomName, setIsCustomName] = useState(false);
    const [variantOptions, setVariantOptions] = useState({});
    const [isBodyweight, setIsBodyweight] = useState(false);
    const [setRows, setSetRows] = useState(() =>
        buildDefaultSetRows(currentPreset)
    );
    const [loadedHistoryDate, setLoadedHistoryDate] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const partExercises = RECOMMEND_EXERCISES[part] || [];
    const selectedExercise = !isCustomName
        ? partExercises.find((ex) => ex.name === baseName) || null
        : null;
    const resolvedExercise = selectedExercise
        ? resolveExerciseVariant(selectedExercise, variantOptions)
        : null;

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
            const targetPart = editingRecord.part || "chest";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const lookupBase = editingRecord.baseName || editingRecord.name || "";
            const matchedEx = list.find((ex) => ex.name === lookupBase);

            setPart(targetPart);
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
        } else if (prefill) {
            const targetPart = prefill.part || "chest";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const lookupBase = prefill.baseName || prefill.name || "";
            const matchedEx = list.find((ex) => ex.name === lookupBase);

            setPart(targetPart);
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
            } else {
                const bw = Boolean(prefill.isBodyweight);
                setIsCustomName(Boolean(prefill.name));
                setBaseName("");
                setCustomName(prefill.name || "");
                setVariantOptions({});
                setIsBodyweight(bw);
                applySmartSetRows(prefill.name, bw);
            }
        } else {
            setPart("chest");
            setBaseName("");
            setCustomName("");
            setIsCustomName(false);
            setVariantOptions({});
            setIsBodyweight(false);
            setSetRows(buildDefaultSetRows(currentPreset));
            setLoadedHistoryDate(null);
        }
    }, [isOpen, prefill, editingRecord]);

    if (!isOpen) return null;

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
        if (!isCustomName) {
            setBaseName("");
            setVariantOptions({});
            setLoadedHistoryDate(null);
        }
    };

    const handleSelectPresetExercise = (exercise) => {
        const defaults = getDefaultVariantOptions(exercise);
        const resolved = resolveExerciseVariant(exercise, defaults);
        const bw = Boolean(resolved.isBodyweight);

        setIsCustomName(false);
        setBaseName(exercise.name);
        setVariantOptions(defaults);
        setIsBodyweight(bw);

        if (!editingRecord) {
            applySmartSetRows(resolved.name, bw);
        } else if (bw) {
            setSetRows((prev) => prev.map((row) => ({ ...row, weight: "" })));
        }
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
        setVariantOptions({});
        setLoadedHistoryDate(null);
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

        const finalName = isCustomName
            ? customName.trim()
            : resolvedExercise?.name || "";

        if (!finalName) {
            alert("운동 이름을 선택하거나 입력해 주세요.");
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
            alert("1세트 횟수를 입력해 주세요.");
            return;
        }

        const bestSet = resolvedSets.reduce((best, cur) => {
            if (cur.weight > 0 && best.weight <= 0) return cur;
            if (cur.weight <= 0 && best.weight > 0) return best;
            const bestScore =
                best.weight > 0 ? best.weight * (1 + best.reps / 30) : best.reps;
            const curScore =
                cur.weight > 0 ? cur.weight * (1 + cur.reps / 30) : cur.reps;
            return curScore > bestScore ? cur : best;
        }, resolvedSets[0]);

        setIsSaving(true);
        const isSuccess = await onSave({
            part,
            name: finalName,
            baseName: isCustomName ? null : selectedExercise?.name || null,
            variantOptions:
                !isCustomName && selectedExercise?.optionGroups?.length
                    ? variantOptions
                    : null,
            customEmgRatio: !isCustomName
                ? resolvedExercise?.emgRatio || null
                : null,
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

    return (
        <div className="sheet-backdrop" onClick={onClose}>
            <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
                <div className="sheet-handle" />
                <div className="sheet-header">
                    <h2>
                        {editingRecord
                            ? "운동 기록 수정"
                            : targetDate
                              ? `${targetDate} 기록 추가`
                              : "운동 기록 추가"}
                    </h2>
                    <button
                        type="button"
                        className="icon-close-btn"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ✕
                    </button>
                </div>

                <form className="workout-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>타겟 부위</label>
                        <div className="part-chip-group">
                            {WORKOUT_PARTS.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`part-chip ${part === item.id ? "active" : ""}`}
                                    onClick={() => handleSelectPart(item.id)}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="exercise-picker-header">
                            <label htmlFor="exercise-name">운동 이름</label>
                            <button
                                type="button"
                                className={`custom-input-btn ${isCustomName ? "active" : ""}`}
                                onClick={handleEnableCustomInput}
                            >
                                ✎ 직접입력
                            </button>
                        </div>

                        {isCustomName ? (
                            <input
                                id="exercise-name"
                                type="text"
                                placeholder="운동 이름을 직접 입력하세요"
                                value={customName}
                                onChange={(e) => setCustomName(e.target.value)}
                                autoFocus
                            />
                        ) : (
                            <div
                                className="exercise-scroll-list"
                                role="listbox"
                                aria-label="추천 운동 목록"
                            >
                                {partExercises.map((ex) => {
                                    const isSelected = baseName === ex.name;
                                    return (
                                        <button
                                            key={ex.name}
                                            type="button"
                                            className={`exercise-option-btn ${isSelected ? "selected" : ""}`}
                                            onClick={() =>
                                                handleSelectPresetExercise(ex)
                                            }
                                        >
                                            <span className="exercise-option-name">
                                                {ex.name}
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

                    {!isCustomName && selectedExercise?.optionGroups?.length > 0 && (
                        <div className="variant-panel compact">
                            <div className="variant-preview-title">
                                선택 운동: <strong>{resolvedExercise?.name}</strong>
                            </div>
                            {selectedExercise.optionGroups.map((group) => (
                                <div key={group.id} className="variant-row">
                                    <span className="variant-label">
                                        {group.label}
                                    </span>
                                    <div className="variant-chip-list">
                                        {group.options.map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                className={`variant-chip ${
                                                    variantOptions[group.id] ===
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
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="weight-header-row">
                        <span className="weight-hint">
                            무게·횟수가 이전 세트와 같으면 비워두셔도 자동 유지됩니다.
                        </span>
                        <button
                            type="button"
                            className={`bodyweight-toggle ${isBodyweight ? "active" : ""}`}
                            onClick={handleToggleBodyweight}
                        >
                            {isBodyweight ? "✓ 맨몸" : "맨몸"}
                        </button>
                    </div>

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

                    <div className="set-editor-box">
                        <div className="set-editor-head">
                            <span>세트</span>
                            <span>무게 (kg)</span>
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
                                                : rowHints[idx].weight
                                                  ? `${rowHints[idx].weight}`
                                                  : "kg"
                                        }
                                        value={isBodyweight ? "" : row.weight}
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
                                            rowHints[idx].reps ||
                                            String(currentPreset.defaultReps)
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
                                        onClick={() => handleRemoveSetRow(idx)}
                                        disabled={setRows.length <= 1}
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

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={isSaving}
                    >
                        {isSaving
                            ? "저장 중..."
                            : editingRecord
                              ? "수정 완료"
                              : "기록 저장하기"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AddWorkoutSheet;