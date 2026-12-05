import { useMemo } from "react";
import { GOAL_PRESETS, DEFAULT_GOAL_PROFILE } from "../data/goalGuides";
import MuscleMap from "../components/MuscleMap";
import {
    getPartLabel,
    formatWorkoutDetail,
    calculateDailyMuscleIntensities,
    getRirConfig
} from "../data/recommendData";
import {
    WORKOUT_ROUTINES,
    instantiateRoutineItems,
    resolveRoutineDraft
} from "../data/workoutRoutines";
import {
    getPrRecordIds,
    calcEffectiveSets,
    calcRecordVolume,
    calcDailyGoalScore
} from "../utils/workoutAnalytics";
import { normalizeExerciseKey } from "../utils/textMatcher";
import { calcDailyCalorieSummary } from "../utils/calories";

const QUICK_STARTERS = [
    { label: "가슴 전체", part: "chest", routineId: "chest-all" },
    { label: "등 전체", part: "back", routineId: "back-all" },
    { label: "하체 전체", part: "legs", routineId: "legs-all" }
];

const MAJOR_SUGGEST_PARTS = ["chest", "back", "legs", "shoulders"];
const PART_ORDER = ["chest", "back", "legs", "shoulders", "arms", "core", "cardio"];

function getPartOrderIndex(part) {
    const idx = PART_ORDER.indexOf(part);
    return idx === -1 ? 99 : idx;
}

function parseDateMs(dateStr = "") {
    const [y, m, d] = String(dateStr).split("-").map(Number);
    if (!y || !m || !d) return 0;
    return new Date(y, m - 1, d).getTime();
}

function buildStartSuggestion(records = [], today = "") {
    const pastRecords = records.filter((r) => r.date && r.date < today);
    if (pastRecords.length === 0) {
        return {
            badge: "첫 시작",
            text: "처음이시라면 아래에서 부위 하나만 골라 가볍게 시작해 보세요."
        };
    }

    let latestDate = "";
    pastRecords.forEach((r) => {
        if (r.date > latestDate) latestDate = r.date;
    });

    const latestParts = [
        ...new Set(
            pastRecords
                .filter((r) => r.date === latestDate && r.part)
                .map((r) => r.part)
        )
    ];

    const diffDays = Math.round(
        (parseDateMs(today) - parseDateMs(latestDate)) / 86400000
    );
    const dayLabel =
        diffDays === 1
            ? "어제"
            : diffDays === 2
              ? "그저께"
              : diffDays > 2 && diffDays <= 6
                ? `${diffDays}일 전`
                : "최근";

    const doneLabels = latestParts
        .slice(0, 2)
        .map((p) => getPartLabel(p))
        .join("·");

    const restedParts = MAJOR_SUGGEST_PARTS.filter(
        (p) => !latestParts.includes(p)
    ).slice(0, 2);

    const restedLabels =
        restedParts.length >= 2
            ? `${getPartLabel(restedParts[0])}이나 ${getPartLabel(restedParts[1])}`
            : restedParts.length === 1
              ? getPartLabel(restedParts[0])
              : "가벼운 전신";

    if (!doneLabels) {
        return {
            badge: "오늘 추천",
            text: `오늘은 ${restedLabels} 운동으로 시작해 볼까요?`
        };
    }

    return {
        badge: "오늘 추천",
        text: `${dayLabel} ${doneLabels} 운동을 하셨네요 · 오늘은 ${restedLabels} 어때요?`
    };
}

function HomeTab({
    today,
    records,
    todayRecords,
    goals,
    goalProfile,
    todaySets,
    todayPlan,
    savedRoutines = [],
    onRequestDelete,
    onEdit,
    onOpenAddSheet,
    onQuickRecord,
    onStartRoutine,
    onRemovePlanItem,
    onClearPlan,
    onGoToGoalTab,
    onGoToRecommendTab
}) {
    const hasGoalProfile = Boolean(goalProfile?.goalType);
    const activeProfile = goalProfile || DEFAULT_GOAL_PROFILE;
    const currentPreset = hasGoalProfile
        ? GOAL_PRESETS[goalProfile.goalType] || GOAL_PRESETS.leanmass
        : null;
    const dailyTargetSets = hasGoalProfile
        ? goalProfile.dailyTargetSets || currentPreset?.defaultDailySets || 0
        : 0;

    const bodyWeightKg = Number(goalProfile?.weightKg) || 70;
    const prIds = useMemo(
        () => getPrRecordIds(records, bodyWeightKg),
        [records, bodyWeightKg]
    );
    const effectiveSets = calcEffectiveSets(todayRecords);
    const calorieSummary = useMemo(
        () => calcDailyCalorieSummary(todayRecords, activeProfile),
        [todayRecords, activeProfile]
    );
    const todayCardioMin = useMemo(
        () =>
            todayRecords.reduce(
                (sum, item) =>
                    item.category === "cardio"
                        ? sum + Number(item.durationMin || 0)
                        : sum,
                0
            ),
        [todayRecords]
    );
    const startSuggestion = useMemo(
        () => buildStartSuggestion(records, today),
        [records, today]
    );

    const todayActiveParts = [
        ...new Set(
            todayRecords
                .filter((item) => item.category !== "cardio")
                .map((item) => item.part)
                .filter(Boolean)
        )
    ];

    const todayMuscleIntensities = calculateDailyMuscleIntensities(
        todayRecords,
        records,
        goals
    );

    const todayExerciseCount = new Set(
        todayRecords.map((item) => normalizeExerciseKey(item.name || ""))
    ).size;

    const goalScore = useMemo(
        () =>
            calcDailyGoalScore({
                targetRecords: todayRecords,
                allRecords: records,
                goalProfile,
                dailyTargetSets,
                totalKcal: calorieSummary.totalKcal,
                targetDate: today,
                bodyWeightKg
            }),
        [
            todayRecords,
            records,
            goalProfile,
            dailyTargetSets,
            calorieSummary.totalKcal,
            today,
            bodyWeightKg
        ]
    );
    const todayProgress = goalScore ? goalScore.totalScore : 0;

    const groupedTodayRecords = useMemo(() => {
        const map = {};
        todayRecords.forEach((item) => {
            const p = item.part || (item.category === "cardio" ? "cardio" : "etc");
            if (!map[p]) map[p] = [];
            map[p].push(item);
        });
        return Object.entries(map).sort(
            ([a], [b]) => getPartOrderIndex(a) - getPartOrderIndex(b)
        );
    }, [todayRecords]);

    // 기구를 바꿔 기록해도(예: 바벨 -> 스미스) baseName 또는 정규화 키 일치 시 체크리스트 완료 처리
    const completedKeys = new Set();
    todayRecords.forEach((r) => {
        if (r.name) completedKeys.add(normalizeExerciseKey(r.name));
        if (r.baseName) completedKeys.add(normalizeExerciseKey(r.baseName));
    });

    const isPlanItemDone = (item) => {
        const nameKey = normalizeExerciseKey(item.name || "");
        const baseKey = normalizeExerciseKey(item.baseName || "");
        return (
            (nameKey && completedKeys.has(nameKey)) ||
            (baseKey && completedKeys.has(baseKey))
        );
    };

    const planItems = todayPlan?.items || [];
    const planDoneCount = planItems.filter(isPlanItemDone).length;
    const isFreshDay = todayRecords.length === 0 && planItems.length === 0;

    const startRoutineObject = (routine, fallbackPart) => {
        const resolved = resolveRoutineDraft(instantiateRoutineItems(routine));
        if (resolved.length === 0) return;
        onStartRoutine({
            title: routine.title,
            part: routine.part || fallbackPart || "chest",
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

    const handleQuickStartPreset = (starter) => {
        const routine = (WORKOUT_ROUTINES[starter.part] || []).find(
            (r) => r.id === starter.routineId
        );
        if (!routine) return;
        startRoutineObject(routine, starter.part);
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
                        {hasGoalProfile ? `${currentPreset.label} 모드 ▾` : "목표 설정 ▾"}
                    </button>
                </div>
            </header>

            {isFreshDay ? (
                /* 오늘 첫 진입: 무엇을 누를지 바로 보이는 시작 카드 최상단 배치 */
                <section className="home-start-card">
                    <div className="start-suggestion-pill">
                        <span className="start-suggestion-badge">
                            {startSuggestion.badge}
                        </span>
                        <p>{startSuggestion.text}</p>
                    </div>

                    <div className="home-start-head">
                        <h2>오늘 어떤 운동부터 할까요?</h2>
                        <span>
                            {hasGoalProfile
                                ? `오늘 목표 ${dailyTargetSets}세트 · 한 종목만 기록해도 자극도가 켜져요`
                                : "목표 없이도 자유롭게 운동을 기록할 수 있어요"}
                        </span>
                    </div>

                    <button
                        type="button"
                        className="start-primary-btn"
                        onClick={onOpenAddSheet}
                    >
                        + 바로 운동 기록하기
                    </button>

                    <div className="start-quick-section">
                        {savedRoutines.length > 0 ? (
                            <>
                                <div className="start-quick-head">
                                    <span className="start-quick-label">
                                        ★ 내 루틴 바로 시작
                                    </span>
                                    <button
                                        type="button"
                                        className="routine-reset-btn"
                                        onClick={onGoToRecommendTab}
                                    >
                                        루틴 관리 →
                                    </button>
                                </div>
                                <div className="saved-quick-list">
                                    {savedRoutines.map((routine) => (
                                        <button
                                            key={routine.id}
                                            type="button"
                                            className="saved-quick-chip"
                                            onClick={() => startRoutineObject(routine)}
                                        >
                                            <strong>{routine.title}</strong>
                                            <span>{routine.items?.length || 0}종목</span>
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="start-quick-head">
                                    <span className="start-quick-label">
                                        추천 루틴으로 빠르게 시작
                                    </span>
                                    <button
                                        type="button"
                                        className="routine-reset-btn"
                                        onClick={onGoToRecommendTab}
                                    >
                                        더 보기 →
                                    </button>
                                </div>
                                <div className="quick-starter-row left-align">
                                    {QUICK_STARTERS.map((starter) => (
                                        <button
                                            key={starter.routineId}
                                            type="button"
                                            className="quick-starter-chip"
                                            onClick={() =>
                                                handleQuickStartPreset(starter)
                                            }
                                        >
                                            {starter.label} 시작
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </section>
            ) : (
                <section className="today-summary-card">
                    <div className="today-summary-top">
                        <div>
                            <span className="summary-label">오늘 운동 요약</span>
                            <div className="today-summary-stats">
                                <strong>{todayExerciseCount}종목</strong>
                                <span>·</span>
                                <strong>{effectiveSets}세트</strong>
                                {effectiveSets !== todaySets && (
                                    <span className="sub-set-note">
                                        (웜업 포함 {todaySets})
                                    </span>
                                )}
                            </div>
                            {calorieSummary.totalKcal > 0 && (
                                <div className="today-kcal-line">
                                    🔥 약 {calorieSummary.totalKcal.toLocaleString()} kcal
                                    {calorieSummary.weightKcal > 0 &&
                                        calorieSummary.cardioKcal > 0 && (
                                            <span>
                                                (웨이트 {calorieSummary.weightKcal} · 유산소{" "}
                                                {calorieSummary.cardioKcal})
                                            </span>
                                        )}
                                    {calorieSummary.isDefaultWeight && (
                                        <span className="kcal-weight-hint">
                                            · {calorieSummary.weightKg}kg 기준
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                        {hasGoalProfile && (
                            <span className="today-progress-pct">{todayProgress}%</span>
                        )}
                    </div>

                    {hasGoalProfile && goalScore ? (
                        <div className="today-progress-area">
                            <div className="progress-header">
                                <span>오늘 종합 달성도</span>
                                <strong>{todayProgress}%</strong>
                            </div>
                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${todayProgress}%` }}
                                />
                            </div>
                            <div className="goal-score-chips">
                                <span className="goal-score-chip">
                                    볼륨 <strong>{goalScore.volumeScore}</strong>/40
                                </span>
                                <span className="goal-score-chip">
                                    강도(PR) <strong>{goalScore.intensityScore}</strong>/40
                                </span>
                                <span className="goal-score-chip">
                                    {goalScore.bonusLabel}{" "}
                                    <strong>{goalScore.bonusScore}</strong>/20
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="goal-empty-banner">
                            <p>목표를 설정하면 오늘의 달성률을 계산해 드립니다.</p>
                            <button
                                type="button"
                                className="go-goal-btn"
                                onClick={onGoToGoalTab}
                            >
                                목표 설정하기 →
                            </button>
                        </div>
                    )}

                    {todayCardioMin > 0 && (
                        <div className="today-cardio-badge">
                            <span className="today-cardio-label">🏃 오늘 유산소</span>
                            <strong>
                                {todayCardioMin}분
                                {calorieSummary.cardioKcal > 0 &&
                                    ` · 약 ${calorieSummary.cardioKcal.toLocaleString()} kcal`}
                            </strong>
                        </div>
                    )}
                </section>
            )}

            <section className="muscle-dashboard-card">
                <div className="dashboard-card-header">
                    <h2>근육 자극도</h2>
                    <div className="active-part-tags">
                        {todayActiveParts.length === 0 ? (
                            <span className="idle-tag">
                                첫 기록이 쌓이면 색이 채워져요
                            </span>
                        ) : (
                            todayActiveParts.map((partId) => (
                                <span key={partId} className="part-badge">
                                    {getPartLabel(partId)}
                                </span>
                            ))
                        )}
                    </div>
                </div>

                {!isFreshDay && (
                    <div className="muscle-legend">
                        <span className="legend-item">
                            <span className="legend-dot lv1" /> 가볍게 · 보조
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot lv2" /> 적당히 · 협력
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot lv3" /> 집중 자극 · 주동
                        </span>
                    </div>
                )}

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

            {planItems.length > 0 ? (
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
                            const isDone = isPlanItemDone(item);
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
            ) : (
                !isFreshDay &&
                savedRoutines.length > 0 && (
                    <section className="saved-quick-card">
                        <div className="saved-quick-head">
                            <h2>★ 내 루틴 바로 시작</h2>
                            <button
                                type="button"
                                className="routine-reset-btn"
                                onClick={onGoToRecommendTab}
                            >
                                관리 →
                            </button>
                        </div>
                        <div className="saved-quick-list">
                            {savedRoutines.map((routine) => (
                                <button
                                    key={routine.id}
                                    type="button"
                                    className="saved-quick-chip"
                                    onClick={() => startRoutineObject(routine)}
                                >
                                    <strong>{routine.title}</strong>
                                    <span>{routine.items?.length || 0}종목</span>
                                </button>
                            ))}
                        </div>
                    </section>
                )
            )}

            {!isFreshDay && (
                <section className="record-section">
                    <div className="section-title-row">
                        <h2>오늘 운동 목록</h2>
                        <span className="count-badge">{todayRecords.length}개</span>
                    </div>

                    {todayRecords.length === 0 ? (
                        <div className="empty-box">
                            <p>아직 완료한 종목이 없습니다.</p>
                            <span>
                                위 루틴 체크리스트에서 [기록하기]를 눌러 첫 세트를 남겨보세요.
                            </span>
                        </div>
                    ) : (
                        <div className="home-compact-groups">
                            {groupedTodayRecords.map(([partId, items]) => (
                                <div key={partId} className="home-compact-group">
                                    <div className="history-part-group-head">
                                        <span className="history-part-group-title">
                                            {getPartLabel(partId)}
                                        </span>
                                        <span className="history-part-group-count">
                                            {items.length}
                                        </span>
                                        <span className="history-part-group-line" />
                                    </div>

                                    <ul className="home-compact-list">
                                        {items.map((item) => {
                                            const rirCfg = getRirConfig(item.effortLevel);
                                            const itemVol =
                                                item.category === "cardio"
                                                    ? 0
                                                    : calcRecordVolume(item, bodyWeightKg);
                                            return (
                                                <li
                                                    key={item.id}
                                                    className="home-compact-card"
                                                >
                                                    <div className="home-compact-top">
                                                        <div className="home-compact-title-wrap">
                                                            <strong className="home-compact-name">
                                                                {item.name}
                                                            </strong>
                                                            {prIds.has(item.id) && (
                                                                <span className="pr-badge">
                                                                    🏆 PR
                                                                </span>
                                                            )}
                                                            {item.category !== "cardio" &&
                                                                item.effortLevel &&
                                                                item.effortLevel !== "hard" && (
                                                                    <span
                                                                        className={`effort-badge ${item.effortLevel}`}
                                                                    >
                                                                        {rirCfg.shortLabel}
                                                                    </span>
                                                                )}
                                                        </div>

                                                        <div className="home-compact-actions">
                                                            <button
                                                                type="button"
                                                                className="compact-action-btn"
                                                                onClick={() => onEdit(item)}
                                                            >
                                                                수정
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="compact-action-btn danger"
                                                                onClick={() =>
                                                                    onRequestDelete(item)
                                                                }
                                                            >
                                                                삭제
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="home-compact-bottom">
                                                        <span className="home-compact-detail">
                                                            {formatWorkoutDetail(item)}
                                                        </span>
                                                        {itemVol > 0 && (
                                                            <span className="home-compact-vol">
                                                                {itemVol.toLocaleString()}kg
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
                    )}
                </section>
            )}
        </>
    );
}

export default HomeTab;
