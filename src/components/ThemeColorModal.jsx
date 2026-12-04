import {
    THEME_PRESETS,
    isValidHex,
    resolveThemeHex
} from "../utils/themeColors";

function ThemeColorModal({
    isOpen,
    onClose,
    currentThemeColor = "auto",
    activeGoalType = "leanmass",
    activeGoalLabel = "",
    onSelectThemeColor
}) {
    if (!isOpen) return null;

    const isCustomHexActive = isValidHex(currentThemeColor);
    const activeThemeHex = resolveThemeHex(
        currentThemeColor,
        activeGoalType,
        activeGoalLabel
    );

    return (
        <div className="modal-overlay theme-modal-overlay" onClick={onClose}>
            <div
                className="goal-modal theme-modal"
                role="dialog"
                aria-modal="true"
                aria-label="앱 포인트 컬러 설정"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="goal-modal-header">
                    <h2>앱 포인트 컬러</h2>
                    <button
                        type="button"
                        className="close-btn"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ✕
                    </button>
                </div>

                <p className="theme-modal-desc">
                    선택 즉시 화면에 반영됩니다. 근육 자극도 색상은 그대로 유지됩니다.
                </p>

                <div className="theme-swatch-row">
                    {THEME_PRESETS.map((preset) => {
                        const isSelected = currentThemeColor === preset.id;
                        const dotColor =
                            preset.id === "auto"
                                ? resolveThemeHex(
                                      "auto",
                                      activeGoalType,
                                      activeGoalLabel
                                  )
                                : preset.hex;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                className={`theme-swatch-btn ${
                                    isSelected ? "active" : ""
                                }`}
                                onClick={() => onSelectThemeColor?.(preset.id)}
                            >
                                <span
                                    className={`theme-swatch-dot ${
                                        preset.id === "auto" ? "is-auto" : ""
                                    }`}
                                    style={{ backgroundColor: dotColor }}
                                />
                                <span>{preset.label}</span>
                            </button>
                        );
                    })}

                    <label
                        className={`theme-swatch-btn theme-custom-picker ${
                            isCustomHexActive ? "active" : ""
                        }`}
                    >
                        <span
                            className="theme-swatch-dot"
                            style={{ backgroundColor: activeThemeHex }}
                        />
                        <span>직접 선택</span>
                        <input
                            type="color"
                            value={activeThemeHex}
                            onChange={(e) =>
                                onSelectThemeColor?.(e.target.value)
                            }
                            aria-label="포인트 컬러 직접 선택"
                        />
                    </label>
                </div>

                <button
                    type="button"
                    className="submit-btn theme-modal-done-btn"
                    onClick={onClose}
                >
                    완료
                </button>
            </div>
        </div>
    );
}

export default ThemeColorModal;
