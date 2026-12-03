import { useState, useEffect } from "react";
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
import RecommendTab from "./pages/RecommendTab";
import HomeTab from "./pages/HomeTab";
import HistoryTab from "./pages/HistoryTab";
import GoalTab from "./pages/GoalTab";
import { DEFAULT_GOAL_PROFILE } from "./data/goalGuides";
import "./App.css";

function App() {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("home");
    const [records, setRecords] = useState([]);
    const [goals, setGoals] = useState([]);
    const [goalProfile, setGoalProfile] = useState(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [sheetPrefill, setSheetPrefill] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [targetDate, setTargetDate] = useState(null);

    const getTodayString = () => new Date().toLocaleDateString("sv-SE");
    const [today, setToday] = useState(getTodayString);

    const [todayPlan, setTodayPlan] = useState(null);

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
    };

    const handleRemovePlanItem = (uid) => {
        if (!todayPlan) return;
        const nextItems = todayPlan.items.filter((item) => item.uid !== uid);
        saveTodayPlan(nextItems.length > 0 ? { ...todayPlan, items: nextItems } : null);
    };

    const handleClearPlan = () => {
        saveTodayPlan(null);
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

    const fetchRecords = async () => {
        if (!user) return;
        try {
            const q = query(
                collection(db, "users", user.uid, "workouts"),
                orderBy("createdAt", "desc")
            );
            const snapshot = await getDocs(q);
            const list = snapshot.docs.map((item) => ({
                id: item.id,
                ...item.data()
            }));
            setRecords(list);
        } catch (error) {
            console.error("불러오기 실패:", error);
        }
    };

    const fetchGoals = async () => {
        if (!user) return;
        try {
            const q = query(
                collection(db, "users", user.uid, "goals"),
                orderBy("createdAt", "desc")
            );
            const snapshot = await getDocs(q);
            const list = snapshot.docs.map((item) => ({
                id: item.id,
                ...item.data()
            }));
            setGoals(list);
        } catch (error) {
            console.error("목표 불러오기 실패:", error);
        }
    };

    const fetchGoalProfile = async () => {
        if (!user) return;
        try {
            const ref = doc(db, "users", user.uid, "settings", "profile");
            const snap = await getDoc(ref);
            if (snap.exists()) {
                setGoalProfile(snap.data());
            } else {
                setGoalProfile(null);
            }
        } catch (error) {
            console.error("목표 설정 불러오기 실패:", error);
        }
    };

    const handleSaveGoalProfile = async (profileData) => {
        if (!user) return;
        try {
            const ref = doc(db, "users", user.uid, "settings", "profile");
            await setDoc(ref, {
                ...profileData,
                updatedAt: new Date().toISOString()
            });
            setGoalProfile(profileData);
            alert("운동 목표가 저장되었습니다.");
        } catch (error) {
            console.error("목표 설정 저장 실패:", error);
            alert("목표 저장에 실패했습니다.");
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
            setGoalProfile(null);
            return;
        }
        fetchRecords();
        fetchGoals();
        fetchGoalProfile();
    }, [user]);

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("구글 로그인 실패:", error);
            alert("로그인에 실패했습니다.");
        }
    };

    const handleGuestLogin = async () => {
        const ok = window.confirm(
            "비회원으로 시작하면 현재 브라우저에서만 기록이 유지되며, 다른 브라우저나 기기에서는 저장된 기록을 불러올 수 없습니다.\n그래도 비회원으로 시작할까요?"
        );
        if (!ok) return;

        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("비회원 로그인 실패:", error);
            alert("비회원 시작에 실패했습니다.");
        }
    };

    const handleLogout = async () => {
        if (user?.isAnonymous) {
            const ok = window.confirm(
                "비회원 상태에서 로그아웃하면 현재 저장된 기록에 다시 접근할 수 없습니다. 로그아웃할까요?"
            );
            if (!ok) return;
        }
        await signOut(auth);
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
            } else {
                await addDoc(collection(db, "users", user.uid, "workouts"), {
                    ...workoutData,
                    date: targetDate || today,
                    createdAt: new Date().toISOString()
                });
            }
            await fetchRecords();
            return true;
        } catch (error) {
            console.error("운동 기록 저장/수정 실패:", error);
            alert("저장에 실패했습니다.");
            return false;
        }
    };

    const handleSaveGoal = async (goalData) => {
        if (!user) return;
        try {
            await addDoc(collection(db, "users", user.uid, "goals"), {
                ...goalData,
                createdAt: Date.now()
            });
            fetchGoals();
        } catch (error) {
            console.error("목표 저장 실패:", error);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget || !user) return;

        try {
            await deleteDoc(doc(db, "users", user.uid, "workouts", deleteTarget.id));
            setDeleteTarget(null);
            fetchRecords();
        } catch (error) {
            console.error("삭제 실패:", error);
        }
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
    const todayRecords = records.filter((item) => item.date === today);
    const todayVolume = todayRecords.reduce(
        (sum, item) =>
            sum +
            Number(item.weight || 0) *
                Number(item.reps || 0) *
                Number(item.sets || 0),
        0
    );
    const todaySets = todayRecords.reduce(
        (sum, item) => sum + Number(item.sets || 0),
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
                    * 비회원은 다른 브라우저/기기에서 기록이 연동되지 않습니다.
                </p>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <header className="user-bar">
                <span className="user-badge">
                    {user.isAnonymous ? "비회원 체험 중" : `${user.displayName || "회원"}님`}
                </span>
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
                        goalProfile={effectiveGoalProfile}
                        todaySets={todaySets}
                        todayPlan={todayPlan}
                        onRequestDelete={setDeleteTarget}
                        onEdit={handleEditWorkout}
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
                        onQuickRecord={handleQuickRecord}
                        onStartRoutine={handleStartRoutine}
                    />
                )}

                {activeTab === "goal" && (
                    <GoalTab
                        goalProfile={goalProfile}
                        onSaveGoalProfile={handleSaveGoalProfile}
                        goals={goals}
                        records={records}
                        onOpenGoalModal={() => setIsGoalModalOpen(true)}
                    />
                )}

                {activeTab === "history" && (
                    <HistoryTab
                        today={today}
                        records={records}
                        goalProfile={effectiveGoalProfile}
                        onRequestDelete={setDeleteTarget}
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
                prefill={sheetPrefill}
                editingRecord={editingRecord}
                targetDate={targetDate}
                records={records}
                goalProfile={effectiveGoalProfile}
            />

            <ConfirmModal
                targetItem={deleteTarget}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />

            <OneRmGoalModal
                isOpen={isGoalModalOpen}
                onClose={() => setIsGoalModalOpen(false)}
                onSaveGoal={handleSaveGoal}
            />
        </div>
    );
}

export default App;