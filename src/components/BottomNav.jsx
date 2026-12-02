function BottomNav({ activeTab, onChangeTab }) {
    const tabs = [
        {
            id: "home",
            label: "홈",
            icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
                </svg>
            )
        },
        {
            id: "recommend",
            label: "추천 운동",
            icon: (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M10.5 13.5 C10.3 11.4 9.6 10 10 9 C12.5 9 13.2 6 10.8 4.6 C8.5 3.6 6 4.8 5.2 7.2 C3.6 11 3.2 15 4 17.8 C4.8 20 7 20.5 10.5 20.5 C14.5 20.5 18.2 20.4 20 18.2 C21.4 16.2 21 12.6 18.8 10.6 C16.2 8.4 12 9.2 10.5 13.5 Z" />
                    <path d="M10.5 13.5 C11.5 15.6 14 16.2 16.2 14.8" />
                </svg>
            )
        },
        { 
            id: "goal",
            label: "목표",
            icon: (
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
            ) },
        {
            id: "history",
            label: "기록",
            icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
            )
        }
    ];

    return (
        <nav className="bottom-nav" aria-label="메인 메뉴">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    className={`nav-btn ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => onChangeTab(tab.id)}
                >
                    <span className="nav-icon">{tab.icon}</span>
                    <span className="nav-label">{tab.label}</span>
                </button>
            ))}
        </nav>
    );
}

export default BottomNav;
