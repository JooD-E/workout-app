export const ARMS_EXERCISES = [
    {
        name: "덤벨 컬",
        subTarget: "이두근",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            forearm: 0.45,
            "forearm-flexors": 0.45,
            "shoulder-front": 0.25
        },
        tip: "팔꿈치를 몸통 옆에 고정하고 반동 없이 천천히 감아 올리세요."
    },
    {
        name: "이지바 컬",
        subTarget: "이두근 전체 · 고중량",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.55,
            forearm: 0.5,
            "shoulder-front": 0.3
        },
        tip: "손목 부담이 적은 꺾인 그립을 잡고 상체 반동 없이 이두 힘으로만 감아 올리세요."
    },
    {
        name: "해머 컬",
        subTarget: "상완근 · 완요골근(전완)",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 0.95,
            forearm: 0.9,
            "forearm-extensors": 0.75,
            "forearm-flexors": 0.55
        },
        tip: "손바닥이 마주 보게 잡은 채 수직으로 올려 팔 두께감을 채우세요."
    },
    {
        name: "인클라인 덤벨 컬",
        subTarget: "이두근 장두 · 최대 이완",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.45,
            "shoulder-front": 0.35
        },
        tip: "45도 벤치에 등을 기대 팔을 뒤로 늘어뜨린 상태에서 팔꿈치를 고정하고 감아 올리세요."
    },
    {
        name: "프리처 컬",
        subTarget: "이두근 단두 · 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.5,
            forearm: 0.4
        },
        tip: "겨드랑이를 패드 끝에 밀착해 반동을 완전히 차단하고 천천히 내리며 자극을 유지하세요."
    },
    {
        name: "케이블 바이셉스 컬",
        subTarget: "이두근 · 지속 텐션",
        equipment: "cable",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.5,
            forearm: 0.45
        },
        tip: "최상단 수축 지점에서도 텐션이 풀리지 않도록 팔꿈치를 살짝 앞으로 고정하세요."
    },
    {
        name: "케이블 트라이셉스 푸시다운",
        subTarget: "삼두근 외측두 중심",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-lateral": 1.0,
            "triceps-long": 0.65,
            "forearm-flexors": 0.35
        },
        tip: "팔꿈치가 앞뒤로 흔들리지 않게 고정하고 끝까지 펴며 수축하세요."
    },
    {
        name: "오버헤드 트라이셉스 익스텐션",
        subTarget: "삼두근 장두 중심",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-long": 1.0,
            "triceps-lateral": 0.65,
            "forearm-extensors": 0.3
        },
        tip: "팔을 머리 위로 들어 삼두 안쪽(장두)이 충분히 늘어나는 구간까지 내렸다 펴세요."
    },
    {
        name: "라잉 트라이셉스 익스텐션",
        subTarget: "삼두근 장두 · 외측두",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-long": 1.0,
            "triceps-lateral": 0.8,
            "forearm-extensors": 0.35
        },
        tip: "팔을 살짝 정수리 뒤로 기울여 이마~정수리 뒤쪽으로 내리면 장두 자극이 커집니다."
    },
    {
        name: "벤치 딥스",
        subTarget: "삼두근 전체 · 맨몸",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: false,
        emgRatio: {
            "triceps-lateral": 1.0,
            "triceps-long": 0.85,
            "shoulder-front": 0.55,
            "chest-lower": 0.45
        },
        tip: "어깨가 앞으로 말리지 않게 가슴을 펴고 팔꿈치가 직각이 되는 깊이까지만 내려가세요."
    }
];
