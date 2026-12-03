import { useState } from "react";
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

function RecommendTab({ onQuickRecord }) {
    const [view, setView] = useState("front");
    const [selectedPart, setSelectedPart] = useState(null);
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [previewBaseExercise, setPreviewBaseExercise] = useState(null);
    const [previewOptions, setPreviewOptions] = useState({});

    const allPartExercises = selectedPart
        ? RECOMMEND_EXERCISES[selectedPart] || []
        : [];

    const filteredExercises = allPartExercises.filter((ex) => {
        if (selectedFilter === "all") return true;
        if (selectedFilter === "popular") return Boolean(ex.isPopular);
        if (Array.isArray(ex.supportedEquipments)) {
            return ex.supportedEquipments.includes(selectedFilter);
        }
        return ex.equipment === selectedFilter;
    });

    const resolvedPreview = previewBaseExercise
        ? resolveExerciseVariant(previewBaseExercise, previewOptions)
        : null;

    const previewBreakdown = resolvedPreview
        ? getSortedMuscleBreakdown(resolvedPreview)
        : [];

    const handleChipClick = (part) => {
        setSelectedPart(part.id);
        setSelectedFilter("all");
        setPreviewBaseExercise(null);
        setPreviewOptions({});
        setView(part.defaultView || "front");
    };

    const handleSelectMusclePart = (partId) => {
        setSelectedPart(partId);
        setSelectedFilter("all");
        setPreviewBaseExercise(null);
        setPreviewOptions({});
    };

    const handlePreviewExercise = (exercise) => {
        const defaults = getDefaultVariantOptions(exercise);
        setPreviewBaseExercise(exercise);
        setPreviewOptions(defaults);

        const resolved = resolveExerciseVariant(exercise, defaults);
        const preferredView = getPreferredViewForExercise(resolved);
        if (preferredView) {
            setView(preferredView);
        }
    };

    const handleChangePreviewOption = (groupId, optionId) => {
        setPreviewOptions((prev) => ({
            ...prev,
            [groupId]: optionId
        }));
    };

    return (
        <div className="recommend-page">
            <header className="app-header">
                <span className="header-date">TARGET MUSCLE</span>
                <h1>근육별 운동 추천</h1>
            </header>

            <section className="muscle-stage-card">
                <div className="stage-top-bar">
                    <span className="selected-part-pill">
                        {resolvedPreview ? (
                            <>
                                미리보기: <strong>{resolvedPreview.name}</strong>
                            </>
                        ) : selectedPart ? (
                            <>
                                선택 부위: <strong>{getPartLabel(selectedPart)}</strong>
                            </>
                        ) : (
                            <>부위를 선택해 주세요</>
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

                {resolvedPreview && (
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
                    selectedPart={resolvedPreview ? null : selectedPart}
                    muscleIntensities={
                        resolvedPreview
                            ? getPreviewMuscleIntensities(resolvedPreview)
                            : {}
                    }
                    onSelectPart={handleSelectMusclePart}
                />

                {resolvedPreview ? (
                    <>
                        {previewBaseExercise?.optionGroups?.length > 0 && (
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
                                                        handleChangePreviewOption(group.id, opt.id)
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

                        <div className="muscle-ratio-panel">
                            {previewBreakdown.map((item) => (
                                <span
                                    key={item.key}
                                    className={`ratio-pill lv${item.level}`}
                                >
                                    <span className={`legend-dot lv${item.level}`} />
                                    {item.label} <strong>{item.pct}%</strong>
                                </span>
                            ))}
                        </div>
                    </>
                ) : (
                    <p className="stage-guide">
                        {selectedPart
                            ? "아래 추천 운동을 누르면 각도·그립별 주동근/협력근 활성화 비율(%)을 실시간 확인할 수 있습니다."
                            : "인체도의 근육이나 아래 부위 버튼을 눌러 추천 운동을 확인하세요."}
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

            <section className="recommend-list-section">
                <div className="section-title-row">
                    <h2>
                        {selectedPart
                            ? `${getPartLabel(selectedPart)} 추천 운동`
                            : "추천 운동"}
                    </h2>
                    {selectedPart && (
                        <span className="count-badge">{filteredExercises.length}종목</span>
                    )}
                </div>

                {!selectedPart ? (
                    <div className="empty-box">
                        <p>선택된 부위가 없습니다.</p>
                        <span>위에서 운동할 부위를 먼저 선택해 주세요.</span>
                    </div>
                ) : (
                    <>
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
                                        ? resolvedPreview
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
                                            onClick={() => handlePreviewExercise(exercise)}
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
                                                                {EQUIPMENT_LABELS[
                                                                    displayEx.equipment
                                                                ] || displayEx.equipment}
                                                            </span>
                                                        )}
                                                        {hasOptions && (
                                                            <span className="option-badge">
                                                                옵션 선택
                                                            </span>
                                                        )}
                                                        {exercise.isPopular && (
                                                            <span className="popular-tag">
                                                                인기
                                                            </span>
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
                    </>
                )}
            </section>
        </div>
    );
}

export default RecommendTab;