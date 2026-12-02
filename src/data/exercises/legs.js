export const LEGS_EXERCISES = [
    {
        name: "바벨 스쿼트",
        subTarget: "대퇴사두 · 대둔근",
        equipment: "freeweight",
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
        tip: "발바닥 전체로 지면을 누르고 무릎이 발끝 방향을 향하도록 앉으세요."
    },
    {
        name: "레그 프레스",
        subTarget: "대퇴사두 집중",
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
        tip: "무릎을 끝까지 잠그지 말고 엉덩이가 패드에서 뜨지 않는 범위까지만 내리세요."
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
        tip: "앞발 뒤꿈치에 체중을 싣고 수직으로 앉았다 일어나세요."
    },
    {
        name: "루마니안 데드리프트",
        subTarget: "햄스트링 · 대둔근 · 기립근",
        equipment: "freeweight",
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
        tip: "바벨을 허벅지에 스치듯 내리며 엉덩이를 뒤로 빼 뒷허벅지 이완을 느끼세요."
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
        name: "라잉 레그 컬",
        subTarget: "햄스트링 고립",
        equipment: "machine",
        isBodyweight: false,
        isPopular: true,
        emgRatio: {
            "hamstrings-medial": 1.0,
            "hamstrings-lateral": 1.0,
            "calves-gastroc": 0.45,
            "gluteus-maximus": 0.3
        },
        tip: "골반이 패드에서 뜨지 않게 엉덩이에 힘을 고정한 채 발뒤꿈치를 당겨오세요."
    },
    {
        name: "힙 쓰러스트",
        subTarget: "대둔근 집중",
        equipment: "freeweight",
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
        name: "스탠딩 카프 레이즈",
        subTarget: "종아리 (비복근 · 가자미근)",
        equipment: "machine",
        isBodyweight: false,
        isPopular: false,
        emgRatio: {
            "calves-gastroc": 1.0,
            "calves-soleus": 0.75,
            "tibialis-anterior": 0.25
        },
        tip: "발뒤꿈치를 끝까지 내려 아킬레스건을 늘린 뒤 엄지발가락 뿌리로 밀어 올리세요."
    }
];
