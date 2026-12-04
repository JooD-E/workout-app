import { useState } from "react";
import { GOAL_PRESETS } from "../data/goalGuides";
import { resolveGoalThemeKey } from "../utils/themeColors";

function GoalOnboardingModal({ isOpen, onComplete, onSkip }) {
    const presetList = Object.values(GOAL_PRESETS);
    const defaultGoalId =
        GOAL_PRESETS.leanmass?.id || presetList[0]?.id || "leanmass";

    const [selectedGoal, setSelectedGoal] = useState(defaultGoalId);
    const [weightKg, setWeightKg] = useState("");
    const [birthYear, setBirthYear] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const preset =
            GOAL_PRESETS[selectedGoal] ||
            presetList.find((p) => p.id === selectedGoal) ||
            GOAL_PRESETS.leanmass ||
            presetList[0];

        const currentYear = new Date().getFullYear();
        const parsedBirth = Number(birthYear);
        const validBirthYear =
            parsedBirth >= 1930 && parsedBirth <= currentYear - 10
                ? parsedBirth
                : "";

        const parsedWeight = Number(weightKg);
        const validWeight =
            parsedWeight >= 30 && parsedWeight <= 200 ? parsedWeight : "";

        setIsSaving(true);
        await onComplete({
            goalType: preset?.id || selectedGoal,
            dailyTargetSets: preset?.defaultDailySets || 16,
            weeklyTargetDays: preset?.defaultWeeklyDays || 4,
            weightKg: validWeight,
            birthYear: validBirthYear,
            heightCm: "",
            themeColor: "auto"
        });
        setIsSaving(false);
    };

    return (
        <div className="modal-overlay onboarding-overlay">
            <div
                className="goal-modal onboarding-modal"
                role="dialog"
                aria-modal="true"
            >
                <div className="onboarding-head">
                    <span className="onboarding-kicker">WELCOME</span>
                    <h2>어떤 목표로 운동하시나요?</h2>
                    <p>
                        목표에 맞춰 권장 횟수·세트와 기본 테마가 세팅됩니다.
                    </p>
                    <span className="onboarding-theme-note">
                        🎨 테마 색상은 왼쪽 상단 팔레트 버튼에서 언제든 변경할 수 있어요.
                    </span>
                </div>

                <form className="onboarding-form" onSubmit={handleSubmit}>
                    <div className="onboarding-card-list">
                        {presetList.map((preset) => {
                            const toneKey = resolveGoalThemeKey(
                                preset.id,
                                preset.label
                            );
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    className={`onboarding-goal-card tone-${toneKey} ${
                                        selectedGoal === preset.id ? "active" : ""
                                    }`}
                                    onClick={() => setSelectedGoal(preset.id)}
                                >
                                    <div className="onboarding-card-top">
                                        <strong>{preset.label}</strong>
                                        <span className="onboarding-card-badge">
                                            {preset.repsGuide} · {preset.restGuide}
                                        </span>
                                    </div>
                                    <p>{preset.shortDesc}</p>
                                </button>
                            );
                        })}
                    </div>

                    <div className="onboarding-optional-box">
                        <span className="onboarding-optional-label">
                            선택 입력 (입력하면 소비 칼로리·권장 심박수가 정확해져요)
                        </span>
                        <div className="onerm-input-grid">
                            <div className="form-group">
                                <label htmlFor="ob-weight">몸무게 (kg)</label>
                                <input
                                    id="ob-weight"
                                    type="number"
                                    min="30"
                                    max="200"
                                    step="0.5"
                                    placeholder="예: 70"
                                    value={weightKg}
                                    onChange={(e) => setWeightKg(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="ob-birth">출생연도</label>
                                <input
                                    id="ob-birth"
                                    type="number"
                                    min="1930"
                                    max={new Date().getFullYear() - 10}
                                    placeholder="예: 1995"
                                    value={birthYear}
                                    onChange={(e) => setBirthYear(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="submit-btn onboarding-submit-btn"
                        disabled={isSaving}
                    >
                        {isSaving ? "설정 중..." : "이 목표로 시작하기"}
                    </button>

                    <button
                        type="button"
                        className="onboarding-skip-btn"
                        onClick={onSkip}
                    >
                        나중에 고를게요
                    </button>
                </form>
            </div>
        </div>
    );
}

export default GoalOnboardingModal;
