export const BACK_EXERCISES = [
    {
        name: "랫풀다운",
        subTarget: "광배근 상·중부 너비",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-upper": 1.0,
            "lats-mid": 0.9,
            "lats-lower": 0.65,
            biceps: 0.65,
            "traps-lower": 0.55,
            "deltoid-rear": 0.5,
            "forearm-flexors": 0.45,
            "traps-mid": 0.35
        },
        tip: "가슴을 살짝 열고 팔꿈치를 옆구리 아래로 수직으로 끌어내리세요."
    },
    {
        name: "풀업 (턱걸이)",
        subTarget: "광배근 전체 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "lats-upper": 1.0,
            "lats-mid": 0.95,
            "lats-lower": 0.75,
            biceps: 0.75,
            "forearm-flexors": 0.6,
            "traps-lower": 0.55,
            "deltoid-rear": 0.45,
            "abs-upper": 0.35
        },
        tip: "어깨가 으쓱하지 않게 아래로 내린 상태에서 가슴을 바에 붙이듯 올라가세요."
    },
    {
        name: "어시스트 풀업 머신",
        subTarget: "광배근 너비 · 보조 머신",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-upper": 1.0,
            "lats-mid": 0.9,
            "lats-lower": 0.7,
            biceps: 0.65,
            "traps-lower": 0.5,
            "forearm-flexors": 0.45,
            "deltoid-rear": 0.4
        },
        tip: "보조 무게를 적절히 걸어 반동 없이 광배근이 끝까지 늘어났다가 수축되게 하세요."
    },
    {
        name: "바벨 로우",
        subTarget: "등 두께 · 중부 승모 · 광배",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-mid": 1.0,
            "traps-mid": 0.95,
            "lats-upper": 0.85,
            "lats-lower": 0.75,
            "lower-back-erectors": 0.7,
            "deltoid-rear": 0.65,
            "traps-lower": 0.65,
            biceps: 0.55,
            "forearm-flexors": 0.45,
            "traps-upper": 0.35
        },
        tip: "상체를 45도 숙여 허리를 중립으로 유지하고 배꼽 방향으로 당기세요."
    },
    {
        name: "시티드 케이블 로우",
        subTarget: "등 중앙 · 광배 중·하부",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-mid": 1.0,
            "lats-lower": 0.9,
            "traps-mid": 0.85,
            "traps-lower": 0.65,
            "deltoid-rear": 0.55,
            biceps: 0.55,
            "forearm-flexors": 0.4,
            "lower-back-erectors": 0.35
        },
        tip: "상체 반동을 줄이고 날개뼈를 뒤로 모으면서 명치 아래로 당기세요."
    },
    {
        name: "원암 덤벨 로우",
        subTarget: "광배근 하부 · 좌우 밸런스",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-lower": 1.0,
            "lats-mid": 0.95,
            "traps-mid": 0.75,
            "deltoid-rear": 0.6,
            biceps: 0.55,
            "forearm-flexors": 0.5,
            "lower-back-erectors": 0.4
        },
        tip: "덤벨을 수직으로 들지 말고 골반 쪽으로 포물선을 그리며 당겨 광배 하부를 수축하세요."
    },
    {
        name: "티바 로우",
        subTarget: "등 중앙 두께 · 중부 승모",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "traps-mid": 1.0,
            "lats-mid": 0.95,
            "lats-upper": 0.8,
            "traps-lower": 0.75,
            "deltoid-rear": 0.65,
            "lower-back-erectors": 0.6,
            biceps: 0.5,
            "forearm-flexors": 0.45
        },
        tip: "가슴 패드가 있으면 상체를 밀착하고, 팔꿈치를 뒤로 깊게 뽑아 등 중앙을 조이세요."
    },
    {
        name: "암 풀다운 (스트레이트 암)",
        subTarget: "광배근 고립 · 선피로",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "lats-lower": 1.0,
            "lats-mid": 0.9,
            "lats-upper": 0.75,
            "triceps-long": 0.55,
            "abs-upper": 0.35,
            "deltoid-rear": 0.35
        },
        tip: "팔꿈치를 살짝 고정한 채 광배근 힘만으로 바를 허벅지 앞쪽까지 눌러 내리세요."
    },
    {
        name: "시티드 로우 머신",
        subTarget: "등 중앙 · 허리 부담 감소",
        equipment: "machine",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "traps-mid": 1.0,
            "lats-mid": 0.9,
            "lats-upper": 0.75,
            "deltoid-rear": 0.6,
            biceps: 0.5,
            "traps-lower": 0.5,
            "forearm-flexors": 0.35
        },
        tip: "가슴을 패드에 대고 어깨가 앞으로 말리지 않게 유지하며 천천히 당기세요."
    },
    {
        name: "백 익스텐션",
        subTarget: "척추기립근 · 둔근 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "lower-back-erectors": 1.0,
            "lower-back-ql": 0.75,
            "gluteus-maximus": 0.75,
            "hamstrings-medial": 0.55,
            "hamstrings-lateral": 0.55
        },
        tip: "허리를 과하게 뒤로 꺾지 말고 몸이 일직선이 되는 지점까지만 올라오세요."
    }
];
