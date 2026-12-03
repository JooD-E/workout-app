import { useState, useMemo } from "react";
import MuscleMap from "../components/MuscleMap";
import {
    WORKOUT_PARTS,
    EQUIPMENT_FILTERS,
    EQUIPMENT_LABELS,
    RECOMMEND_EXERCISES,
    getPartLabel,
    getPreviewMuscleIntensities,
    getSortedMuscleBreakdown,
    getPreferredViewForExercise
} from "../data/recommendData";
import {
    getDefaultVariantOptions,
    resolveExerciseVariant
} from "../data/exerciseVariants";
import {
    WORKOUT_ROUTINES,
    instantiateRoutineItems,
    resolveRoutineDraft,
    aggregateRoutineEmgRatio
} from "../data/workoutRoutines";

function RecommendTab({ onQuickRecord, onStartRoutine }) {
    const initialRoutine = WORKOUT_ROUTINES.chest[0];

    const [mode, setMode] = useState("routine"); // "routine" | "single"
    const [view, setView] = useState("front");
    const [selectedPart, setSelectedPart] = useState("chest");

    // 루틴 모드 상태
    const [selectedRoutine, setSelectedRoutine] = useState(initialRoutine);
    const [routineDraft, setRoutineDraft] = useState(() =>
        instantiateRoutineItems(initialRoutine)
    );
    const [editingItemUid, setEditingItemUid] = useState(null);
    const [isAddPickerOpen, setIsAddPickerOpen] = useState(false);

    // 개별 종목 모드 상태
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [previewBaseExercise, setPreviewBaseExercise] = useState(null);
    const [previewOptions, setPreviewOptions] = useState({});

    const partRoutines = WORKOUT_ROUTINES[selectedPart] || [];
    const allPartExercises = RECOMMEND_EXERCISES[selectedPart] || [];

    const filteredExercises = allPartExercises.filter((ex) => {
        if (selectedFilter === "all") return true;
        if (selectedFilter === "popular") return Boolean(ex.isPopular);
        if (Array.isArray(ex.supportedEquipments)) {
            return ex.supportedEquipments.includes(selectedFilter);
        }
        return ex.equipment === selectedFilter;
    });

    // 루틴 합산 근육맵 데이터
    const resolvedDraftItems = useMemo(
        () => resolveRoutineDraft(routineDraft),
        [routineDraft]
    );
    const routineAggregateExercise = useMemo(() => {
        if (resolvedDraftItems.length === 0) return null;
        return {
            name: selectedRoutine?.title || "커스텀 루틴",
            emgRatio: aggregateRoutineEmgRatio(resolvedDraftItems)
        };
    }, [resolvedDraftItems, selectedRoutine]);

    // 개별 종목 미리보기 데이터
    const resolvedSinglePreview = previewBaseExercise
        ? resolveExerciseVariant(previewBaseExercise, previewOptions)
        : null;

    const activePreviewObject =
        mode === "routine" ? routineAggregateExercise : resolvedSinglePreview;

    const previewBreakdown = activePreviewObject
        ? getSortedMuscleBreakdown(activePreviewObject)
        : [];

    const selectPartAndDefaultRoutine = (partId, nextView) => {
        setSelectedPart(partId);
        setSelectedFilter("all");
        setPreviewBaseExercise(null);
        setPreviewOptions({});
        setEditingItemUid(null);
        setIsAddPickerOpen(false);

        const routines = WORKOUT_ROUTINES[partId] || [];
        if (routines.length > 0) {
            setSelectedRoutine(routines[0]);
            setRoutineDraft(instantiateRoutineItems(routines[0]));
        } else {
            setSelectedRoutine(null);
            setRoutineDraft([]);
        }

        if (nextView) {
            setView(nextView);
        }
    };

    const handleChipClick = (part) => {
        selectPartAndDefaultRoutine(part.id, part.defaultView || "front");
    };

    const handleSelectMusclePart = (partId) => {
        const matched = WORKOUT_PARTS.find((p) => p.id === partId);
        selectPartAndDefaultRoutine(partId, matched?.defaultView);
    };

    const handleSelectRoutine = (routine) => {
        setSelectedRoutine(routine);
        setRoutineDraft(instantiateRoutineItems(routine));
        setEditingItemUid(null);
        setIsAddPickerOpen(false);

        const items = resolveRoutineDraft(instantiateRoutineItems(routine));
        const agg = { emgRatio: aggregateRoutineEmgRatio(items) };
        const preferred = getPreferredViewForExercise(agg);
        if (preferred) setView(preferred);
    };

    const handleRemoveRoutineItem = (uid) => {
        setRoutineDraft((prev) => prev.filter((item) => item.uid !== uid));
        if (editingItemUid === uid) setEditingItemUid(null);
    };

    const handleChangeRoutineItemOption = (uid, groupId, optionId) => {
        setRoutineDraft((prev) =>
            prev.map((item) =>
                item.uid === uid
                    ? {
                          ...item,
                          variantOptions: {
                              ...(item.variantOptions || {}),
                              [groupId]: optionId
                          }
                      }
                    : item
            )
        );
    };

    const handleAddExerciseToRoutine = (exercise) => {
        const defaults = getDefaultVariantOptions(exercise);
        setRoutineDraft((prev) => [
            ...prev,
            {
                uid: `custom_${exercise.name}_${Date.now()}`,
                part: selectedPart,
                baseName: exercise.name,
                variantOptions: defaults
            }
        ]);
        setIsAddPickerOpen(false);
    };

    const handleStartCurrentRoutine = () => {
        if (resolvedDraftItems.length === 0) {
            alert("루틴에 최소 1개 이상의 운동을 담아주세요.");
            return;
        }
        onStartRoutine({
            title: selectedRoutine?.title || `${getPartLabel(selectedPart)} 루틴`,
            part: selectedPart,
            items: resolvedDraftItems.map((item) => ({
                uid: item.uid,
                part: item.part,
                baseName: item.baseName,
                name: item.name,
                subTarget: item.subTarget,
                variantOptions: item.variantOptions,
                isBodyweight: item.isBodyweight
            }))
        });
    };

    const handlePreviewSingleExercise = (exercise) => {
        const defaults = getDefaultVariantOptions(exercise);
        setPreviewBaseExercise(exercise);
        setPreviewOptions(defaults);

        const resolved = resolveExerciseVariant(exercise, defaults);
        const preferredView = getPreferredViewForExercise(resolved);
        if (preferredView) {
            setView(preferredView);
        }
    };

    const handleChangeSingleOption = (groupId, optionId) => {
        setPreviewOptions((prev) => ({
            ...prev,
            [groupId]: optionId
        }));
    };

    return (
        <div className="recommend-page">
            <header className="app-header">
                <div className="header-top-row">
                    <div>
                        <span className="header-date">ROUTINE & MUSCLE</span>
                        <h1>운동 루틴 추천</h1>
                    </div>
                    <div className="mode-switch" role="tablist" aria-label="추천 보기 방식">
                        <button
                            type="button"
                            className={`mode-switch-btn ${mode === "routine" ? "active" : ""}`}
                            onClick={() => setMode("routine")}
                        >
                            추천 루틴
                        </button>
                        <button
                            type="button"
                            className={`mode-switch-btn ${mode === "single" ? "active" : ""}`}
                            onClick={() => setMode("single")}
                        >
                            개별 종목
                        </button>
                    </div>
                </div>
            </header>

            <section className="muscle-stage-card">
                <div className="stage-top-bar">
                    <span className="selected-part-pill">
                        {activePreviewObject ? (
                            <>
                                {mode === "routine" ? "루틴 자극: " : "미리보기: "}
                                <strong>{activePreviewObject.name}</strong>
                            </>
                        ) : (
                            <>
                                선택 부위: <strong>{getPartLabel(selectedPart)}</strong>
                            </>
                        )}
                    </span>

                    <div className="view-toggle" role="tablist" aria-label="전면 후면 전환">
                        <button
                            type="button"
                            className={`view-toggle-btn ${view === "front" ? "active" : ""}`}
                            onClick={() => setView("front")}
                        >
                            전면
                        </button>
                        <button
                            type="button"
                            className={`view-toggle-btn ${view === "back" ? "active" : ""}`}
                            onClick={() => setView("back")}
                        >
                            후면
                        </button>
                    </div>
                </div>

                {activePreviewObject && (
                    <div className="muscle-legend">
                        <span className="legend-item">
                            <span className="legend-dot lv1" /> 보조 (15~39%)
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot lv2" /> 협력 (40~79%)
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot lv3" /> 주동 (80~100%)
                        </span>
                    </div>
                )}

                <MuscleMap
                    view={view}
                    selectedPart={activePreviewObject ? null : selectedPart}
                    muscleIntensities={
                        activePreviewObject
                            ? getPreviewMuscleIntensities(activePreviewObject)
                            : {}
                    }
                    onSelectPart={handleSelectMusclePart}
                />

                {mode === "single" && resolvedSinglePreview && previewBaseExercise?.optionGroups?.length > 0 && (
                    <div className="variant-panel">
                        {previewBaseExercise.optionGroups.map((group) => (
                            <div key={group.id} className="variant-row">
                                <span className="variant-label">{group.label}</span>
                                <div className="variant-chip-list">
                                    {group.options.map((opt) => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            className={`variant-chip ${
                                                previewOptions[group.id] === opt.id ? "active" : ""
                                            }`}
                                            onClick={() => handleChangeSingleOption(group.id, opt.id)}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activePreviewObject ? (
                    <div className="muscle-ratio-panel">
                        {previewBreakdown.map((item) => (
                            <span key={item.key} className={`ratio-pill lv${item.level}`}>
                                <span className={`legend-dot lv${item.level}`} />
                                {item.label} <strong>{item.pct}%</strong>
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="stage-guide">
                        아래 운동을 누르면 주동근과 협력근의 활성화 비율(%)을 실시간 확인할 수 있습니다.
                    </p>
                )}

                <div className="recommend-chip-row">
                    {WORKOUT_PARTS.map((part) => (
                        <button
                            key={part.id}
                            type="button"
                            className={`mini-chip ${selectedPart === part.id ? "active" : ""}`}
                            onClick={() => handleChipClick(part)}
                        >
                            {part.label}
                        </button>
                    ))}
                </div>
            </section>

            {/* ===== 모드 1: 부위별 세부 루틴 추천 & 커스텀 편집 ===== */}
            {mode === "routine" && (
                <section className="recommend-list-section">
                    <div className="section-title-row">
                        <h2>{getPartLabel(selectedPart)} 세부 타겟 루틴</h2>
                        <span className="count-badge">{partRoutines.length}개 루틴</span>
                    </div>

                    <div className="routine-selector-grid">
                        {partRoutines.map((routine) => {
                            const isActive = selectedRoutine?.id === routine.id;
                            return (
                                <button
                                    key={routine.id}
                                    type="button"
                                    className={`routine-select-card ${isActive ? "active" : ""}`}
                                    onClick={() => handleSelectRoutine(routine)}
                                >
                                    <div className="routine-select-top">
                                        <span className="routine-badge">{routine.badge}</span>
                                        <span className="routine-count">
                                            {routine.items.length}종목
                                        </span>
                                    </div>
                                    <strong>{routine.title}</strong>
                                    <p>{routine.focus}</p>
                                </button>
                            );
                        })}
                    </div>

                    {selectedRoutine && (
                        <div className="routine-builder-card">
                            <div className="routine-builder-head">
                                <div>
                                    <h3>{selectedRoutine.title}</h3>
                                    <span>
                                        종목을 빼거나 추가하고 기구·그립을 바꿀 수 있습니다.
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="routine-reset-btn"
                                    onClick={() => handleSelectRoutine(selectedRoutine)}
                                >
                                    초기화
                                </button>
                            </div>

                            {resolvedDraftItems.length === 0 ? (
                                <p className="empty-text">
                                    담긴 운동이 없습니다. 아래 + 종목 추가로 운동을 넣어보세요.
                                </p>
                            ) : (
                                <ul className="routine-item-list">
                                    {resolvedDraftItems.map((item, idx) => {
                                        const hasOptions =
                                            item.baseExercise?.optionGroups?.length > 0;
                                        const isEditing = editingItemUid === item.uid;

                                        return (
                                            <li key={item.uid} className="routine-item-row">
                                                <div className="routine-item-main">
                                                    <span className="routine-order">{idx + 1}</span>
                                                    <div className="routine-item-info">
                                                        <strong>{item.name}</strong>
                                                        <span>{item.subTarget}</span>
                                                    </div>
                                                    <div className="routine-item-actions">
                                                        {hasOptions && (
                                                            <button
                                                                type="button"
                                                                className={`routine-opt-btn ${
                                                                    isEditing ? "active" : ""
                                                                }`}
                                                                onClick={() =>
                                                                    setEditingItemUid(
                                                                        isEditing ? null : item.uid
                                                                    )
                                                                }
                                                            >
                                                                옵션
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className="remove-set-btn"
                                                            onClick={() =>
                                                                handleRemoveRoutineItem(item.uid)
                                                            }
                                                            aria-label={`${item.name} 제거`}
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                </div>

                                                {isEditing && hasOptions && (
                                                    <div className="variant-panel compact routine-inline-opts">
                                                        {item.baseExercise.optionGroups.map(
                                                            (group) => (
                                                                <div
                                                                    key={group.id}
                                                                    className="variant-row"
                                                                >
                                                                    <span className="variant-label">
                                                                        {group.label}
                                                                    </span>
                                                                    <div className="variant-chip-list">
                                                                        {group.options.map((opt) => (
                                                                            <button
                                                                                key={opt.id}
                                                                                type="button"
                                                                                className={`variant-chip ${
                                                                                    item
                                                                                        .variantOptions[
                                                                                        group.id
                                                                                    ] === opt.id
                                                                                        ? "active"
                                                                                        : ""
                                                                                }`}
                                                                                onClick={() =>
                                                                                    handleChangeRoutineItemOption(
                                                                                        item.uid,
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
                                                            )
                                                        )}
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}

                            <button
                                type="button"
                                className="add-set-btn"
                                onClick={() => setIsAddPickerOpen((prev) => !prev)}
                            >
                                {isAddPickerOpen
                                    ? "닫기"
                                    : `+ ${getPartLabel(selectedPart)} 종목 추가하기`}
                            </button>

                            {isAddPickerOpen && (
                                <div className="routine-add-picker">
                                    {allPartExercises.map((ex) => (
                                        <button
                                            key={ex.name}
                                            type="button"
                                            className="routine-add-option"
                                            onClick={() => handleAddExerciseToRoutine(ex)}
                                        >
                                            <span>{ex.name}</span>
                                            <strong>+ 추가</strong>
                                        </button>
                                    ))}
                                </div>
                            )}

                            <button
                                type="button"
                                className="submit-btn"
                                onClick={handleStartCurrentRoutine}
                            >
                                이 루틴으로 오늘 운동 시작 ({resolvedDraftItems.length}종목)
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* ===== 모드 2: 개별 종목 탐색 ===== */}
            {mode === "single" && (
                <section className="recommend-list-section">
                    <div className="section-title-row">
                        <h2>{getPartLabel(selectedPart)} 개별 종목</h2>
                        <span className="count-badge">{filteredExercises.length}종목</span>
                    </div>

                    <div className="filter-chip-row">
                        {EQUIPMENT_FILTERS.map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                className={`filter-chip ${selectedFilter === f.id ? "active" : ""}`}
                                onClick={() => setSelectedFilter(f.id)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {filteredExercises.length === 0 ? (
                        <div className="empty-box">
                            <p>해당 조건의 운동이 없습니다.</p>
                            <span>다른 장비 필터를 선택해 보세요.</span>
                        </div>
                    ) : (
                        <ul className="recommend-list">
                            {filteredExercises.map((exercise) => {
                                const isPreviewing =
                                    previewBaseExercise?.name === exercise.name;
                                const displayEx = isPreviewing
                                    ? resolvedSinglePreview
                                    : exercise;
                                const hasOptions =
                                    Array.isArray(exercise.optionGroups) &&
                                    exercise.optionGroups.length > 0;

                                return (
                                    <li
                                        key={exercise.name}
                                        className={`recommend-card ${
                                            isPreviewing ? "previewing" : ""
                                        }`}
                                        onClick={() => handlePreviewSingleExercise(exercise)}
                                    >
                                        <div className="recommend-card-top">
                                            <div className="recommend-title-wrap">
                                                <strong>{displayEx.name}</strong>
                                                <div className="recommend-tags">
                                                    <span className="sub-target-tag">
                                                        {displayEx.subTarget}
                                                    </span>
                                                    {displayEx.equipment && (
                                                        <span className="bw-tag">
                                                            {EQUIPMENT_LABELS[displayEx.equipment] ||
                                                                displayEx.equipment}
                                                        </span>
                                                    )}
                                                    {hasOptions && (
                                                        <span className="option-badge">
                                                            옵션 선택
                                                        </span>
                                                    )}
                                                    {exercise.isPopular && (
                                                        <span className="popular-tag">인기</span>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                className="quick-record-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const opts = isPreviewing
                                                        ? previewOptions
                                                        : getDefaultVariantOptions(exercise);
                                                    const resolved = resolveExerciseVariant(
                                                        exercise,
                                                        opts
                                                    );
                                                    onQuickRecord({
                                                        part: selectedPart,
                                                        baseName: exercise.name,
                                                        name: resolved.name,
                                                        variantOptions: opts,
                                                        isBodyweight: resolved.isBodyweight
                                                    });
                                                }}
                                            >
                                                바로 기록
                                            </button>
                                        </div>
                                        <p className="recommend-tip">{displayEx.tip}</p>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            )}
        </div>
    );
}

export default RecommendTab;