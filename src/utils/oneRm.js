// Epley 공식으로 예상 1RM 계산 (무게, 횟수)
export function calculateOneRm(weight, reps) {
    const w = Number(weight);
    const r = Number(reps);

    if (!w || w <= 0 || !r || r <= 0) return 0;
    if (r === 1) return Math.round(w);

    return Math.round(w * (1 + r / 30));
}

// ACSM 저항성 운동 %1RM 기준을 MuscleMap용 0~10 강도 점수로 변환
// - 0% 이하: 0 (미자극)
// - 60% 미만: 2점 -> 1단계 저강도 (근지구력)
// - 60% ~ 79%: 6점 -> 2단계 중강도 (근비대)
// - 80% 이상: 9점 -> 3단계 고강도 (최대근력)
export function pctToIntensityScore(pct) {
    const p = Number(pct) || 0;
    if (p <= 0) return 0;
    if (p < 60) return 2;
    if (p < 80) return 6;
    return 9;
}

// 강도(0~10)를 3단계 레벨(1, 2, 3)로 변환
// 1~3: 1단계 저강도 / 4~7: 2단계 중강도 / 8~10: 3단계 고강도
export function getIntensityLevel(intensity) {
    const value = Math.min(10, Math.max(0, Number(intensity) || 0));
    if (value === 0) return 0;
    if (value <= 3) return 1;
    if (value <= 7) return 2;
    return 3;
}

// 3단계 레벨에 맞는 CSS 변수 반환
export function getIntensityColor(level) {
    if (level === 1) return "var(--muscle-lv1)";
    if (level === 2) return "var(--muscle-lv2)";
    if (level === 3) return "var(--muscle-lv3)";
    return "var(--muscle-idle)";
}
