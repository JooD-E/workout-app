// 운동의 기본 옵션값 추출
export function getDefaultVariantOptions(exercise) {
    const defaults = {};
    if (!exercise || !Array.isArray(exercise.optionGroups)) {
        return defaults;
    }
    exercise.optionGroups.forEach((group) => {
        const fallback = group.options?.[0]?.id;
        defaults[group.id] = group.defaultValue || fallback;
    });
    return defaults;
}

// 선택된 옵션(각도·기구·그립 등)을 반영해 이름과 emgRatio를 실시간 계산
export function resolveExerciseVariant(exercise, selectedOptions = {}) {
    if (!exercise) return null;

    if (!Array.isArray(exercise.optionGroups) || exercise.optionGroups.length === 0) {
        return {
            ...exercise,
            baseName: exercise.name,
            selectedOptions: {}
        };
    }

    const mergedOptions = {
        ...getDefaultVariantOptions(exercise),
        ...(selectedOptions || {})
    };

    const rawRatio = { ...(exercise.emgRatio || {}) };
    const namePrefixes = [];
    let resolvedSubTarget = exercise.subTarget;
    let resolvedTip = exercise.tip;
    let resolvedEquipment = exercise.equipment;
    let resolvedIsBodyweight = Boolean(exercise.isBodyweight);

    exercise.optionGroups.forEach((group) => {
        const chosenId = mergedOptions[group.id];
        const chosen =
            group.options.find((opt) => opt.id === chosenId) || group.options[0];
        if (!chosen) return;

        if (chosen.namePrefix) {
            namePrefixes.push(chosen.namePrefix);
        }
        if (chosen.subTargetOverride) {
            resolvedSubTarget = chosen.subTargetOverride;
        }
        if (chosen.tipOverride) {
            resolvedTip = chosen.tipOverride;
        }
        if (chosen.equipment) {
            resolvedEquipment = chosen.equipment;
        }
        if (typeof chosen.isBodyweight === "boolean") {
            resolvedIsBodyweight = chosen.isBodyweight;
        }

        if (chosen.emgDelta) {
            Object.entries(chosen.emgDelta).forEach(([muscleKey, delta]) => {
                const nextVal = (rawRatio[muscleKey] || 0) + delta;
                rawRatio[muscleKey] = Math.max(0, nextVal);
            });
        }
    });

    // 가장 활성화가 높은 주동근을 1.0(100%)으로 정규화
    const values = Object.values(rawRatio);
    const maxVal = values.length > 0 ? Math.max(...values) : 0;
    const normalizedRatio = {};

    if (maxVal > 0) {
        Object.entries(rawRatio).forEach(([muscleKey, val]) => {
            const norm = Math.round((val / maxVal) * 100) / 100;
            if (norm >= 0.15) {
                normalizedRatio[muscleKey] = norm;
            }
        });
    }

    const resolvedName =
        namePrefixes.length > 0
            ? `${namePrefixes.join(" ")} ${exercise.name}`
            : exercise.name;

    return {
        ...exercise,
        baseName: exercise.name,
        name: resolvedName,
        subTarget: resolvedSubTarget,
        tip: resolvedTip,
        equipment: resolvedEquipment,
        isBodyweight: resolvedIsBodyweight,
        emgRatio: normalizedRatio,
        selectedOptions: mergedOptions
    };
}