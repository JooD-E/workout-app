export const CHEST_EXERCISES = [
    {
        name: "벤치프레스",
        subTarget: "가슴 전체 · 각도/기구 선택",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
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
        optionGroups: [
            {
                id: "angle",
                label: "각도",
                defaultValue: "flat",
                options: [
                    {
                        id: "flat",
                        label: "플랫",
                        namePrefix: "",
                        subTargetOverride: "가슴 전체 (중·하부 중심)",
                        emgDelta: {}
                    },
                    {
                        id: "incline",
                        label: "인클라인",
                        namePrefix: "인클라인",
                        subTargetOverride: "윗가슴 · 전면 삼각근 집중",
                        tipOverride:
                            "벤치를 30도 정도로 세우고 쇄골 아래 3~5cm 지점을 향해 내렸다가 밀어 올리세요.",
                        emgDelta: {
                            "chest-upper": 0.35,
                            "shoulder-front": 0.2,
                            "chest-lower": -0.35
                        }
                    },
                    {
                        id: "decline",
                        label: "디클라인",
                        namePrefix: "디클라인",
                        subTargetOverride: "아랫가슴 집중 · 어깨 부담 감소",
                        tipOverride:
                            "명치 아래 라인으로 수직에 가깝게 내리며 아랫가슴 수축에 집중하세요.",
                        emgDelta: {
                            "chest-lower": 0.25,
                            "chest-upper": -0.35,
                            "shoulder-front": -0.25,
                            "triceps-lateral": 0.05
                        }
                    }
                ]
            },
            {
                id: "equip",
                label: "기구",
                defaultValue: "barbell",
                options: [
                    {
                        id: "barbell",
                        label: "바벨",
                        namePrefix: "바벨",
                        equipment: "freeweight",
                        emgDelta: {}
                    },
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        tipOverride:
                            "바벨보다 깊게 늘려주되 덤벨을 모을 때 어깨가 말리지 않게 가슴을 열어두세요.",
                        emgDelta: {
                            "chest-lower": 0.05,
                            "chest-upper": 0.05,
                            "serratus-anterior": 0.1,
                            "shoulder-front": -0.05
                        }
                    },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        tipOverride:
                            "궤적이 고정되므로 벤치 위치를 정확히 맞추고 타겟 가슴 부위 자극에만 집중하세요.",
                        emgDelta: {
                            "shoulder-front": -0.1,
                            "serratus-anterior": -0.15
                        }
                    },
                    {
                        id: "machine",
                        label: "머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        tipOverride:
                            "손잡이가 가슴 라인에 맞도록 의자 높이를 조절하고 팔꿈치를 끝까지 잠그지 마세요.",
                        emgDelta: {
                            "shoulder-front": -0.15,
                            "serratus-anterior": -0.2,
                            "triceps-long": -0.1
                        }
                    }
                ]
            }
        ],
        tip: "견갑골을 고정하고 가슴 중앙선으로 내린 뒤 강하게 밀어 올리세요."
    },
    {
        name: "케이블 플라이",
        subTarget: "가슴 고립 · 어퍼/미드/하이",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 0.9,
            "chest-upper": 0.9,
            "shoulder-front": 0.45,
            "serratus-anterior": 0.35,
            biceps: 0.25
        },
        optionGroups: [
            {
                id: "angle",
                label: "궤적",
                defaultValue: "low",
                options: [
                    {
                        id: "low",
                        label: "어퍼 (로우)",
                        namePrefix: "어퍼(로우)",
                        subTargetOverride: "윗가슴 고립 · 로우 투 하이",
                        tipOverride:
                            "도르래를 가장 아래에 두고 팔을 대각선 위(턱 앞)로 퍼 올리듯 윗가슴을 강하게 모으세요.",
                        emgDelta: {
                            "chest-upper": 0.35,
                            "shoulder-front": 0.25,
                            "chest-lower": -0.45,
                            biceps: 0.1
                        }
                    },
                    {
                        id: "mid",
                        label: "미드",
                        namePrefix: "미드",
                        subTargetOverride: "가슴 중앙 · 안쪽 수축",
                        tipOverride:
                            "도르래를 가슴 높이에 맞추고 큰 나무를 안듯 명치 앞으로 수평하게 모으세요.",
                        emgDelta: {
                            "chest-lower": 0.1,
                            "chest-upper": 0.1
                        }
                    },
                    {
                        id: "high",
                        label: "하이 (크로스오버)",
                        namePrefix: "하이",
                        subTargetOverride: "아랫가슴 · 지속 긴장",
                        tipOverride:
                            "상체를 살짝 숙이고 위에서 배꼽 앞쪽으로 내려 모으며 아랫가슴을 1초간 짜주세요.",
                        emgDelta: {
                            "chest-lower": 0.35,
                            "chest-upper": -0.35,
                            "serratus-anterior": 0.1,
                            "abs-upper": 0.3
                        }
                    }
                ]
            }
        ],
        tip: "팔꿈치 각도를 살짝 굽힌 채 고정하고 가슴 근육의 수축만으로 케이블을 모으세요."
    },
    {
        name: "체스트 플라이",
        subTarget: "가슴 안쪽 · 신장성 고립",
        equipment: "machine",
        supportedEquipments: ["machine", "freeweight"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.85,
            "shoulder-front": 0.35,
            biceps: 0.25
        },
        optionGroups: [
            {
                id: "style",
                label: "방식",
                defaultValue: "pecdeck",
                options: [
                    {
                        id: "pecdeck",
                        label: "펙덱 머신",
                        namePrefix: "펙덱",
                        equipment: "machine",
                        subTargetOverride: "가슴 안쪽 · 일정한 장력",
                        tipOverride:
                            "어깨가 들리지 않게 낮춘 상태에서 가슴으로 팔꿈치를 안아 모으듯 수축하세요.",
                        emgDelta: {}
                    },
                    {
                        id: "flat-db",
                        label: "플랫 덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        subTargetOverride: "가슴 전체 · 깊은 이완",
                        tipOverride:
                            "팔을 살짝 굽혀 가슴이 충분히 늘어나는 지점까지만 천천히 내리세요.",
                        emgDelta: {
                            "shoulder-front": 0.15,
                            biceps: 0.1,
                            "serratus-anterior": 0.25
                        }
                    },
                    {
                        id: "incline-db",
                        label: "인클라인 덤벨",
                        namePrefix: "인클라인 덤벨",
                        equipment: "freeweight",
                        subTargetOverride: "윗가슴 이완 · 고립",
                        tipOverride:
                            "30도 벤치에서 윗가슴이 늘어나는 느낌에 집중하며 호를 그려 모으세요.",
                        emgDelta: {
                            "chest-upper": 0.35,
                            "chest-lower": -0.35,
                            "shoulder-front": 0.25,
                            biceps: 0.1
                        }
                    }
                ]
            }
        ],
        tip: "팔을 살짝 굽힌 상태를 유지하며 가슴 근육으로 안아 모으듯 수축하세요."
    },
    {
        name: "딥스 (가슴)",
        subTarget: "아랫가슴 · 삼두 · 복합운동",
        equipment: "bodyweight",
        supportedEquipments: ["bodyweight", "machine"],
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
        optionGroups: [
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
                        subTargetOverride: "아랫가슴 · 보조 머신",
                        emgDelta: {
                            "abs-upper": -0.1,
                            "serratus-anterior": -0.1
                        }
                    },
                    {
                        id: "weighted",
                        label: "중량",
                        namePrefix: "중량",
                        equipment: "bodyweight",
                        isBodyweight: false,
                        subTargetOverride: "아랫가슴 · 고중량 과부하",
                        emgDelta: {
                            "chest-lower": 0.15,
                            "triceps-lateral": 0.1,
                            "serratus-anterior": 0.1
                        }
                    }
                ]
            }
        ],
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
        optionGroups: [
            {
                id: "angle",
                label: "각도",
                defaultValue: "flat",
                options: [
                    { id: "flat", label: "플랫", namePrefix: "", emgDelta: {} },
                    {
                        id: "incline",
                        label: "인클라인(손 높게)",
                        namePrefix: "인클라인",
                        subTargetOverride: "아랫가슴 · 초보자 추천",
                        emgDelta: {
                            "chest-lower": 0.15,
                            "chest-upper": -0.25,
                            "shoulder-front": -0.15
                        }
                    },
                    {
                        id: "decline",
                        label: "디클라인(발 높게)",
                        namePrefix: "디클라인",
                        subTargetOverride: "윗가슴 · 전면 삼각근",
                        emgDelta: {
                            "chest-upper": 0.35,
                            "shoulder-front": 0.25,
                            "chest-lower": -0.25
                        }
                    }
                ]
            },
            {
                id: "grip",
                label: "손 간격",
                defaultValue: "standard",
                options: [
                    { id: "standard", label: "기본", namePrefix: "", emgDelta: {} },
                    {
                        id: "wide",
                        label: "와이드",
                        namePrefix: "와이드",
                        emgDelta: {
                            "chest-lower": 0.15,
                            "chest-upper": 0.1,
                            "triceps-lateral": -0.2
                        }
                    },
                    {
                        id: "diamond",
                        label: "다이아몬드",
                        namePrefix: "다이아몬드",
                        subTargetOverride: "가슴 안쪽 · 삼두 집중",
                        emgDelta: {
                            "triceps-lateral": 0.35,
                            "triceps-long": 0.25,
                            "chest-upper": 0.1
                        }
                    }
                ]
            }
        ],
        tip: "허리가 꺾이지 않게 복부에 힘을 준 채 가슴이 바닥에 닿기 직전까지 내려가세요."
    },
    {
        name: "덤벨 풀오버",
        subTarget: "윗가슴 · 전거근 · 광배 연동",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "chest-upper": 1.0,
            "serratus-anterior": 0.85,
            "lats-upper": 0.75,
            "chest-lower": 0.65,
            "triceps-long": 0.55,
            "abs-upper": 0.35
        },
        tip: "팔꿈치를 살짝 안쪽으로 모은 채 머리 뒤로 깊게 늘렸다가 가슴 힘으로 끌어올리세요."
    },
    {
        name: "스퀴즈 프레스",
        subTarget: "가슴 안쪽 · 지속 긴장 (헥스 프레스)",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "chest-lower": 1.0,
            "chest-upper": 0.9,
            "triceps-lateral": 0.7,
            "shoulder-front": 0.55,
            "triceps-long": 0.45
        },
        optionGroups: [
            {
                id: "angle",
                label: "각도",
                defaultValue: "flat",
                options: [
                    { id: "flat", label: "플랫", namePrefix: "", emgDelta: {} },
                    {
                        id: "incline",
                        label: "인클라인",
                        namePrefix: "인클라인",
                        subTargetOverride: "윗가슴 안쪽 지속 긴장",
                        emgDelta: {
                            "chest-upper": 0.3,
                            "shoulder-front": 0.15,
                            "chest-lower": -0.3
                        }
                    }
                ]
            }
        ],
        tip: "양손의 덤벨을 서로 강하게 밀어 붙인 상태를 끝까지 유지하며 수직으로 밀어 올리세요."
    },
    {
        name: "랜드마인 프레스",
        subTarget: "윗가슴 · 전면 삼각근 · 코어",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "chest-upper": 1.0,
            "shoulder-front": 0.85,
            "serratus-anterior": 0.65,
            "triceps-lateral": 0.55,
            "abs-upper": 0.45,
            "chest-lower": 0.4
        },
        tip: "바벨 끝을 양손으로 가슴 앞에서 감싸 쥐고 대각선 위로 밀어 올리며 윗가슴을 조이세요."
    },
    {
        name: "플로어 프레스",
        subTarget: "가슴 중부 · 삼두 · 어깨 보호",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "chest-lower": 1.0,
            "triceps-lateral": 0.85,
            "chest-upper": 0.75,
            "triceps-long": 0.65,
            "shoulder-front": 0.55
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "dumbbell",
                options: [
                    { id: "dumbbell", label: "덤벨", namePrefix: "덤벨", emgDelta: {} },
                    {
                        id: "barbell",
                        label: "바벨",
                        namePrefix: "바벨",
                        emgDelta: {
                            "triceps-lateral": 0.1,
                            "triceps-long": 0.1
                        }
                    }
                ]
            }
        ],
        tip: "바닥에 누워 팔꿈치가 바닥에 가볍게 닿을 때 반동 없이 멈췄다가 밀어 올리세요."
    },
    {
        name: "스벤드 프레스",
        subTarget: "가슴 안쪽 선피로 · 마무리",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "chest-upper": 1.0,
            "chest-lower": 0.9,
            "shoulder-front": 0.55,
            "triceps-lateral": 0.35
        },
        tip: "원판 1~2장을 손바닥으로 강하게 압박한 채 가슴 앞에서 정면으로 천천히 뻗었다 당기세요."
    }
];