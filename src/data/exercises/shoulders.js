export const SHOULDERS_EXERCISES = [
    {
        name: "숄더 프레스",
        subTarget: "전면 · 측면 삼각근 · 기구 선택",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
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
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "dumbbell",
                options: [
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        subTargetOverride: "전면 · 측면 삼각근 · 좌우 균형",
                        tipOverride:
                            "팔꿈치를 몸통보다 살짝 앞쪽(견갑면)에 두고 귀 높이까지 내렸다 밀어 올리세요.",
                        emgDelta: {}
                    },
                    {
                        id: "barbell",
                        label: "바벨 (OHP)",
                        namePrefix: "바벨",
                        equipment: "freeweight",
                        subTargetOverride: "어깨 전체 · 코어 · 스트렝스",
                        tipOverride:
                            "코어에 힘을 주고 바벨이 턱을 스쳐 머리 위로 수직 이동하게 밀어 올리세요.",
                        emgDelta: {
                            "triceps-lateral": 0.05,
                            "triceps-long": 0.05,
                            "serratus-anterior": 0.45,
                            "abs-upper": 0.35
                        }
                    },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        subTargetOverride: "전면 · 측면 삼각근 · 궤적 고정",
                        tipOverride:
                            "바가 턱 앞을 스치도록 벤치 위치를 맞추고 어깨 힘으로만 수직으로 밀어 올리세요.",
                        emgDelta: {
                            "traps-upper": -0.05,
                            "chest-upper": 0.05
                        }
                    },
                    {
                        id: "machine",
                        label: "머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        subTargetOverride: "전면 · 측면 삼각근 · 초보자 추천",
                        tipOverride:
                            "손잡이가 턱~어깨 선에 오게 의자를 맞추고 어깨가 으쓱하지 않게 밀어 올리세요.",
                        emgDelta: {
                            "traps-upper": -0.1,
                            "triceps-long": -0.1
                        }
                    }
                ]
            }
        ],
        tip: "팔꿈치를 살짝 앞쪽(견갑면)에 두고 어깨가 으쓱하지 않게 수직으로 밀어 올리세요."
    },
    {
        name: "아놀드 프레스",
        subTarget: "전면 · 측면 삼각근 · 넓은 가동범위",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-front": 1.0,
            "shoulder-side": 0.9,
            "triceps-lateral": 0.6,
            "traps-upper": 0.5,
            "chest-upper": 0.45
        },
        tip: "손바닥이 얼굴을 향한 상태에서 시작해 올리면서 자연스럽게 회전시켜 밀어 올리세요."
    },
    {
        name: "사이드 레터럴 레이즈",
        subTarget: "측면 삼각근 고립 · 기구 선택",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-side": 1.0,
            "shoulder-front": 0.45,
            "traps-upper": 0.45,
            "deltoid-rear": 0.35
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "dumbbell",
                options: [
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        subTargetOverride: "측면 삼각근 고립 · 프리웨이트",
                        tipOverride:
                            "승모근 개입을 줄이고 팔꿈치를 옆으로 멀리 던진다는 느낌으로 들어 올리세요.",
                        emgDelta: {}
                    },
                    {
                        id: "cable",
                        label: "케이블",
                        namePrefix: "케이블",
                        equipment: "cable",
                        subTargetOverride: "측면 삼각근 · 전 구간 지속 텐션",
                        tipOverride:
                            "도르래를 손목 높이에 맞추면 시작 구간부터 측면 삼각근에 텐션이 계속 유지됩니다.",
                        emgDelta: {
                            "shoulder-side": 0.1,
                            "traps-upper": -0.1
                        }
                    },
                    {
                        id: "machine",
                        label: "머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        subTargetOverride: "측면 삼각근 · 반동 차단",
                        tipOverride:
                            "팔꿈치로 패드를 바깥쪽 위로 밀어 올린다는 느낌으로 천천히 수축하세요.",
                        emgDelta: {
                            "traps-upper": -0.15,
                            "shoulder-front": -0.1
                        }
                    }
                ]
            }
        ],
        tip: "승모근 개입을 줄이고 팔꿈치를 옆으로 멀리 던진다는 느낌으로 들어 올리세요."
    },
    {
        name: "리어 델트 플라이",
        subTarget: "후면 삼각근 고립 · 머신/케이블",
        equipment: "machine",
        supportedEquipments: ["machine", "cable"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.6,
            "traps-lower": 0.4,
            "shoulder-side": 0.3
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "machine",
                options: [
                    {
                        id: "machine",
                        label: "펙덱 머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        tipOverride:
                            "팔을 뒤로 젖힐 때 날개뼈가 과하게 모이지 않게 어깨 뒤쪽 자극에 집중하세요.",
                        emgDelta: {}
                    },
                    {
                        id: "cable",
                        label: "케이블 크로스",
                        namePrefix: "케이블",
                        equipment: "cable",
                        subTargetOverride: "후면 삼각근 · 지속 텐션",
                        tipOverride:
                            "어깨 높이에서 양쪽 케이블을 교차해 잡고 대각선 뒤로 넓게 벌려주세요.",
                        emgDelta: {
                            "deltoid-rear": 0.1,
                            "traps-mid": 0.1
                        }
                    }
                ]
            }
        ],
        tip: "팔을 뒤로 젖힐 때 날개뼈가 과하게 모이지 않게 어깨 뒤쪽 자극에 집중하세요."
    },
    {
        name: "페이스 풀",
        subTarget: "후면 삼각근 · 중하부 승모",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.85,
            "traps-lower": 0.7,
            "shoulder-side": 0.4,
            "traps-upper": 0.35,
            biceps: 0.3
        },
        tip: "로프를 이마 쪽으로 당기면서 끝 지점에서 손등을 뒤로 열어주세요."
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
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "shoulder-side": 1.0,
            "traps-upper": 0.9,
            "shoulder-front": 0.65,
            biceps: 0.45,
            "forearm-extensors": 0.4
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "ezbar",
                options: [
                    { id: "ezbar", label: "이지바/바벨", namePrefix: "바벨", equipment: "freeweight", emgDelta: {} },
                    { id: "dumbbell", label: "덤벨", namePrefix: "덤벨", equipment: "freeweight", emgDelta: { "shoulder-side": 0.1 } },
                    { id: "cable", label: "케이블", namePrefix: "케이블", equipment: "cable", emgDelta: { "shoulder-side": 0.05 } }
                ]
            }
        ],
        tip: "어깨 너비 정도로 넓게 잡고 팔꿈치가 손목보다 높게 올라오도록 가슴선까지만 당기세요."
    },
    {
        name: "프론트 레이즈",
        subTarget: "전면 삼각근 고립",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "shoulder-front": 1.0,
            "chest-upper": 0.5,
            "shoulder-side": 0.4,
            "traps-upper": 0.35
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "dumbbell",
                options: [
                    { id: "dumbbell", label: "덤벨", namePrefix: "덤벨", equipment: "freeweight", emgDelta: {} },
                    { id: "plate", label: "원판(플레이트)", namePrefix: "원판", equipment: "freeweight", emgDelta: { "chest-upper": 0.1 } },
                    { id: "cable", label: "케이블", namePrefix: "케이블", equipment: "cable", emgDelta: {} }
                ]
            }
        ],
        tip: "허리 반동을 쓰지 말고 어깨 높이까지만 천천히 들어 올린 뒤 버티며 내리세요."
    },
    {
        name: "Y 레이즈",
        subTarget: "측면·후면 삼각근 · 하부 승모",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "shoulder-side": 0.95,
            "deltoid-rear": 0.9,
            "traps-lower": 0.85,
            "traps-mid": 0.65,
            "shoulder-front": 0.5
        },
        tip: "인클라인 벤치에 가슴을 대고 가벼운 덤벨로 팔이 Y자가 되게 대각선 위로 들어 올리세요."
    },
    {
        name: "슈러그",
        subTarget: "상부 승모근 집중",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "traps-upper": 1.0,
            "traps-mid": 0.55,
            "forearm-flexors": 0.55
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "dumbbell",
                options: [
                    { id: "dumbbell", label: "덤벨", namePrefix: "덤벨", equipment: "freeweight", emgDelta: {} },
                    { id: "barbell", label: "바벨", namePrefix: "바벨", equipment: "freeweight", emgDelta: { "forearm-flexors": 0.1 } },
                    { id: "smith", label: "스미스", namePrefix: "스미스", equipment: "machine", emgDelta: {} }
                ]
            }
        ],
        tip: "어깨를 돌리지 말고 귀 방향으로 수직으로 끌어올려 1초 멈춘 뒤 천천히 내리세요."
    }
];