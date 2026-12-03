export const LEGS_EXERCISES = [
    {
        name: "스쿼트",
        subTarget: "대퇴사두 · 대둔근 · 기구/스탠스 선택",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            quads: 1.0,
            "gluteus-maximus": 0.85,
            adductors: 0.65,
            "lower-back-erectors": 0.65,
            "hamstrings-medial": 0.5,
            "hamstrings-lateral": 0.5,
            "gluteus-medius": 0.45,
            "abs-upper": 0.35,
            "calves-gastroc": 0.3
        },
        optionGroups: [
            {
                id: "stance",
                label: "스탠스",
                defaultValue: "standard",
                options: [
                    { id: "standard", label: "기본", namePrefix: "", emgDelta: {} },
                    {
                        id: "narrow",
                        label: "내로우 (앞벅지)",
                        namePrefix: "내로우",
                        subTargetOverride: "대퇴사두 집중",
                        emgDelta: {
                            quads: 0.2,
                            adductors: -0.2,
                            "gluteus-maximus": -0.15
                        }
                    },
                    {
                        id: "wide",
                        label: "와이드 (둔근·내전근)",
                        namePrefix: "와이드",
                        subTargetOverride: "대둔근 · 내전근 집중",
                        tipOverride:
                            "어깨보다 넓게 서서 발끝을 바깥으로 열고 무릎이 발끝 방향을 따라가며 앉으세요.",
                        emgDelta: {
                            "gluteus-maximus": 0.25,
                            adductors: 0.35,
                            quads: -0.15
                        }
                    }
                ]
            },
            {
                id: "equip",
                label: "방식",
                defaultValue: "barbell",
                options: [
                    {
                        id: "barbell",
                        label: "바벨 (백)",
                        namePrefix: "바벨",
                        equipment: "freeweight",
                        emgDelta: {}
                    },
                    {
                        id: "front",
                        label: "프론트",
                        namePrefix: "프론트",
                        equipment: "freeweight",
                        subTargetOverride: "대퇴사두 · 코어 · 상체 직립",
                        tipOverride:
                            "바벨을 쇄골 앞에 얹고 팔꿈치를 높게 유지해 상체가 앞으로 숙여지지 않게 앉으세요.",
                        emgDelta: {
                            quads: 0.2,
                            "abs-upper": 0.3,
                            "lower-back-erectors": -0.25,
                            "gluteus-maximus": -0.1
                        }
                    },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        emgDelta: {
                            "lower-back-erectors": -0.2,
                            "abs-upper": -0.1
                        }
                    },
                    {
                        id: "goblet",
                        label: "고블릿 (덤벨)",
                        namePrefix: "고블릿",
                        equipment: "freeweight",
                        subTargetOverride: "대퇴사두 · 코어 · 입문 추천",
                        emgDelta: {
                            "abs-upper": 0.2,
                            "lower-back-erectors": -0.2
                        }
                    }
                ]
            }
        ],
        tip: "발바닥 전체로 지면을 누르고 무릎이 발끝 방향을 향하도록 앉으세요."
    },
    {
        name: "레그 프레스",
        subTarget: "하체 고중량 · 발 위치 선택",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            quads: 1.0,
            "gluteus-maximus": 0.65,
            adductors: 0.5,
            "hamstrings-medial": 0.4,
            "hamstrings-lateral": 0.4,
            "calves-gastroc": 0.25
        },
        optionGroups: [
            {
                id: "foot",
                label: "발 위치",
                defaultValue: "mid",
                options: [
                    {
                        id: "mid",
                        label: "기본 (중앙)",
                        namePrefix: "",
                        subTargetOverride: "대퇴사두 · 대둔근 균형",
                        emgDelta: {}
                    },
                    {
                        id: "low",
                        label: "로우 (앞벅지)",
                        namePrefix: "로우",
                        subTargetOverride: "대퇴사두 극대화",
                        tipOverride:
                            "발을 발판 아래쪽에 두고 뒤꿈치가 뜨지 않는 범위까지 깊게 굽혀 앞허벅지를 늘려주세요.",
                        emgDelta: {
                            quads: 0.2,
                            "gluteus-maximus": -0.2,
                            "hamstrings-medial": -0.15,
                            "hamstrings-lateral": -0.15,
                            "calves-soleus": 0.25
                        }
                    },
                    {
                        id: "high",
                        label: "하이 (둔근·햄스트링)",
                        namePrefix: "하이",
                        subTargetOverride: "대둔근 · 햄스트링 집중",
                        tipOverride:
                            "발을 발판 위쪽에 두고 뒤꿈치로 강하게 밀어내며 둔근과 뒷허벅지에 자극을 실으세요.",
                        emgDelta: {
                            "gluteus-maximus": 0.45,
                            "hamstrings-medial": 0.45,
                            "hamstrings-lateral": 0.45,
                            quads: -0.35
                        }
                    },
                    {
                        id: "wide",
                        label: "와이드 (내전근·둔근)",
                        namePrefix: "와이드",
                        subTargetOverride: "내전근 · 대둔근 집중",
                        emgDelta: {
                            adductors: 0.45,
                            "gluteus-maximus": 0.3,
                            quads: -0.15
                        }
                    }
                ]
            }
        ],
        tip: "무릎을 끝까지 잠그지 말고 엉덩이가 패드에서 뜨지 않는 범위까지만 내리세요."
    },
    {
        name: "데드리프트",
        subTarget: "후면 사슬 전체 · 스탠스 선택",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "gluteus-maximus": 1.0,
            "lower-back-erectors": 0.95,
            "hamstrings-medial": 0.9,
            "hamstrings-lateral": 0.9,
            quads: 0.65,
            "traps-upper": 0.65,
            "traps-mid": 0.6,
            "forearm-flexors": 0.6,
            adductors: 0.45,
            "lats-mid": 0.45
        },
        optionGroups: [
            {
                id: "stance",
                label: "스탠스",
                defaultValue: "conventional",
                options: [
                    {
                        id: "conventional",
                        label: "컨벤셔널",
                        namePrefix: "컨벤셔널",
                        subTargetOverride: "둔근 · 햄스트링 · 척추기립근",
                        tipOverride:
                            "발을 골반너비로 두고 정강이에 바를 붙여 지면을 발로 밀어내듯 수직으로 들어 올리세요.",
                        emgDelta: {}
                    },
                    {
                        id: "sumo",
                        label: "스모",
                        namePrefix: "스모",
                        subTargetOverride: "내전근 · 대퇴사두 · 대둔근 · 허리 부담 감소",
                        tipOverride:
                            "발을 넓게 벌리고 양손을 다리 안쪽으로 잡아 상체를 세운 채 무릎을 바깥으로 열며 일어서세요.",
                        emgDelta: {
                            adductors: 0.55,
                            quads: 0.35,
                            "gluteus-maximus": 0.05,
                            "lower-back-erectors": -0.3,
                            "hamstrings-medial": -0.2,
                            "hamstrings-lateral": -0.2
                        }
                    }
                ]
            }
        ],
        tip: "허리가 말리지 않게 복압을 단단히 잡은 상태에서 바벨이 몸에서 멀어지지 않게 들어 올리세요."
    },
    {
        name: "루마니안 데드리프트",
        subTarget: "햄스트링 · 대둔근 · 기립근",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "hamstrings-medial": 1.0,
            "hamstrings-lateral": 1.0,
            "gluteus-maximus": 0.9,
            "lower-back-erectors": 0.8,
            "forearm-flexors": 0.5,
            "traps-upper": 0.45,
            "traps-mid": 0.4,
            "calves-gastroc": 0.3
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "barbell",
                options: [
                    { id: "barbell", label: "바벨", namePrefix: "바벨", equipment: "freeweight", emgDelta: {} },
                    {
                        id: "dumbbell",
                        label: "덤벨",
                        namePrefix: "덤벨",
                        equipment: "freeweight",
                        emgDelta: { "lower-back-erectors": -0.1 }
                    },
                    {
                        id: "smith",
                        label: "스미스",
                        namePrefix: "스미스",
                        equipment: "machine",
                        emgDelta: { "lower-back-erectors": -0.15, "forearm-flexors": -0.1 }
                    }
                ]
            }
        ],
        tip: "허벅지에 스치듯 내리며 엉덩이를 뒤로 빼 뒷허벅지가 팽팽하게 늘어나는 지점에서 올라오세요."
    },
    {
        name: "핵 스쿼트",
        subTarget: "대퇴사두 극대화",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            quads: 1.0,
            "gluteus-maximus": 0.7,
            adductors: 0.45,
            "hamstrings-medial": 0.35,
            "hamstrings-lateral": 0.35,
            "calves-soleus": 0.3
        },
        tip: "등과 엉덩이를 패드에 완전히 붙이고 무릎을 깊게 굽혀 앞허벅지를 늘려주세요."
    },
    {
        name: "불가리안 스플릿 스쿼트",
        subTarget: "대둔근 · 중둔근 · 대퇴사두",
        equipment: "freeweight",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "gluteus-maximus": 1.0,
            quads: 0.9,
            "gluteus-medius": 0.8,
            "hamstrings-medial": 0.6,
            "hamstrings-lateral": 0.6,
            adductors: 0.55,
            "calves-soleus": 0.35
        },
        optionGroups: [
            {
                id: "focus",
                label: "상체 각도",
                defaultValue: "glute",
                options: [
                    {
                        id: "glute",
                        label: "전경 (둔근 집중)",
                        namePrefix: "",
                        subTargetOverride: "대둔근 · 중둔근 집중",
                        tipOverride:
                            "보폭을 넓히고 상체를 살짝 앞으로 기울인 채 엉덩이를 뒤로 빼며 깊게 앉으세요.",
                        emgDelta: {
                            "gluteus-maximus": 0.15,
                            "gluteus-medius": 0.1
                        }
                    },
                    {
                        id: "quad",
                        label: "직립 (앞벅지)",
                        namePrefix: "앞벅지",
                        subTargetOverride: "대퇴사두 집중",
                        tipOverride:
                            "보폭을 살짝 좁히고 상체를 곧게 세운 채 수직으로 내려가 앞허벅지에 자극을 실으세요.",
                        emgDelta: {
                            quads: 0.25,
                            "gluteus-maximus": -0.25,
                            "hamstrings-medial": -0.15,
                            "hamstrings-lateral": -0.15
                        }
                    }
                ]
            }
        ],
        tip: "앞발 뒤꿈치에 체중을 싣고 무릎이 안쪽으로 말리지 않게 유지하며 앉았다 일어나세요."
    },
    {
        name: "런지",
        subTarget: "대퇴사두 · 대둔근 · 밸런스",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "bodyweight", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            quads: 1.0,
            "gluteus-maximus": 0.9,
            "gluteus-medius": 0.75,
            "hamstrings-medial": 0.55,
            "hamstrings-lateral": 0.55,
            adductors: 0.5,
            "calves-soleus": 0.35
        },
        optionGroups: [
            {
                id: "equip",
                label: "방식",
                defaultValue: "dumbbell",
                options: [
                    { id: "dumbbell", label: "덤벨", namePrefix: "덤벨", equipment: "freeweight", isBodyweight: false, emgDelta: {} },
                    { id: "barbell", label: "바벨", namePrefix: "바벨", equipment: "freeweight", isBodyweight: false, emgDelta: { "lower-back-erectors": 0.25 } },
                    { id: "smith", label: "스미스", namePrefix: "스미스", equipment: "machine", isBodyweight: false, emgDelta: { "gluteus-medius": -0.15 } },
                    { id: "bw", label: "맨몸", namePrefix: "맨몸", equipment: "bodyweight", isBodyweight: true, emgDelta: {} }
                ]
            }
        ],
        tip: "양 무릎이 90도에 가깝게 굽혀지도록 수직으로 내려가고 앞발로 바닥을 밀며 일어나세요."
    },
    {
        name: "레그 익스텐션",
        subTarget: "대퇴사두 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            quads: 1.0,
            "tibialis-anterior": 0.25
        },
        tip: "반동으로 차지 말고 무릎을 완전히 편 정점에서 1초 멈춘 뒤 천천히 내리세요."
    },
    {
        name: "레그 컬",
        subTarget: "햄스트링 고립 · 라잉/시티드",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "hamstrings-medial": 1.0,
            "hamstrings-lateral": 1.0,
            "calves-gastroc": 0.45,
            "gluteus-maximus": 0.3
        },
        optionGroups: [
            {
                id: "posture",
                label: "자세",
                defaultValue: "lying",
                options: [
                    {
                        id: "lying",
                        label: "라잉 (엎드려)",
                        namePrefix: "라잉",
                        subTargetOverride: "햄스트링 단축 수축 · 고립",
                        tipOverride:
                            "골반이 패드에서 뜨지 않게 엉덩이에 힘을 고정한 채 발뒤꿈치를 당겨오세요.",
                        emgDelta: {}
                    },
                    {
                        id: "seated",
                        label: "시티드 (앉아서)",
                        namePrefix: "시티드",
                        subTargetOverride: "햄스트링 최대 이완 · 근비대 유리",
                        tipOverride:
                            "허벅지 패드를 단단히 고정하고 상체를 살짝 앞으로 기울인 채 발을 끝까지 말아 당기세요.",
                        emgDelta: {
                            "hamstrings-medial": 0.1,
                            "hamstrings-lateral": 0.1,
                            "calves-gastroc": -0.15,
                            "gluteus-maximus": -0.15
                        }
                    }
                ]
            }
        ],
        tip: "골반이 흔들리지 않게 고정한 채 햄스트링 힘으로만 패드를 끝까지 당겨오세요."
    },
    {
        name: "힙 쓰러스트",
        subTarget: "대둔근 집중",
        equipment: "freeweight",
        supportedEquipments: ["freeweight", "machine"],
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "gluteus-maximus": 1.0,
            "gluteus-medius": 0.75,
            "hamstrings-medial": 0.6,
            "hamstrings-lateral": 0.6,
            quads: 0.45,
            "lower-back-erectors": 0.35
        },
        optionGroups: [
            {
                id: "equip",
                label: "기구",
                defaultValue: "barbell",
                options: [
                    { id: "barbell", label: "바벨", namePrefix: "바벨", equipment: "freeweight", emgDelta: {} },
                    { id: "machine", label: "머신", namePrefix: "머신", equipment: "machine", emgDelta: { "lower-back-erectors": -0.1 } },
                    { id: "smith", label: "스미스", namePrefix: "스미스", equipment: "machine", emgDelta: { "lower-back-erectors": -0.1 } }
                ]
            }
        ],
        tip: "턱을 살짝 당겨 허리가 과신전되지 않게 하고 정점에서 엉덩이를 강하게 조이세요."
    },
    {
        name: "힙 어브덕션 머신",
        subTarget: "중둔근 · 엉덩이 옆라인",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "gluteus-medius": 1.0,
            "gluteus-maximus": 0.65
        },
        tip: "상체를 살짝 앞으로 숙이거나 등받이에 붙인 채 반동 없이 무릎을 밖으로 밀어내세요."
    },
    {
        name: "힙 어덕션 머신",
        subTarget: "내전근 (허벅지 안쪽) 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            adductors: 1.0,
            "gluteus-maximus": 0.3,
            quads: 0.25
        },
        tip: "허벅지 안쪽이 충분히 늘어난 상태에서 반동 없이 천천히 안쪽으로 모아 1초 정지하세요."
    },
    {
        name: "카프 레이즈",
        subTarget: "종아리 · 비복근/가자미근 선택",
        equipment: "machine",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "calves-gastroc": 1.0,
            "calves-soleus": 0.75,
            "tibialis-anterior": 0.25
        },
        optionGroups: [
            {
                id: "posture",
                label: "자세",
                defaultValue: "standing",
                options: [
                    {
                        id: "standing",
                        label: "스탠딩 (비복근)",
                        namePrefix: "스탠딩",
                        subTargetOverride: "종아리 위쪽 (비복근 중심)",
                        tipOverride:
                            "무릎을 편 채 발뒤꿈치를 끝까지 내려 아킬레스건을 늘린 뒤 엄지발가락 뿌리로 밀어 올리세요.",
                        emgDelta: {}
                    },
                    {
                        id: "seated",
                        label: "시티드 (가자미근)",
                        namePrefix: "시티드",
                        subTargetOverride: "종아리 아래·깊은층 (가자미근 집중)",
                        tipOverride:
                            "무릎을 90도로 굽힌 상태에서 반동 없이 최하단 1초 멈춤 후 천천히 들어 올리세요.",
                        emgDelta: {
                            "calves-soleus": 0.35,
                            "calves-gastroc": -0.55
                        }
                    }
                ]
            }
        ],
        tip: "발뒤꿈치를 끝까지 내려 충분히 늘린 뒤 반동 없이 엄지발가락 뿌리로 밀어 올리세요."
    }
];