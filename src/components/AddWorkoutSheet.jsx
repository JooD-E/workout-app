import { useState, useEffect } from "react";
import { WORKOUT_PARTS, RECOMMEND_EXERCISES } from "../data/recommendData";

function AddWorkoutSheet({ isOpen, onClose, onSave, prefill, editingRecord, targetDate }) {
    const [part, setPart] = useState("chest");
    const [name, setName] = useState("");
    const [isCustomName, setIsCustomName] = useState(false);
    const [weight, setWeight] = useState("");
    const [isBodyweight, setIsBodyweight] = useState(false);
    const [reps, setReps] = useState("");
    const [sets, setSets] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const partExercises = RECOMMEND_EXERCISES[part] || [];

    useEffect(() => {
        if (!isOpen) return;

        if (editingRecord) {
            const targetPart = editingRecord.part || "chest";
            const targetName = editingRecord.name || "";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const existsInList = list.some((ex) => ex.name === targetName);
            const savedWeight = Number(editingRecord.weight || 0);

            setPart(targetPart);
            setName(targetName);
            setIsCustomName(Boolean(targetName) && !existsInList);
            setIsBodyweight(savedWeight <= 0);
            setWeight(savedWeight > 0 ? String(savedWeight) : "");
            setReps(String(editingRecord.reps || ""));
            setSets(String(editingRecord.sets || ""));
        } else if (prefill) {
            const targetPart = prefill.part || "chest";
            const targetName = prefill.name || "";
            const list = RECOMMEND_EXERCISES[targetPart] || [];
            const existsInList = list.some((ex) => ex.name === targetName);

            setPart(targetPart);
            setName(targetName);
            setIsCustomName(Boolean(targetName) && !existsInList);
            setIsBodyweight(Boolean(prefill.isBodyweight));
            setWeight("");
            setReps("");
            setSets("");
        } else {
            setPart("chest");
            setName("");
            setIsCustomName(false);
            setIsBodyweight(false);
            setWeight("");
            setReps("");
            setSets("");
        }
    }, [isOpen, prefill, editingRecord]);

    if (!isOpen) return null;

    const handleSelectPart = (nextPartId) => {
        setPart(nextPartId);
        if (!isCustomName) {
            setName("");
        }
    };

    const handleSelectPresetExercise = (exercise) => {
        setIsCustomName(false);
        setName(exercise.name);
        setIsBodyweight(Boolean(exercise.isBodyweight));
        if (exercise.isBodyweight) {
            setWeight("");
        }
    };

    const handleEnableCustomInput = () => {
        setIsCustomName((prev) => !prev);
        setName("");
    };

    const handleToggleBodyweight = () => {
        setIsBodyweight((prev) => {
            const next = !prev;
            if (next) setWeight("");
            return next;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !reps || !sets) {
            alert("운동 이름, 횟수, 세트를 입력해 주세요.");
            return;
        }

        const parsedWeight = isBodyweight || weight === "" ? 0 : Number(weight);

        setIsSaving(true);
        const isSuccess = await onSave({
            part,
            name: name.trim(),
            weight: parsedWeight,
            reps: Number(reps),
            sets: Number(sets)
        });
        setIsSaving(false);

        if (isSuccess) {
            onClose();
        }
    };

    return (
        <div className="sheet-backdrop" onClick={onClose}>
            <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
                <div className="sheet-handle" />
                <div className="sheet-header">
                    <h2>{editingRecord
                            ? "운동 기록 수정" : targetDate
                            ? `${targetDate} 기록 추가` : "운동 기록 추가"}
                    </h2>
                    <button
                        type="button"
                        className="icon-close-btn"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ✕
                    </button>
                </div>

                <form className="workout-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>타겟 부위</label>
                        <div className="part-chip-group">
                            {WORKOUT_PARTS.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`part-chip ${part === item.id ? "active" : ""}`}
                                    onClick={() => handleSelectPart(item.id)}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="exercise-picker-header">
                            <label htmlFor="exercise-name">운동 이름</label>
                            <button
                                type="button"
                                className={`custom-input-btn ${isCustomName ? "active" : ""}`}
                                onClick={handleEnableCustomInput}
                            >
                                ✎ 직접입력
                            </button>
                        </div>

                        {isCustomName ? (
                            <input
                                id="exercise-name"
                                type="text"
                                placeholder="운동 이름을 직접 입력하세요"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoFocus
                            />
                        ) : (
                            <div
                                className="exercise-scroll-list"
                                role="listbox"
                                aria-label="추천 운동 목록"
                            >
                                {partExercises.map((ex) => {
                                    const isSelected = name === ex.name;
                                    return (
                                        <button
                                            key={ex.name}
                                            type="button"
                                            className={`exercise-option-btn ${isSelected ? "selected" : ""}`}
                                            onClick={() => handleSelectPresetExercise(ex)}
                                        >
                                            <span className="exercise-option-name">{ex.name}</span>
                                            <span className="exercise-option-sub">
                                                {ex.subTarget}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="weight-header-row">
                        <span className="weight-hint">무게를 비워두거나 맨몸을 켜면 맨몸 운동으로 기록됩니다.</span>
                        <button
                            type="button"
                            className={`bodyweight-toggle ${isBodyweight ? "active" : ""}`}
                            onClick={handleToggleBodyweight}
                        >
                            {isBodyweight ? "✓ 맨몸" : "맨몸"}
                        </button>
                    </div>

                    <div className="number-row">
                        <div className="input-group">
                            <label htmlFor="weight">무게 (선택)</label>
                            <input
                                id="weight"
                                type="number"
                                step="0.5"
                                min="0"
                                placeholder={isBodyweight ? "맨몸" : "kg"}
                                value={isBodyweight ? "" : weight}
                                disabled={isBodyweight}
                                onChange={(e) => setWeight(e.target.value)}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reps">횟수 (회)</label>
                            <input
                                id="reps"
                                type="number"
                                min="1"
                                placeholder="12"
                                value={reps}
                                onChange={(e) => setReps(e.target.value)}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="sets">세트</label>
                            <input
                                id="sets"
                                type="number"
                                min="1"
                                placeholder="4"
                                value={sets}
                                onChange={(e) => setSets(e.target.value)}
                            />
                        </div>
                    </div>

                    <button type="submit" className="submit-btn" disabled={isSaving}>
                        {isSaving ? "저장 중..." : editingRecord ? "수정 완료" : "기록 저장하기"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AddWorkoutSheet;
