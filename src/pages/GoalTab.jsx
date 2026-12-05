import { useState, useEffect, useMemo } from "react";
import {
    GOAL_PRESETS,
    calcWorkingWeightRange,
    calcTargetHeartRate
} from "../data/goalGuides";
import {
    calcRecord1RM,
    getAutoEstimated1RMList
} from "../utils/workoutAnalytics";
import { normalizeExerciseKey } from "../utils/textMatcher";
import { getAgeFromProfile } from "../utils/calories";
import { resolveGoalThemeKey } from "../utils/themeColors";

const RIR_EXPLORE_GUIDE = {
    diet: "권장 12~15회 기준, 마지막 1~2회 남기고 근육이 타들어가는 무게(RIR 1~2)를 고르세요.",
    leanmass: "권장 8~12회 기준, 마지막 1~2회 남기고 한계가 오는 무게(RIR 1~2)를 고르세요.",
    bulk: "권장 5~8회 기준, 바른 자세로 1~2회 남길 수 있는 고중량(RIR 1~2)을 고르세요."
};

function GoalTab({
    goalProfile,
    onSaveGoalProfile,
    onClearGoalProfile,
    goals,
    records,
    onOpenGoalModal,
    onRequestDeleteGoal
}) {
    const currentYear = new Date().getFullYear();

    const [selectedGoal, setSelectedGoal] = useState(
        goalProfile?.goalType || "leanmass"
    );
    const [dailyTargetSets, setDailyTargetSets] = useState(
        goalProfile?.dailyTargetSets || GOAL_PRESETS.leanmass.defaultDailySets
    );
    const [weeklyTargetDays, setWeeklyTargetDays] = useState(
        goalProfile?.weeklyTargetDays || GOAL_PRESETS.leanmass.defaultWeeklyDays
    );
    const [birthYear, setBirthYear] = useState(
        goalProfile?.birthYear
            ? String(goalProfile.birthYear)
            : goalProfile?.age
              ? String(currentYear - Number(goalProfile.age))
              : ""
    );
    const [weightKg, setWeightKg] = useState(
        goalProfile?.weightKg ? String(goalProfile.weightKg) : ""
    );
    const [heightCm, setHeightCm] = useState(
        goalProfile?.heightCm ? String(goalProfile.heightCm) : ""
    );
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!goalProfile) return;
        setSelectedGoal(goalProfile.goalType || "leanmass");
        setDailyTargetSets(goalProfile.dailyTargetSets || 16);
        setWeeklyTargetDays(goalProfile.weeklyTargetDays || 4);
        if (goalProfile.birthYear) {
            setBirthYear(String(goalProfile.birthYear));
        } else if (goalProfile.age) {
            setBirthYear(String(currentYear - Number(goalProfile.age)));
        } else {
            setBirthYear("");
        }
        setWeightKg(goalProfile.weightKg ? String(goalProfile.weightKg) : "");
        setHeightCm(goalProfile.heightCm ? String(goalProfile.heightCm) : "");
    }, [goalProfile, currentYear]);

    const currentPreset = GOAL_PRESETS[selectedGoal] || GOAL_PRESETS.leanmass;
    const computedAge = getAgeFromProfile({ birthYear });
    const hrRange = calcTargetHeartRate(computedAge || "", currentPreset);

    const autoEstimatedList = useMemo(
        () => getAutoEstimated1RMList(records, 4, Number(goalProfile?.weightKg) || 70),
        [records]
    );

    const handleSelectGoal = (goalId) => {
        setSelectedGoal(goalId);
        const preset = GOAL_PRESETS[goalId];
        if (preset) {
            setDailyTargetSets(preset.defaultDailySets);
            setWeeklyTargetDays(preset.defaultWeeklyDays);
        }
    };

    const handleSubmitProfile = async (e) => {
        e.preventDefault();
        const parsedBirth = Number(birthYear);
        const validBirthYear =
            parsedBirth >= 1930 && parsedBirth <= currentYear - 10
                ? parsedBirth
                : "";
        const parsedWeight = Number(weightKg);
        const validWeight =
            parsedWeight >= 30 && parsedWeight <= 200 ? parsedWeight : "";
        const parsedHeight = Number(heightCm);
        const validHeight =
            parsedHeight >= 120 && parsedHeight <= 230 ? parsedHeight : "";

        setIsSaving(true);
        await onSaveGoalProfile({
            goalType: selectedGoal,
            dailyTargetSets: Math.max(1, Number(dailyTargetSets) || 12),
            weeklyTargetDays: Math.min(
                7,
                Math.max(1, Number(weeklyTargetDays) || 3)
            ),
            birthYear: validBirthYear,
            weightKg: validWeight,
            heightCm: validHeight,
            themeColor: goalProfile?.themeColor || "auto"
        });
        setIsSaving(false);
    };

    const getBest1RM = (exerciseName) => {
        const goalKey = normalizeExerciseKey(exerciseName);
        if (!goalKey) return 0;

        const matched = records.filter((r) => {
            if (r.category === "cardio") return false;
            const rKey = normalizeExerciseKey(r.name || "");
            const baseKey = normalizeExerciseKey(r.baseName || "");
            return (
                rKey === goalKey ||
                (baseKey && (baseKey === goalKey || goalKey.includes(baseKey))) ||
                rKey.includes(goalKey)
            );
        });
        if (matched.length === 0) return 0;
        return Math.max(...matched.map((r) => calcRecord1RM(r, Number(goalProfile?.weightKg) || 70)));
    };

    return (
        <div className="tab-page goal-tab">
            <header className="page-header">
                <h1>운동 목표 & 신체 정보</h1>
                <p className="page-sub">
                    목표와 신체 정보를 설정하면 소비 칼로리·권장 중량·심박수가 자동 계산됩니다.
                </p>
            </header>

            <form className="goal-card" onSubmit={handleSubmitProfile}>
                <div className="goal-section-label">1. 현재 운동 목표 선택</div>
                <div className="goal-type-grid">
                    {Object.values(GOAL_PRESETS).map((preset) => (
                        <button
                            key={preset.id}
                            type="button"
                            className={`goal-type-btn ${
                                selectedGoal === preset.id ? "active" : ""
                            }`}
                            onClick={() => handleSelectGoal(preset.id)}
                        >
                            <strong>{preset.label}</strong>
                            <span>
                                {Math.round(preset.intensityMin * 100)}~
                                {Math.round(preset.intensityMax * 100)}% 1RM
                            </span>
                        </button>
                    ))}
                </div>

                <div className="goal-input-grid-2">
                    <label className="goal-input-box">
                        <span>하루 목표 세트</span>
                        <input
                            type="number"
                            min="1"
                            max="50"
                            value={dailyTargetSets}
                            onChange={(e) => setDailyTargetSets(e.target.value)}
                        />
                    </label>
                    <label className="goal-input-box">
                        <span>주간 목표 (회)</span>
                        <input
                            type="number"
                            min="1"
                            max="7"
                            value={weeklyTargetDays}
                            onChange={(e) => setWeeklyTargetDays(e.target.value)}
                        />
                    </label>
                </div>

                <div className="body-info-divider">
                    <span>신체 정보 (칼로리 · 심박수 계산용 · 선택)</span>
                    {computedAge > 0 && (
                        <strong className="computed-age-pill">
                            {currentYear}년 기준 {computedAge}세
                        </strong>
                    )}
                </div>

                <div className="goal-input-grid">
                    <label className="goal-input-box">
                        <span>출생연도</span>
                        <input
                            type="number"
                            min="1930"
                            max={currentYear - 10}
                            placeholder="예: 1995"
                            value={birthYear}
                            onChange={(e) => setBirthYear(e.target.value)}
                        />
                    </label>
                    <label className="goal-input-box">
                        <span>몸무게 (kg)</span>
                        <input
                            type="number"
                            min="30"
                            max="200"
                            step="0.5"
                            placeholder="예: 70"
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                        />
                    </label>
                    <label className="goal-input-box">
                        <span>키 (cm)</span>
                        <input
                            type="number"
                            min="120"
                            max="230"
                            placeholder="예: 175"
                            value={heightCm}
                            onChange={(e) => setHeightCm(e.target.value)}
                        />
                    </label>
                </div>

                <button type="submit" className="submit-btn" disabled={isSaving}>
                    {isSaving
                        ? "저장 중..."
                        : goalProfile?.goalType
                          ? "목표 · 신체 정보 업데이트"
                          : "이 목표로 시작하기"}
                </button>

                {goalProfile?.goalType && onClearGoalProfile && (
                    <button
                        type="button"
                        className="goal-clear-btn"
                        onClick={onClearGoalProfile}
                    >
                        목표 해제 (자유 기록 모드로 전환)
                    </button>
                )}
            </form>

            <section className="goal-card">
                <div className="goal-section-label">
                    2. {currentPreset.label} 추천 운동법
                </div>
                <p className="goal-desc">{currentPreset.shortDesc}</p>

                <div className="guide-grid">
                    <div className="guide-item">
                        <span className="guide-key">권장 강도 (1RM / RIR)</span>
                        <strong className="guide-val">
                            {Math.round(currentPreset.intensityMin * 100)}~
                            {Math.round(currentPreset.intensityMax * 100)}% · RIR 1~2
                        </strong>
                    </div>
                    <div className="guide-item">
                        <span className="guide-key">권장 횟수 · 세트</span>
                        <strong className="guide-val">
                            {currentPreset.repsGuide} / {currentPreset.setsGuide}
                        </strong>
                    </div>
                    <div className="guide-item">
                        <span className="guide-key">세트 간 휴식</span>
                        <strong className="guide-val">
                            {currentPreset.restGuide}
                        </strong>
                    </div>
                    <div className="guide-item">
                        <span className="guide-key">유산소 가이드</span>
                        <strong className="guide-val">
                            {currentPreset.cardioGuide}
                            {hrRange &&
                                ` (${hrRange.minBpm}~${hrRange.maxBpm} bpm)`}
                        </strong>
                    </div>
                </div>

                <p className="goal-tip">
                    💡 {currentPreset.tip} (ACSM 기준: 무게가 가볍더라도 실패 지점 근처 RIR 0~2까지 수행하면 동일한 근비대 자극을 얻습니다.)
                </p>
            </section>

            <section className="goal-card">
                <div className="section-title-row">
                    <div className="goal-section-label" style={{ marginBottom: 0 }}>
                        3. 1RM 목표 & 권장 작업 중량
                    </div>
                    <button
                        type="button"
                        className="add-date-btn"
                        onClick={onOpenGoalModal}
                    >
                        + 1RM 추가
                    </button>
                </div>

                {goals.length > 0 ? (
                    <div className="onerm-list">
                        {goals.map((item) => {
                            const exName =
                                item.exerciseName ||
                                item.name ||
                                item.exercise ||
                                "종목";
                            const targetRm = Number(
                                item.target1RM ||
                                    item.targetRm ||
                                    item.targetWeight ||
                                    item.target ||
                                    0
                            );
                            const currentRm =
                                getBest1RM(exName) ||
                                Number(
                                    item.base1RM ||
                                        item.current1RM ||
                                        item.currentWeight ||
                                        0
                                );
                            const progress =
                                targetRm > 0
                                    ? Math.min(
                                          100,
                                          Math.round((currentRm / targetRm) * 100)
                                      )
                                    : 0;
                            const workingRange = calcWorkingWeightRange(
                                currentRm || targetRm,
                                currentPreset
                            );

                            return (
                                <div key={item.id} className="onerm-item">
                                    <div className="onerm-head">
                                        <strong>{exName}</strong>
                                        <div className="onerm-head-right">
                                            <span>
                                                현재{" "}
                                                {currentRm > 0
                                                    ? `${currentRm}kg`
                                                    : "기록 없음"}{" "}
                                                / 목표 {targetRm}kg ({progress}%)
                                            </span>
                                            <button
                                                type="button"
                                                className="saved-delete-btn"
                                                onClick={() =>
                                                    onRequestDeleteGoal?.(item)
                                                }
                                                aria-label={`${exName} 목표 삭제`}
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    </div>
                                    <div className="progress-track">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    {workingRange && (
                                        <p className="onerm-recommend">
                                            {currentPreset.label} 권장 작업 중량:{" "}
                                            <strong>
                                                {workingRange.minKg} ~{" "}
                                                {workingRange.maxKg}kg
                                            </strong>{" "}
                                            ({currentPreset.repsGuide})
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : autoEstimatedList.length > 0 ? (
                    <div className="auto-onerm-wrap">
                        <p className="auto-onerm-note">
                            1RM 목표를 따로 입력하지 않아도, 최근 운동 기록으로 권장 작업 중량을 자동 계산했습니다.
                        </p>
                        <div className="onerm-list">
                            {autoEstimatedList.map((item) => {
                                const workingRange = calcWorkingWeightRange(
                                    item.best1RM,
                                    currentPreset
                                );
                                return (
                                    <div
                                        key={item.key}
                                        className="onerm-item auto-est"
                                    >
                                        <div className="onerm-head">
                                            <strong>{item.name}</strong>
                                            <span>추정 1RM {item.best1RM}kg</span>
                                        </div>
                                        {workingRange && (
                                            <p className="onerm-recommend">
                                                {currentPreset.label} 권장 작업 중량:{" "}
                                                <strong>
                                                    {workingRange.minKg} ~{" "}
                                                    {workingRange.maxKg}kg
                                                </strong>{" "}
                                                ({currentPreset.repsGuide})
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="rir-fallback-box">
                        <strong>1RM을 몰라도 바로 시작할 수 있어요</strong>
                        <p>
                            {RIR_EXPLORE_GUIDE[
                                resolveGoalThemeKey(selectedGoal, currentPreset.label)
                            ] || RIR_EXPLORE_GUIDE.leanmass}
                        </p>
                        <span>
                            첫 운동 기록이 저장되면 추정 1RM과 권장 작업 중량이 자동으로 계산됩니다.
                        </span>
                    </div>
                )}
            </section>
        </div>
    );
}

export default GoalTab;
