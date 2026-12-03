export const BACK_EXERCISES = [
    {
        name: "랫풀다운",
        subTarget: "광배근 · 그립별 타겟 조절",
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
        optionGroups: [
            {
                id: "grip",
                label: "그립",
                defaultValue: "wide",
                options: [
                    {
                        id: "wide",
                        label: "와이드",
                        namePrefix: "와이드",
                        subTargetOverride: "광배근 상·중부 너비 집중",
                        tipOverride:
                            "어깨보다 1.5배 넓게 잡고 가슴을 연 채 팔꿈치를 옆구리 아래로 끌어내리세요.",
                        emgDelta: {
                            "lats-upper": 0.15,
                            "traps-mid": 0.1
                        }
                    },
                    {
                        id: "parallel",
                        label: "패러럴 (맥그립)",
                        namePrefix: "패러럴",
                        subTargetOverride: "광배근 중·하부 · 등 중앙",
                        tipOverride:
                            "손바닥이 마주보는 중립 그립으로 상체를 살짝 젖혀 명치 쪽으로 깊게 당기세요.",
                        emgDelta: {
                            "lats-mid": 0.2,
                            "lats-lower": 0.25,
                            "traps-mid": 0.2,
                            biceps: 0.1
                        }
                    },
                    {
                        id: "narrow",
                        label: "내로우 (V바)",
                        namePrefix: "내로우",
                        subTargetOverride: "광배근 하부 · 가동범위 극대화",
                        tipOverride:
                            "V바로 좁게 잡고 팔꿈치를 몸통 앞쪽 아래로 내리며 광배 하부를 길게 늘리고 조이세요.",
                        emgDelta: {
                            "lats-lower": 0.4,
                            "lats-mid": 0.2,
                            "lats-upper": -0.25,
                            "traps-lower": 0.15
                        }
                    },
                    {
                        id: "under",
                        label: "언더그립",
                        namePrefix: "언더그립",
                        subTargetOverride: "광배근 하부 · 이두 개입 증가",
                        tipOverride:
                            "어깨너비 언더그립으로 팔꿈치를 몸 옆에 붙여 배꼽 방향으로 당겨 내리세요.",
                        emgDelta: {
                            "lats-lower": 0.45,
                            biceps: 0.3,
                            "lats-upper": -0.2,
                            "forearm-flexors": 0.15
                        }
                    }
                ]
            }
        ],
        tip: "가슴을 살짝 열고 팔꿈치를 옆구리 아래로 수직으로 끌어내리세요."
    },
    {
        name: "풀업 (턱걸이)",
        subTarget: "광배근 전체 · 그립/보조 선택",
        equipment: "bodyweight",
        supportedEquipments: ["bodyweight", "machine"],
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
        optionGroups: [
            {
                id: "grip",
                label: "그립",
                defaultValue: "over",
                options: [
                    {
                        id: "over",
                        label: "와이드 (오버)",
                        namePrefix: "와이드",
                        subTargetOverride: "광배근 상·중부 너비",
                        emgDelta: {
                            "lats-upper": 0.15,
                            "traps-mid": 0.1
                        }
                    },
                    {
                        id: "neutral",
                        label: "패러럴 (뉴트럴)",
                        namePrefix: "패러럴",
                        subTargetOverride: "광배 중·하부 · 어깨 부담 감소",
                        emgDelta: {
                            "lats-mid": 0.15,
                            "lats-lower": 0.2,
                            biceps: 0.1
                        }
                    },
                    {
                        id: "chinup",
                        label: "친업 (언더)",
                        namePrefix: "친업",
                        subTargetOverride: "광배 하부 · 이두근 강한 자극",
                        tipOverride:
                            "손바닥이 얼굴을 향하게 잡고 가슴 상단을 바에 가까이 끌어올리세요.",
                        emgDelta: {
                            "lats-lower": 0.35,
                            biceps: 0.35,
                            "lats-upper": -0.2,
                            "forearm-flexors": 0.15
                        }
                    }
                ]
            },
            {
                id: "mode",
                label: "방식",
                defaultValue: "bw",
                options: [
                    {
                        id: "bw",
                        label: "맨몸",
                        namePrefix: "",
                        equipment: "bodyweight",
                        isBodyweight: true,
                        emgDelta: {}
                    },
                    {
                        id: "assist",
                        label: "어시스트",
                        namePrefix: "어시스트",
                        equipment: "machine",
                        isBodyweight: false,
                        tipOverride:
                            "보조 무게를 걸어 반동 없이 광배근이 끝까지 늘어났다가 수축되게 집중하세요.",
                        emgDelta: {
                            "abs-upper": -0.15,
                            "forearm-flexors": -0.1
                        }
                    },
                    {
                        id: "weighted",
                        label: "중량",
                        namePrefix: "중량",
                        equipment: "bodyweight",
                        isBodyweight: false,
                        emgDelta: {
                            "lats-upper": 0.1,
                            "lats-mid": 0.1,
                            "forearm-flexors": 0.15
                        }
                    }
                ]
            }
        ],
        tip: "어깨가 으쓱하지 않게 아래로 내린 상태에서 가슴을 바에 붙이듯 올라가세요."
    },
    {
        name: "시티드 로우",
        subTarget: "등 중앙 · 기구/그립 선택",
        equipment: "cable",
        supportedEquipments: ["cable", "machine"],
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
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "cable",
                options: [
                    {
                        id: "cable",
                        label: "케이블",
                        namePrefix: "케이블",
                        equipment: "cable",
                        emgDelta: {}
                    },
                    {
                        id: "machine",
                        label: "머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        tipOverride:
                            "가슴 패드에 상체를 밀착해 허리 부담을 줄이고 날개뼈 움직임에만 집중하세요.",
                        emgDelta: {
                            "lower-back-erectors": -0.25,
                            "traps-mid": 0.1
                        }
                    }
                ]
            },
            {
                id: "grip",
                label: "그립",
                defaultValue: "narrow",
                options: [
                    {
                        id: "narrow",
                        label: "내로우 (V바)",
                        namePrefix: "내로우",
                        subTargetOverride: "광배근 중·하부 · 등 중앙",
                        emgDelta: {
                            "lats-lower": 0.2,
                            "lats-mid": 0.1
                        }
                    },
                    {
                        id: "wide",
                        label: "와이드",
                        namePrefix: "와이드",
                        subTargetOverride: "중부 승모 · 등 상부 · 후면 삼각근",
                        tipOverride:
                            "팔꿈치를 살짝 열어 명치 높이로 당기며 등 상부와 후면 삼각근을 강하게 조이세요.",
                        emgDelta: {
                            "traps-mid": 0.35,
                            "deltoid-rear": 0.3,
                            "lats-upper": 0.2,
                            "lats-lower": -0.35
                        }
                    },
                    {
                        id: "parallel",
                        label: "패러럴 (맥그립)",
                        namePrefix: "패러럴",
                        subTargetOverride: "등 전체 밸런스 · 광배 중부",
                        emgDelta: {
                            "lats-mid": 0.2,
                            "traps-mid": 0.15
                        }
                    },
                    {
                        id: "under",
                        label: "언더그립",
                        namePrefix: "언더그립",
                        subTargetOverride: "광배근 하부 · 이두 개입",
                        emgDelta: {
                            "lats-lower": 0.3,
                            biceps: 0.25,
                            "traps-mid": -0.15
                        }
                    }
                ]
            }
        ],
        tip: "상체 반동을 줄이고 날개뼈를 뒤로 모으면서 명치 아래로 당기세요."
    },
    {
        name: "바벨 로우",
        subTarget: "등 두께 · 중부 승모 · 광배",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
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
        optionGroups: [
            {
                id: "grip",
                label: "그립",
                defaultValue: "over",
                options: [
                    {
                        id: "over",
                        label: "오버그립",
                        namePrefix: "",
                        subTargetOverride: "등 상·중부 두께 · 중부 승모",
                        emgDelta: {}
                    },
                    {
                        id: "under",
                        label: "언더그립",
                        namePrefix: "언더그립",
                        subTargetOverride: "광배근 하부 · 이두 개입",
                        tipOverride:
                            "언더그립으로 잡고 팔꿈치를 옆구리에 스치듯 배꼽 쪽으로 당겨 광배 하부를 조이세요.",
                        emgDelta: {
                            "lats-lower": 0.35,
                            biceps: 0.25,
                            "traps-mid": -0.2,
                            "deltoid-rear": -0.15
                        }
                    }
                ]
            },
            {
                id: "equip",
                label: "기구",
                defaultValue: "barbell",
                options: [
                    { id: "barbell", label: "바벨", namePrefix: "", equipment: "freeweight", emgDelta: {} },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        emgDelta: {
                            "lower-back-erectors": -0.2
                        }
                    }
                ]
            }
        ],
        tip: "상체를 45도 숙여 허리를 중립으로 유지하고 배꼽 방향으로 당기세요."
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
        optionGroups: [
            {
                id: "path",
                label: "궤적",
                defaultValue: "hip",
                options: [
                    {
                        id: "hip",
                        label: "골반쪽 (광배)",
                        namePrefix: "",
                        subTargetOverride: "광배근 하부 집중",
                        emgDelta: {}
                    },
                    {
                        id: "chest",
                        label: "가슴쪽 (등 상부)",
                        namePrefix: "하이",
                        subTargetOverride: "등 상부 · 중부 승모 · 후면 삼각근",
                        tipOverride:
                            "팔꿈치를 45도 벌려 가슴 옆쪽으로 수직에 가깝게 당겨 등 상부를 조이세요.",
                        emgDelta: {
                            "traps-mid": 0.35,
                            "deltoid-rear": 0.35,
                            "lats-upper": 0.2,
                            "lats-lower": -0.4
                        }
                    }
                ]
            }
        ],
        tip: "덤벨을 수직으로 들지 말고 골반 쪽으로 포물선을 그리며 당겨 광배 하부를 수축하세요."
    },
    {
        name: "티바 로우",
        subTarget: "등 중앙 두께 · 중부 승모",
        equipment: "machine",
        supportedEquipments: ["machine", "freeweight"],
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
        optionGroups: [
            {
                id: "grip",
                label: "그립",
                defaultValue: "narrow",
                options: [
                    {
                        id: "narrow",
                        label: "내로우",
                        namePrefix: "",
                        subTargetOverride: "광배 중부 · 등 중앙 두께",
                        emgDelta: {
                            "lats-mid": 0.15,
                            "lats-lower": 0.2
                        }
                    },
                    {
                        id: "wide",
                        label: "와이드",
                        namePrefix: "와이드",
                        subTargetOverride: "중부 승모 · 후면 삼각근 집중",
                        emgDelta: {
                            "traps-mid": 0.2,
                            "deltoid-rear": 0.3,
                            "traps-upper": 0.2
                        }
                    }
                ]
            },
            {
                id: "style",
                label: "자세",
                defaultValue: "supported",
                options: [
                    {
                        id: "supported",
                        label: "체스트 서포트",
                        namePrefix: "체스트서포트",
                        equipment: "machine",
                        emgDelta: {
                            "lower-back-erectors": -0.4
                        }
                    },
                    {
                        id: "standing",
                        label: "스탠딩",
                        namePrefix: "스탠딩",
                        equipment: "freeweight",
                        emgDelta: {
                            "lower-back-erectors": 0.2
                        }
                    }
                ]
            }
        ],
        tip: "가슴 패드가 있으면 상체를 밀착하고, 팔꿈치를 뒤로 깊게 뽑아 등 중앙을 조이세요."
    },
    {
        name: "암 풀다운",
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
        optionGroups: [
            {
                id: "handle",
                label: "손잡이",
                defaultValue: "bar",
                options: [
                    { id: "bar", label: "스트레이트 바", namePrefix: "바", emgDelta: {} },
                    {
                        id: "rope",
                        label: "로프",
                        namePrefix: "로프",
                        subTargetOverride: "광배근 하부 끝수축 · 가동범위 확장",
                        tipOverride:
                            "허벅지 옆으로 로프를 양옆으로 벌려 당기며 광배 하부를 끝까지 쥐어짜세요.",
                        emgDelta: {
                            "lats-lower": 0.15,
                            "deltoid-rear": 0.15
                        }
                    }
                ]
            }
        ],
        tip: "팔꿈치를 살짝 고정한 채 광배근 힘만으로 허벅지 앞쪽까지 눌러 내리세요."
    },
    {
        name: "페이스 풀",
        subTarget: "후면 삼각근 · 중하부 승모 · 자세 교정",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "deltoid-rear": 1.0,
            "traps-mid": 0.9,
            "traps-lower": 0.85,
            "traps-upper": 0.5,
            biceps: 0.35
        },
        tip: "로프를 이마 방향으로 당기면서 엄지손가락이 뒤를 향하도록 외회전해 마무리하세요."
    },
    {
        name: "랙 풀",
        subTarget: "척추기립근 · 승모 전체 · 고중량",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "lower-back-erectors": 1.0,
            "traps-upper": 0.95,
            "traps-mid": 0.85,
            "lats-mid": 0.7,
            "gluteus-maximus": 0.7,
            "forearm-flexors": 0.65,
            "hamstrings-lateral": 0.45
        },
        tip: "무릎 높이 세이프티 바에서 시작해 허리를 곧게 세우고 등 전체를 조이며 일어서세요."
    },
    {
        name: "인버티드 로우",
        subTarget: "등 중앙 · 코어 · 맨몸 수평 로우",
        equipment: "bodyweight",
        isBodyweight: true,
        isPopular: false,
        emgRatio: {
            "traps-mid": 1.0,
            "lats-mid": 0.9,
            "deltoid-rear": 0.75,
            biceps: 0.65,
            "forearm-flexors": 0.55,
            "abs-upper": 0.4
        },
        optionGroups: [
            {
                id: "grip",
                label: "그립",
                defaultValue: "over",
                options: [
                    { id: "over", label: "오버그립", namePrefix: "", emgDelta: {} },
                    {
                        id: "under",
                        label: "언더그립",
                        namePrefix: "언더그립",
                        emgDelta: {
                            "lats-lower": 0.35,
                            biceps: 0.25,
                            "deltoid-rear": -0.2
                        }
                    }
                ]
            }
        ],
        tip: "낮은 바 아래에 누워 몸을 일직선으로 유지한 채 명치가 바에 닿도록 당기세요."
    },
    {
        name: "메도우 로우",
        subTarget: "광배근 외측 · 후면 삼각근 · 랜드마인",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "lats-mid": 1.0,
            "lats-upper": 0.9,
            "deltoid-rear": 0.8,
            "traps-mid": 0.75,
            "lats-lower": 0.7,
            "forearm-flexors": 0.55,
            "lower-back-erectors": 0.45
        },
        tip: "랜드마인 바 옆에 비스듬히 서서 한 손으로 바벨 끝을 잡고 팔꿈치를 뒤로 강하게 당기세요."
    },
    {
        name: "백 익스텐션",
        subTarget: "척추기립근 · 둔근",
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
        optionGroups: [
            {
                id: "mode",
                label: "방식",
                defaultValue: "bw",
                options: [
                    { id: "bw", label: "맨몸", namePrefix: "", isBodyweight: true, emgDelta: {} },
                    {
                        id: "weighted",
                        label: "중량(원판)",
                        namePrefix: "중량",
                        isBodyweight: false,
                        emgDelta: {
                            "lower-back-erectors": 0.15,
                            "gluteus-maximus": 0.1
                        }
                    }
                ]
            }
        ],
        tip: "허리를 과하게 뒤로 꺾지 말고 몸이 일직선이 되는 지점까지만 올라오세요."
    }
];