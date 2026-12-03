import { RECOMMEND_EXERCISES } from "./recommendData";
import {
    getDefaultVariantOptions,
    resolveExerciseVariant
} from "./exerciseVariants";

export const WORKOUT_ROUTINES = {
    chest: [
        {
            id: "chest-all",
            title: "가슴 전체 밸런스 루틴",
            badge: "기본 추천",
            focus: "윗·중·아랫가슴 균형 발달",
            items: [
                { part: "chest", baseName: "벤치프레스", variantOptions: { angle: "flat", equip: "barbell" } },
                { part: "chest", baseName: "벤치프레스", variantOptions: { angle: "incline", equip: "dumbbell" } },
                { part: "chest", baseName: "체스트 플라이", variantOptions: { style: "pecdeck" } },
                { part: "chest", baseName: "딥스 (가슴)", variantOptions: { mode: "bw" } }
            ]
        },
        {
            id: "chest-upper",
            title: "윗가슴(상부) 집중 루틴",
            badge: "상부 타겟",
            focus: "쇄골 아래 볼륨 · 전면 프레임",
            items: [
                { part: "chest", baseName: "벤치프레스", variantOptions: { angle: "incline", equip: "smith" } },
                { part: "chest", baseName: "체스트 플라이", variantOptions: { style: "incline-db" } },
                { part: "chest", baseName: "케이블 플라이", variantOptions: { angle: "low" } },
                { part: "chest", baseName: "랜드마인 프레스" }
            ]
        },
        {
            id: "chest-inner",
            title: "가슴 안쪽 · 라인 정리 루틴",
            badge: "수축 고립",
            focus: "중앙 수축감 · 지속 긴장",
            items: [
                { part: "chest", baseName: "벤치프레스", variantOptions: { angle: "flat", equip: "dumbbell" } },
                { part: "chest", baseName: "스퀴즈 프레스", variantOptions: { angle: "incline" } },
                { part: "chest", baseName: "케이블 플라이", variantOptions: { angle: "mid" } },
                { part: "chest", baseName: "체스트 플라이", variantOptions: { style: "pecdeck" } }
            ]
        },
        {
            id: "chest-lower",
            title: "아랫가슴 · 볼륨 루틴",
            badge: "하부 타겟",
            focus: "하부 라인 선명도 · 어깨 부담 감소",
            items: [
                { part: "chest", baseName: "벤치프레스", variantOptions: { angle: "decline", equip: "barbell" } },
                { part: "chest", baseName: "딥스 (가슴)", variantOptions: { mode: "bw" } },
                { part: "chest", baseName: "케이블 플라이", variantOptions: { angle: "high" } },
                { part: "chest", baseName: "푸시업", variantOptions: { angle: "flat", grip: "standard" } }
            ]
        }
    ],
    back: [
        {
            id: "back-all",
            title: "등 전체 밸런스 루틴",
            badge: "기본 추천",
            focus: "광배 너비 + 등 중앙 두께 균형",
            items: [
                { part: "back", baseName: "랫풀다운", variantOptions: { grip: "wide" } },
                { part: "back", baseName: "바벨 로우", variantOptions: { grip: "over", equip: "barbell" } },
                { part: "back", baseName: "시티드 로우", variantOptions: { equip: "cable", grip: "narrow" } },
                { part: "back", baseName: "암 풀다운", variantOptions: { handle: "bar" } }
            ]
        },
        {
            id: "back-width",
            title: "등 너비(광배근) 집중 루틴",
            badge: "역삼각형",
            focus: "광배 상·중·하부 수직 당기기",
            items: [
                { part: "back", baseName: "풀업 (턱걸이)", variantOptions: { grip: "over", mode: "bw" } },
                { part: "back", baseName: "랫풀다운", variantOptions: { grip: "wide" } },
                { part: "back", baseName: "랫풀다운", variantOptions: { grip: "under" } },
                { part: "back", baseName: "암 풀다운", variantOptions: { handle: "rope" } }
            ]
        },
        {
            id: "back-thickness",
            title: "등 두께 · 중앙(능형근·승모) 루틴",
            badge: "등 중앙",
            focus: "능형근 · 중하부 승모 · 후면 두께감",
            items: [
                { part: "back", baseName: "티바 로우", variantOptions: { grip: "wide", style: "supported" } },
                { part: "back", baseName: "시티드 로우", variantOptions: { equip: "cable", grip: "wide" } },
                { part: "back", baseName: "바벨 로우", variantOptions: { grip: "over", equip: "barbell" } },
                { part: "back", baseName: "페이스 풀" }
            ]
        },
        {
            id: "back-spine-safe",
            title: "허리 부담 적은 등 루틴",
            badge: "허리 보호",
            focus: "패드 지지 · 머신/케이블 중심",
            items: [
                { part: "back", baseName: "랫풀다운", variantOptions: { grip: "parallel" } },
                { part: "back", baseName: "시티드 로우", variantOptions: { equip: "machine", grip: "parallel" } },
                { part: "back", baseName: "원암 덤벨 로우", variantOptions: { path: "hip" } },
                { part: "back", baseName: "암 풀다운", variantOptions: { handle: "rope" } }
            ]
        }
    ],
    legs: [
        {
            id: "legs-all",
            title: "하체 전체 밸런스 루틴",
            badge: "기본 추천",
            focus: "앞벅지 · 둔근 · 햄스트링 풀코스",
            items: [
                { part: "legs", baseName: "스쿼트", variantOptions: { stance: "standard", equip: "barbell" } },
                { part: "legs", baseName: "루마니안 데드리프트", variantOptions: { equip: "barbell" } },
                { part: "legs", baseName: "레그 프레스", variantOptions: { foot: "mid" } },
                { part: "legs", baseName: "레그 컬", variantOptions: { posture: "lying" } }
            ]
        },
        {
            id: "legs-quad",
            title: "앞벅지(대퇴사두) 집중 루틴",
            badge: "대퇴사두",
            focus: "무릎 굴곡 극대화 · 앞허벅지 볼륨",
            items: [
                { part: "legs", baseName: "핵 스쿼트" },
                { part: "legs", baseName: "레그 프레스", variantOptions: { foot: "low" } },
                { part: "legs", baseName: "불가리안 스플릿 스쿼트", variantOptions: { focus: "quad" } },
                { part: "legs", baseName: "레그 익스텐션" }
            ]
        },
        {
            id: "legs-posterior",
            title: "둔근 · 뒷벅지(후면) 집중 루틴",
            badge: "힙 · 햄스트링",
            focus: "대둔근 · 중둔근 · 햄스트링 강화",
            items: [
                { part: "legs", baseName: "힙 쓰러스트", variantOptions: { equip: "barbell" } },
                { part: "legs", baseName: "루마니안 데드리프트", variantOptions: { equip: "dumbbell" } },
                { part: "legs", baseName: "레그 프레스", variantOptions: { foot: "high" } },
                { part: "legs", baseName: "레그 컬", variantOptions: { posture: "seated" } }
            ]
        }
    ],
    shoulders: [
        {
            id: "shoulders-all",
            title: "어깨 전체 밸런스 루틴",
            badge: "기본 추천",
            focus: "전면 · 측면 · 후면 3면 입체감",
            items: [
                { part: "shoulders", baseName: "숄더 프레스", variantOptions: { equip: "dumbbell" } },
                { part: "shoulders", baseName: "사이드 레터럴 레이즈", variantOptions: { equip: "dumbbell" } },
                { part: "shoulders", baseName: "리어 델트 플라이", variantOptions: { equip: "machine" } },
                { part: "shoulders", baseName: "페이스 풀" }
            ]
        },
        {
            id: "shoulders-frame",
            title: "어깨 넓이(측면·후면) 프레임 루틴",
            badge: "프레임 확장",
            focus: "측면 뽕 · 후면 입체감 집중",
            items: [
                { part: "shoulders", baseName: "사이드 레터럴 레이즈", variantOptions: { equip: "cable" } },
                { part: "shoulders", baseName: "업라이트 로우", variantOptions: { equip: "ezbar" } },
                { part: "shoulders", baseName: "리어 델트 플라이", variantOptions: { equip: "cable" } },
                { part: "shoulders", baseName: "Y 레이즈" }
            ]
        },
        {
            id: "shoulders-front",
            title: "전면 어깨 · 고중량 프레스 루틴",
            badge: "스트렝스",
            focus: "전면 볼륨 · 오버헤드 밀기 강화",
            items: [
                { part: "shoulders", baseName: "숄더 프레스", variantOptions: { equip: "barbell" } },
                { part: "shoulders", baseName: "아놀드 프레스" },
                { part: "shoulders", baseName: "프론트 레이즈", variantOptions: { equip: "dumbbell" } },
                { part: "shoulders", baseName: "사이드 레터럴 레이즈", variantOptions: { equip: "machine" } }
            ]
        }
    ],
    arms: [
        {
            id: "arms-all",
            title: "이두 + 삼두 팔 전체 루틴",
            badge: "기본 추천",
            focus: "이두 · 삼두 균형 볼륨",
            items: [
                { part: "arms", baseName: "바이셉스 컬", variantOptions: { equip: "ezbar" } },
                { part: "arms", baseName: "트라이셉스 푸시다운", variantOptions: { handle: "rope" } },
                { part: "arms", baseName: "해머 컬", variantOptions: { equip: "dumbbell" } },
                { part: "arms", baseName: "오버헤드 트라이셉스 익스텐션", variantOptions: { equip: "cable" } }
            ]
        },
        {
            id: "arms-biceps",
            title: "이두 · 전완 집중 루틴",
            badge: "이두 타겟",
            focus: "장두 이완 · 단두 고립 · 팔 두께",
            items: [
                { part: "arms", baseName: "바이셉스 컬", variantOptions: { equip: "barbell" } },
                { part: "arms", baseName: "인클라인 덤벨 컬" },
                { part: "arms", baseName: "프리처 컬", variantOptions: { equip: "machine" } },
                { part: "arms", baseName: "해머 컬", variantOptions: { equip: "rope" } }
            ]
        },
        {
            id: "arms-triceps",
            title: "삼두(장두·외측두) 집중 루틴",
            badge: "삼두 타겟",
            focus: "팔 둘레 2/3 차지하는 삼두 집중 공략",
            items: [
                { part: "arms", baseName: "클로즈그립 벤치프레스", variantOptions: { equip: "barbell" } },
                { part: "arms", baseName: "오버헤드 트라이셉스 익스텐션", variantOptions: { equip: "cable" } },
                { part: "arms", baseName: "라잉 트라이셉스 익스텐션", variantOptions: { equip: "ezbar" } },
                { part: "arms", baseName: "트라이셉스 푸시다운", variantOptions: { handle: "rope" } }
            ]
        }
    ],
    core: [
        {
            id: "core-all",
            title: "복근 · 코어 전체 루틴",
            badge: "기본 추천",
            focus: "상복부 · 하복부 · 복사근 균형",
            items: [
                { part: "core", baseName: "행잉 레그 레이즈" },
                { part: "core", baseName: "케이블 크런치" },
                { part: "core", baseName: "바이시클 크런치" },
                { part: "core", baseName: "플랭크" }
            ]
        },
        {
            id: "core-safe",
            title: "허리 부담 없는 코어 안정화 루틴",
            badge: "허리 보호",
            focus: "심부 코어 · 복압 강화",
            items: [
                { part: "core", baseName: "데드버그" },
                { part: "core", baseName: "플랭크" },
                { part: "core", baseName: "사이드 플랭크" },
                { part: "core", baseName: "크런치" }
            ]
        }
    ]
};

// 루틴 아이템을 편집 가능한 상태 객체로 변환
export function instantiateRoutineItems(routine) {
    if (!routine || !Array.isArray(routine.items)) return [];
    const stamp = Date.now();
    return routine.items
        .map((item, idx) => {
            const list = RECOMMEND_EXERCISES[item.part] || [];
            const baseEx = list.find((ex) => ex.name === item.baseName);
            if (!baseEx) return null;
            const variantOptions = {
                ...getDefaultVariantOptions(baseEx),
                ...(item.variantOptions || {})
            };
            return {
                uid: `${routine.id}_${idx}_${stamp}`,
                part: item.part,
                baseName: baseEx.name,
                variantOptions
            };
        })
        .filter(Boolean);
}

// 편집 중인 루틴 아이템 배열 -> 옵션이 반영된 최종 운동 리스트로 변환
export function resolveRoutineDraft(draftItems = []) {
    return draftItems
        .map((item) => {
            const list = RECOMMEND_EXERCISES[item.part] || [];
            const baseEx = list.find((ex) => ex.name === item.baseName);
            if (!baseEx) return null;
            const resolved = resolveExerciseVariant(baseEx, item.variantOptions);
            return {
                uid: item.uid,
                part: item.part,
                baseName: baseEx.name,
                baseExercise: baseEx,
                variantOptions: resolved.selectedOptions || {},
                name: resolved.name,
                subTarget: resolved.subTarget,
                equipment: resolved.equipment,
                isBodyweight: resolved.isBodyweight,
                emgRatio: resolved.emgRatio
            };
        })
        .filter(Boolean);
}

// 루틴 내 전체 종목의 근육 활성도를 합산·정규화 (MuscleMap 미리보기용)
export function aggregateRoutineEmgRatio(resolvedItems = []) {
    const sumMap = {};
    resolvedItems.forEach((item) => {
        Object.entries(item.emgRatio || {}).forEach(([muscleKey, ratio]) => {
            sumMap[muscleKey] = (sumMap[muscleKey] || 0) + Number(ratio || 0);
        });
    });

    const values = Object.values(sumMap);
    const maxVal = values.length > 0 ? Math.max(...values) : 0;
    const normalized = {};

    if (maxVal > 0) {
        Object.entries(sumMap).forEach(([muscleKey, val]) => {
            const norm = Math.round((val / maxVal) * 100) / 100;
            if (norm >= 0.15) {
                normalized[muscleKey] = norm;
            }
        });
    }

    return normalized;
}