import { useState, useEffect } from "react";
import { calculateOneRm } from "../utils/oneRm";
import { RECOMMEND_EXERCISES } from "../data/recommendData";

// 3대 운동 + 대표 종목(어깨·등·팔·복근 대표) 큐레이션 목록
const MAJOR_1RM_EXERCISES = [
    { name: "벤치프레스", tag: "3대 · 가슴" },
    { name: "바벨 스쿼트", tag: "3대 · 하체" },
    { name: "루마니안 데드리프트", tag: "3대 · 후면/하체" },
    { name: "오버헤드 프레스", tag: "대표 · 어깨" },
    { name: "덤벨 숄더 프레스", tag: "대표 · 어깨" },
    { name: "바벨 로우", tag: "대표 · 등" },
    { name: "랫풀다운", tag: "대표 · 등" },
    { name: "레그 프레스", tag: "대표 · 하체" },
    { name: "힙 쓰러스트", tag: "대표 · 둔근" },
    { name: "이지바 컬", tag: "대표 · 팔(이두)" },
    { name: "케이블 트라이셉스 푸시다운", tag: "대표 · 팔(삼두)" },
    { name: "케이블 크런치", tag: "대표 · 복근" }
];

// 전체 60종목 중 무게 기반 운동 이름 목록(중복 제거)
const ALL_WEIGHTED_NAMES = Array.from(
    new Set(
        Object.values(RECOMMEND_EXERCISES)
            .flat()
            .filter((ex) => !ex.isBodyweight)
            .map((ex) => ex.name)
    )
);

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
            setErrorMsg("종목을 선택하거나 입력해 주세요.");
            return;
        }
        if (!base || base <= 0) {
            setErrorMsg("기준 1RM을 계산하거나 직접 입력해 주세요.");
            return;
        }
        if (!target || target <= base) {
            setErrorMsg("목표 1RM은 기준 1RM보다 크게 설정해 주세요.");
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

    const extraExercises = ALL_WEIGHTED_NAMES.filter(
        (name) => !MAJOR_1RM_EXERCISES.some((m) => m.name === name)
    );

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="goal-modal" onClick={(e) => e.stopPropagation()}>
                <div className="goal-modal-header">
                    <h2>1RM 목표 설정</h2>
                    <button type="button" className="close-btn" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="goal-form">
                    <div className="form-group">
                        <label htmlFor="goal-exercise-input">운동 종목 (클릭해 선택 또는 직접 입력)</label>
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
                                placeholder="클릭해 3대·대표 종목 선택 또는 직접 입력"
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
                                <div className="dropdown-section-label">3대 운동 & 대표 종목</div>
                                {MAJOR_1RM_EXERCISES.map((item) => (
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

                                <div className="dropdown-section-label">기타 중량 종목</div>
                                {extraExercises.map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        className={`goal-dropdown-item ${
                                            exerciseName === name ? "active" : ""
                                        }`}
                                        onClick={() => handleSelectExercise(name)}
                                    >
                                        <span>{name}</span>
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

                    <div className="goal-input-grid">
                        <div className="form-group">
                            <label>현재 기준 1RM (kg)</label>
                            <input
                                type="number"
                                value={base1RM}
                                onChange={(e) => setBase1RM(e.target.value)}
                                placeholder="직접 입력 또는 계산"
                                min="1"
                            />
                        </div>
                        <div className="form-group">
                            <label>목표 1RM (kg)</label>
                            <input
                                type="number"
                                value={target1RM}
                                onChange={(e) => setTarget1RM(e.target.value)}
                                placeholder="예: 80"
                                min="1"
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
