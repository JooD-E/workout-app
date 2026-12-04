import { useState, useMemo, useEffect } from "react";
import { buildExerciseAnalytics } from "../utils/workoutAnalytics";
import { getPartLabel } from "../data/recommendData";

function formatShortDate(dateStr = "") {
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    return `${parts[1]}.${parts[2]}`;
}

function GrowthChartCard({ records = [] }) {
    const analyticsList = useMemo(
        () => buildExerciseAnalytics(records),
        [records]
    );

    const [selectedKey, setSelectedKey] = useState("");
    const [metric, setMetric] = useState("primary"); // "primary" (1RM or 최고횟수) | "volume" (총볼륨 or 총횟수)
    const [activeIdx, setActiveIdx] = useState(0);

    const selectedExercise = useMemo(() => {
        if (analyticsList.length === 0) return null;
        return (
            analyticsList.find((item) => item.key === selectedKey) ||
            analyticsList[0]
        );
    }, [analyticsList, selectedKey]);

    useEffect(() => {
        if (!selectedExercise) return;
        if (selectedKey !== selectedExercise.key) {
            setSelectedKey(selectedExercise.key);
        }
        setActiveIdx(Math.max(0, selectedExercise.points.length - 1));
    }, [selectedExercise?.key, selectedExercise?.points.length]);

    if (analyticsList.length === 0) {
        return (
            <div className="empty-box">
                <p>아직 분석할 운동 기록이 없습니다.</p>
                <span>운동을 기록하면 종목별 1RM · 볼륨 성장 그래프가 자동으로 그려집니다.</span>
            </div>
        );
    }

    const isBw = selectedExercise.isBodyweightOnly;
    const points = selectedExercise.points;
    const unit =
        metric === "primary" ? (isBw ? "회" : "kg") : isBw ? "회" : "kg";

    const getVal = (p) => {
        if (metric === "primary") {
            return isBw ? p.maxReps : p.oneRm;
        }
        return isBw ? p.totalReps : p.volume;
    };

    const values = points.map(getVal);
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values);
    const firstVal = values[0] || 0;
    const latestVal = values[values.length - 1] || 0;
    const diffVal = Math.round((latestVal - firstVal) * 10) / 10;
    const diffPct =
        firstVal > 0 ? Math.round(((latestVal - firstVal) / firstVal) * 100) : 0;

    const bestPointIdx = values.reduce(
        (bestIdx, val, idx) => (val >= values[bestIdx] ? idx : bestIdx),
        0
    );

    // SVG 좌표 계산
    const svgW = 320;
    const svgH = 176;
    const padLeft = 40;
    const padRight = 16;
    const padTop = 18;
    const padBottom = 28;
    const plotW = svgW - padLeft - padRight;
    const plotH = svgH - padTop - padBottom;

    let yMin = minVal;
    let yMax = maxVal;
    if (yMax === yMin) {
        const pad = yMax > 0 ? Math.max(5, Math.round(yMax * 0.15)) : 10;
        yMin = Math.max(0, yMin - pad);
        yMax = yMax + pad;
    } else {
        const span = yMax - yMin;
        yMin = Math.max(0, yMin - span * 0.18);
        yMax = yMax + span * 0.18;
    }

    const coords = points.map((p, idx) => {
        const val = getVal(p);
        const x =
            points.length === 1
                ? padLeft + plotW / 2
                : padLeft + (idx / (points.length - 1)) * plotW;
        const y = padTop + plotH - ((val - yMin) / (yMax - yMin)) * plotH;
        return { x, y, val, point: p };
    });

    const linePointsAttr = coords.map((c) => `${c.x},${c.y}`).join(" ");
    const areaPath =
        coords.length > 1
            ? `M ${coords[0].x},${padTop + plotH} ` +
              coords.map((c) => `L ${c.x},${c.y}`).join(" ") +
              ` L ${coords[coords.length - 1].x},${padTop + plotH} Z`
            : "";

    const yTicks = [yMax, (yMax + yMin) / 2, yMin].map((v) => ({
        label: v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)),
        y: padTop + plotH - ((v - yMin) / (yMax - yMin)) * plotH
    }));

    const xTickIndices =
        coords.length <= 1
            ? [0]
            : coords.length === 2
              ? [0, 1]
              : [0, Math.floor((coords.length - 1) / 2), coords.length - 1];

    const safeActiveIdx = Math.min(activeIdx, coords.length - 1);
    const activeCoord = coords[safeActiveIdx];

    return (
        <div className="growth-section">
            <section className="growth-card">
                <div className="growth-top-row">
                    <select
                        className="growth-select"
                        value={selectedExercise.key}
                        onChange={(e) => setSelectedKey(e.target.value)}
                        aria-label="분석할 종목 선택"
                    >
                        {analyticsList.map((item) => (
                            <option key={item.key} value={item.key}>
                                {item.name} ({item.sessionCount}회)
                            </option>
                        ))}
                    </select>

                    <div className="metric-toggle">
                        <button
                            type="button"
                            className={`metric-toggle-btn ${metric === "primary" ? "active" : ""}`}
                            onClick={() => setMetric("primary")}
                        >
                            {isBw ? "최고 횟수" : "추정 1RM"}
                        </button>
                        <button
                            type="button"
                            className={`metric-toggle-btn ${metric === "volume" ? "active" : ""}`}
                            onClick={() => setMetric("volume")}
                        >
                            {isBw ? "총 횟수" : "총 볼륨"}
                        </button>
                    </div>
                </div>

                {/* 핵심 성장 수치 3칸 */}
                <div className="growth-kpi-grid">
                    <div className="growth-kpi-box">
                        <span>최고 기록 (PR)</span>
                        <strong>
                            {maxVal.toLocaleString()}
                            {unit}
                        </strong>
                    </div>
                    <div className="growth-kpi-box">
                        <span>최근 기록</span>
                        <strong>
                            {latestVal.toLocaleString()}
                            {unit}
                        </strong>
                    </div>
                    <div className="growth-kpi-box">
                        <span>첫 기록 대비</span>
                        <strong
                            className={
                                diffVal > 0
                                    ? "growth-up"
                                    : diffVal < 0
                                      ? "growth-down"
                                      : ""
                            }
                        >
                            {points.length <= 1
                                ? "-"
                                : `${diffVal > 0 ? "+" : ""}${diffVal.toLocaleString()}${unit}${
                                      diffPct !== 0
                                          ? ` (${diffPct > 0 ? "+" : ""}${diffPct}%)`
                                          : ""
                                  }`}
                        </strong>
                    </div>
                </div>

                {/* 선택한 날짜 포인트 정보 바 */}
                {activeCoord && (
                    <div className="chart-focus-bar">
                        <span className="chart-focus-date">
                            {activeCoord.point.date}
                            {safeActiveIdx === bestPointIdx && points.length > 1 && (
                                <span className="pr-badge">🏆 PR</span>
                            )}
                        </span>
                        <strong>
                            {activeCoord.val.toLocaleString()}
                            {unit} · {activeCoord.point.sets}세트
                        </strong>
                    </div>
                )}

                {/* 순수 SVG 꺾은선 그래프 */}
                <div className="chart-svg-wrap">
                    <svg
                        viewBox={`0 0 ${svgW} ${svgH}`}
                        className="growth-svg"
                        role="img"
                        aria-label={`${selectedExercise.name} 성장 추이 그래프`}
                    >
                        <defs>
                            <linearGradient id="growthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                            </linearGradient>
                        </defs>

                        {/* 가로 기준선 + Y축 수치 */}
                        {yTicks.map((tick, i) => (
                            <g key={i}>
                                <line
                                    x1={padLeft}
                                    y1={tick.y}
                                    x2={svgW - padRight}
                                    y2={tick.y}
                                    className="chart-grid-line"
                                />
                                <text
                                    x={padLeft - 6}
                                    y={tick.y + 3}
                                    textAnchor="end"
                                    className="chart-axis-text"
                                >
                                    {tick.label}
                                </text>
                            </g>
                        ))}

                        {/* 영역 채우기 + 꺾은선 */}
                        {areaPath && (
                            <path d={areaPath} fill="url(#growthAreaGrad)" />
                        )}
                        {coords.length > 1 && (
                            <polyline
                                fill="none"
                                points={linePointsAttr}
                                className="chart-line"
                            />
                        )}

                        {/* 데이터 포인트 (터치 영역 넉넉하게) */}
                        {coords.map((c, idx) => {
                            const isActive = idx === safeActiveIdx;
                            const isBest = idx === bestPointIdx && points.length > 1;
                            return (
                                <g
                                    key={c.point.date}
                                    className="chart-point-group"
                                    onClick={() => setActiveIdx(idx)}
                                >
                                    <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
                                    {isActive && (
                                        <circle
                                            cx={c.x}
                                            cy={c.y}
                                            r="8"
                                            className="chart-dot-halo"
                                        />
                                    )}
                                    <circle
                                        cx={c.x}
                                        cy={c.y}
                                        r={isActive ? 5 : 3.8}
                                        className={`chart-dot ${isBest ? "is-pr" : ""} ${
                                            isActive ? "is-active" : ""
                                        }`}
                                    />
                                </g>
                            );
                        })}

                        {/* X축 날짜 라벨 */}
                        {xTickIndices.map((idx) => {
                            const c = coords[idx];
                            if (!c) return null;
                            return (
                                <text
                                    key={idx}
                                    x={c.x}
                                    y={svgH - 6}
                                    textAnchor={
                                        idx === 0
                                            ? "start"
                                            : idx === coords.length - 1
                                              ? "end"
                                              : "middle"
                                    }
                                    className="chart-axis-text"
                                >
                                    {formatShortDate(c.point.date)}
                                </text>
                            );
                        })}
                    </svg>

                    {points.length === 1 && (
                        <p className="chart-single-hint">
                            같은 종목을 1회 더 기록하면 성장 추이 선이 연결됩니다.
                        </p>
                    )}
                </div>
            </section>

            {/* 종목별 PR 보드 (누르면 위 그래프가 해당 종목으로 즉시 전환) */}
            <section className="pr-board-card">
                <div className="section-title-row">
                    <h2>종목별 최고 기록 (PR)</h2>
                    <span className="count-badge">{analyticsList.length}종목</span>
                </div>

                <ul className="pr-board-list">
                    {analyticsList.map((item) => {
                        const isSelected = item.key === selectedExercise.key;
                        return (
                            <li key={item.key}>
                                <button
                                    type="button"
                                    className={`pr-board-item ${isSelected ? "active" : ""}`}
                                    onClick={() => setSelectedKey(item.key)}
                                >
                                    <div className="pr-board-left">
                                        <span className="part-badge">
                                            {getPartLabel(item.part)}
                                        </span>
                                        <div className="pr-board-title">
                                            <strong>{item.name}</strong>
                                            <span>
                                                총 {item.sessionCount}회 · 최근 {item.latestDate}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="pr-board-right">
                                        <strong>
                                            {item.isBodyweightOnly
                                                ? `${item.bestReps}회`
                                                : `1RM ${item.best1RM}kg`}
                                        </strong>
                                        {!item.isBodyweightOnly && (
                                            <span>
                                                최고 볼륨 {item.bestVolume.toLocaleString()}kg
                                            </span>
                                        )}
                                    </div>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}

export default GrowthChartCard;