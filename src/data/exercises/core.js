export const CORE_EXERCISES = [
    {
        name: "크런치",
        subTarget: "상복부 중심 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-upper": 1.0,
            "abs-lower": 0.55,
            obliques: 0.45
        },
        tip: "목을 당기지 말고 갈비뼈를 골반 쪽으로 말아 올린다는 느낌으로 상복부를 수축하세요."
    },
    {
        name: "행잉 레그 레이즈",
        subTarget: "하복부 중심 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-lower": 1.0,
            "hip-flexor": 0.85,
            "abs-upper": 0.65,
            obliques: 0.55,
            "forearm-flexors": 0.45
        },
        tip: "다리 반동을 줄이고 골반을 배 쪽으로 말아 올리며 하복부에 힘을 주세요."
    },
    {
        name: "플랭크",
        subTarget: "코어 전체 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-upper": 0.9,
            "abs-lower": 0.9,
            obliques: 0.75,
            "serratus-anterior": 0.5,
            "lower-back-erectors": 0.45,
            "shoulder-front": 0.35
        },
        tip: "엉덩이가 처지거나 솟지 않게 일직선을 유지하며 복부와 엉덩이를 조이세요."
    },
    {
        name: "케이블 크런치",
        subTarget: "복직근 상·하부 · 중량",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "abs-upper": 1.0,
            "abs-lower": 0.75,
            obliques: 0.55,
            "lats-lower": 0.3
        },
        tip: "엉덩이 위치를 고정한 상태에서 등을 둥글게 말며 팔꿈치를 허벅지 쪽으로 당기세요."
    },
    {
        name: "레그 레이즈 (라잉)",
        subTarget: "하복부 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-lower": 1.0,
            "hip-flexor": 0.8,
            "abs-upper": 0.55,
            obliques: 0.4
        },
        tip: "허리가 바닥에서 뜨지 않도록 배꼽을 바닥으로 누른 상태에서 다리를 천천히 내리세요."
    },
    {
        name: "바이시클 크런치",
        subTarget: "복사근 · 상·하복부",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            obliques: 1.0,
            "abs-upper": 0.9,
            "abs-lower": 0.8,
            "hip-flexor": 0.65
        },
        tip: "팔꿈치만 흔들지 말고 어깨와 흉추를 반대쪽 무릎 방향으로 회전시키며 수축하세요."
    },
    {
        name: "데드버그",
        subTarget: "심부 코어 · 허리 안전",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-lower": 0.9,
            "abs-upper": 0.85,
            obliques: 0.65,
            "hip-flexor": 0.55
        },
        tip: "허리를 바닥에 밀착한 채 반대쪽 팔과 다리를 천천히 뻗으며 복압을 유지하세요."
    },
    {
        name: "AB 롤아웃 (복근 휠)",
        subTarget: "복직근 전체 · 고강도",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "abs-upper": 1.0,
            "abs-lower": 0.95,
            obliques: 0.7,
            "lats-lower": 0.55,
            "serratus-anterior": 0.5,
            "triceps-long": 0.4
        },
        tip: "허리가 꺾이기 직전까지만 밀고 나가고, 팔이 아닌 복근 힘으로 몸을 말아 돌아오세요."
    },
    {
        name: "러시안 트위스트",
        subTarget: "복사근 회전 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: false,
        emgRatio: {
            obliques: 1.0,
            "abs-upper": 0.7,
            "abs-lower": 0.6,
            "hip-flexor": 0.55
        },
        tip: "등을 곧게 편 채 상체를 45도 뒤로 기울이고 가슴을 좌우로 천천히 비틀어 주세요."
    },
    {
        name: "사이드 플랭크",
        subTarget: "복사근 · 요방형근 · 중둔근",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: false,
        emgRatio: {
            obliques: 1.0,
            "lower-back-ql": 0.8,
            "gluteus-medius": 0.65,
            "abs-lower": 0.5,
            "shoulder-side": 0.4
        },
        tip: "골반이 바닥으로 처지지 않게 옆구리 힘으로 밀어 올리며 머리부터 발끝까지 일직선을 유지하세요."
    }
];
