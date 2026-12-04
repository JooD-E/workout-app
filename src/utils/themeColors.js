export const GOAL_DEFAULT_COLORS = {
    none: "#f1f5f9",
    diet: "#34d399",
    leanmass: "#60a5fa",
    bulk: "#fb7185"
};

export const THEME_PRESETS = [
    // { id: "auto", label: "목표 자동", hex: null },
    { id: "blue", label: "스틸 블루", hex: "#60a5fa" },
    { id: "mint", label: "세이지 민트", hex: "#34d399" },
    { id: "coral", label: "소프트 코랄", hex: "#fb7185" },
    { id: "amber", label: "웜 앰버", hex: "#f59e0b" },
    { id: "violet", label: "라벤더", hex: "#a78bfa" },
    { id: "mono", label: "모노 화이트", hex: "#f1f5f9" }
];

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

export function isValidHex(value) {
    return typeof value === "string" && HEX_REGEX.test(value.trim());
}

// goalGuides.js에서 체지방 감량 ID가 diet / cut / cutting / fatloss 등 무엇이든 일관 매핑
// 목표 미설정("", null, "none") 시 중립 톤("none") 반환
export function resolveGoalThemeKey(goalType = "", labelHint = "") {
    if (!goalType || goalType === "none") {
        return "none";
    }
    const raw = `${String(goalType || "")} ${String(labelHint || "")}`.toLowerCase();
    if (
        raw.includes("diet") ||
        raw.includes("cut") ||
        raw.includes("fat") ||
        raw.includes("loss") ||
        raw.includes("다이어트") ||
        raw.includes("감량")
    ) {
        return "diet";
    }
    if (
        raw.includes("bulk") ||
        (raw.includes("mass") && !raw.includes("lean")) ||
        raw.includes("strength") ||
        raw.includes("벌크") ||
        raw.includes("증량")
    ) {
        return "bulk";
    }
    return "leanmass";
}

function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16)
    };
}

function darkenHex(hex, ratio = 0.14) {
    const { r, g, b } = hexToRgb(hex);
    const dr = Math.max(0, Math.round(r * (1 - ratio)));
    const dg = Math.max(0, Math.round(g * (1 - ratio)));
    const db = Math.max(0, Math.round(b * (1 - ratio)));
    return (
        "#" +
        [dr, dg, db].map((v) => v.toString(16).padStart(2, "0")).join("")
    );
}

// 배경색 밝기(WCAG 상대 휘도)에 따라 버튼 글자색 자동 결정
function getContrastTextColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.58 ? "#090d16" : "#f8fafc";
}

export function resolveThemeHex(themeColor, goalType = "", labelHint = "") {
    const goalKey = resolveGoalThemeKey(goalType, labelHint);
    if (!themeColor || themeColor === "auto") {
        return GOAL_DEFAULT_COLORS[goalKey] || GOAL_DEFAULT_COLORS.none;
    }
    const preset = THEME_PRESETS.find((p) => p.id === themeColor);
    if (preset?.hex) return preset.hex;
    if (isValidHex(themeColor)) return themeColor.trim();
    return GOAL_DEFAULT_COLORS[goalKey] || GOAL_DEFAULT_COLORS.none;
}

export function applyThemeColor(
    themeColor = "auto",
    goalType = "",
    labelHint = ""
) {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const goalKey = resolveGoalThemeKey(goalType, labelHint);
    root.setAttribute("data-goal", goalKey);

    const hex = resolveThemeHex(themeColor, goalKey);
    const { r, g, b } = hexToRgb(hex);
    const hoverHex = darkenHex(hex, 0.14);
    const textHex = getContrastTextColor(hex);

    root.style.setProperty("--accent", hex);
    root.style.setProperty("--accent-hover", hoverHex);
    root.style.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.14)`);
    root.style.setProperty("--accent-glow", `rgba(${r}, ${g}, ${b}, 0.08)`);
    root.style.setProperty("--accent-text", textHex);
}
