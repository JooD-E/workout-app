import { GOAL_PRESETS } from "../data/goalGuides";
import MuscleMap from "../components/MuscleMap";
import {
    getPartLabel,
    formatWorkoutDetail,
    calculateDailyMuscleIntensities
} from "../data/recommendData";

function HomeTab({
    today,
    records,
    todayRecords,
    goals,
    goalProfile,
    todayVolume,
    todaySets,
    onRequestDelete,
    onEdit,
    onOpenGoalModal,
    onGoToGoalTab
}) {
    const todayActiveParts = [
        ...new Set(todayRecords.map((item) => item.part).filter(Boolean))
    ];

    // ACSM %1RM + sEMG 활성화 비율 기반 오늘 자극 강도 계산
    const todayMuscleIntensities = calculateDailyMuscleIntensities(
        todayRecords,
        records,
        goals
    );

    const currentPreset = goalProfile ? GOAL_PRESETS[goalProfile.goalType] : null;
    const dailyTargetSets = goalProfile?.dailyTargetSets || 0;
    const todayExerciseCount = new Set(todayRecords.map((item) => item.name)).size;
    const todayProgress =
        dailyTargetSets > 0
            ? Math.min(100, Math.round((todaySets / dailyTargetSets) * 100))
            : 0;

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
                        className="goal-open-btn"
                        onClick={onOpenGoalModal}
                    >
                        1RM 목표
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

                    <button
                        type="button"
                        className="goal-mode-pill"
                        onClick={onGoToGoalTab}
                    >
                        {currentPreset ? `${currentPreset.label} 모드` : "목표 미설정"}
                    </button>
                </div>

                {goalProfile ? (
                    <div className="today-progress-area">
                        <div className="progress-header">
                            <span>오늘의 달성도</span>
                            <strong>
                                {todayProgress}% ({todaySets} / {dailyTargetSets}세트)
                            </strong>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${todayProgress}%` }}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="goal-empty-banner">
                        <p>운동 목표를 설정하면 오늘의 달성도가 표시됩니다.</p>
                        <button
                            type="button"
                            className="go-goal-btn"
                            onClick={onGoToGoalTab}
                        >
                            목표 설정하기 →
                        </button>
                    </div>
                )}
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

                {/* ACSM %1RM 기준 3단계 범례 */}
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

            <section className="record-section">
                <div className="section-title-row">
                    <h2>오늘 운동 목록</h2>
                    <span className="count-badge">{todayRecords.length}개</span>
                </div>

                {todayRecords.length === 0 ? (
                    <div className="empty-box">
                        <p>오늘 기록된 운동이 없습니다.</p>
                        <span>오른쪽 아래 + 버튼을 눌러 시작해 보세요.</span>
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
