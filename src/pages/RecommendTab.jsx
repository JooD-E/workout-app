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

function RecommendTab({ onQuickRecord }) {
    const [view, setView] = useState("front");
    const [selectedPart, setSelectedPart] = useState(null);
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [previewExercise, setPreviewExercise] = useState(null);

    const allPartExercises = selectedPart
        ? RECOMMEND_EXERCISES[selectedPart] || []
        : [];
    const filteredExercises = allPartExercises.filter((ex) => {
        if (selectedFilter === "all") return true;
        if (selectedFilter === "popular") return Boolean(ex.isPopular);
        return ex.equipment === selectedFilter;
    });

    const previewBreakdown = previewExercise
        ? getSortedMuscleBreakdown(previewExercise)
        : [];

    const handleChipClick = (part) => {
        setSelectedPart(part.id);
        setSelectedFilter("all");
        setPreviewExercise(null);
        setView(part.defaultView || "front");
    };

    const handleSelectMusclePart = (partId) => {
        setSelectedPart(partId);
        setSelectedFilter("all");
        setPreviewExercise(null);
    };

    const handlePreviewExercise = (exercise) => {
        setPreviewExercise(exercise);
        const preferredView = getPreferredViewForExercise(exercise);
        if (preferredView) {
            setView(preferredView);
        }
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
                        {previewExercise ? (
                            <>
                                미리보기: <strong>{previewExercise.name}</strong>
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

                {previewExercise && (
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
                    selectedPart={previewExercise ? null : selectedPart}
                    muscleIntensities={
                        previewExercise
                            ? getPreviewMuscleIntensities(previewExercise)
                            : {}
                    }
                    onSelectPart={handleSelectMusclePart}
                />

                {previewExercise ? (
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
                ) : (
                    <p className="stage-guide">
                        {selectedPart
                            ? "아래 추천 운동을 누르면 주동근과 협력근의 활성화 비율(%)을 색으로 확인할 수 있습니다."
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
                                {filteredExercises.map((exercise) => (
                                    <li
                                        key={exercise.name}
                                        className={`recommend-card ${
                                            previewExercise?.name === exercise.name
                                                ? "previewing"
                                                : ""
                                        }`}
                                        onClick={() => handlePreviewExercise(exercise)}
                                    >
                                        <div className="recommend-card-top">
                                            <div className="recommend-title-wrap">
                                                <strong>{exercise.name}</strong>
                                                <div className="recommend-tags">
                                                    <span className="sub-target-tag">
                                                        {exercise.subTarget}
                                                    </span>
                                                    {exercise.equipment && (
                                                        <span className="bw-tag">
                                                            {EQUIPMENT_LABELS[exercise.equipment] ||
                                                                exercise.equipment}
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
                                                    onQuickRecord({
                                                        part: selectedPart,
                                                        name: exercise.name,
                                                        isBodyweight: exercise.isBodyweight
                                                    });
                                                }}
                                            >
                                                바로 기록
                                            </button>
                                        </div>
                                        <p className="recommend-tip">{exercise.tip}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}

export default RecommendTab;
