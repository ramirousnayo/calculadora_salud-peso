let currentGender = 'male';
let currentUnits = 'metric';

const inputs = {
    age: document.getElementById('age'),
    height: document.getElementById('height'),
    weight: document.getElementById('weight'),
    waist: document.getElementById('waist'),
    activity: document.getElementById('activity'),
    goal: document.getElementById('goal'),
    results: document.getElementById('results')
};

const labels = {
    height: document.getElementById('label-height'),
    weight: document.getElementById('label-weight'),
    waist: document.getElementById('label-waist')
};

const displays = {
    avg: document.getElementById('avg-weight'),
    robinson: document.getElementById('val-robinson'),
    miller: document.getElementById('val-miller'),
    devine: document.getElementById('val-devine'),
    bmi: document.getElementById('val-bmi'),
    bmr: document.getElementById('val-bmr'),
    tdee: document.getElementById('val-tdee'),
    whtr: document.getElementById('val-whtr'),
    water: document.getElementById('val-water'),
    bmiPointer: document.getElementById('bmi-pointer'),
    barProtein: document.getElementById('bar-protein'),
    barCarbs: document.getElementById('bar-carbs'),
    barFat: document.getElementById('bar-fat'),
    txtProtein: document.getElementById('txt-protein'),
    txtCarbs: document.getElementById('txt-carbs'),
    txtFat: document.getElementById('txt-fat')
};

function setUnits(unit) {
    if (currentUnits === unit) return;

    const prevUnits = currentUnits;
    currentUnits = unit;
    document.getElementById('unit-metric').classList.toggle('active', unit === 'metric');
    document.getElementById('unit-imperial').classList.toggle('active', unit === 'imperial');

    // Auto-convert values
    let h = parseFloat(inputs.height.value);
    let w = parseFloat(inputs.weight.value);
    let wt = parseFloat(inputs.waist.value);

    if (unit === 'imperial') {
        if (h) inputs.height.value = (h / 2.54).toFixed(1);
        if (w) inputs.weight.value = (w * 2.20462).toFixed(1);
        if (wt) inputs.waist.value = (wt / 2.54).toFixed(1);

        labels.height.innerText = 'Altura (pulgadas)';
        labels.weight.innerText = 'Peso Actual (libras)';
        labels.waist.innerText = 'Cintura (pulgadas)';
        inputs.height.placeholder = '69';
        inputs.weight.placeholder = '165';
        inputs.waist.placeholder = '33';
    } else {
        if (h) inputs.height.value = (h * 2.54).toFixed(1);
        if (w) inputs.weight.value = (w / 2.20462).toFixed(1);
        if (wt) inputs.waist.value = (wt * 2.54).toFixed(1);

        labels.height.innerText = 'Altura (cm)';
        labels.weight.innerText = 'Peso Actual (kg)';
        labels.waist.innerText = 'Cintura (cm)';
        inputs.height.placeholder = '175';
        inputs.weight.placeholder = '75';
        inputs.waist.placeholder = '85';
    }
    calculate();
}

function setGender(gender) {
    currentGender = gender;
    document.getElementById('btn-male').classList.toggle('active', gender === 'male');
    document.getElementById('btn-female').classList.toggle('active', gender === 'female');
    calculate();
}

function calculate() {
    let height = parseFloat(inputs.height.value);
    let weight = parseFloat(inputs.weight.value);
    let waist = parseFloat(inputs.waist.value);
    const age = parseInt(inputs.age.value);
    const activityFactor = parseFloat(inputs.activity.value);
    const goalType = inputs.goal.value;

    if (!height || height < 1) {
        inputs.results.classList.remove('visible');
        return;
    }

    // Normalized to Metric for formulas
    let heightCm = currentUnits === 'metric' ? height : height * 2.54;
    let weightKg = currentUnits === 'metric' ? weight : weight * 0.453592;
    let waistCm = currentUnits === 'metric' ? waist : waist * 2.54;

    const heightIn = heightCm / 2.54;
    const heightOver5ft = Math.max(0, heightIn - 60);

    // 1. Ideal Weight Formulas
    let formulas = {};
    if (currentGender === 'male') {
        formulas.robinson = 52 + (1.9 * heightOver5ft);
        formulas.miller = 56.2 + (1.41 * heightOver5ft);
        formulas.devine = 50.0 + (2.3 * heightOver5ft);
    } else {
        formulas.robinson = 49 + (1.7 * heightOver5ft);
        formulas.miller = 53.1 + (1.36 * heightOver5ft);
        formulas.devine = 45.5 + (2.3 * heightOver5ft);
    }

    const avgIdealKg = (formulas.robinson + formulas.miller + formulas.devine) / 3;
    const bmiMinKg = 18.5 * Math.pow(heightCm / 100, 2);
    const bmiMaxKg = 24.9 * Math.pow(heightCm / 100, 2);

    // 2. BMR & TDEE
    let bmr = 0;
    if (weightKg && age) {
        if (currentGender === 'male') {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5;
        } else {
            bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;
        }
    }

    let targetCalories = bmr * activityFactor;
    if (goalType === 'lose') targetCalories -= 500;
    if (goalType === 'gain') targetCalories += 300;

    // 3. WHtR (Waist to Height Ratio)
    const whtr = waistCm ? (waistCm / heightCm) : 0;

    // 4. Hydration (approx 35ml per kg)
    const waterLiters = weightKg ? (weightKg * 0.035) : 0;

    // 5. Macros (Target Calories Split)
    // Balanced: 30% Prot, 40% Carb, 30% Fat
    const protG = (targetCalories * 0.30) / 4;
    const carbG = (targetCalories * 0.40) / 4;
    const fatG = (targetCalories * 0.30) / 9;

    // 6. Current BMI
    const currentBmi = weightKg ? (weightKg / Math.pow(heightCm / 100, 2)) : 0;

    updateUI({
        avgIdealKg, formulas, bmiMinKg, bmiMaxKg,
        bmr, targetCalories, whtr, waterLiters,
        macros: { protG, carbG, fatG },
        currentBmi
    });
}

function updateUI(data) {
    const isMetric = currentUnits === 'metric';
    const toUserWeight = (kg) => isMetric ? kg.toFixed(1) + ' kg' : (kg * 2.20462).toFixed(1) + ' lbs';

    displays.avg.innerText = isMetric ? data.avgIdealKg.toFixed(1) : (data.avgIdealKg * 2.20462).toFixed(1);
    document.querySelector('.weight-unit').innerText = isMetric ? 'kilogramos' : 'libras';

    displays.robinson.innerText = toUserWeight(data.formulas.robinson);
    displays.miller.innerText = toUserWeight(data.formulas.miller);
    displays.devine.innerText = toUserWeight(data.formulas.devine);
    displays.bmi.innerText = isMetric
        ? `${data.bmiMinKg.toFixed(1)} - ${data.bmiMaxKg.toFixed(1)} kg`
        : `${(data.bmiMinKg * 2.20462).toFixed(1)} - ${(data.bmiMaxKg * 2.20462).toFixed(1)} lbs`;

    displays.bmr.innerText = data.bmr ? Math.round(data.bmr) + ' kcal' : '--';
    displays.tdee.innerText = data.targetCalories ? Math.round(data.targetCalories) + ' kcal' : '--';
    displays.whtr.innerText = data.whtr ? data.whtr.toFixed(2) : '--';
    displays.water.innerText = data.waterLiters ? data.waterLiters.toFixed(1) + ' L' : '--';

    // Macros UI
    if (data.targetCalories > 0) {
        displays.barProtein.style.width = '30%';
        displays.barCarbs.style.width = '40%';
        displays.barFat.style.width = '30%';
        displays.txtProtein.innerText = `Prot: ${Math.round(data.macros.protG)}g`;
        displays.txtCarbs.innerText = `Carbo: ${Math.round(data.macros.carbG)}g`;
        displays.txtFat.innerText = `Grasa: ${Math.round(data.macros.fatG)}g`;
    }

    // Gauge Update
    if (data.currentBmi) {
        let percentage = ((data.currentBmi - 15) / (40 - 15)) * 100;
        percentage = Math.max(0, Math.min(100, percentage));
        displays.bmiPointer.style.left = `${percentage}%`;
    }

    inputs.results.classList.add('visible');
}

// Event Listeners
['age', 'height', 'weight', 'waist', 'activity', 'goal'].forEach(id => {
    inputs[id].addEventListener('input', calculate);
});

// Initial call
calculate();
