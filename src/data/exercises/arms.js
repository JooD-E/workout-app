export const ARMS_EXERCISES = [
    {
        name: "바이셉스 컬",
        subTarget: "이두근 전체 · 기구 선택",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            forearm: 0.45,
            "forearm-flexors": 0.45,
            "shoulder-front": 0.25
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
                        subTargetOverride: "이두근 · 좌우 균형 · 회외 수축",
                        tipOverride:
                            "팔꿈치를 몸통 옆에 고정하고 올라오면서 새끼손가락 쪽을 살짝 돌려 강하게 수축하세요.",
                        emgDelta: {}
                    },
                    {
                        id: "ezbar",
                        label: "이지바",
                        namePrefix: "이지바",
                        equipment: "freeweight",
                        subTargetOverride: "이두근 전체 · 손목 부담 감소",
                        tipOverride:
                            "꺾인 그립을 잡아 손목 부담을 줄이고 상체 반동 없이 이두 힘으로만 감아 올리세요.",
                        emgDelta: {
                            "forearm-flexors": 0.1,
                            forearm: 0.05
                        }
                    },
                    {
                        id: "barbell",
                        label: "바벨",
                        namePrefix: "바벨",
                        equipment: "freeweight",
                        subTargetOverride: "이두근 · 고중량 과부하",
                        tipOverride:
                            "어깨너비로 스트레이트 바를 잡고 팔꿈치가 앞으로 과하게 빠지지 않게 들어 올리세요.",
                        emgDelta: {
                            "forearm-flexors": 0.15,
                            "shoulder-front": 0.1
                        }
                    },
                    {
                        id: "cable",
                        label: "케이블",
                        namePrefix: "케이블",
                        equipment: "cable",
                        subTargetOverride: "이두근 · 전 구간 지속 텐션",
                        tipOverride:
                            "최상단 수축 지점에서도 텐션이 풀리지 않도록 팔꿈치를 살짝 앞으로 고정하세요.",
                        emgDelta: {
                            "forearm-flexors": 0.05,
                            "shoulder-front": -0.05
                        }
                    }
                ]
            }
        ],
        tip: "팔꿈치를 몸통 옆에 고정하고 반동 없이 천천히 감아 올리세요."
    },
    {
        name: "해머 컬",
        subTarget: "상완근 · 완요골근(전완)",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 0.95,
            forearm: 0.9,
            "forearm-extensors": 0.75,
            "forearm-flexors": 0.55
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
                        emgDelta: {}
                    },
                    {
                        id: "rope",
                        label: "케이블 로프",
                        namePrefix: "로프",
                        equipment: "cable",
                        subTargetOverride: "상완근 · 전완 · 지속 긴장",
                        tipOverride:
                            "로프를 중립 그립으로 잡고 끝지점에서 양손을 살짝 벌려 상완근을 강하게 조이세요.",
                        emgDelta: {
                            forearm: 0.1,
                            "forearm-extensors": 0.05
                        }
                    }
                ]
            }
        ],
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
        supportedEquipments: ["machine", "freeweight"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.5,
            forearm: 0.4
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "machine",
                options: [
                    {
                        id: "machine",
                        label: "머신",
                        namePrefix: "머신",
                        equipment: "machine",
                        emgDelta: {}
                    },
                    {
                        id: "ezbar",
                        label: "이지바",
                        namePrefix: "이지바",
                        equipment: "freeweight",
                        emgDelta: {
                            "forearm-flexors": 0.1
                        }
                    },
                    {
                        id: "dumbbell",
                        label: "원암 덤벨",
                        namePrefix: "원암 덤벨",
                        equipment: "freeweight",
                        subTargetOverride: "이두근 단두 · 좌우 집중 고립",
                        emgDelta: {
                            forearm: 0.05
                        }
                    }
                ]
            }
        ],
        tip: "겨드랑이를 패드 끝에 밀착해 반동을 완전히 차단하고 천천히 내리며 자극을 유지하세요."
    },
    {
        name: "컨센트레이션 컬",
        subTarget: "이두근 피크 · 완전 고립",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            biceps: 1.0,
            "forearm-flexors": 0.45,
            forearm: 0.35
        },
        tip: "팔꿈치를 허벅지 안쪽에 고정하고 어깨 반동 없이 이두 꼭대기를 쥐어짜듯 올리세요."
    },
    {
        name: "리버스 컬",
        subTarget: "전완 신근 · 완요골근 · 상완근",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "forearm-extensors": 1.0,
            forearm: 0.95,
            biceps: 0.7,
            "forearm-flexors": 0.5
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "ezbar",
                options: [
                    { id: "ezbar", label: "이지바", namePrefix: "이지바", equipment: "freeweight", emgDelta: {} },
                    { id: "cable", label: "케이블", namePrefix: "케이블", equipment: "cable", emgDelta: {} }
                ]
            }
        ],
        tip: "손등이 위를 향하게 오버그립으로 잡고 손목이 꺾이지 않게 유지하며 천천히 들어 올리세요."
    },
    {
        name: "트라이셉스 푸시다운",
        subTarget: "삼두근 외측두 · 그립 선택",
        equipment: "cable",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-lateral": 1.0,
            "triceps-long": 0.65,
            "forearm-flexors": 0.35
        },
        optionGroups: [
            {
                id: "handle",
                label: "손잡이",
                defaultValue: "rope",
                options: [
                    {
                        id: "rope",
                        label: "로프",
                        namePrefix: "로프",
                        subTargetOverride: "삼두 외측두 · 끝지점 강한 수축",
                        tipOverride:
                            "팔꿈치를 옆구리에 고정하고 맨 아래에서 로프를 양옆으로 벌려 끝까지 짜주세요.",
                        emgDelta: {
                            "triceps-lateral": 0.1,
                            "triceps-long": 0.1
                        }
                    },
                    {
                        id: "bar",
                        label: "일자바 / V바",
                        namePrefix: "바",
                        subTargetOverride: "삼두 외측두 · 고중량",
                        tipOverride:
                            "손목이 꺾이지 않게 고정하고 팔꿈치가 앞뒤로 흔들리지 않게 수직으로 눌러 내리세요.",
                        emgDelta: {
                            "triceps-lateral": 0.15,
                            "forearm-flexors": 0.1
                        }
                    },
                    {
                        id: "under",
                        label: "언더그립",
                        namePrefix: "언더그립",
                        subTargetOverride: "삼두 안쪽(내측·장두) 고립",
                        tipOverride:
                            "손바닥이 위를 향하게 잡고 가벼운 무게로 삼두 안쪽 수축에 집중하세요.",
                        emgDelta: {
                            "triceps-long": 0.3,
                            "triceps-lateral": -0.15,
                            "forearm-flexors": 0.15
                        }
                    }
                ]
            }
        ],
        tip: "팔꿈치가 앞뒤로 흔들리지 않게 고정하고 끝까지 펴며 수축하세요."
    },
    {
        name: "오버헤드 트라이셉스 익스텐션",
        subTarget: "삼두근 장두 최대 이완",
        equipment: "cable",
        supportedEquipments: ["cable", "freeweight"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-long": 1.0,
            "triceps-lateral": 0.65,
            "forearm-extensors": 0.3
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "cable",
                options: [
                    {
                        id: "cable",
                        label: "케이블 로프",
                        namePrefix: "케이블",
                        equipment: "cable",
                        emgDelta: {}
                    },
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        emgDelta: {
                            "triceps-long": 0.05,
                            "abs-upper": 0.2
                        }
                    },
                    {
                        id: "ezbar",
                        label: "이지바",
                        namePrefix: "이지바",
                        equipment: "freeweight",
                        emgDelta: {
                            "triceps-lateral": 0.1
                        }
                    }
                ]
            }
        ],
        tip: "팔을 머리 위로 들어 삼두 안쪽(장두)이 충분히 늘어나는 구간까지 내렸다 펴세요."
    },
    {
        name: "라잉 트라이셉스 익스텐션",
        subTarget: "삼두근 장두 · 외측두",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-long": 1.0,
            "triceps-lateral": 0.8,
            "forearm-extensors": 0.35
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "ezbar",
                options: [
                    { id: "ezbar", label: "이지바", namePrefix: "이지바", equipment: "freeweight", emgDelta: {} },
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        emgDelta: { "triceps-long": 0.1 }
                    },
                    {
                        id: "cable",
                        label: "케이블",
                        namePrefix: "케이블",
                        equipment: "cable",
                        emgDelta: { "triceps-lateral": 0.05 }
                    }
                ]
            }
        ],
        tip: "팔을 살짝 정수리 뒤로 기울여 이마~정수리 뒤쪽으로 내리면 장두 자극이 커집니다."
    },
    {
        name: "클로즈그립 벤치프레스",
        subTarget: "삼두 전체 고중량 · 복합운동",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "triceps-lateral": 1.0,
            "triceps-long": 0.85,
            "chest-lower": 0.7,
            "chest-upper": 0.6,
            "shoulder-front": 0.55
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "barbell",
                options: [
                    { id: "barbell", label: "바벨", namePrefix: "바벨", equipment: "freeweight", emgDelta: {} },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        emgDelta: { "shoulder-front": -0.1 }
                    }
                ]
            }
        ],
        tip: "어깨너비 정도로 좁게 잡고 팔꿈치를 몸통 가까이 붙여 명치 아래로 내렸다가 밀어 올리세요."
    },
    {
        name: "트라이셉스 킥백",
        subTarget: "삼두 장두 · 외측두 수축 고립",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "cable"],
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "triceps-long": 1.0,
            "triceps-lateral": 0.9,
            "deltoid-rear": 0.35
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
                        tipOverride:
                            "도르래를 낮게 두고 상완을 몸통 뒤로 고정한 채 팔꿈치를 끝까지 펴 1초 버티세요.",
                        emgDelta: {}
                    },
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        emgDelta: {}
                    }
                ]
            }
        ],
        tip: "상완이 아래로 처지지 않게 등과 평행하게 고정한 상태에서 팔꿈치만 펴며 수축하세요."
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