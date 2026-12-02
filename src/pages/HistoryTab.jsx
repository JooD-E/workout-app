import { useState } from "react";
import { getPartLabel, formatWorkoutDetail } from "../data/recommendData";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function formatDateKey(year, monthIndex, day) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
}

function HistoryTab({ today, records, onRequestDelete }) {
    const [selectedDate, setSelectedDate] = useState(today);
    const [currentMonth, setCurrentMonth] = useState(() => {
        const [y, m] = today.split("-").map(Number);
        return new Date(y, m - 1, 1);
    });

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarCells = [
        ...Array(firstDayOfWeek).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ];

    const workoutDateSet = new Set(records.map((item) => item.date));

    const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const monthlyWorkoutDays = [...workoutDateSet].filter((dateStr) =>
        dateStr.startsWith(monthPrefix)
    ).length;

    const selectedRecords = records.filter(
        (item) => item.date === selectedDate
    );
    const selectedVolume = selectedRecords.reduce(
        (sum, item) =>
            sum +
            Number(item.weight || 0) *
                Number(item.reps || 0) *
                Number(item.sets || 0),
        0
    );
    const selectedSets = selectedRecords.reduce(
        (sum, item) => sum + Number(item.sets || 0),
        0
    );
    const selectedParts = [
        ...new Set(selectedRecords.map((item) => item.part).filter(Boolean))
    ];

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(year, month + 1, 1));
    };

    return (
        <div className="history-page">
            <header className="app-header">
                <span className="header-date">WORKOUT LOG</span>
                <h1>운동 히스토리</h1>
            </header>

            <section className="calendar-card">
                <div className="calendar-header">
                    <button
                        type="button"
                        className="month-nav-btn"
                        onClick={handlePrevMonth}
                        aria-label="이전 달"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>

                    <div className="calendar-title-group">
                        <h2>
                            {year}년 {month + 1}월
                        </h2>
                        <span className="month-count-text">
                            이번 달 {monthlyWorkoutDays}일 운동
                        </span>
                    </div>

                    <button
                        type="button"
                        className="month-nav-btn"
                        onClick={handleNextMonth}
                        aria-label="다음 달"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </button>
                </div>

                <div className="calendar-weekdays">
                    {WEEKDAYS.map((dayName) => (
                        <span key={dayName}>{dayName}</span>
                    ))}
                </div>

                <div className="calendar-grid">
                    {calendarCells.map((day, index) => {
                        if (!day) {
                            return (
                                <div
                                    key={`empty-${index}`}
                                    className="calendar-cell empty"
                                />
                            );
                        }

                        const dateKey = formatDateKey(year, month, day);
                        const hasWorkout = workoutDateSet.has(dateKey);
                        const isSelected = dateKey === selectedDate;
                        const isToday = dateKey === today;

                        return (
                            <button
                                key={dateKey}
                                type="button"
                                className={`calendar-cell ${
                                    isSelected ? "selected" : ""
                                } ${isToday ? "today" : ""}`}
                                onClick={() => setSelectedDate(dateKey)}
                            >
                                <span className="day-number">{day}</span>
                                <span
                                    className={`workout-dot ${
                                        hasWorkout ? "visible" : ""
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="history-detail-section">
                <div className="section-title-row">
                    <h2>{selectedDate} 기록</h2>
                    <span className="count-badge">
                        {selectedRecords.length}개
                    </span>
                </div>

                {selectedRecords.length === 0 ? (
                    <div className="empty-box">
                        <p>이 날은 저장된 운동 기록이 없습니다.</p>
                        <span>달력에서 점이 찍힌 날짜를 눌러 확인해 보세요.</span>
                    </div>
                ) : (
                    <>
                        <div className="day-summary-bar">
                            <div className="day-summary-stats">
                                <span>
                                    총 볼륨{" "}
                                    <strong>
                                        {selectedVolume.toLocaleString()}kg
                                    </strong>
                                </span>
                                <span>
                                    총 세트 <strong>{selectedSets}세트</strong>
                                </span>
                            </div>
                            <div className="active-part-tags">
                                {selectedParts.map((partId) => (
                                    <span key={partId} className="part-badge">
                                        {getPartLabel(partId)}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <ul className="record-list">
                            {selectedRecords.map((item) => (
                                <li key={item.id} className="record-item">
                                    <div className="record-info">
                                        <div className="record-meta">
                                            <span className="part-badge">
                                                {getPartLabel(item.part)}
                                            </span>
                                            <span className="record-date">
                                                {item.date}
                                            </span>
                                        </div>
                                        <strong className="record-name">
                                            {item.name}
                                        </strong>
                                        <span className="record-detail">
                                            {formatWorkoutDetail(item)}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="delete-btn"
                                        onClick={() => onRequestDelete(item)}
                                    >
                                        삭제
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </section>
        </div>
    );
}

export default HistoryTab;