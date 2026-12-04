import { useState, useMemo } from "react";
import MuscleMap from "../components/MuscleMap";
import BottomSheet from "../components/BottomSheet";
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

function RecommendTab({
    savedRoutines = [],
    onQuickRecord,
    onStartRoutine,
    onSaveRoutine,
    onRequestDeleteRoutine,
    onNotify
}) {
    const initialRoutine = WORKOUT_ROUTINES.chest[0];

    const [mode, setMode] = useState("routine");
    const [view, setView] = useState("front");
    const [selectedPart, setSelectedPart] = useState("chest");

    const [selectedRoutine, setSelectedRoutine] = useState(initialRoutine);
    const [routineDraft, setRoutineDraft] = useState(() =>
        instantiateRoutineItems(initialRoutine)
    );
    const [isRoutineSheetOpen, setIsRoutineSheetOpen] = useState(false);
    const [editingItemUid, setEditingItemUid] = useState(null);
    const [isAddPickerOpen, setIsAddPickerOpen] = useState(false);
    const [addPickerPart, setAddPickerPart] = useState("chest");

    const [isSaveBoxOpen, setIsSaveBoxOpen] = useState(false);
    const [saveTitle, setSaveTitle] = useState("");
    const [isSavingRoutine, setIsSavingRoutine] = useState(false);

    const [selectedFilter, setSelectedFilter] = useState("all");
    const [previewBaseExercise, setPreviewBaseExercise] = useState(null);
    const [previewOptions, setPreviewOptions] = useState({});

    const partRoutines = WORKOUT_ROUTINES[selectedPart] || [];
    const allPartExercises = RECOMMEND_EXERCISES[selectedPart] || [];
    const addPickerExercises = RECOMMEND_EXERCISES[addPickerPart] || [];

    const filteredExercises = allPartExercises.filter((ex) => {
        if (selectedFilter === "all") return true;
        if (selectedFilter === "popular") return Boolean(ex.isPopular);
        if (Array.isArray(ex.supportedEquipments)) {
            return ex.supportedEquipments.includes(selectedFilter);
        }
        return ex.equipment === selectedFilter;
    });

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
        setAddPickerPart(partId);
        setSelectedFilter("all");
        setPreviewBaseExercise(null);
        setPreviewOptions({});
        setEditingItemUid(null);
        setIsAddPickerOpen(false);
        setIsSaveBoxOpen(false);
        setIsRoutineSheetOpen(false);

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

    const handleSelectRoutine = (routine, isSaved = false) => {
        if (
            selectedRoutine?.id === routine.id &&
            Boolean(selectedRoutine?.isSaved) === isSaved
        ) {
            setAddPickerPart(routine.part || selectedPart);
            setIsSaveBoxOpen(false);
            setIsRoutineSheetOpen(true);
            return;
        }

        const nextRoutine = { ...routine, isSaved };
        const nextItems = instantiateRoutineItems(nextRoutine);
        setSelectedRoutine(nextRoutine);
        setRoutineDraft(nextItems);
        setAddPickerPart(routine.part || selectedPart);
        setEditingItemUid(null);
        setIsAddPickerOpen(false);
        setIsSaveBoxOpen(false);

        const resolved = resolveRoutineDraft(nextItems);
        const agg = { emgRatio: aggregateRoutineEmgRatio(resolved) };
        const preferred = getPreferredViewForExercise(agg);
        if (preferred) setView(preferred);
    };

    const handleResetRoutineDraft = () => {
        if (!selectedRoutine) return;
        setRoutineDraft(instantiateRoutineItems(selectedRoutine));
        setEditingItemUid(null);
        setIsAddPickerOpen(false);
    };

    const handleMoveRoutineItem = (index, direction) => {
        setRoutineDraft((prev) => {
            const targetIdx = index + direction;
            if (targetIdx < 0 || targetIdx >= prev.length) return prev;
            const next = [...prev];
            const [moved] = next.splice(index, 1);
            next.splice(targetIdx, 0, moved);
            return next;
        });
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
                part: addPickerPart,
                baseName: exercise.name,
                variantOptions: defaults
            }
        ]);
        setIsAddPickerOpen(false);
    };

    const handleOpenSaveBox = () => {
        if (resolvedDraftItems.length === 0) {
            onNotify?.("저장할 운동을 최소 1개 이상 담아주세요.");
            return;
        }
        setSaveTitle(selectedRoutine?.title || `${getPartLabel(selectedPart)} 내 루틴`);
        setIsSaveBoxOpen((prev) => !prev);
    };

    const handleConfirmSaveRoutine = async (asNew = false) => {
        if (!saveTitle.trim()) {
            onNotify?.("루틴 이름을 입력해 주세요.");
            return;
        }
        if (resolvedDraftItems.length === 0) {
            onNotify?.("최소 1개 이상의 운동을 담아주세요.");
            return;
        }

        setIsSavingRoutine(true);
        const saved = await onSaveRoutine?.({
            id: !asNew && selectedRoutine?.isSaved ? selectedRoutine.id : undefined,
            title: saveTitle.trim(),
            part: resolvedDraftItems[0]?.part || selectedPart,
            items: resolvedDraftItems.map((item) => ({
                part: item.part,
                baseName: item.baseName,
                name: item.name,
                subTarget: item.subTarget,
                variantOptions: item.variantOptions,
                isBodyweight: item.isBodyweight
            }))
        });
        setIsSavingRoutine(false);

        if (saved) {
            setSelectedRoutine(saved);
            setIsSaveBoxOpen(false);
        }
    };

    const handleClickDeleteSavedRoutine = (e, routine) => {
        e.stopPropagation();
        onRequestDeleteRoutine?.(routine, () => {
            if (selectedRoutine?.isSaved && selectedRoutine?.id === routine.id) {
                const fallback = partRoutines[0] || null;
                setSelectedRoutine(fallback);
                setRoutineDraft(fallback ? instantiateRoutineItems(fallback) : []);
                setIsRoutineSheetOpen(false);
            }
        });
    };

    const handleStartCurrentRoutine = () => {
        if (resolvedDraftItems.length === 0) {
            onNotify?.("루틴에 최소 1개 이상의 운동을 담아주세요.");
            return;
        }
        setIsRoutineSheetOpen(false);
        setIsSaveBoxOpen(false);
        onStartRoutine({
            title: selectedRoutine?.title || `${getPartLabel(selectedPart)} 루틴`,
            part: resolvedDraftItems[0]?.part || selectedPart,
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
        <div
            className={`recommend-page ${
                mode === "routine" && selectedRoutine ? "has-floating-bar" : ""
            }`}
        >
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

                {mode === "single" &&
                    resolvedSinglePreview &&
                    previewBaseExercise?.optionGroups?.length > 0 && (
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
                                                    previewOptions[group.id] === opt.id
                                                        ? "active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleChangeSingleOption(group.id, opt.id)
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

            {mode === "routine" && (
                <>
                    {savedRoutines.length > 0 && (
                        <section className="recommend-list-section saved-routines-section">
                            <div className="section-title-row">
                                <h2>내 저장 루틴</h2>
                                <span className="count-badge">{savedRoutines.length}개</span>
                            </div>

                            <div className="routine-selector-grid">
                                {savedRoutines.map((routine) => {
                                    const isActive =
                                        selectedRoutine?.isSaved &&
                                        selectedRoutine?.id === routine.id;
                                    const partLabels = [
                                        ...new Set(
                                            (routine.items || []).map((it) =>
                                                getPartLabel(it.part)
                                            )
                                        )
                                    ].join(" · ");

                                    return (
                                        <div
                                            key={routine.id}
                                            className={`routine-select-card saved-card ${
                                                isActive ? "active" : ""
                                            }`}
                                            onClick={() => handleSelectRoutine(routine, true)}
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" || e.key === " ") {
                                                    handleSelectRoutine(routine, true);
                                                }
                                            }}
                                        >
                                            <div className="routine-select-top">
                                                <span className="routine-badge saved-badge">
                                                    ★ 내 루틴
                                                </span>
                                                <button
                                                    type="button"
                                                    className="saved-delete-btn"
                                                    onClick={(e) =>
                                                        handleClickDeleteSavedRoutine(e, routine)
                                                    }
                                                    aria-label={`${routine.title} 삭제`}
                                                >
                                                    삭제
                                                </button>
                                            </div>
                                            <strong>{routine.title}</strong>
                                            <p>
                                                {partLabels || getPartLabel(routine.part)} ·{" "}
                                                {isActive
                                                    ? resolvedDraftItems.length
                                                    : routine.items?.length || 0}
                                                종목
                                            </p>
                                            {isActive && (
                                                <span className="routine-card-cta">
                                                    편집 · 시작하기 →
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    <section className="recommend-list-section">
                        <div className="section-title-row">
                            <h2>{getPartLabel(selectedPart)} 세부 타겟 루틴</h2>
                            <span className="count-badge">{partRoutines.length}개 루틴</span>
                        </div>

                        <div className="routine-selector-grid">
                            {partRoutines.map((routine) => {
                                const isActive =
                                    !selectedRoutine?.isSaved &&
                                    selectedRoutine?.id === routine.id;
                                return (
                                    <button
                                        key={routine.id}
                                        type="button"
                                        className={`routine-select-card ${
                                            isActive ? "active" : ""
                                        }`}
                                        onClick={() => handleSelectRoutine(routine, false)}
                                    >
                                        <div className="routine-select-top">
                                            <span className="routine-badge">{routine.badge}</span>
                                            <span className="routine-count">
                                                {isActive
                                                    ? `${resolvedDraftItems.length}종목`
                                                    : `${routine.items.length}종목`}
                                            </span>
                                        </div>
                                        <strong>{routine.title}</strong>
                                        <p>{routine.focus}</p>
                                        {isActive && (
                                            <span className="routine-card-cta">
                                                구성 편집 · 시작하기 →
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                </>
            )}

            {mode === "routine" && selectedRoutine && !isRoutineSheetOpen && (
                <div
                    key={`${selectedRoutine.isSaved ? "saved" : "preset"}_${selectedRoutine.id}`}
                    className="routine-floating-bar"
                    onClick={() => {
                        setAddPickerPart(selectedRoutine.part || selectedPart);
                        setIsSaveBoxOpen(false);
                        setIsRoutineSheetOpen(true);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            setAddPickerPart(selectedRoutine.part || selectedPart);
                            setIsSaveBoxOpen(false);
                            setIsRoutineSheetOpen(true);
                        }
                    }}
                >
                    <div className="floating-bar-info">
                        <span className="floating-bar-sub">
                            {selectedRoutine.isSaved ? "★ 내 루틴" : getPartLabel(selectedPart)} ·{" "}
                            {resolvedDraftItems.length}종목 구성
                        </span>
                        <strong>{selectedRoutine.title}</strong>
                    </div>
                    <span className="floating-bar-cta">편집 · 시작 ▲</span>
                </div>
            )}

            <BottomSheet
                isOpen={isRoutineSheetOpen}
                onClose={() => {
                    setIsRoutineSheetOpen(false);
                    setIsSaveBoxOpen(false);
                }}
                title={selectedRoutine?.title || "루틴 편집"}
                subtitle={
                    selectedRoutine?.isSaved
                        ? "저장된 내 루틴을 수정하거나 오늘 운동으로 시작하세요."
                        : selectedRoutine?.focus
                }
                footer={
                    <div className="sheet-footer-actions">
                        <button
                            type="button"
                            className="secondary-sheet-btn"
                            onClick={handleOpenSaveBox}
                        >
                            {isSaveBoxOpen
                                ? "저장 닫기"
                                : selectedRoutine?.isSaved
                                  ? "변경 저장"
                                  : "내 루틴 저장"}
                        </button>
                        <button
                            type="button"
                            className="submit-btn"
                            onClick={handleStartCurrentRoutine}
                        >
                            운동 시작 ({resolvedDraftItems.length})
                        </button>
                    </div>
                }
            >
                <div className="routine-sheet-content">
                    {isSaveBoxOpen && (
                        <div className="save-routine-box">
                            <label htmlFor="save-routine-title">저장할 루틴 이름</label>
                            <input
                                id="save-routine-title"
                                type="text"
                                placeholder="예: 가슴+삼두 A루틴"
                                value={saveTitle}
                                onChange={(e) => setSaveTitle(e.target.value)}
                                autoFocus
                            />
                            <div className="save-routine-actions">
                                {selectedRoutine?.isSaved ? (
                                    <>
                                        <button
                                            type="button"
                                            className="save-routine-sub-btn"
                                            disabled={isSavingRoutine}
                                            onClick={() => handleConfirmSaveRoutine(true)}
                                        >
                                            새 루틴으로 저장
                                        </button>
                                        <button
                                            type="button"
                                            className="save-routine-confirm-btn"
                                            disabled={isSavingRoutine}
                                            onClick={() => handleConfirmSaveRoutine(false)}
                                        >
                                            {isSavingRoutine ? "저장 중..." : "현재 루틴 덮어쓰기"}
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        className="save-routine-confirm-btn"
                                        disabled={isSavingRoutine}
                                        onClick={() => handleConfirmSaveRoutine(true)}
                                    >
                                        {isSavingRoutine ? "저장 중..." : "내 루틴으로 저장"}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {previewBreakdown.length > 0 && (
                        <div className="sheet-muscle-summary">
                            {previewBreakdown.slice(0, 5).map((item) => (
                                <span key={item.key} className={`ratio-pill lv${item.level}`}>
                                    <span className={`legend-dot lv${item.level}`} />
                                    {item.label} <strong>{item.pct}%</strong>
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="routine-builder-head">
                        <div>
                            <h3>담긴 운동 ({resolvedDraftItems.length}종목)</h3>
                            <span>순서 변경 · 기구/그립 교체 · 종목 추가가 가능합니다.</span>
                        </div>
                        <button
                            type="button"
                            className="routine-reset-btn"
                            onClick={handleResetRoutineDraft}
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
                                            <div className="routine-order-controls">
                                                <button
                                                    type="button"
                                                    className="order-move-btn"
                                                    disabled={idx === 0}
                                                    onClick={() => handleMoveRoutineItem(idx, -1)}
                                                    aria-label="위로 이동"
                                                >
                                                    ▲
                                                </button>
                                                <button
                                                    type="button"
                                                    className="order-move-btn"
                                                    disabled={idx === resolvedDraftItems.length - 1}
                                                    onClick={() => handleMoveRoutineItem(idx, 1)}
                                                    aria-label="아래로 이동"
                                                >
                                                    ▼
                                                </button>
                                            </div>
                                            <div className="routine-item-info">
                                                <strong>{item.name}</strong>
                                                <span>
                                                    {getPartLabel(item.part)} · {item.subTarget}
                                                </span>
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
                                                {item.baseExercise.optionGroups.map((group) => (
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
                                                                        item.variantOptions[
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
                                                ))}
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
                        {isAddPickerOpen ? "닫기" : "+ 종목 추가하기 (다른 부위 혼합 가능)"}
                    </button>

                    {isAddPickerOpen && (
                        <div className="routine-add-picker">
                            <div className="picker-part-chips">
                                {WORKOUT_PARTS.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        className={`variant-chip ${
                                            addPickerPart === p.id ? "active" : ""
                                        }`}
                                        onClick={() => setAddPickerPart(p.id)}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                            {addPickerExercises.map((ex) => (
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
                </div>
            </BottomSheet>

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
