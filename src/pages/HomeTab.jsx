import { GOAL_PRESETS, DEFAULT_GOAL_PROFILE } from "../data/goalGuides";
import MuscleMap from "../components/MuscleMap";
import {
    getPartLabel,
    formatWorkoutDetail,
    calculateDailyMuscleIntensities
} from "../data/recommendData";
import {
    WORKOUT_ROUTINES,
    instantiateRoutineItems,
    resolveRoutineDraft
} from "../data/workoutRoutines";

const QUICK_STARTERS = [
    { label: "가슴 전체", part: "chest", routineId: "chest-all" },
    { label: "등 전체", part: "back", routineId: "back-all" },
    { label: "하체 전체", part: "legs", routineId: "legs-all" }
];

function HomeTab({
    today,
    records,
    todayRecords,
    goals,
    goalProfile,
    todaySets,
    todayPlan,
    onRequestDelete,
    onEdit,
    onQuickRecord,
    onStartRoutine,
    onRemovePlanItem,
    onClearPlan,
    onGoToGoalTab,
    onGoToRecommendTab
}) {
    const activeProfile = goalProfile || DEFAULT_GOAL_PROFILE;
    const currentPreset =
        GOAL_PRESETS[activeProfile.goalType] || GOAL_PRESETS.leanmass;
    const dailyTargetSets =
        activeProfile.dailyTargetSets || currentPreset.defaultDailySets;

    const todayActiveParts = [
        ...new Set(todayRecords.map((item) => item.part).filter(Boolean))
    ];

    const todayMuscleIntensities = calculateDailyMuscleIntensities(
        todayRecords,
        records,
        goals
    );

    const todayExerciseCount = new Set(todayRecords.map((item) => item.name)).size;
    const todayProgress =
        dailyTargetSets > 0
            ? Math.min(100, Math.round((todaySets / dailyTargetSets) * 100))
            : 0;

    const completedNames = new Set(
        todayRecords.map((r) => r.name?.trim().toLowerCase())
    );

    const planItems = todayPlan?.items || [];
    const planDoneCount = planItems.filter((item) =>
        completedNames.has(item.name?.trim().toLowerCase())
    ).length;

    const handleQuickStartPreset = (starter) => {
        const routine = (WORKOUT_ROUTINES[starter.part] || []).find(
            (r) => r.id === starter.routineId
        );
        if (!routine) return;
        const resolved = resolveRoutineDraft(instantiateRoutineItems(routine));
        onStartRoutine({
            title: routine.title,
            part: starter.part,
            items: resolved.map((item) => ({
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

    return (
        <>
            <header className="app-header">
                <div className="header-top-row">
                    <div>
                        <span className="header-date">{today}</span>
                        <h1>오늘의 운동</h1>
                    </div>
                    <button
                        type="button"
                        className="goal-mode-pill"
                        onClick={onGoToGoalTab}
                    >
                        {currentPreset.label} 모드 ▾
                    </button>
                </div>
            </header>

            <section className="today-summary-card">
                <div className="today-summary-top">
                    <div>
                        <span className="summary-label">오늘 운동 요약</span>
                        <div className="today-summary-stats">
                            <strong>{todayExerciseCount}종목</strong>
                            <span>·</span>
                            <strong>{todaySets}세트</strong>
                        </div>
                    </div>
                    <span className="today-progress-pct">{todayProgress}%</span>
                </div>

                <div className="today-progress-area">
                    <div className="progress-header">
                        <span>오늘의 달성도</span>
                        <strong>
                            {todaySets} / {dailyTargetSets}세트
                        </strong>
                    </div>
                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{ width: `${todayProgress}%` }}
                        />
                    </div>
                </div>
            </section>

            <section className="muscle-dashboard-card">
                <div className="dashboard-card-header">
                    <h2>근육 활성도</h2>
                    <div className="active-part-tags">
                        {todayActiveParts.length === 0 ? (
                            <span className="idle-tag">아직 기록 없음</span>
                        ) : (
                            todayActiveParts.map((partId) => (
                                <span key={partId} className="part-badge">
                                    {getPartLabel(partId)}
                                </span>
                            ))
                        )}
                    </div>
                </div>

                <div className="muscle-legend">
                    <span className="legend-item">
                        <span className="legend-dot lv1" /> 저강도 (&lt;60%)
                    </span>
                    <span className="legend-item">
                        <span className="legend-dot lv2" /> 중강도 (60~79%)
                    </span>
                    <span className="legend-item">
                        <span className="legend-dot lv3" /> 고강도 (80%+)
                    </span>
                </div>

                <div className="mini-muscle-grid">
                    <div className="mini-muscle-box">
                        <MuscleMap
                            view="front"
                            muscleIntensities={todayMuscleIntensities}
                        />
                        <span className="mini-muscle-label">전면</span>
                    </div>
                    <div className="mini-muscle-box">
                        <MuscleMap
                            view="back"
                            muscleIntensities={todayMuscleIntensities}
                        />
                        <span className="mini-muscle-label">후면</span>
                    </div>
                </div>
            </section>

            {/* 진행 중인 루틴 체크리스트 */}
            {planItems.length > 0 && (
                <section className="active-plan-card">
                    <div className="active-plan-head">
                        <div>
                            <span className="plan-kicker">오늘 진행 중인 루틴</span>
                            <h2>
                                {todayPlan.title}{" "}
                                <span className="plan-progress-badge">
                                    {planDoneCount}/{planItems.length}
                                </span>
                            </h2>
                        </div>
                        <button
                            type="button"
                            className="routine-reset-btn"
                            onClick={onClearPlan}
                        >
                            루틴 종료
                        </button>
                    </div>

                    <ul className="plan-checklist">
                        {planItems.map((item) => {
                            const isDone = completedNames.has(
                                item.name?.trim().toLowerCase()
                            );
                            return (
                                <li
                                    key={item.uid}
                                    className={`plan-check-item ${isDone ? "done" : ""}`}
                                >
                                    <div className="plan-item-info">
                                        <strong>
                                            {isDone ? "✓ " : ""}
                                            {item.name}
                                        </strong>
                                        <span>{item.subTarget}</span>
                                    </div>
                                    <div className="plan-item-actions">
                                        <button
                                            type="button"
                                            className={`plan-record-btn ${isDone ? "done" : ""}`}
                                            onClick={() =>
                                                onQuickRecord({
                                                    part: item.part,
                                                    baseName: item.baseName,
                                                    name: item.name,
                                                    variantOptions: item.variantOptions,
                                                    isBodyweight: item.isBodyweight
                                                })
                                            }
                                        >
                                            {isDone ? "추가 기록" : "기록하기"}
                                        </button>
                                        <button
                                            type="button"
                                            className="remove-set-btn"
                                            onClick={() => onRemovePlanItem(item.uid)}
                                            aria-label={`${item.name} 건너뛰기`}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            <section className="record-section">
                <div className="section-title-row">
                    <h2>오늘 운동 목록</h2>
                    <span className="count-badge">{todayRecords.length}개</span>
                </div>

                {todayRecords.length === 0 ? (
                    <div className="empty-box">
                        <p>오늘 기록된 운동이 없습니다.</p>
                        <span>
                            아래 기본 루틴으로 바로 시작하거나 + 버튼으로 기록하세요.
                        </span>

                        {planItems.length === 0 && (
                            <div className="quick-starter-row">
                                {QUICK_STARTERS.map((starter) => (
                                    <button
                                        key={starter.routineId}
                                        type="button"
                                        className="quick-starter-chip"
                                        onClick={() => handleQuickStartPreset(starter)}
                                    >
                                        {starter.label} 시작
                                    </button>
                                ))}
                            </div>
                        )}

                        <button
                            type="button"
                            className="empty-cta-btn"
                            onClick={onGoToRecommendTab}
                        >
                            세부 루틴 더 보기 →
                        </button>
                    </div>
                ) : (
                    <ul className="record-list">
                        {todayRecords.map((item) => (
                            <li key={item.id} className="record-item">
                                <div className="record-info">
                                    <div className="record-meta">
                                        <span className="part-badge">
                                            {getPartLabel(item.part)}
                                        </span>
                                        <span className="record-date">
                                            {item.date}
                                        </span>
                                    </div>
                                    <strong className="record-name">
                                        {item.name}
                                    </strong>
                                    <span className="record-detail">
                                        {formatWorkoutDetail(item)}
                                    </span>
                                </div>
                                <div className="record-actions">
                                    <button
                                        type="button"
                                        className="edit-btn"
                                        onClick={() => onEdit(item)}
                                    >
                                        수정
                                    </button>
                                    <button
                                        type="button"
                                        className="delete-btn"
                                        onClick={() => onRequestDelete(item)}
                                    >
                                        삭제
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}

export default HomeTab;