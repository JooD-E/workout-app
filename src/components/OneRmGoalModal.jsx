import { useState, useEffect } from "react";
import { calculateOneRm } from "../utils/oneRm";

// 실제 1RM 스트렝스 지표로 쓰는 핵심 복합관절 10종목으로 압축
const CORE_1RM_EXERCISES = [
    { name: "바벨 벤치프레스", tag: "3대 · 가슴" },
    { name: "바벨 스쿼트", tag: "3대 · 하체" },
    { name: "컨벤셔널 데드리프트", tag: "3대 · 전신/후면" },
    { name: "스모 데드리프트", tag: "3대 · 둔근/내전" },
    { name: "바벨 숄더 프레스", tag: "복합 · 어깨(OHP)" },
    { name: "인클라인 바벨 벤치프레스", tag: "복합 · 윗가슴" },
    { name: "바벨 로우", tag: "복합 · 등" },
    { name: "중량 풀업 (턱걸이)", tag: "복합 · 광배" },
    { name: "중량 딥스 (가슴)", tag: "복합 · 아랫가슴" },
    { name: "바벨 힙 쓰러스트", tag: "복합 · 둔근" }
];

function OneRmGoalModal({
    isOpen,
    onClose,
    onSaveGoal,
    initialExercise = ""
}) {
    const [exerciseName, setExerciseName] = useState(initialExercise);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [calcWeight, setCalcWeight] = useState("");
    const [calcReps, setCalcReps] = useState("");
    const [base1RM, setBase1RM] = useState("");
    const [target1RM, setTarget1RM] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (isOpen) {
            setExerciseName(initialExercise || "");
            setIsPickerOpen(false);
            setCalcWeight("");
            setCalcReps("");
            setBase1RM("");
            setTarget1RM("");
            setErrorMsg("");
        }
    }, [isOpen, initialExercise]);

    if (!isOpen) return null;

    const handleCalculate = () => {
        const estimated = calculateOneRm(calcWeight, calcReps);
        if (estimated <= 0) {
            setErrorMsg("무게와 횟수를 1 이상 입력해 주세요.");
            return;
        }
        setErrorMsg("");
        setBase1RM(String(estimated));
    };

    const handleSelectExercise = (name) => {
        setExerciseName(name);
        setIsPickerOpen(false);
        setErrorMsg("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const base = Number(base1RM);
        const target = Number(target1RM);

        if (!exerciseName.trim()) {
            setErrorMsg("종목을 선택하거나 직접 입력해 주세요.");
            return;
        }
        if (!base || base <= 0) {
            setErrorMsg("현재 1RM을 계산하거나 직접 입력해 주세요.");
            return;
        }
        if (!target || target <= base) {
            setErrorMsg("목표 1RM은 현재 1RM보다 크게 설정해 주세요.");
            return;
        }

        onSaveGoal({
            exerciseName: exerciseName.trim(),
            base1RM: base,
            target1RM: target,
            updatedAt: new Date().toISOString()
        });

        setErrorMsg("");
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="goal-modal" onClick={(e) => e.stopPropagation()}>
                <div className="goal-modal-header">
                    <h2>1RM 목표 설정</h2>
                    <button
                        type="button"
                        className="close-btn"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="goal-form">
                    <div className="form-group">
                        <label htmlFor="goal-exercise-input">
                            측정 종목 (핵심 복합관절 또는 직접 입력)
                        </label>
                        <div className="combo-input-wrap">
                            <input
                                id="goal-exercise-input"
                                type="text"
                                value={exerciseName}
                                onFocus={() => setIsPickerOpen(true)}
                                onChange={(e) => {
                                    setExerciseName(e.target.value);
                                    setIsPickerOpen(true);
                                }}
                                placeholder="3대 · 복합관절 선택 또는 직접 입력"
                                autoComplete="off"
                            />
                            <button
                                type="button"
                                className="combo-toggle-btn"
                                onClick={() => setIsPickerOpen((prev) => !prev)}
                                aria-label="종목 목록 열기"
                            >
                                {isPickerOpen ? "▲" : "▼"}
                            </button>
                        </div>

                        {isPickerOpen && (
                            <div className="goal-dropdown-list" role="listbox">
                                <div className="dropdown-section-label">
                                    핵심 복합관절 (1RM 측정 권장)
                                </div>
                                {CORE_1RM_EXERCISES.map((item) => (
                                    <button
                                        key={item.name}
                                        type="button"
                                        className={`goal-dropdown-item ${
                                            exerciseName === item.name ? "active" : ""
                                        }`}
                                        onClick={() => handleSelectExercise(item.name)}
                                    >
                                        <span>{item.name}</span>
                                        <span className="dropdown-tag">{item.tag}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="calc-box">
                        <span className="calc-box-title">
                            1RM을 모른다면? 무게·횟수로 자동 계산
                        </span>
                        <div className="calc-row">
                            <input
                                type="number"
                                value={calcWeight}
                                onChange={(e) => setCalcWeight(e.target.value)}
                                placeholder="무게 (kg)"
                                min="1"
                                step="0.5"
                            />
                            <input
                                type="number"
                                value={calcReps}
                                onChange={(e) => setCalcReps(e.target.value)}
                                placeholder="횟수 (회)"
                                min="1"
                                max="30"
                            />
                            <button
                                type="button"
                                className="calc-btn"
                                onClick={handleCalculate}
                            >
                                계산
                            </button>
                        </div>
                    </div>

                    {/* GoalTab의 3열 .goal-input-grid와 충돌 방지를 위해 전용 2열 클래스 사용 */}
                    <div className="onerm-input-grid">
                        <div className="form-group">
                            <label htmlFor="onerm-base">현재 1RM (kg)</label>
                            <input
                                id="onerm-base"
                                type="number"
                                value={base1RM}
                                onChange={(e) => setBase1RM(e.target.value)}
                                placeholder="예: 65"
                                min="1"
                                step="0.5"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="onerm-target">목표 1RM (kg)</label>
                            <input
                                id="onerm-target"
                                type="number"
                                value={target1RM}
                                onChange={(e) => setTarget1RM(e.target.value)}
                                placeholder="예: 80"
                                min="1"
                                step="0.5"
                            />
                        </div>
                    </div>

                    {errorMsg && <p className="form-error">{errorMsg}</p>}

                    <button type="submit" className="save-goal-btn">
                        목표 저장하기
                    </button>
                </form>
            </div>
        </div>
    );
}

export default OneRmGoalModal;
