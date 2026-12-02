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
    todayVolume,
    todaySets,
    onRequestDelete,
    onOpenGoalModal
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

            <section className="summary-grid">
                <div className="summary-card">
                    <span className="summary-label">오늘 든 무게</span>
                    <strong className="summary-value">
                        {todayVolume.toLocaleString()} <small>kg</small>
                    </strong>
                </div>
                <div className="summary-card">
                    <span className="summary-label">완료 세트</span>
                    <strong className="summary-value">
                        {todaySets} <small>세트</small>
                    </strong>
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
                    <h2>운동 목록</h2>
                    <span className="count-badge">{records.length}개</span>
                </div>

                {records.length === 0 ? (
                    <div className="empty-box">
                        <p>아직 기록된 운동이 없습니다.</p>
                        <span>오른쪽 아래 + 버튼을 눌러 시작해 보세요.</span>
                    </div>
                ) : (
                    <ul className="record-list">
                        {records.map((item) => (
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
                                <button
                                    type="button"
                                    className="delete-btn"
                                    onClick={() => onRequestDelete(item)}
                                >
                                    삭제
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}

export default HomeTab;
