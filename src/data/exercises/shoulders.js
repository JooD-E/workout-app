export const SHOULDERS_EXERCISES = [
    {
        name: "오버헤드 프레스",
        subTarget: "전면 · 측면 삼각근",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-front": 1.0,
            "shoulder-side": 0.8,
            "triceps-lateral": 0.7,
            "triceps-long": 0.6,
            "chest-upper": 0.5,
            "traps-upper": 0.5,
            "serratus-anterior": 0.45,
            "abs-upper": 0.35
        },
        tip: "코어에 힘을 주고 바벨이 턱을 스쳐 머리 위로 수직 이동하게 밀어 올리세요."
    },
    {
        name: "덤벨 숄더 프레스",
        subTarget: "전면 · 측면 삼각근 · 균형",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-front": 1.0,
            "shoulder-side": 0.85,
            "triceps-lateral": 0.65,
            "triceps-long": 0.55,
            "traps-upper": 0.5,
            "chest-upper": 0.45
        },
        tip: "팔꿈치를 몸통보다 살짝 앞쪽(견갑면)에 두고 귀 높이까지 내렸다 밀어 올리세요."
    },
    {
        name: "숄더 프레스 머신",
        subTarget: "전면 · 측면 삼각근 · 안정적",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-front": 1.0,
            "shoulder-side": 0.8,
            "triceps-lateral": 0.65,
            "traps-upper": 0.45,
            "chest-upper": 0.4
        },
        tip: "손잡이가 턱~어깨 선에 오게 의자를 맞추고 어깨가 으쓱하지 않게 밀어 올리세요."
    },
    {
        name: "사이드 레터럴 레이즈",
        subTarget: "측면 삼각근 고립",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-side": 1.0,
            "shoulder-front": 0.45,
            "traps-upper": 0.45,
            "deltoid-rear": 0.35
        },
        tip: "승모근 개입을 줄이고 팔꿈치를 옆으로 멀리 던진다는 느낌으로 들어 올리세요."
    },
    {
        name: "케이블 레터럴 레이즈",
        subTarget: "측면 삼각근 · 지속 저항",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-side": 1.0,
            "shoulder-front": 0.4,
            "traps-upper": 0.4,
            "deltoid-rear": 0.35
        },
        tip: "도르래를 손목 높이에 맞추면 시작 구간부터 측면 삼각근에 텐션이 계속 유지됩니다."
    },
    {
        name: "페이스 풀",
        subTarget: "후면 삼각근 · 중부 승모",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.8,
            "traps-lower": 0.65,
            "shoulder-side": 0.4,
            "traps-upper": 0.35,
            biceps: 0.3
        },
        tip: "로프를 이마 쪽으로 당기면서 끝 지점에서 손등을 뒤로 열어주세요."
    },
    {
        name: "리어 델트 플라이",
        subTarget: "후면 삼각근 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.6,
            "traps-lower": 0.4,
            "shoulder-side": 0.3
        },
        tip: "팔을 뒤로 젖힐 때 날개뼈가 과하게 모이지 않게 어깨 뒤쪽 자극에 집중하세요."
    },
    {
        name: "벤트오버 레터럴 레이즈",
        subTarget: "후면 삼각근 · 프리웨이트",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.65,
            "shoulder-side": 0.45,
            "lower-back-erectors": 0.4,
            "traps-lower": 0.4
        },
        tip: "상체를 깊게 숙이고 덤벨을 몸통 옆쪽 대각선 방향으로 넓게 벌려 들어 올리세요."
    },
    {
        name: "업라이트 로우",
        subTarget: "측면 삼각근 · 상부 승모",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-side": 1.0,
            "traps-upper": 0.9,
            "shoulder-front": 0.65,
            biceps: 0.45,
            "forearm-extensors": 0.4
        },
        tip: "어깨 너비 정도로 넓게 잡고 팔꿈치가 손목보다 높게 올라오도록 가슴선까지만 당기세요."
    },
    {
        name: "프론트 레이즈",
        subTarget: "전면 삼각근 고립",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "shoulder-front": 1.0,
            "chest-upper": 0.5,
            "shoulder-side": 0.4,
            "traps-upper": 0.35
        },
        tip: "허리 반동을 쓰지 말고 어깨 높이까지만 천천히 들어 올린 뒤 버티며 내리세요."
    }
];
