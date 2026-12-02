import { useState, useEffect } from "react";
import { db } from "./firebase";
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy
} from "firebase/firestore";
import BottomNav from "./components/BottomNav";
import AddWorkoutSheet from "./components/AddWorkoutSheet";
import ConfirmModal from "./components/ConfirmModal";
import OneRmGoalModal from "./components/OneRmGoalModal";
import RecommendTab from "./pages/RecommendTab";
import HomeTab from "./pages/HomeTab";
import HistoryTab from "./pages/HistoryTab";
import "./App.css";

function App() {
    const [activeTab, setActiveTab] = useState("home");
    const [records, setRecords] = useState([]);
    const [goals, setGoals] = useState([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [sheetPrefill, setSheetPrefill] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

    const today = new Date().toLocaleDateString("sv-SE");

    const fetchRecords = async () => {
        try {
            const q = query(
                collection(db, "workouts"),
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
        try {
            const q = query(
                collection(db, "goals"),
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

    useEffect(() => {
        fetchRecords();
        fetchGoals();
    }, []);

    const handleSaveWorkout = async (workoutData) => {
        try {
            await addDoc(collection(db, "workouts"), {
                date: today,
                ...workoutData,
                createdAt: Date.now()
            });
            fetchRecords();
            setActiveTab("home");
            return true;
        } catch (error) {
            console.error("저장 실패:", error);
            alert("저장에 실패했습니다. 개발자 도구 콘솔을 확인해 주세요.");
            return false;
        }
    };

    const handleSaveGoal = async (goalData) => {
        try {
            await addDoc(collection(db, "goals"), {
                ...goalData,
                createdAt: Date.now()
            });
            fetchGoals();
        } catch (error) {
            console.error("목표 저장 실패:", error);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            await deleteDoc(doc(db, "workouts", deleteTarget.id));
            setDeleteTarget(null);
            fetchRecords();
        } catch (error) {
            console.error("삭제 실패:", error);
        }
    };

    const handleOpenEmptySheet = () => {
        setSheetPrefill(null);
        setIsSheetOpen(true);
    };

    const handleQuickRecord = (exerciseInfo) => {
        setSheetPrefill(exerciseInfo);
        setIsSheetOpen(true);
    };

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

    return (
        <div className="app-shell">
            <main className="app-content">
                {activeTab === "home" && (
                    <HomeTab
                        today={today}
                        records={records}
                        todayRecords={todayRecords}
                        goals={goals}
                        todayVolume={todayVolume}
                        todaySets={todaySets}
                        onRequestDelete={setDeleteTarget}
                        onOpenGoalModal={() => setIsGoalModalOpen(true)}
                    />
                )}

                {activeTab === "recommend" && (
                    <RecommendTab onQuickRecord={handleQuickRecord} />
                )}

                {activeTab === "history" && (
                    <HistoryTab
                        today={today}
                        records={records}
                        onRequestDelete={setDeleteTarget}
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
                onClose={() => setIsSheetOpen(false)}
                onSave={handleSaveWorkout}
                prefill={sheetPrefill}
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
