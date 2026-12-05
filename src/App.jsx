import { useState, useEffect, useRef } from "react";
import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    setDoc,
    deleteDoc,
    updateDoc,
    doc,
    query,
    orderBy
} from "firebase/firestore";
import {
    onAuthStateChanged,
    signInWithPopup,
    signInAnonymously,
    signOut
} from "firebase/auth";
import { db, auth, googleProvider } from "./firebase";
import BottomNav from "./components/BottomNav";
import AddWorkoutSheet from "./components/AddWorkoutSheet";
import ConfirmModal from "./components/ConfirmModal";
import OneRmGoalModal from "./components/OneRmGoalModal";
import GoalOnboardingModal from "./components/GoalOnboardingModal";
import ThemeColorModal from "./components/ThemeColorModal";
import Toast from "./components/Toast";
import RecommendTab from "./pages/RecommendTab";
import HomeTab from "./pages/HomeTab";
import HistoryTab from "./pages/HistoryTab";
import GoalTab from "./pages/GoalTab";
import { DEFAULT_GOAL_PROFILE, GOAL_PRESETS } from "./data/goalGuides";
import { formatWorkoutDetail, getPartLabel } from "./data/recommendData";
import { applyThemeColor } from "./utils/themeColors";
import "./App.css";

function App() {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("home");
    const [records, setRecords] = useState([]);
    const [goals, setGoals] = useState([]);
    const [savedRoutines, setSavedRoutines] = useState([]);
    const [goalProfile, setGoalProfile] = useState(null);
    const [profileLoaded, setProfileLoaded] = useState(false);
    const ONBOARDING_REMINDER_MS = 3 * 24 * 60 * 60 * 1000; // 3일 쿨타임
    const [onboardingSkipped, setOnboardingSkipped] = useState(() => {
        try {
            const dismissedAt = Number(
                localStorage.getItem("workout_onboarding_dismissed_at") || 0
            );
            if (!dismissedAt) return false;
            return Date.now() - dismissedAt < ONBOARDING_REMINDER_MS;
        } catch {
            return false;
        }
    });
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [sheetPrefill, setSheetPrefill] = useState(null);
    const [confirmConfig, setConfirmConfig] = useState(null);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
    const [targetDate, setTargetDate] = useState(null);

    const [toastMessage, setToastMessage] = useState("");
    const toastTimerRef = useRef(null);

    const showToast = (msg) => {
        if (!msg) return;
        setToastMessage(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
            setToastMessage("");
        }, 2300);
    };

    const getTodayString = () => new Date().toLocaleDateString("sv-SE");
    const [today, setToday] = useState(getTodayString);
    const [todayPlan, setTodayPlan] = useState(null);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!user) {
            setTodayPlan(null);
            return;
        }
        try {
            const saved = localStorage.getItem(`workout_plan_${user.uid}_${today}`);
            setTodayPlan(saved ? JSON.parse(saved) : null);
        } catch {
            setTodayPlan(null);
        }
    }, [user, today]);

    const saveTodayPlan = (nextPlan) => {
        setTodayPlan(nextPlan);
        if (!user) return;
        const key = `workout_plan_${user.uid}_${today}`;
        if (nextPlan && nextPlan.items?.length > 0) {
            localStorage.setItem(key, JSON.stringify(nextPlan));
        } else {
            localStorage.removeItem(key);
        }
    };

    const handleStartRoutine = (planData) => {
        saveTodayPlan(planData);
        setActiveTab("home");
        showToast(`'${planData.title}' 루틴을 시작합니다.`);
    };

    const handleRemovePlanItem = (uid) => {
        if (!todayPlan) return;
        const nextItems = todayPlan.items.filter((item) => item.uid !== uid);
        saveTodayPlan(nextItems.length > 0 ? { ...todayPlan, items: nextItems } : null);
    };

    const handleClearPlan = () => {
        saveTodayPlan(null);
        showToast("진행 중인 루틴을 종료했습니다.");
    };

    useEffect(() => {
        const syncToday = () => {
            const current = getTodayString();
            setToday((prev) => (prev === current ? prev : current));
        };

        const timer = setInterval(syncToday, 30000);
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                syncToday();
            }
        };

        document.addEventListener("visibilitychange", handleVisibility);
        window.addEventListener("focus", syncToday);

        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("focus", syncToday);
        };
    }, []);

    // 최초 로그인 시 1회만 Firestore 읽기 (추가/수정/삭제 시 로컬 state 직접 갱신으로 읽기 횟수 85%+ 절감)
    const fetchInitialUserData = async (uid) => {
        try {
            const [recordsSnap, goalsSnap, routinesSnap, profileSnap] = await Promise.all([
                getDocs(
                    query(
                        collection(db, "users", uid, "workouts"),
                        orderBy("createdAt", "desc")
                    )
                ),
                getDocs(
                    query(
                        collection(db, "users", uid, "goals"),
                        orderBy("createdAt", "desc")
                    )
                ),
                getDocs(
                    query(
                        collection(db, "users", uid, "routines"),
                        orderBy("createdAt", "desc")
                    )
                ),
                getDoc(doc(db, "users", uid, "settings", "profile"))
            ]);

            setRecords(recordsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setGoals(goalsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setSavedRoutines(routinesSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setGoalProfile(profileSnap.exists() ? profileSnap.data() : null);
            setProfileLoaded(true);
        } catch (error) {
            console.error("초기 데이터 불러오기 실패:", error);
            showToast("데이터를 불러오지 못했습니다.");
        }
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setAuthLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!user) {
            setRecords([]);
            setGoals([]);
            setSavedRoutines([]);
            setGoalProfile(null);
            setProfileLoaded(false);
            return;
        }
        fetchInitialUserData(user.uid);
    }, [user]);

    const handleSaveGoalProfile = async (profileData) => {
        if (!user) return;
        try {
            const ref = doc(db, "users", user.uid, "settings", "profile");
            const nextTheme =
                profileData.themeColor ?? goalProfile?.themeColor ?? "auto";
            const payload = {
                ...profileData,
                themeColor: nextTheme,
                updatedAt: new Date().toISOString()
            };
            await setDoc(ref, payload, { merge: true });
            setGoalProfile(payload);
            try {
                localStorage.setItem(`workout_theme_${user.uid}`, nextTheme);
            } catch {
                // ignore
            }
            showToast("운동 목표 설정이 저장되었습니다.");
        } catch (error) {
            console.error("목표 설정 저장 실패:", error);
            showToast("목표 저장에 실패했습니다.");
        }
    };

    const handleClearGoalProfile = async () => {
        if (!user) return;
        try {
            const ref = doc(db, "users", user.uid, "settings", "profile");
            const cleared = {
                ...(goalProfile || {}),
                goalType: "",
                dailyTargetSets: 0,
                weeklyTargetDays: 0,
                themeColor: "auto",
                updatedAt: new Date().toISOString()
            };
            await setDoc(ref, cleared, { merge: true });
            setGoalProfile(cleared);
            setOnboardingSkipped(true);
            try {
                localStorage.setItem(
                    "workout_onboarding_dismissed_at",
                    String(Date.now())
                );
                localStorage.setItem(`workout_theme_${user.uid}`, "auto");
            } catch {
                // ignore
            }
            showToast("운동 목표가 해제되었습니다.");
        } catch (error) {
            console.error("목표 해제 실패:", error);
            showToast("목표 해제에 실패했습니다.");
        }
    };

    const handleChangeThemeColor = async (nextThemeColor) => {
        const activeGoal = goalProfile?.goalType || "none";
        const activeLabel = goalProfile?.goalType
            ? GOAL_PRESETS[goalProfile.goalType]?.label || ""
            : "";
        applyThemeColor(nextThemeColor, activeGoal, activeLabel);

        if (user) {
            try {
                localStorage.setItem(`workout_theme_${user.uid}`, nextThemeColor);
            } catch {
                // ignore
            }
        }

        const baseProfile = goalProfile || { ...DEFAULT_GOAL_PROFILE };
        const updated = {
            ...baseProfile,
            themeColor: nextThemeColor,
            updatedAt: new Date().toISOString()
        };
        setGoalProfile(updated);

        if (!user) return;
        try {
            const ref = doc(db, "users", user.uid, "settings", "profile");
            await setDoc(
                ref,
                { themeColor: nextThemeColor, updatedAt: updated.updatedAt },
                { merge: true }
            );
        } catch (error) {
            console.error("테마 색상 저장 실패:", error);
        }
    };

    const handleSaveRoutine = async (routineData) => {
        if (!user) return null;

        const cleanItems = (routineData.items || []).map((item) => ({
            part: item.part || "chest",
            baseName: item.baseName || item.name || "",
            name: item.name || "",
            subTarget: item.subTarget || "",
            variantOptions: item.variantOptions || {},
            isBodyweight: Boolean(item.isBodyweight)
        }));

        try {
            if (routineData.id) {
                const ref = doc(db, "users", user.uid, "routines", routineData.id);
                const payload = {
                    title: routineData.title.trim(),
                    part: routineData.part || "chest",
                    items: cleanItems,
                    updatedAt: new Date().toISOString()
                };
                await updateDoc(ref, payload);
                setSavedRoutines((prev) =>
                    prev.map((r) => (r.id === routineData.id ? { ...r, ...payload } : r))
                );
                showToast("내 루틴이 수정되었습니다.");
                return { ...payload, id: routineData.id, isSaved: true };
            }

            const payload = {
                title: routineData.title.trim(),
                part: routineData.part || "chest",
                items: cleanItems,
                createdAt: new Date().toISOString()
            };
            const docRef = await addDoc(
                collection(db, "users", user.uid, "routines"),
                payload
            );
            const created = { ...payload, id: docRef.id };
            setSavedRoutines((prev) => [created, ...prev]);
            showToast("내 루틴으로 저장되었습니다.");
            return { ...created, isSaved: true };
        } catch (error) {
            console.error("내 루틴 저장 실패:", error);
            showToast("루틴 저장에 실패했습니다.");
            return null;
        }
    };

    const handleRequestDeleteRoutine = (routine, onAfterDelete) => {
        if (!user || !routine?.id) return;
        setConfirmConfig({
            title: "내 루틴을 삭제할까요?",
            itemName: routine.title,
            itemDetail: `${routine.items?.length || 0}종목으로 구성된 저장 루틴`,
            confirmLabel: "삭제하기",
            tone: "danger",
            onConfirm: async () => {
                setConfirmConfig(null);
                try {
                    await deleteDoc(doc(db, "users", user.uid, "routines", routine.id));
                    setSavedRoutines((prev) => prev.filter((r) => r.id !== routine.id));
                    onAfterDelete?.();
                    showToast("루틴이 삭제되었습니다.");
                } catch (error) {
                    console.error("내 루틴 삭제 실패:", error);
                    showToast("루틴 삭제에 실패했습니다.");
                }
            }
        });
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("구글 로그인 실패:", error);
            showToast("구글 로그인에 실패했습니다.");
        }
    };

    const handleGuestLogin = () => {
        setConfirmConfig({
            title: "비회원으로 시작할까요?",
            description:
                "비회원은 현재 브라우저에서만 기록이 유지되며, 다른 기기에서는 연동되지 않습니다.",
            confirmLabel: "비회원 시작",
            tone: "primary",
            onConfirm: async () => {
                setConfirmConfig(null);
                try {
                    await signInAnonymously(auth);
                } catch (error) {
                    console.error("비회원 로그인 실패:", error);
                    showToast("비회원 시작에 실패했습니다.");
                }
            }
        });
    };

    const handleLogout = () => {
        if (user?.isAnonymous) {
            setConfirmConfig({
                title: "비회원 로그아웃할까요?",
                description:
                    "비회원 상태에서 로그아웃하면 현재 저장된 기록에 다시 접근할 수 없습니다.",
                confirmLabel: "로그아웃",
                tone: "danger",
                onConfirm: async () => {
                    setConfirmConfig(null);
                    await signOut(auth);
                }
            });
            return;
        }
        signOut(auth);
    };

    const handleEditWorkout = (record) => {
        setSheetPrefill(null);
        setTargetDate(null);
        setEditingRecord(record);
        setIsSheetOpen(true);
    };

    const handleCloseSheet = () => {
        setIsSheetOpen(false);
        setSheetPrefill(null);
        setEditingRecord(null);
        setTargetDate(null);
    };

    const handleSaveWorkout = async (workoutData) => {
        if (!user) return false;
        try {
            if (editingRecord) {
                const docRef = doc(db, "users", user.uid, "workouts", editingRecord.id);
                await updateDoc(docRef, workoutData);
                setRecords((prev) =>
                    prev.map((item) =>
                        item.id === editingRecord.id ? { ...item, ...workoutData } : item
                    )
                );
                showToast(`${workoutData.name} 기록이 수정되었습니다.`);
            } else {
                const recordDate = targetDate || today;
                const payload = {
                    ...workoutData,
                    date: recordDate,
                    createdAt: new Date().toISOString()
                };
                const docRef = await addDoc(
                    collection(db, "users", user.uid, "workouts"),
                    payload
                );
                setRecords((prev) => [{ id: docRef.id, ...payload }, ...prev]);
                if (workoutData.category === "cardio") {
                    showToast(
                        `${workoutData.name} ${workoutData.durationMin}분 (약 ${workoutData.calories} kcal) 기록 완료!`
                    );
                } else {
                    const partLabel = getPartLabel(workoutData.part);
                    if (recordDate === today) {
                        showToast(`${partLabel} ${workoutData.sets}세트 기록 완료! 근육 자극도에 반영됐어요.`);
                    } else {
                        showToast(`${recordDate} ${partLabel} ${workoutData.sets}세트 기록이 저장됐어요.`);
                    }
                }
            }
            return true;
        } catch (error) {
            console.error("운동 기록 저장/수정 실패:", error);
            showToast("저장에 실패했습니다.");
            return false;
        }
    };

    const handleRequestDeleteWorkout = (item) => {
        if (!user || !item?.id) return;
        setConfirmConfig({
            title: "이 기록을 삭제할까요?",
            itemName: item.name,
            itemDetail: formatWorkoutDetail(item),
            confirmLabel: "삭제하기",
            tone: "danger",
            onConfirm: async () => {
                setConfirmConfig(null);
                try {
                    await deleteDoc(doc(db, "users", user.uid, "workouts", item.id));
                    setRecords((prev) => prev.filter((r) => r.id !== item.id));
                    showToast("운동 기록이 삭제되었습니다.");
                } catch (error) {
                    console.error("삭제 실패:", error);
                    showToast("삭제에 실패했습니다.");
                }
            }
        });
    };

    const handleSaveGoal = async (goalData) => {
        if (!user) return;
        try {
            const payload = {
                ...goalData,
                createdAt: Date.now()
            };
            const docRef = await addDoc(
                collection(db, "users", user.uid, "goals"),
                payload
            );
            setGoals((prev) => [{ id: docRef.id, ...payload }, ...prev]);
            showToast("1RM 목표가 등록되었습니다.");
        } catch (error) {
            console.error("목표 저장 실패:", error);
            showToast("1RM 목표 저장에 실패했습니다.");
        }
    };

    const handleRequestDeleteGoal = (goalItem) => {
        if (!user || !goalItem?.id) return;
        const exName = goalItem.exerciseName || goalItem.name || "1RM 목표";
        setConfirmConfig({
            title: "1RM 목표를 삭제할까요?",
            itemName: exName,
            itemDetail: `목표 ${goalItem.target1RM || 0}kg`,
            confirmLabel: "삭제하기",
            tone: "danger",
            onConfirm: async () => {
                setConfirmConfig(null);
                try {
                    await deleteDoc(doc(db, "users", user.uid, "goals", goalItem.id));
                    setGoals((prev) => prev.filter((g) => g.id !== goalItem.id));
                    showToast("1RM 목표가 삭제되었습니다.");
                } catch (error) {
                    console.error("1RM 삭제 실패:", error);
                    showToast("목표 삭제에 실패했습니다.");
                }
            }
        });
    };

    const handleOpenEmptySheet = () => {
        setSheetPrefill(null);
        setEditingRecord(null);
        setTargetDate(null);
        setIsSheetOpen(true);
    };

    const handleQuickRecord = (exerciseInfo) => {
        setEditingRecord(null);
        setTargetDate(null);
        setSheetPrefill(exerciseInfo);
        setIsSheetOpen(true);
    };

    const handleAddForDate = (dateStr) => {
        setTargetDate(dateStr);
        setSheetPrefill(null);
        setEditingRecord(null);
        setIsSheetOpen(true);
    };

    const effectiveGoalProfile = goalProfile || DEFAULT_GOAL_PROFILE;
    const activeGoalType = goalProfile?.goalType || "none";
    const activeGoalLabel = goalProfile?.goalType
        ? GOAL_PRESETS[goalProfile.goalType]?.label || ""
        : "";
    const activeThemeColor =
        goalProfile?.themeColor ||
        (user
            ? (() => {
                  try {
                      return (
                          localStorage.getItem(`workout_theme_${user.uid}`) ||
                          "auto"
                      );
                  } catch {
                      return "auto";
                  }
              })()
            : "auto");

    useEffect(() => {
        applyThemeColor(activeThemeColor, activeGoalType, activeGoalLabel);
    }, [activeThemeColor, activeGoalType, activeGoalLabel]);

    const handleSkipOnboarding = () => {
        setOnboardingSkipped(true);
        try {
            localStorage.setItem(
                "workout_onboarding_dismissed_at",
                String(Date.now())
            );
        } catch {
            // ignore
        }
    };

    const showOnboarding = Boolean(
        user && profileLoaded && !goalProfile?.goalType && !onboardingSkipped
    );

    const todayRecords = records.filter((item) => item.date === today);
    const todaySets = todayRecords.reduce(
        (sum, item) =>
            item.category === "cardio" ? sum : sum + Number(item.sets || 0),
        0
    );

    if (authLoading) {
        return (
            <div
                className="app-shell"
                style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
            >
                <p style={{ color: "var(--text-sub)" }}>불러오는 중...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div
                className="app-shell"
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "24px",
                    gap: "16px",
                    textAlign: "center"
                }}
            >
                <h1 style={{ fontSize: "24px", fontWeight: 800 }}>운동 기록장</h1>
                <p style={{ fontSize: "14px", color: "var(--text-sub)" }}>
                    구글 계정으로 로그인하고 나만의 운동 기록을 관리하세요.
                </p>
                <button
                    type="button"
                    className="submit-btn"
                    style={{ width: "100%", maxWidth: "280px" }}
                    onClick={handleGoogleLogin}
                >
                    Google 계정으로 시작하기
                </button>
                <button
                    type="button"
                    className="guest-btn"
                    onClick={handleGuestLogin}
                >
                    비회원으로 시작하기
                </button>
                <p style={{ fontSize: "12px", color: "var(--text-sub)", marginTop: "-4px" }}>
                    비회원은 다른 브라우저/기기에서 기록이 연동되지 않습니다.
                </p>

                <ConfirmModal
                    config={confirmConfig}
                    onCancel={() => setConfirmConfig(null)}
                />
                <Toast message={toastMessage} />
            </div>
        );
    }

    return (
        <div className="app-shell">
            <header className="user-bar">
                <div className="user-bar-left">
                    <span className="user-badge">
                        {user.isAnonymous ? "비회원 체험 중" : `${user.displayName || "회원"}님`}
                    </span>
                    <button
                        type="button"
                        className="theme-trigger-btn"
                        onClick={() => setIsThemeModalOpen(true)}
                        aria-label="앱 포인트 컬러 변경"
                        title="앱 포인트 컬러 변경"
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.75 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z" />
                        </svg>
                        <span className="theme-trigger-dot" />
                    </button>
                </div>
                <button
                    type="button"
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    로그아웃
                </button>
            </header>

            <main className="app-content">
                {activeTab === "home" && (
                    <HomeTab
                        today={today}
                        records={records}
                        todayRecords={todayRecords}
                        goals={goals}
                        goalProfile={goalProfile}
                        todaySets={todaySets}
                        todayPlan={todayPlan}
                        savedRoutines={savedRoutines}
                        onRequestDelete={handleRequestDeleteWorkout}
                        onEdit={handleEditWorkout}
                        onOpenAddSheet={handleOpenEmptySheet}
                        onQuickRecord={handleQuickRecord}
                        onStartRoutine={handleStartRoutine}
                        onRemovePlanItem={handleRemovePlanItem}
                        onClearPlan={handleClearPlan}
                        onGoToGoalTab={() => setActiveTab("goal")}
                        onGoToRecommendTab={() => setActiveTab("recommend")}
                    />
                )}

                {activeTab === "recommend" && (
                    <RecommendTab
                        savedRoutines={savedRoutines}
                        onQuickRecord={handleQuickRecord}
                        onStartRoutine={handleStartRoutine}
                        onSaveRoutine={handleSaveRoutine}
                        onRequestDeleteRoutine={handleRequestDeleteRoutine}
                        onNotify={showToast}
                    />
                )}

                {activeTab === "goal" && (
                    <GoalTab
                        goalProfile={goalProfile}
                        onSaveGoalProfile={handleSaveGoalProfile}
                        onClearGoalProfile={handleClearGoalProfile}
                        goals={goals}
                        records={records}
                        onOpenGoalModal={() => setIsGoalModalOpen(true)}
                        onRequestDeleteGoal={handleRequestDeleteGoal}
                    />
                )}

                {activeTab === "history" && (
                    <HistoryTab
                        today={today}
                        records={records}
                        goalProfile={goalProfile}
                        onRequestDelete={handleRequestDeleteWorkout}
                        onEdit={handleEditWorkout}
                        onAddForDate={handleAddForDate}
                        onGoToGoalTab={() => setActiveTab("goal")}
                    />
                )}
            </main>

            {activeTab === "home" && (
                <button
                    type="button"
                    className="fab-btn"
                    onClick={handleOpenEmptySheet}
                    aria-label="운동 기록 추가"
                >
                    +
                </button>
            )}

            <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

            <AddWorkoutSheet
                isOpen={isSheetOpen}
                onClose={handleCloseSheet}
                onSave={handleSaveWorkout}
                onNotify={showToast}
                prefill={sheetPrefill}
                editingRecord={editingRecord}
                targetDate={targetDate}
                records={records}
                goalProfile={effectiveGoalProfile}
            />

            <ConfirmModal
                config={confirmConfig}
                onCancel={() => setConfirmConfig(null)}
            />

            <OneRmGoalModal
                isOpen={isGoalModalOpen}
                onClose={() => setIsGoalModalOpen(false)}
                onSaveGoal={handleSaveGoal}
            />

            <GoalOnboardingModal
                isOpen={showOnboarding}
                onComplete={handleSaveGoalProfile}
                onSkip={handleSkipOnboarding}
            />

            <ThemeColorModal
                isOpen={isThemeModalOpen}
                onClose={() => setIsThemeModalOpen(false)}
                currentThemeColor={activeThemeColor}
                activeGoalType={activeGoalType}
                activeGoalLabel={activeGoalLabel}
                onSelectThemeColor={handleChangeThemeColor}
            />

            <Toast message={toastMessage} />
        </div>
    );
}

export default App;
