import { useState, useMemo } from "react";
import {
    getPartLabel,
    formatWorkoutDetail,
    getRirConfig
} from "../data/recommendData";
import {
    calcRecordVolume,
    getPrRecordIds,
    calcDailyGoalScore
} from "../utils/workoutAnalytics";
import { GOAL_PRESETS } from "../data/goalGuides";
import { calcDailyCalorieSummary } from "../utils/calories";
import GrowthChartCard from "../components/GrowthChartCard";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const PART_ORDER = ["chest", "back", "legs", "shoulders", "arms", "core", "cardio"];

function getPartOrderIndex(part) {
    const idx = PART_ORDER.indexOf(part);
    return idx === -1 ? 99 : idx;
}

function formatDateKey(year, monthIndex, day) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
}

function HistoryTab({
    today,
    records,
    goalProfile,
    onRequestDelete,
    onEdit,
    onAddForDate,
    onGoToGoalTab
}) {
    const [viewMode, setViewMode] = useState("calendar");
    const [selectedDate, setSelectedDate] = useState(today);
    const [currentMonth, setCurrentMonth] = useState(() => {
        const [y, m] = today.split("-").map(Number);
        return new Date(y, m - 1, 1);
    });

    const bodyWeightKg = Number(goalProfile?.weightKg) || 70;
    const prIds = useMemo(
        () => getPrRecordIds(records, bodyWeightKg),
        [records, bodyWeightKg]
    );

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarCells = [
        ...Array(firstDayOfWeek).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ];

    const workoutDateSet = new Set(records.map((item) => item.date));

    const hasGoalProfile = Boolean(goalProfile?.goalType);
    const currentPreset = hasGoalProfile
        ? GOAL_PRESETS[goalProfile.goalType] || GOAL_PRESETS.leanmass
        : null;
    const dailyTargetSets = hasGoalProfile
        ? goalProfile.dailyTargetSets || currentPreset?.defaultDailySets || 0
        : 0;
    const weeklyTargetDays = goalProfile?.weeklyTargetDays || 0;

    // 날짜별 종합 달성도 맵 (캘린더 점 2단계 구분용: 80% 이상 달성)
    const dailyGoalScoreMap = useMemo(() => {
        if (!hasGoalProfile || dailyTargetSets <= 0) return {};
        const grouped = {};
        records.forEach((item) => {
            if (!item.date) return;
            if (!grouped[item.date]) grouped[item.date] = [];
            grouped[item.date].push(item);
        });
        const result = {};
        Object.entries(grouped).forEach(([dateKey, list]) => {
            const cals = calcDailyCalorieSummary(list, goalProfile);
            const score = calcDailyGoalScore({
                targetRecords: list,
                allRecords: records,
                goalProfile,
                dailyTargetSets,
                totalKcal: cals.totalKcal,
                targetDate: dateKey,
                bodyWeightKg
            });
            result[dateKey] = score ? score.totalScore : 0;
        });
        return result;
    }, [records, hasGoalProfile, dailyTargetSets, goalProfile, bodyWeightKg]);

    const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const monthlyWorkoutDays = [...workoutDateSet].filter((dateStr) =>
        dateStr.startsWith(monthPrefix)
    ).length;
    const monthlyTargetDays =
        weeklyTargetDays > 0
            ? Math.min(
                  daysInMonth,
                  Math.max(1, Math.round(weeklyTargetDays * (daysInMonth / 7)))
              )
            : 0;
    const monthlyProgress =
        monthlyTargetDays > 0
            ? Math.min(100, Math.round((monthlyWorkoutDays / monthlyTargetDays) * 100))
            : 0;

    const selectedRecords = records.filter(
        (item) => item.date === selectedDate
    );
    const selectedVolume = selectedRecords.reduce(
        (sum, item) => sum + calcRecordVolume(item, bodyWeightKg),
        0
    );
    const selectedSets = selectedRecords.reduce(
        (sum, item) =>
            item.category === "cardio" ? sum : sum + Number(item.sets || 0),
        0
    );
    const selectedCalories = calcDailyCalorieSummary(
        selectedRecords,
        goalProfile
    );
    const selectedGoalScore = useMemo(
        () =>
            calcDailyGoalScore({
                targetRecords: selectedRecords,
                allRecords: records,
                goalProfile,
                dailyTargetSets,
                totalKcal: selectedCalories.totalKcal,
                targetDate: selectedDate,
                bodyWeightKg
            }),
        [
            selectedRecords,
            records,
            goalProfile,
            dailyTargetSets,
            selectedCalories.totalKcal,
            selectedDate,
            bodyWeightKg
        ]
    );
    const selectedGoalProgress = selectedGoalScore
        ? selectedGoalScore.totalScore
        : 0;
    const groupedSelectedRecords = useMemo(() => {
        const map = {};
        selectedRecords.forEach((item) => {
            const p = item.part || (item.category === "cardio" ? "cardio" : "etc");
            if (!map[p]) map[p] = [];
            map[p].push(item);
        });
        return Object.entries(map).sort(
            ([a], [b]) => getPartOrderIndex(a) - getPartOrderIndex(b)
        );
    }, [selectedRecords]);

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(year, month + 1, 1));
    };

    const weekLabels = ["월", "화", "수", "목", "금", "토", "일"];
    const recordDateSet = new Set(records.map((item) => item.date));

    const [ty, tm, td] = today.split("-").map(Number);
    const todayDateObj = new Date(ty, tm - 1, td);
    const dayOfWeek = todayDateObj.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const weekDays = weekLabels.map((label, idx) => {
        const d = new Date(ty, tm - 1, td + diffToMonday + idx);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        const dateStr = `${yyyy}-${mm}-${dd}`;
        return {
            label,
            dateStr,
            hasWorkout: recordDateSet.has(dateStr),
            isToday: dateStr === today
        };
    });

    const weeklyDoneDays = weekDays.filter((d) => d.hasWorkout).length;
    const weeklyProgress =
        weeklyTargetDays > 0
            ? Math.min(100, Math.round((weeklyDoneDays / weeklyTargetDays) * 100))
            : 0;

    return (
        <div className="history-page">
            <header className="app-header">
                <div className="header-top-row">
                    <div>
                        <span className="header-date">WORKOUT LOG</span>
                        <h1>운동 히스토리</h1>
                    </div>
                    <div className="mode-switch" role="tablist" aria-label="기록 보기 전환">
                        <button
                            type="button"
                            className={`mode-switch-btn ${viewMode === "calendar" ? "active" : ""}`}
                            onClick={() => setViewMode("calendar")}
                        >
                            캘린더
                        </button>
                        <button
                            type="button"
                            className={`mode-switch-btn ${viewMode === "growth" ? "active" : ""}`}
                            onClick={() => setViewMode("growth")}
                        >
                            성장 그래프
                        </button>
                    </div>
                </div>
            </header>

            {viewMode === "growth" ? (
                <GrowthChartCard records={records} bodyWeightKg={bodyWeightKg} />
            ) : (
                <>
                    <section className="weekly-card">
                        <div className="progress-header">
                            <span className="weekly-title">이번 주 운동 달성도</span>
                            {goalProfile ? (
                                <strong>
                                    {weeklyDoneDays} / {weeklyTargetDays}회 ({weeklyProgress}%)
                                </strong>
                            ) : (
                                <strong>이번 주 {weeklyDoneDays}일 운동</strong>
                            )}
                        </div>

                        <div className="week-day-row">
                            {weekDays.map((day) => (
                                <div
                                    key={day.dateStr}
                                    className={`week-day-chip ${day.hasWorkout ? "done" : ""} ${day.isToday ? "is-today" : ""}`}
                                >
                                    <span>{day.label}</span>
                                    <div className="week-day-dot" />
                                </div>
                            ))}
                        </div>

                        {goalProfile ? (
                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${weeklyProgress}%` }}
                                />
                            </div>
                        ) : (
                            <div className="goal-empty-banner">
                                <p>주간 목표 횟수를 설정하면 달성률을 계산해 드립니다.</p>
                                <button
                                    type="button"
                                    className="go-goal-btn"
                                    onClick={onGoToGoalTab}
                                >
                                    주간 목표 설정하기 →
                                </button>
                            </div>
                        )}
                    </section>

                    <section className="calendar-card">
                        <div className="calendar-header">
                            <button
                                type="button"
                                className="month-nav-btn"
                                onClick={handlePrevMonth}
                                aria-label="이전 달"
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M15 18l-6-6 6-6" />
                                </svg>
                            </button>

                            <div className="calendar-title-group">
                                <h2>
                                    {year}년 {month + 1}월
                                </h2>
                                <span className="month-count-text">
                                    {monthlyTargetDays > 0
                                        ? `${month + 1}월 목표 ${monthlyWorkoutDays} / ${monthlyTargetDays}일 (${monthlyProgress}%)`
                                        : `${month + 1}월 ${monthlyWorkoutDays}일 운동`}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="month-nav-btn"
                                onClick={handleNextMonth}
                                aria-label="다음 달"
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </button>
                        </div>

                        {monthlyTargetDays > 0 && (
                            <div className="month-progress-wrap">
                                <div className="progress-track month-progress-track">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${monthlyProgress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="calendar-weekdays">
                            {WEEKDAYS.map((dayName) => (
                                <span key={dayName}>{dayName}</span>
                            ))}
                        </div>

                        <div className="calendar-grid">
                            {calendarCells.map((day, index) => {
                                if (!day) {
                                    return (
                                        <div
                                            key={`empty-${index}`}
                                            className="calendar-cell empty"
                                        />
                                    );
                                }

                                const dateKey = formatDateKey(year, month, day);
                                const hasWorkout = workoutDateSet.has(dateKey);
                                const isGoalMet =
                                    hasGoalProfile &&
                                    dailyTargetSets > 0 &&
                                    (dailyGoalScoreMap[dateKey] || 0) >= 80;
                                const isSelected = dateKey === selectedDate;
                                const isToday = dateKey === today;

                                return (
                                    <button
                                        key={dateKey}
                                        type="button"
                                        className={`calendar-cell ${
                                            isSelected ? "selected" : ""
                                        } ${isToday ? "today" : ""}`}
                                        onClick={() => setSelectedDate(dateKey)}
                                    >
                                        <span className="day-number">{day}</span>
                                        <span
                                            className={`workout-dot ${
                                                hasWorkout ? "visible" : ""
                                            } ${isGoalMet ? "goal-met" : ""}`}
                                        />
                                    </button>
                                );
                            })}
                        </div>

                        {hasGoalProfile && dailyTargetSets > 0 && (
                            <div className="calendar-dot-legend">
                                <span className="calendar-legend-item">
                                    <span className="workout-dot visible" /> 운동 기록
                                </span>
                                <span className="calendar-legend-item">
                                    <span className="workout-dot visible goal-met" /> 일일 목표 달성
                                </span>
                            </div>
                        )}
                    </section>

                    <section className="history-detail-section">
                        <div className="section-title-row">
                            <div className="history-section-title-group">
                                <h2>{selectedDate}</h2>
                                <span className="history-date-count">
                                    · {selectedRecords.length}종목
                                </span>
                            </div>
                            <button
                                type="button"
                                className="add-date-btn"
                                onClick={() => onAddForDate(selectedDate)}
                            >
                                + 기록 추가
                            </button>
                        </div>

                        {selectedRecords.length === 0 ? (
                            <div className="empty-box">
                                <p>이 날은 저장된 운동 기록이 없습니다.</p>
                                <span>달력에서 점이 찍힌 날짜를 눌러 확인해 보세요.</span>
                            </div>
                        ) : (
                            <>
                                <div className="day-summary-bar">
                                    <div className="day-kpi-grid">
                                        <div className="day-kpi-box">
                                            <span className="day-kpi-label">총 볼륨</span>
                                            <strong className="day-kpi-value">
                                                {selectedVolume.toLocaleString()}
                                                <small>kg</small>
                                            </strong>
                                        </div>
                                        <div className="day-kpi-box">
                                            <span className="day-kpi-label">총 세트</span>
                                            <strong className="day-kpi-value">
                                                {selectedSets}
                                                <small>세트</small>
                                            </strong>
                                        </div>
                                        <div className="day-kpi-box">
                                            <span className="day-kpi-label">소비 칼로리</span>
                                            <strong className="day-kpi-value">
                                                {selectedCalories.totalKcal > 0
                                                    ? selectedCalories.totalKcal.toLocaleString()
                                                    : "-"}
                                                {selectedCalories.totalKcal > 0 && (
                                                    <small>kcal</small>
                                                )}
                                            </strong>
                                        </div>
                                    </div>

                                    {hasGoalProfile && selectedGoalScore && (
                                        <div className="day-goal-progress">
                                            <div className="day-goal-progress-head">
                                                <span>일일 종합 달성도</span>
                                                <strong>{selectedGoalProgress}%</strong>
                                            </div>
                                            <div className="progress-track day-progress-track">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${selectedGoalProgress}%` }}
                                                />
                                            </div>
                                            <div className="goal-score-chips">
                                                <span className="goal-score-chip">
                                                    볼륨{" "}
                                                    <strong>{selectedGoalScore.volumeScore}</strong>
                                                    /40
                                                </span>
                                                <span className="goal-score-chip">
                                                    강도(PR){" "}
                                                    <strong>{selectedGoalScore.intensityScore}</strong>
                                                    /40
                                                </span>
                                                <span className="goal-score-chip">
                                                    {selectedGoalScore.bonusLabel}{" "}
                                                    <strong>{selectedGoalScore.bonusScore}</strong>
                                                    /20
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="history-group-list">
                                    {groupedSelectedRecords.map(([partId, items]) => (
                                        <div key={partId} className="history-part-group">
                                            <div className="history-part-group-head">
                                                <span className="history-part-group-title">
                                                    {getPartLabel(partId)}
                                                </span>
                                                <span className="history-part-group-count">
                                                    {items.length}
                                                </span>
                                                <span className="history-part-group-line" />
                                            </div>

                                            <ul className="record-list">
                                                {items.map((item) => {
                                                    const rirCfg = getRirConfig(item.effortLevel);
                                                    const itemVolume =
                                                        item.category === "cardio"
                                                            ? 0
                                                            : calcRecordVolume(item, bodyWeightKg);
                                                    const hasEffortBadge =
                                                        item.category !== "cardio" &&
                                                        item.effortLevel &&
                                                        item.effortLevel !== "hard";
                                                    const isPr = prIds.has(item.id);

                                                    return (
                                                        <li
                                                            key={item.id}
                                                            className="record-item history-record-card"
                                                        >
                                                            <div className="history-card-top">
                                                                <div className="history-card-badges">
                                                                    {isPr && (
                                                                        <span className="pr-badge">
                                                                            🏆 PR
                                                                        </span>
                                                                    )}
                                                                    {hasEffortBadge && (
                                                                        <span
                                                                            className={`effort-badge ${item.effortLevel}`}
                                                                        >
                                                                            {rirCfg.shortLabel}
                                                                        </span>
                                                                    )}
                                                                    {item.category === "cardio" && (
                                                                        <span className="part-badge cardio-badge">
                                                                            유산소
                                                                        </span>
                                                                    )}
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
                                                                        onClick={() =>
                                                                            onRequestDelete(item)
                                                                        }
                                                                    >
                                                                        삭제
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <strong className="record-name history-card-name">
                                                                {item.name}
                                                            </strong>

                                                            <div className="history-card-bottom">
                                                                <span className="record-detail">
                                                                    {formatWorkoutDetail(item)}
                                                                </span>
                                                                {itemVolume > 0 && (
                                                                    <span className="history-card-volume">
                                                                        볼륨{" "}
                                                                        {itemVolume.toLocaleString()}
                                                                        kg
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default HistoryTab;
