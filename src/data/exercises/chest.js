export const CHEST_EXERCISES = [
    {
        name: "벤치프레스",
        subTarget: "가슴 전체 (중·하부 중심)",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.85,
            "shoulder-front": 0.7,
            "triceps-lateral": 0.65,
            "triceps-long": 0.5,
            "serratus-anterior": 0.35
        },
        tip: "견갑골을 고정하고 가슴 중앙선으로 바벨을 내린 뒤 밀어 올리세요."
    },
    {
        name: "인클라인 덤벨 프레스",
        subTarget: "윗가슴 · 전면 삼각근",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-upper": 1.0,
            "shoulder-front": 0.85,
            "chest-lower": 0.6,
            "triceps-lateral": 0.55,
            "triceps-long": 0.45,
            "serratus-anterior": 0.35
        },
        tip: "벤치를 30도 정도로 세우고 팔꿈치가 어깨보다 살짝 아래로 내려오게 잡으세요."
    },
    {
        name: "인클라인 스미스 머신 프레스",
        subTarget: "윗가슴 집중 · 안정적 궤적",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-upper": 1.0,
            "shoulder-front": 0.75,
            "chest-lower": 0.55,
            "triceps-lateral": 0.55,
            "triceps-long": 0.4
        },
        tip: "쇄골 아래 3~5cm 지점에 바가 닿도록 벤치 위치를 맞추고 수직으로 밀어 올리세요."
    },
    {
        name: "덤벨 벤치프레스",
        subTarget: "가슴 전체 · 가동범위 확장",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.85,
            "shoulder-front": 0.65,
            "triceps-lateral": 0.6,
            "triceps-long": 0.45,
            "serratus-anterior": 0.35
        },
        tip: "바벨보다 깊게 늘려주되 덤벨을 모을 때 어깨가 말리지 않게 가슴을 열어두세요."
    },
    {
        name: "체스트 프레스 머신",
        subTarget: "가슴 전체 · 초보자 추천",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.8,
            "triceps-lateral": 0.6,
            "shoulder-front": 0.55,
            "triceps-long": 0.4
        },
        tip: "손잡이가 가슴 중앙선에 오도록 의자 높이를 조절하고 팔꿈치를 끝까지 잠그지 마세요."
    },
    {
        name: "체스트 플라이 (펙덱)",
        subTarget: "가슴 안쪽 · 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.85,
            "shoulder-front": 0.35,
            biceps: 0.25
        },
        tip: "팔을 살짝 굽힌 상태를 유지하며 가슴 근육으로 안아 모으듯 수축하세요."
    },
    {
        name: "케이블 크로스오버",
        subTarget: "아랫가슴 · 지속 긴장",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.65,
            "shoulder-front": 0.45,
            "serratus-anterior": 0.4,
            "abs-upper": 0.3
        },
        tip: "상체를 살짝 숙이고 케이블을 배꼽 앞쪽으로 모으며 1초간 강하게 수축하세요."
    },
    {
        name: "로우 케이블 플라이",
        subTarget: "윗가슴 고립",
        equipment: "cable",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "chest-upper": 1.0,
            "shoulder-front": 0.65,
            "chest-lower": 0.45,
            biceps: 0.3
        },
        tip: "도르래를 가장 아래에 두고 팔을 대각선 위로 퍼 올리듯 윗가슴을 모아주세요."
    },
    {
        name: "딥스 (가슴)",
        subTarget: "아랫가슴 · 삼두 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "triceps-lateral": 0.85,
            "triceps-long": 0.75,
            "shoulder-front": 0.7,
            "chest-upper": 0.5,
            "serratus-anterior": 0.45
        },
        tip: "상체를 15~20도 앞으로 기울이고 팔꿈치를 살짝 벌려 아랫가슴에 체중을 실으세요."
    },
    {
        name: "푸시업",
        subTarget: "가슴 전체 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.8,
            "triceps-lateral": 0.7,
            "shoulder-front": 0.65,
            "serratus-anterior": 0.55,
            "triceps-long": 0.45,
            "abs-upper": 0.35,
            "abs-lower": 0.35
        },
        tip: "허리가 꺾이지 않게 복부에 힘을 준 채 가슴이 바닥에 닿기 직전까지 내려가세요."
    }
];
