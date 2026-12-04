// 한글 외래어 혼동 모음 통일(ㅔ->ㅐ, ㅖ->ㅒ, ㅞ/ㅙ->ㅚ) + 공백/특수문자 제거 정규화
// 예: "랫풀다운" === "렛풀다운", "해머스트렝스" === "헤머스트랭스", "레터럴" === "래터럴"
const HANGUL_BASE = 0xac00;
const HANGUL_END = 0xd7a3;

// 중성 인덱스: 1(ㅐ), 3(ㅒ), 5(ㅔ), 7(ㅖ), 10(ㅙ), 11(ㅚ), 15(ㅞ)
const VOWEL_UNIFY_MAP = {
    5: 1,  // ㅔ -> ㅐ
    7: 3,  // ㅖ -> ㅒ
    10: 11, // ㅙ -> ㅚ
    15: 11  // ㅞ -> ㅚ
};

// 헬스 줄임말 / 영문 동의어 사전 (정규화 후 매칭)
const EXERCISE_ALIAS_MAP = {
    사래래: "사이드래터럴래이즈",
    사래래이즈: "사이드래터럴래이즈",
    밴프: "밴치프래스",
    인클밴치: "인클라인밴치프래스",
    인클라인밴치: "인클라인밴치프래스",
    오프: "오버해드프래스",
    ohp: "오버해드프래스",
    컨밴: "컨밴셔널대드리프트",
    컨밴대드: "컨밴셔널대드리프트",
    루마니안: "루마니안대드리프트",
    rdl: "루마니안대드리프트",
    스모대드: "스모대드리프트",
    랫풀: "랫풀다운",
    풀업: "풀업턱걸이",
    턱걸이: "풀업턱걸이",
    친업: "풀업턱걸이",
    딥: "딥스",
    파이스풀: "패이스풀",
    패이스풀: "패이스풀",
    핵스퀏: "핵스쿼트",
    스퀏: "스쿼트",
    불스스: "불가리안스플릿스쿼트",
    래그익스: "래그익스탠션",
    래그컬: "래그컬",
    힙쓰: "힙쓰러스트",
    바이샙스컬: "바이샙스컬",
    덤밸컬: "바이샙스컬",
    바밸컬: "바이샙스컬",
    푸시다운: "트라이샙스푸시다운",
    라트익: "라잉트라이샙스익스탠션",
    오트익: "오버해드트라이샙스익스탠션",
    행래래: "행잉래그래이즈"
};

// 머신 브랜드명 (키워드 근육 추론 시 노이즈 제거용)
const BRAND_WORDS_NORM = [
    "해머스트랭스",
    "해머",
    "태크노짐",
    "뉴택",
    "라이프피트니스",
    "싸이백스",
    "사이백스",
    "디랙스",
    "파나타",
    "프리코",
    "호이스트",
    "너틸러스",
    "부티빌더",
    "짐래코",
    "아스널",
    "프라임",
    "매트릭스",
    "스타트랙"
];

export function normalizeHangulChar(ch) {
    const code = ch.charCodeAt(0);
    if (code < HANGUL_BASE || code > HANGUL_END) return ch;
    const offset = code - HANGUL_BASE;
    const cho = Math.floor(offset / 588);
    let jung = Math.floor((offset % 588) / 28);
    const jong = offset % 28;
    if (VOWEL_UNIFY_MAP[jung] !== undefined) {
        jung = VOWEL_UNIFY_MAP[jung];
    }
    return String.fromCharCode(HANGUL_BASE + cho * 588 + jung * 28 + jong);
}

export function normalizeExerciseKey(raw = "") {
    const cleaned = String(raw)
        .toLowerCase()
        .replace(/[()[\]{}·•\-_/.,!?'"~`+]/g, " ")
        .replace(/\s+/g, "");

    let unified = "";
    for (let i = 0; i < cleaned.length; i += 1) {
        unified += normalizeHangulChar(cleaned[i]);
    }

    return EXERCISE_ALIAS_MAP[unified] || unified;
}

export function stripBrandWords(normalizedText = "") {
    let result = normalizedText;
    BRAND_WORDS_NORM.forEach((brand) => {
        if (result.includes(brand)) {
            result = result.replaceAll(brand, "");
        }
    });
    return result;
}

// 직접입력 시 사용자가 1~2탭으로 고를 수 있는 부위별 세부 근육 칩 프리셋
export const PART_DETAIL_MUSCLES = {
    chest: [
        { id: "upper", label: "윗가슴", muscles: { "chest-upper": 1.0, "chest-lower": 0.55 } },
        { id: "lower", label: "중·아랫가슴", muscles: { "chest-lower": 1.0, "chest-upper": 0.6 } },
        { id: "front-delt", label: "전면 어깨", muscles: { "shoulder-front": 0.65 } },
        { id: "triceps", label: "삼두", muscles: { "triceps-lateral": 0.55, "triceps-long": 0.45 } }
    ],
    back: [
        { id: "lats", label: "광배근(너비)", muscles: { "lats-upper": 1.0, "lats-mid": 0.9, "lats-lower": 0.75 } },
        { id: "mid-back", label: "등 중앙(두께)", muscles: { "traps-mid": 1.0, "traps-lower": 0.75, "deltoid-rear": 0.65 } },
        { id: "erectors", label: "척추기립근", muscles: { "lower-back-erectors": 0.9, "lower-back-ql": 0.6 } },
        { id: "biceps", label: "이두", muscles: { biceps: 0.55 } }
    ],
    legs: [
        { id: "quads", label: "앞벅지(대퇴사두)", muscles: { quads: 1.0 } },
        { id: "glutes", label: "둔근(힙)", muscles: { "gluteus-maximus": 1.0, "gluteus-medius": 0.7 } },
        { id: "hams", label: "뒷벅지(햄스트링)", muscles: { "hamstrings-medial": 0.95, "hamstrings-lateral": 0.95 } },
        { id: "adductors", label: "내전근", muscles: { adductors: 0.85 } },
        { id: "calves", label: "종아리", muscles: { "calves-gastroc": 1.0, "calves-soleus": 0.8 } }
    ],
    shoulders: [
        { id: "front", label: "전면 삼각근", muscles: { "shoulder-front": 1.0 } },
        { id: "side", label: "측면 삼각근", muscles: { "shoulder-side": 1.0 } },
        { id: "rear", label: "후면 삼각근", muscles: { "deltoid-rear": 1.0, "traps-mid": 0.65 } },
        { id: "traps", label: "상부 승모", muscles: { "traps-upper": 0.95 } }
    ],
    arms: [
        { id: "biceps", label: "이두", muscles: { biceps: 1.0 } },
        { id: "triceps", label: "삼두", muscles: { "triceps-long": 0.95, "triceps-lateral": 1.0 } },
        { id: "forearm", label: "전완", muscles: { forearm: 0.85, "forearm-flexors": 0.8, "forearm-extensors": 0.75 } }
    ],
    core: [
        { id: "abs-upper", label: "상복부", muscles: { "abs-upper": 1.0 } },
        { id: "abs-lower", label: "하복부", muscles: { "abs-lower": 1.0 } },
        { id: "obliques", label: "복사근", muscles: { obliques: 0.95 } }
    ]
};

// 선택한 세부 근육 칩 ID 배열 -> customEmgRatio 객체로 병합
export function buildEmgFromSelectedChips(part, chipIds = []) {
    const presets = PART_DETAIL_MUSCLES[part] || [];
    const selected = presets.filter((p) => chipIds.includes(p.id));
    if (selected.length === 0) return null;

    const merged = {};
    selected.forEach((chip) => {
        Object.entries(chip.muscles).forEach(([mKey, val]) => {
            merged[mKey] = Math.max(merged[mKey] || 0, val);
        });
    });
    return merged;
}

// 키워드 기반 근육 활성도 자동 추론 (직접입력 시 칩을 안 골라도 인체도 정상 작동)
export function inferEmgRatioFromKeywords(rawName = "", part = "chest", partToMuscles = {}) {
    const norm = stripBrandWords(normalizeExerciseKey(rawName));

    // 가슴 키워드
    if (norm.includes("인클라인") && (norm.includes("프래스") || norm.includes("플라이") || part === "chest")) {
        return { "chest-upper": 1.0, "chest-lower": 0.55, "shoulder-front": 0.65, "triceps-lateral": 0.5 };
    }
    if (norm.includes("디클라인") || norm.includes("딥스")) {
        return { "chest-lower": 1.0, "chest-upper": 0.45, "triceps-lateral": 0.7, "shoulder-front": 0.5 };
    }
    if (norm.includes("플라이") || norm.includes("팩댁") || norm.includes("크로스오버")) {
        if (norm.includes("리어") || norm.includes("후면") || part === "shoulders") {
            return { "deltoid-rear": 1.0, "traps-mid": 0.65, "traps-lower": 0.45 };
        }
        return { "chest-lower": 0.95, "chest-upper": 0.85, "shoulder-front": 0.45 };
    }
    if (norm.includes("채스트") || norm.includes("밴치") || norm.includes("푸시업") || norm.includes("푸쉬업")) {
        return { "chest-lower": 1.0, "chest-upper": 0.75, "shoulder-front": 0.6, "triceps-lateral": 0.6 };
    }

    // 등 키워드
    if (norm.includes("풀다운") || norm.includes("풀업") || norm.includes("턱걸이") || norm.includes("친업") || norm.includes("풀오버")) {
        return { "lats-upper": 1.0, "lats-mid": 0.9, "lats-lower": 0.75, "traps-lower": 0.55, biceps: 0.55 };
    }
    if (norm.includes("하이로우")) {
        return { "lats-upper": 1.0, "traps-mid": 0.85, "lats-mid": 0.8, "deltoid-rear": 0.65, biceps: 0.5 };
    }
    if (norm.includes("로우") || norm.includes("당기기")) {
        return { "traps-mid": 0.95, "lats-mid": 0.9, "lats-lower": 0.8, "deltoid-rear": 0.65, "traps-lower": 0.65, biceps: 0.5 };
    }
    if (norm.includes("백익스탠션") || norm.includes("굿모닝")) {
        return { "lower-back-erectors": 1.0, "gluteus-maximus": 0.75, "hamstrings-medial": 0.65 };
    }

    // 하체 키워드
    if (norm.includes("대드리프트") || norm.includes("루마니안")) {
        return { "gluteus-maximus": 1.0, "hamstrings-medial": 0.95, "hamstrings-lateral": 0.95, "lower-back-erectors": 0.85, quads: 0.5 };
    }
    if (norm.includes("힙쓰러스트") || norm.includes("글루트") || norm.includes("힙브릿지")) {
        return { "gluteus-maximus": 1.0, "gluteus-medius": 0.75, "hamstrings-medial": 0.65 };
    }
    if (norm.includes("래그컬")) {
        return { "hamstrings-medial": 1.0, "hamstrings-lateral": 1.0, "calves-gastroc": 0.45 };
    }
    if (norm.includes("래그익스탠션")) {
        return { quads: 1.0 };
    }
    if (norm.includes("카프") || norm.includes("종아리")) {
        return { "calves-gastroc": 1.0, "calves-soleus": 0.85 };
    }
    if (norm.includes("어덕션") || norm.includes("내전")) {
        return { adductors: 1.0, "gluteus-maximus": 0.4 };
    }
    if (norm.includes("스쿼트") || norm.includes("래그프래스") || norm.includes("런지") || norm.includes("스탭업")) {
        return { quads: 1.0, "gluteus-maximus": 0.85, "hamstrings-medial": 0.55, adductors: 0.5 };
    }

    // 어깨 키워드
    if (norm.includes("래터럴") || norm.includes("사이드") || norm.includes("업라이트")) {
        return { "shoulder-side": 1.0, "shoulder-front": 0.45, "traps-upper": 0.5 };
    }
    if (norm.includes("패이스풀") || norm.includes("리어") || norm.includes("후면")) {
        return { "deltoid-rear": 1.0, "traps-mid": 0.8, "traps-lower": 0.65 };
    }
    if (norm.includes("슈러그") || norm.includes("승모")) {
        return { "traps-upper": 1.0, "traps-mid": 0.55 };
    }
    if (norm.includes("숄더") || norm.includes("오버해드") || norm.includes("밀리터리") || norm.includes("프론트래이즈")) {
        return { "shoulder-front": 1.0, "shoulder-side": 0.8, "triceps-lateral": 0.6 };
    }

    // 팔 키워드
    if (norm.includes("푸시다운") || norm.includes("트라이샙") || norm.includes("삼두") || norm.includes("킥백")) {
        return { "triceps-lateral": 1.0, "triceps-long": 0.9 };
    }
    if (norm.includes("컬") || norm.includes("이두") || norm.includes("바이샙")) {
        return { biceps: 1.0, forearm: 0.55 };
    }
    if (norm.includes("리스트") || norm.includes("전완")) {
        return { forearm: 1.0, "forearm-flexors": 0.9, "forearm-extensors": 0.85 };
    }

    // 복근 키워드
    if (norm.includes("래그래이즈") || norm.includes("하복")) {
        return { "abs-lower": 1.0, "abs-upper": 0.7, "hip-flexor": 0.5 };
    }
    if (norm.includes("트위스트") || norm.includes("사이드플랭크") || norm.includes("복사")) {
        return { obliques: 1.0, "abs-upper": 0.6 };
    }
    if (norm.includes("크런치") || norm.includes("플랭크") || norm.includes("싯업") || norm.includes("복근")) {
        return { "abs-upper": 1.0, "abs-lower": 0.75, obliques: 0.55 };
    }

    // 부위 기본값 폴백
    const fallback = {};
    (partToMuscles[part] || []).forEach((m) => {
        fallback[m] = 0.85;
    });
    return fallback;
}

// 직접입력 시 유사한 기존 추천 종목 또는 과거 기록 최대 3개 제안
export function findSimilarExercises(inputName = "", recommendExercisesMap = {}, pastRecords = []) {
    const queryKey = normalizeExerciseKey(inputName);
    if (!queryKey || queryKey.length < 2) return [];

    const queryStripped = stripBrandWords(queryKey);
    const candidates = [];
    const seenKeys = new Set();

    // 1. 추천 종목에서 검색
    Object.entries(recommendExercisesMap).forEach(([partId, list]) => {
        (list || []).forEach((ex) => {
            const exKey = normalizeExerciseKey(ex.name);
            if (seenKeys.has(exKey)) return;

            const isExact = exKey === queryKey || (queryStripped.length >= 2 && exKey === queryStripped);
            const isPartial =
                exKey.includes(queryKey) ||
                queryKey.includes(exKey) ||
                (queryStripped.length >= 2 &&
                    (exKey.includes(queryStripped) || queryStripped.includes(exKey)));

            if (isExact || isPartial) {
                seenKeys.add(exKey);
                candidates.push({
                    type: "preset",
                    part: partId,
                    name: ex.name,
                    exercise: ex,
                    score: isExact ? 100 : 60
                });
            }
        });
    });

    // 2. 과거 직접입력 기록에서 검색
    (pastRecords || []).forEach((rec) => {
        if (!rec?.name) return;
        const recKey = normalizeExerciseKey(rec.name);
        if (seenKeys.has(recKey)) return;

        const isExact = recKey === queryKey;
        const isPartial = recKey.includes(queryKey) || queryKey.includes(recKey);
        if (isExact || isPartial) {
            seenKeys.add(recKey);
            candidates.push({
                type: "history",
                part: rec.part || "chest",
                name: rec.name,
                record: rec,
                score: isExact ? 90 : 50
            });
        }
    });

    return candidates.sort((a, b) => b.score - a.score).slice(0, 3);
}
