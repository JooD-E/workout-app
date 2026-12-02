import { useState, useEffect } from "react";
import {
    GOAL_PRESETS,
    calcEstimated1RM,
    calcWorkingWeightRange,
    calcTargetHeartRate
} from "../data/goalGuides";

function GoalTab({
    goalProfile,
    onSaveGoalProfile,
    goals,
    records,
    onOpenGoalModal
}) {
    const [selectedGoal, setSelectedGoal] = useState(goalProfile?.goalType || "leanmass");
    const [dailyTargetSets, setDailyTargetSets] = useState(
        goalProfile?.dailyTargetSets || GOAL_PRESETS.leanmass.defaultDailySets
    );
    const [weeklyTargetDays, setWeeklyTargetDays] = useState(
        goalProfile?.weeklyTargetDays || GOAL_PRESETS.leanmass.defaultWeeklyDays
    );
    const [age, setAge] = useState(goalProfile?.age || "");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!goalProfile) return;
        setSelectedGoal(goalProfile.goalType || "leanmass");
        setDailyTargetSets(goalProfile.dailyTargetSets || 16);
        setWeeklyTargetDays(goalProfile.weeklyTargetDays || 4);
        setAge(goalProfile.age || "");
    }, [goalProfile]);

    const currentPreset = GOAL_PRESETS[selectedGoal] || GOAL_PRESETS.leanmass;
    const hrRange = calcTargetHeartRate(age, currentPreset);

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
        setIsSaving(true);
        await onSaveGoalProfile({
            goalType: selectedGoal,
            dailyTargetSets: Math.max(1, Number(dailyTargetSets) || 12),
            weeklyTargetDays: Math.min(7, Math.max(1, Number(weeklyTargetDays) || 3)),
            age: age ? Number(age) : ""
        });
        setIsSaving(false);
    };

    const getBest1RM = (exerciseName) => {
        const matched = records.filter(
            (r) => r.name?.trim().toLowerCase() === exerciseName?.trim().toLowerCase()
        );
        if (matched.length === 0) return 0;
        return Math.max(...matched.map((r) => calcEstimated1RM(r.weight, r.reps)));
    };

    return (
        <div className="tab-page goal-tab">
            <header className="page-header">
                <h1>운동 목표 & 가이드</h1>
                <p className="page-sub">목표를 설정하면 권장 중량·유산소·달성도가 자동 계산됩니다.</p>
            </header>

            <form className="goal-card" onSubmit={handleSubmitProfile}>
                <div className="goal-section-label">1. 현재 운동 목표 선택</div>
                <div className="goal-type-grid">
                    {Object.values(GOAL_PRESETS).map((preset) => (
                        <button
                            key={preset.id}
                            type="button"
                            className={`goal-type-btn ${selectedGoal === preset.id ? "active" : ""}`}
                            onClick={() => handleSelectGoal(preset.id)}
                        >
                            <strong>{preset.label}</strong>
                            <span>{Math.round(preset.intensityMin * 100)}~{Math.round(preset.intensityMax * 100)}% 1RM</span>
                        </button>
                    ))}
                </div>

                <div className="goal-input-grid">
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
                    <label className="goal-input-box">
                        <span>나이 (선택)</span>
                        <input
                            type="number"
                            min="15"
                            max="90"
                            placeholder="심박수용"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                        />
                    </label>
                </div>

                <button type="submit" className="submit-btn" disabled={isSaving}>
                    {isSaving ? "저장 중..." : goalProfile ? "목표 설정 업데이트" : "이 목표로 시작하기"}
                </button>
            </form>

            <section className="goal-card">
                <div className="goal-section-label">
                    2. {currentPreset.label} 추천 운동법
                </div>
                <p className="goal-desc">{currentPreset.shortDesc}</p>

                <div className="guide-grid">
                    <div className="guide-item">
                        <span className="guide-key">웨이트 강도</span>
                        <strong className="guide-val">
                            1RM의 {Math.round(currentPreset.intensityMin * 100)}~{Math.round(currentPreset.intensityMax * 100)}%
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
                        <strong className="guide-val">{currentPreset.restGuide}</strong>
                    </div>
                    <div className="guide-item">
                        <span className="guide-key">유산소 가이드</span>
                        <strong className="guide-val">
                            {currentPreset.cardioGuide}
                            {hrRange && ` (${hrRange.minBpm}~${hrRange.maxBpm} bpm)`}
                        </strong>
                    </div>
                </div>

                <p className="goal-tip">💡 {currentPreset.tip}</p>
            </section>

            <section className="goal-card">
                <div className="section-title-row">
                    <div className="goal-section-label" style={{ marginBottom: 0 }}>
                        3. 1RM 목표 & 권장 중량
                    </div>
                    <button
                        type="button"
                        className="add-date-btn"
                        onClick={onOpenGoalModal}
                    >
                        + 1RM 추가
                    </button>
                </div>

                {goals.length === 0 ? (
                    <p className="empty-text" style={{ marginTop: "12px" }}>
                        등록된 1RM 목표가 없습니다. 종목별 목표 1RM을 등록하면 오늘 들 권장 중량을 계산해 드립니다.
                    </p>
                ) : (
                    <div className="onerm-list">
                        {goals.map((item) => {
                            const exName = item.exerciseName || item.name || item.exercise || "종목";
                            const targetRm = Number(item.target1RM || item.targetRm || item.targetWeight || item.target || 0);
                            const currentRm = getBest1RM(exName) || Number(item.current1RM || item.currentWeight || 0);
                            const progress = targetRm > 0 ? Math.min(100, Math.round((currentRm / targetRm) * 100)) : 0;
                            const workingRange = calcWorkingWeightRange(currentRm || targetRm, currentPreset);

                            return (
                                <div key={item.id} className="onerm-item">
                                    <div className="onerm-head">
                                        <strong>{exName}</strong>
                                        <span>
                                            현재 {currentRm > 0 ? `${currentRm}kg` : "기록 없음"} / 목표 {targetRm}kg ({progress}%)
                                        </span>
                                    </div>
                                    <div className="progress-track">
                                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                                    </div>
                                    {workingRange && (
                                        <p className="onerm-recommend">
                                            {currentPreset.label} 권장 작업 중량:{" "}
                                            <strong>{workingRange.minKg} ~ {workingRange.maxKg}kg</strong>{" "}
                                            ({currentPreset.repsGuide})
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}

export default GoalTab;