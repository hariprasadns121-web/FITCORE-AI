/**
 * FitCore AI - Core Application Client Logic
 */

// Global State
let state = {
  authenticated: false,
  onboarded: false,
  profile: {
    email: 'hariprasadns121@gmail.com',
    name: 'Alexander',
    age: 28,
    gender: 'male',
    height: 182, // stored in cm
    weight: 82,  // stored in kg
    activityLevel: 'moderately-active',
    goal: 'muscle-gain',
    location: 'home',
    equipment: ['dumbbells'], // list of available home tools
    gymSetup: 'full', // 'full' or 'basic'
    diet: 'vegetarian',
    supplementsEnabled: true,
    healthConditions: ['none'],
    units: 'metric', // 'metric' or 'imperial'
    themeMode: 'dark', // 'dark' or 'light'
    themeAccent: 'cyan', // 'cyan', 'purple', 'red'
    fontSize: 'medium', // 'small', 'medium', 'large'
    voiceAssist: false,
    reminders: { workout: '08:00', water: '12:00', sleep: '22:00' }
  },
  metrics: {
    bmi: 24.8,
    bmiCategory: 'Normal Range',
    bmr: 1780,
    tdee: 2759,
    targetCalories: 3059,
    macros: { protein: 180, carbs: 384, fat: 85 },
    waterTarget: 2.9,
    sleepTarget: 8.5
  },
  today: {
    caloriesConsumed: 0,
    proteinConsumed: 0,
    waterConsumed: 0,
    sleepLogged: 0,
    workoutCompleted: false,
    weight: 82
  },
  streak: 1,
  adaptations: [], // AI Coach dynamically generated modifiers
  weightHistory: [
    { date: '2026-07-03', weight: 83.2 },
    { date: '2026-07-04', weight: 83.0 },
    { date: '2026-07-05', weight: 82.7 },
    { date: '2026-07-06', weight: 82.5 },
    { date: '2026-07-07', weight: 82.3 },
    { date: '2026-07-08', weight: 82.1 },
    { date: '2026-07-09', weight: 82.0 }
  ],
  intakeHistory: [
    { date: '2026-07-03', calories: 2950, protein: 170, water: 2.8, sleep: 8.0 },
    { date: '2026-07-04', calories: 3010, protein: 178, water: 3.0, sleep: 8.5 },
    { date: '2026-07-05', calories: 2880, protein: 165, water: 2.5, sleep: 7.5 },
    { date: '2026-07-06', calories: 3090, protein: 185, water: 3.2, sleep: 9.0 },
    { date: '2026-07-07', calories: 3060, protein: 180, water: 2.9, sleep: 8.5 },
    { date: '2026-07-08', calories: 2980, protein: 175, water: 2.7, sleep: 8.0 },
    { date: '2026-07-09', calories: 0, protein: 0, water: 0, sleep: 0 } // Today
  ]
};

// Database Mockups
const EXERCISE_DATABASE = {
  pushups: {
    name: "Bodyweight Push-ups",
    difficulty: "Beginner",
    muscle: "Chest, Triceps, Shoulders",
    baseCals: 6,
    anim: "anim-pushup",
    safety: "Keep core tight. Do not let lower back sag. Keep elbows at 45 degrees.",
    steps: [
      "Place hands flat on the floor, slightly wider than shoulder width.",
      "Extend legs behind you, supporting weight on toes.",
      "Lower body until chest nearly touches the floor.",
      "Push back up to starting position by extending arms fully."
    ],
    tags: ["home", "gym", "no-equipment", "equipment"]
  },
  db_press: {
    name: "Dumbbell Chest Press",
    difficulty: "Intermediate",
    muscle: "Pectorals, Triceps, Shoulders",
    baseCals: 8,
    anim: "anim-press",
    safety: "Plant feet flat on floor. Avoid over-arching your spine.",
    steps: [
      "Lie back on a flat bench holding dumbbells at chest level.",
      "Press the weights straight up over your chest.",
      "Lower the dumbbells slowly back to chest level."
    ],
    tags: ["home", "gym", "equipment"]
  },
  squats: {
    name: "Bodyweight Squats",
    difficulty: "Beginner",
    muscle: "Quadriceps, Gluteus Maximus",
    baseCals: 6,
    anim: "anim-squat",
    safety: "Align knees with toes. Hinge back through the hips.",
    steps: [
      "Stand with feet shoulder-width apart, chest up.",
      "Lower hips down and back until thighs are parallel to the floor.",
      "Drive back up through heels to standing posture."
    ],
    tags: ["home", "gym", "no-equipment", "equipment"]
  },
  goblet_squat: {
    name: "Dumbbell Goblet Squat",
    difficulty: "Intermediate",
    muscle: "Quadriceps, Glutes, Core",
    baseCals: 9,
    anim: "anim-squat",
    safety: "Keep dumbbell weight close to chest. Do not round upper spine.",
    steps: [
      "Hold dumbbell vertically at chest level.",
      "Squat down deep keeping elbows inside knees.",
      "Drive upwards back to stand."
    ],
    tags: ["home", "gym", "equipment"]
  },
  plank: {
    name: "Forearm Plank",
    difficulty: "Beginner",
    muscle: "Core, Abs, Shoulders",
    baseCals: 4,
    anim: "anim-plank",
    safety: "Keep neck neutral. Avoid lifting hips high.",
    steps: [
      "Support weight on forearms and toes.",
      "Keep body rigid and flat from head to heels.",
      "Squeeze glutes and abs to hold."
    ],
    tags: ["home", "gym", "no-equipment", "equipment"]
  },
  glute_bridge: {
    name: "Glute Bridges",
    difficulty: "Beginner",
    muscle: "Glutes, Hamstrings",
    baseCals: 4,
    anim: "anim-squat",
    safety: "Squeeze glutes at top. Do not hyperextend lower spine.",
    steps: [
      "Lie on back with knees bent, feet flat on floor.",
      "Drive hips up, forming straight line knees-to-shoulders.",
      "Lower back down under control."
    ],
    tags: ["home", "gym", "no-equipment", "equipment"]
  },
  pullups: {
    name: "Pull-ups",
    difficulty: "Advanced",
    muscle: "Latissimus Dorsi, Biceps",
    baseCals: 9,
    anim: "anim-press",
    safety: "Avoid swinging body. Control descent.",
    steps: [
      "Hang from overhead bar with palms facing away.",
      "Pull chest to bar, driving elbows down.",
      "Lower slowly back to deadhang."
    ],
    tags: ["gym", "equipment", "pullup-bar"]
  },
  band_row: {
    name: "Resistance Band Rows",
    difficulty: "Beginner",
    muscle: "Upper Back, Rhomboids",
    baseCals: 5,
    anim: "anim-pushup",
    safety: "Pull with back muscles, not arms. Keep posture upright.",
    steps: [
      "Secure band to anchor point at chest level.",
      "Hold handles, stand back to build tension, and pull to ribs.",
      "Return slowly."
    ],
    tags: ["home", "equipment", "bands"]
  },
  jumping_jacks: {
    name: "Jumping Jacks",
    difficulty: "Beginner",
    muscle: "Cardiovascular, Calves",
    baseCals: 8,
    anim: "anim-cardio",
    safety: "Land softly on balls of feet.",
    steps: [
      "Jump spreading legs and clapping hands overhead.",
      "Jump back immediately to standing start."
    ],
    tags: ["home", "gym", "no-equipment", "equipment"]
  }
};

const MEAL_DATABASE = {
  vegetarian: {
    "100": [
      { timing: "Breakfast", name: "Sprouted Moong Dal & Ginger Tea", cals: 350, protein: 18, carbs: 45, fat: 5, size: "150g sprouted moong dal, 1 cup tea", alts: "Boiled black chana with onion salad.", reason: "High-fiber sprouted pulses provide budget-friendly whole protein." },
      { timing: "Lunch", name: "Dal Tadka & Steamed Brown Rice", cals: 550, protein: 22, carbs: 75, fat: 8, size: "1.5 cups yellow dal, 1 cup brown rice", alts: "Rajma masala with parboiled rice.", reason: "Lentil-grain pairing provides full profile amino acid structures." },
      { timing: "Snack", name: "Roasted Chana & Salted Curd (Dahi)", cals: 280, protein: 16, carbs: 32, fat: 6, size: "50g roasted chana, 100g low-fat curd", alts: "Roasted peanuts with buttermilk.", reason: "Budget-friendly snacking options to meet mid-day protein benchmarks." },
      { timing: "Dinner", name: "Spiced Chickpea Curry & Ragi Mudde", cals: 520, protein: 20, carbs: 68, fat: 10, size: "1 cup chickpea curry, 1 ball Ragi mudde", alts: "Black Urad dal with Bajra roti.", reason: "Ragi mudde chosen for low-glycemic complex carbohydrates to sustain energy output." }
    ],
    "300": [
      { timing: "Breakfast", name: "Paneer Bhurji & Multigrain Roti", cals: 450, protein: 26, carbs: 50, fat: 12, size: "100g grated paneer, 2 small rotis", alts: "Eggless besan chilla with paneer crumbs.", reason: "Calcium and protein-dense paneer supports cellular growth." },
      { timing: "Lunch", name: "Paneer Quinoa Medley Bowl & Dal Makhani", cals: 650, protein: 30, carbs: 68, fat: 22, size: "120g grilled paneer, 1 cup quinoa, 1/2 cup dal", alts: "Lentil pulav with cottage cheese.", reason: "Quinoa grain pairing adds amino acid density." },
      { timing: "Snack", name: "Whey Protein Shake & Raw Almonds", cals: 340, protein: 30, carbs: 12, fat: 14, size: "1 scoop whey protein, 15 almonds", alts: "Low fat cottage cheese (1.5 cups) with apple slices.", reason: "Highly bioavailable whey isolate supports muscle fiber repair." },
      { timing: "Dinner", name: "Lentil Bolognese Chickpea Pasta", cals: 600, protein: 26, carbs: 88, fat: 8, size: "100g chickpea pasta, lentil sauce", alts: "Tofu stir-fry with edamame.", reason: "Chickpea pasta offers a gluten-free high-protein dinner alternative." }
    ],
    "600": [
      { timing: "Breakfast", name: "Greek Yogurt Parfait & Imported Berries", cals: 500, protein: 32, carbs: 55, fat: 14, size: "250g Greek Yogurt, mixed berries, walnuts", alts: "Avocado sourdough toast with paneer.", reason: "Probiotic-rich premium yogurt improves digestive protein absorption." },
      { timing: "Lunch", name: "Organic Tofu Salad, Avocado & Quinoa Pilaf", cals: 700, protein: 34, carbs: 70, fat: 26, size: "150g grilled organic tofu, 1 cup quinoa, 1/2 avocado", alts: "Paneer steak with asparagus.", reason: "Healthy fats from avocado support fat-soluble vitamin absorption." },
      { timing: "Snack", name: "Micellar Casein Shake & Chia Pudding", cals: 380, protein: 32, carbs: 20, fat: 10, size: "1 scoop casein, 1 cup chia seeds pudding", alts: "Premium mixed nut butter with celery.", reason: "Casein provides slow-release nitrogen amino supply." },
      { timing: "Dinner", name: "Saffron Almond Paneer Curry & Red Rice", cals: 680, protein: 30, carbs: 78, fat: 24, size: "150g paneer, almond saffron gravy, 1 cup red rice", alts: "Tempeh medallion steaks with wild rice.", reason: "Premium red rice and paneer matrix maximizes overnight recovery values." }
    ]
  },
  "non-veg": {
    "100": [
      { timing: "Breakfast", name: "Boiled Eggs & Toast with Spiced Tea", cals: 380, protein: 24, carbs: 35, fat: 14, size: "3 whole eggs, 2 slices wheat bread", alts: "Scrambled egg whites with local roti.", reason: "Egg albumen is the gold standard for protein bioavailability." },
      { timing: "Lunch", name: "Chicken Masala & Brown Rice", cals: 600, protein: 38, carbs: 65, fat: 12, size: "150g local chicken, 1 cup brown rice", alts: "Egg bhurji with parboiled rice.", reason: "Chicken breast provides budget lean proteins for muscle growth." },
      { timing: "Snack", name: "Roasted Peanuts & Hard Boiled Egg", cals: 310, protein: 18, carbs: 12, fat: 18, size: "30g peanuts, 1 boiled egg", alts: "Buttermilk with roasted gram.", reason: "Affordable fats and protein matrix to sustain muscle levels." },
      { timing: "Dinner", name: "Egg Curry & Ragi Mudde", cals: 530, protein: 24, carbs: 60, fat: 16, size: "2 whole eggs in gravy, 1 Ragi mudde ball", alts: "Lentil soup with shredded chicken breast.", reason: "Slow digesting carbs from ragi optimize glycogen recovery." }
    ],
    "300": [
      { timing: "Breakfast", name: "Egg White Omelet & Whole Wheat Toast", cals: 430, protein: 32, carbs: 15, fat: 22, size: "2 whole eggs, 3 egg whites, toast", alts: "Salmon scramble.", reason: "Egg white-focused breakfast reduces excess saturated fats." },
      { timing: "Lunch", name: "Grilled Chicken Breast with Sweet Potato", cals: 610, protein: 48, carbs: 60, fat: 12, size: "200g Chicken breast, 150g sweet potato", alts: "Lean ground turkey with brown rice.", reason: "Sweet potato provides complex carbs for glycogen refueling." },
      { timing: "Snack", name: "Whey Protein Shake & Rice Cakes", cals: 310, protein: 28, carbs: 24, fat: 3, size: "1 scoop whey, 3 plain rice cakes", alts: "Can of tuna in spring water, mixed with light mayo.", reason: "Fast-absorbing whey stimulates post-workout protein synthesis." },
      { timing: "Dinner", name: "Pan-Seared Salmon & Quinoa", cals: 630, protein: 42, carbs: 50, fat: 24, size: "180g Salmon fillet, 3/4 cup cooked quinoa", alts: "Lean beef sirloin steak with roasted red potatoes.", reason: "EPA and DHA omega-3s in salmon decrease muscle soreness." }
    ],
    "600": [
      { timing: "Breakfast", name: "Smoked Salmon & Sourdough Avocado Toast", cals: 520, protein: 36, carbs: 45, fat: 20, size: "120g smoked salmon, 1 slice sourdough, 1/2 avocado", alts: "Egg white scramble with premium turkey slices.", reason: "Sourdough toast provides prebiotic support to ease digestion." },
      { timing: "Lunch", name: "Organic Grass-Fed Sirloin Steak & Asparagus", cals: 710, protein: 50, carbs: 35, fat: 30, size: "220g sirloin steak, 100g asparagus, wild rice", alts: "Pan-seared cod with sweet potato purée.", reason: "Iron and creatine in grass-fed beef enhance training strength." },
      { timing: "Snack", name: "Isolate Whey & Macadamia Nuts", cals: 340, protein: 30, carbs: 10, fat: 18, size: "1 scoop whey isolate, 30g macadamias", alts: "Premium beef jerky with walnuts.", reason: "Macadamia fats support endocrine testosterone production." },
      { timing: "Dinner", name: "Baked Red Snapper, Quinoa & Avocado Salad", cals: 660, protein: 44, carbs: 55, fat: 22, size: "200g snapper, 1 cup cooked quinoa, avocado greens", alts: "Grass-fed bison patties with roasted red potatoes.", reason: "Snapper offers light digestion, keeping sleep quality high." }
    ]
  },
  vegan: {
    "100": [
      { timing: "Breakfast", name: "Oatmeal with Local Banana & Peanut Butter", cals: 390, protein: 14, carbs: 60, fat: 12, size: "60g oats, 1 banana, 1 tbsp peanut butter", alts: "Sprouted moong with lemon juice.", reason: "Banana provides instant workout fuel while oats sustain blood sugar levels." },
      { timing: "Lunch", name: "Parboiled Rice, Moong Dal & Spiced Okra", cals: 560, protein: 20, carbs: 80, fat: 8, size: "1 cup parboiled rice, 1.5 cups moong dal", alts: "Chickpea salad with roasted sesame seeds.", reason: "Lentils and rice combine to provide a complete amino acid profile." },
      { timing: "Snack", name: "Roasted Soybeans & Black Tea", cals: 260, protein: 22, carbs: 20, fat: 8, size: "60g dry roasted soybeans", alts: "Sprouted kala chana.", reason: "Soybeans are a cheap source of protein for tissue repair." },
      { timing: "Dinner", name: "Chickpea Curry & Ragi Mudde", cals: 540, protein: 18, carbs: 75, fat: 10, size: "1.5 cups chickpea curry, 1 ball ragi mudde", alts: "Lentil soup with Bajra roti.", reason: "Slow-digesting ragi prevents insulin spikes and supports overnight recovery." }
    ],
    "300": [
      { timing: "Breakfast", name: "Tofu Scramble & Avocado Toast", cals: 420, protein: 24, carbs: 40, fat: 18, size: "150g firm tofu, 1 slice wheat toast, 1/2 avocado", alts: "Soy milk shake with peanut butter and oats.", reason: "Tofu bhurji serves as an excellent low-cholesterol egg alternative." },
      { timing: "Lunch", name: "Tempeh Brown Rice Bowl & Steamed Broccoli", cals: 620, protein: 32, carbs: 70, fat: 20, size: "120g sautéed tempeh, 1 cup brown rice", alts: "Edamame quinoa bowl.", reason: "Fermented tempeh provides gut-healthy probiotics to support nutrient absorption." },
      { timing: "Snack", name: "Pea Protein Shake & Raw Walnuts", cals: 320, protein: 26, carbs: 15, fat: 14, size: "1 scoop pea protein, 20g walnuts", alts: "Roasted chickpeas (1 cup) with nutritional yeast.", reason: "Pea protein triggers muscle protein synthesis matching dairy equivalents." },
      { timing: "Dinner", name: "Seitan Stir-Fry with Buckwheat Noodles", cals: 580, protein: 35, carbs: 65, fat: 12, size: "100g seitan strips, 80g buckwheat noodles", alts: "Lentil stew with baked sweet potatoes.", reason: "Seitan is highly protein-dense, helping hit daily limits." }
    ],
    "600": [
      { timing: "Breakfast", name: "Chia Seed Coconut Pudding & Mixed Berry Bowl", cals: 460, protein: 16, carbs: 50, fat: 24, size: "30g chia seeds, 200ml coconut milk, berries", alts: "Organic tofu scramble on sourdough toast with avocado.", reason: "Chia seeds deliver essential alpha-linolenic omega-3 fats." },
      { timing: "Lunch", name: "Organic Tempeh, Avocado Salad & Wild Rice Pilaf", cals: 710, protein: 38, carbs: 75, fat: 28, size: "150g tempeh, 1.5 cups wild rice, 1/2 avocado", alts: "Spiced lupini bean patties with asparagus.", reason: "Fiber and healthy fats promote sustained metabolic energy." },
      { timing: "Snack", name: "Premium Vegan Protein Isolate & Macadamia Nuts", cals: 360, protein: 28, carbs: 12, fat: 20, size: "1.5 scoops organic isolate, 30g nuts", alts: "Organic pumpkin seeds with organic dark chocolate.", reason: "Isolated plant proteins have low allergen indexes." },
      { timing: "Dinner", name: "Saffron Almond Tofu Curry & Quinoa Medley", cals: 640, protein: 32, carbs: 68, fat: 22, size: "150g tofu, saffron-almond gravy, 1 cup cooked quinoa", alts: "Millet bowl with seitan medallions and asparagus.", reason: "Almonds and organic tofu fuel systemic tissue recovery." }
    ]
  }
};

const SUPPLEMENTS_DB = [
  {
    name: "Whey Protein",
    rating: "A (Strong Evidence)",
    intro: "Fast-digesting dairy-based protein powder that supplies essential amino acids to speed up muscle tissue repair.",
    dosage: "20-30g post-workout or to hit daily protein targets.",
    safety: "Safe. Bloating may occur in lactose-sensitive users.",
    alts: "Egg whites, Greek yogurt, Lean chicken breast, Cottage cheese."
  },
  {
    name: "Plant Protein Blend",
    rating: "A (Strong Evidence)",
    intro: "A dairy-free blend (typically Pea, Rice, or Hemp) formulated to deliver a balanced amino acid footprint matching whey.",
    dosage: "20-35g as needed to fulfill protein requirements.",
    safety: "Extremely safe. Easily digested by most individuals.",
    alts: "Tempeh, Tofu, Edamame, Pumpkin seeds, Lentils."
  },
  {
    name: "Creatine Monohydrate",
    rating: "A (Strong Evidence)",
    intro: "A compound that regenerates adenosine triphosphate (ATP) during short, explosive bursts of exercise.",
    dosage: "3-5g daily. No loading phase necessary.",
    safety: "Extremely safe for healthy adults. Maintain adequate hydration.",
    alts: "Lean beef, Herring fish, Salmon."
  },
  {
    name: "Omega-3 Fish Oil",
    rating: "B (Good Evidence)",
    intro: "Essential fatty acids (EPA/DHA) that lower systemic inflammation, support cardiac health, and lubricate joints.",
    dosage: "1000-2000mg combined EPA/DHA daily.",
    safety: "Safe. May cause minor gastrointestinal reflux.",
    alts: "Salmon, Sardines, Chia seeds, Walnuts, Flaxseeds."
  },
  {
    name: "Electrolytes",
    rating: "B (Good Evidence)",
    intro: "Key minerals (Sodium, Potassium, Magnesium) needed to maintain hydration and neural muscle contractions.",
    dosage: "Use during intense sweat sessions exceeding 60 minutes.",
    safety: "Avoid excessive doses if you have high blood pressure.",
    alts: "Coconut water, Bananas, Salted watermelon slices."
  },
  {
    name: "Vitamin D3",
    rating: "A (Strong Evidence)",
    intro: "A hormone-precursor vital for calcium absorption, bone health, and test/estrogen synthesis.",
    dosage: "1000-4000 IU daily based on sun exposure.",
    safety: "Safe within ranges. Excess can cause calcium buildup.",
    alts: "Egg yolks, Fortified mushrooms, Cod liver oil."
  }
];

// Helper Functions
const formatCalories = (c) => Math.round(c).toLocaleString();
const getFormattedDate = (dateObj = new Date()) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Unit conversion helpers
function getDisplayWeight(weightKg) {
  if (state.profile.units === 'imperial') {
    return Math.round(weightKg * 2.20462);
  }
  return Math.round(weightKg);
}

function getDisplayHeight(heightCm) {
  if (state.profile.units === 'imperial') {
    const totalInches = heightCm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}ft ${inches}in`;
  }
  return `${Math.round(heightCm)} cm`;
}

// Background Sync Helpers with FastAPI backend
async function registerUserOnBackend() {
  try {
    const response = await fetch("http://localhost:8000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: state.profile.email,
        password: document.getElementById('login-password')?.value || "hari2006007",
        name: state.profile.name,
        age: state.profile.age,
        gender: state.profile.gender,
        height: state.profile.height,
        weight: state.profile.weight,
        activity_level: state.profile.activityLevel,
        experience: "intermediate",
        goal: state.profile.goal,
        diet_preference: state.profile.diet,
        supplements_enabled: state.profile.supplementsEnabled,
        injuries: state.profile.healthConditions.join(", ")
      })
    });
    if (response.ok) {
      console.log("Profile registered/synced on FastAPI backend");
    }
  } catch (e) {
    console.warn("Backend register API offline:", e);
  }
}

async function syncLogToBackend() {
  try {
    const response = await fetch("http://localhost:8000/users/1/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: getFormattedDate(),
        weight: state.today.weight,
        calories_consumed: state.today.caloriesConsumed,
        protein_consumed: state.today.proteinConsumed,
        water_consumed: state.today.waterConsumed,
        sleep_logged: state.today.sleepLogged,
        workout_completed: state.today.workoutCompleted
      })
    });
    if (response.ok) {
      console.log("Daily logs synced to FastAPI backend");
    }
  } catch (e) {
    console.warn("Backend logs API offline:", e);
  }
}

// LocalStorage Persistence
function saveStateToLocalStorage() {
  localStorage.setItem('fitcore_expanded_state', JSON.stringify(state));
  if (state.authenticated) {
    registerUserOnBackend();
    syncLogToBackend();
  }
}


function loadStateFromLocalStorage() {
  const saved = localStorage.getItem('fitcore_expanded_state');
  if (saved) {
    try {
      state = JSON.parse(saved);
      // Ensure daily logs are pushed for current date
      const todayStr = getFormattedDate();
      const lastSavedIntake = state.intakeHistory[state.intakeHistory.length - 1];
      if (lastSavedIntake && lastSavedIntake.date !== todayStr) {
        state.today = {
          caloriesConsumed: 0,
          proteinConsumed: 0,
          waterConsumed: 0,
          sleepLogged: 0,
          workoutCompleted: false,
          weight: state.profile.weight
        };
        state.intakeHistory.push({
          date: todayStr,
          calories: 0,
          protein: 0,
          water: 0,
          sleep: 0
        });
        if (state.intakeHistory.length > 30) state.intakeHistory.shift();
      }
    } catch (e) {
      console.error("Error loading FitCore storage", e);
    }
  }
}

// Math Calculations Engine
function calculatePhysiology() {
  const p = state.profile;
  
  // 1. BMI calculation (requires metric internally)
  const heightM = p.height / 100;
  state.metrics.bmi = parseFloat((p.weight / (heightM * heightM)).toFixed(1));
  
  if (state.metrics.bmi < 18.5) state.metrics.bmiCategory = 'Underweight (WHO: <18.5)';
  else if (state.metrics.bmi < 25.0) state.metrics.bmiCategory = 'Normal Range (WHO: 18.5-24.9)';
  else if (state.metrics.bmi < 30.0) state.metrics.bmiCategory = 'Overweight (WHO: 25.0-29.9)';
  else state.metrics.bmiCategory = 'Obese (WHO: >=30.0)';

  // 2. BMR (Mifflin-St Jeor)
  if (p.gender === 'male') {
    state.metrics.bmr = Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age + 5);
  } else {
    state.metrics.bmr = Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age - 161);
  }

  // 3. TDEE
  const multipliers = {
    'sedentary': 1.2,
    'lightly-active': 1.375,
    'moderately-active': 1.55,
    'very-active': 1.725,
    'athlete': 1.9
  };
  const multiplier = multipliers[p.activityLevel] || 1.375;
  state.metrics.tdee = Math.round(state.metrics.bmr * multiplier);

  // 4. Daily target Calories
  if (p.goal === 'weight-loss' || p.goal === 'fat-loss') {
    state.metrics.targetCalories = Math.round(state.metrics.tdee - 500);
  } else if (p.goal === 'muscle-gain') {
    state.metrics.targetCalories = Math.round(state.metrics.tdee + 300);
  } else if (p.goal === 'strength') {
    state.metrics.targetCalories = Math.round(state.metrics.tdee + 150);
  } else if (p.goal === 'body-recomp') {
    state.metrics.targetCalories = Math.round(state.metrics.tdee - 100);
  } else {
    state.metrics.targetCalories = state.metrics.tdee;
  }

  // Cap minimum calories for safety - flag warning overlay if needed
  let safetyAlertActive = false;
  if (p.gender === 'male' && state.metrics.targetCalories < 1500) {
    state.metrics.targetCalories = 1500;
    safetyAlertActive = true;
  }
  if (p.gender === 'female' && state.metrics.targetCalories < 1200) {
    state.metrics.targetCalories = 1200;
    safetyAlertActive = true;
  }

  // 5. Daily Macros
  let proteinFactor = 2.0; // g per kg of bodyweight
  if (p.goal === 'muscle-gain' || p.goal === 'strength') proteinFactor = 2.2;
  
  state.metrics.macros.protein = Math.round(p.weight * proteinFactor);
  
  const fatCalories = state.metrics.targetCalories * 0.25;
  state.metrics.macros.fat = Math.round(fatCalories / 9);

  const proteinCals = state.metrics.macros.protein * 4;
  const fatCals = state.metrics.macros.fat * 9;
  const carbCals = state.metrics.targetCalories - (proteinCals + fatCals);
  state.metrics.macros.carbs = Math.round(carbCals / 4);

  // 6. Water Intake (Metric: Liters, Imperial: converts on presentation if needed)
  state.metrics.waterTarget = parseFloat((p.weight * 0.035).toFixed(1));
  if (p.activityLevel === 'very-active' || p.activityLevel === 'athlete') {
    state.metrics.waterTarget += 0.6;
  }

  // 7. Sleep
  state.metrics.sleepTarget = (p.goal === 'muscle-gain' || p.goal === 'strength') ? 8.5 : 8.0;

  return safetyAlertActive;
}

// UI Updating Functions
function updateDashboardRings() {
  const calsPct = Math.min(100, (state.today.caloriesConsumed / state.metrics.targetCalories) * 100);
  const calsOffset = 251.2 - (251.2 * calsPct) / 100;
  document.getElementById('ring-cals-fill').style.strokeDashoffset = calsOffset;
  document.getElementById('dash-calories-val').innerText = state.today.caloriesConsumed;
  document.getElementById('dash-calories-target').innerText = `/ ${state.metrics.targetCalories} kcal`;

  const proteinPct = Math.min(100, (state.today.proteinConsumed / state.metrics.macros.protein) * 100);
  const proteinOffset = 251.2 - (251.2 * proteinPct) / 100;
  document.getElementById('ring-protein-fill').style.strokeDashoffset = proteinOffset;
  document.getElementById('dash-protein-val').innerText = state.today.proteinConsumed;
  document.getElementById('dash-protein-target').innerText = `/ ${state.metrics.macros.protein} g`;

  const waterPct = Math.min(100, (state.today.waterConsumed / state.metrics.waterTarget) * 100);
  const waterOffset = 251.2 - (251.2 * waterPct) / 100;
  document.getElementById('ring-water-fill').style.strokeDashoffset = waterOffset;
  document.getElementById('dash-water-curr').innerText = state.today.waterConsumed.toFixed(2);
  document.getElementById('dash-water-target').innerText = `/ ${state.metrics.waterTarget} L`;

  const sleepPct = Math.min(100, (state.today.sleepLogged / state.metrics.sleepTarget) * 100);
  const sleepOffset = 251.2 - (251.2 * sleepPct) / 100;
  document.getElementById('ring-sleep-fill').style.strokeDashoffset = sleepOffset;
  document.getElementById('dash-sleep-curr').innerText = state.today.sleepLogged;
  document.getElementById('dash-sleep-target').innerText = `/ ${state.metrics.sleepTarget} hrs`;

  document.getElementById('header-water-val').innerText = `${state.today.waterConsumed.toFixed(1)} / ${state.metrics.waterTarget} L`;
  document.getElementById('header-streak').innerText = `${state.streak} ${state.streak === 1 ? 'Day' : 'Days'}`;

  // Injury adaptations indicator visibility
  const warningBadge = document.getElementById('dash-injury-warning-badge');
  const hasInjuries = state.profile.healthConditions.some(c => ['knee-pain', 'back-pain', 'joint-pain'].includes(c));
  if (warningBadge) {
    warningBadge.style.display = hasInjuries ? 'inline-flex' : 'none';
  }

  // Update physical metrics details
  document.getElementById('dash-metric-weight').innerText = `${getDisplayWeight(state.today.weight)} ${state.profile.units === 'metric' ? 'kg' : 'lbs'}`;
  document.getElementById('dash-metric-bmi').innerText = state.metrics.bmi;

  // Sync todo checklist items checkboxes
  updateChecklistStatus();
}

// Workout Routine Generator
let activeRoutine = [];
function generateWorkoutRoutine() {
  const p = state.profile;
  const exercises = Object.keys(EXERCISE_DATABASE);
  activeRoutine = [];

  // Home vs Gym filters
  const filtered = exercises.filter(key => {
    const ex = EXERCISE_DATABASE[key];
    
    if (p.location === 'home') {
      if (ex.tags.includes('no-equipment')) return true;
      if (p.equipment.includes('dumbbells') && ex.tags.includes('equipment') && ex.name.toLowerCase().includes('dumbbell')) return true;
      if (p.equipment.includes('bands') && ex.tags.includes('bands')) return true;
      if (p.equipment.includes('pullup-bar') && ex.tags.includes('pullup-bar')) return true;
      return false;
    } else {
      return ex.tags.includes('gym');
    }
  });

  const selectRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pushExs = filtered.filter(k => EXERCISE_DATABASE[k].muscle.toLowerCase().includes('chest') || EXERCISE_DATABASE[k].muscle.toLowerCase().includes('triceps') || EXERCISE_DATABASE[k].name.toLowerCase().includes('press'));
  const pullExs = filtered.filter(k => EXERCISE_DATABASE[k].muscle.toLowerCase().includes('back') || EXERCISE_DATABASE[k].name.toLowerCase().includes('row') || EXERCISE_DATABASE[k].name.toLowerCase().includes('pullup'));
  const legExs = filtered.filter(k => EXERCISE_DATABASE[k].muscle.toLowerCase().includes('quad') || EXERCISE_DATABASE[k].muscle.toLowerCase().includes('glute'));
  const coreExs = filtered.filter(k => EXERCISE_DATABASE[k].muscle.toLowerCase().includes('core') || EXERCISE_DATABASE[k].muscle.toLowerCase().includes('ab') || EXERCISE_DATABASE[k].name.toLowerCase().includes('jack'));

  if (pushExs.length) activeRoutine.push(EXERCISE_DATABASE[selectRandom(pushExs)]);
  if (pullExs.length) activeRoutine.push(EXERCISE_DATABASE[selectRandom(pullExs)]);
  
  if (p.healthConditions.includes('knee-pain') || p.healthConditions.includes('joint-pain')) {
    activeRoutine.push({
      ...EXERCISE_DATABASE.glute_bridge,
      safety: "Injury Protection Adaptation: Substituted glute bridges to avoid joint shear force on knee joints."
    });
  } else {
    if (legExs.length) activeRoutine.push(EXERCISE_DATABASE[selectRandom(legExs)]);
  }
  
  if (coreExs.length) activeRoutine.push(EXERCISE_DATABASE[selectRandom(coreExs)]);

  while (activeRoutine.length < 4 && filtered.length > activeRoutine.length) {
    const randomKey = selectRandom(filtered);
    const exObj = EXERCISE_DATABASE[randomKey];
    if (!activeRoutine.some(e => e.name === exObj.name)) activeRoutine.push(exObj);
  }

  // Map sets, reps, and custom reasonChosen
  activeRoutine = activeRoutine.map((ex, index) => {
    let sets = 3;
    let reps = "10-12";
    let rest = "90s";
    
    if (p.goal === 'strength') {
      reps = "5-6";
      rest = "3m";
    } else if (p.goal === 'endurance') {
      reps = "15-20";
      rest = "45s";
    }

    // Adaptive recovery scaling down sets
    if (state.today.recoveryScore !== undefined && state.today.recoveryScore < 60) {
      sets = Math.max(2, sets - 1);
      rest = (parseInt(rest) ? `${parseInt(rest) + 30}s` : "2m");
    }

    // Assign AI Explanations chosen reasons
    let reason = "Targeted muscle group stimulation to support lean body mass targets.";
    if (ex.name.toLowerCase().includes('push-up')) {
      reason = "Pectorals and triceps focused because your chest split was last loaded 5 days ago, matching optimal supercompensation timing.";
    } else if (ex.name.toLowerCase().includes('press')) {
      reason = "Dumbbell loaded pectoral press stimulates concentric muscle fiber recruitment and thickness.";
    } else if (ex.name.toLowerCase().includes('squat')) {
      reason = "Compound lower body splits selected to stimulate target endocrine growth hormone levels.";
    } else if (ex.name.toLowerCase().includes('bridge')) {
      reason = "Floor Glute Bridge selected to avoid knee joint shear force while isolating hip extensors.";
    } else if (ex.name.toLowerCase().includes('plank')) {
      reason = "Abs and core targeted to reinforce midline spinal stability under mechanical loads.";
    } else if (ex.name.toLowerCase().includes('row')) {
      reason = "Upper Back focused to offset structural sitting strain and stabilize shoulder scapular systems.";
    }

    return {
      ...ex,
      sets,
      reps,
      rest,
      id: `ex-${index}`,
      completedSets: Array(sets).fill(false),
      reasonChosen: reason
    };
  });

  // Prepend Warm-up
  activeRoutine.unshift({
    id: "ex-warmup",
    name: "Dynamic Warm-up Split",
    muscle: "Full Body Joints Mobility",
    difficulty: "Beginner",
    baseCals: 2,
    anim: "anim-cardio",
    safety: "Perform slowly, focusing on shoulder/thoracic spin and hips rotations.",
    steps: [
      "Dynamic arm circles (10 reps forward, 10 reps backward).",
      "Bodyweight hinges (15 reps hip-hinges focusing on hamstrings).",
      "Cat-cow floor holds (5 cycles breathing deep)."
    ],
    sets: 1,
    reps: "5 Mins",
    rest: "0s",
    completedSets: [false],
    reasonChosen: "Essential baseline blood flow acceleration to elevate muscle synovial fluid levels."
  });

  // Append Cool-down
  activeRoutine.push({
    id: "ex-cooldown",
    name: "Post-Workout Recovery Stretch",
    muscle: "Full Body Static Flexibility",
    difficulty: "Beginner",
    baseCals: 1,
    anim: "anim-plank",
    safety: "Maintain deep abdominal breathing. Never pull to acute pain levels.",
    steps: [
      "Cobra abdomen stretch (hold for 30s).",
      "Single-leg hamstring stretch (hold for 30s per leg).",
      "Child's pose static stretch (hold for 60s)."
    ],
    sets: 1,
    reps: "5 Mins",
    rest: "0s",
    completedSets: [false],
    reasonChosen: "Reduces heart rate and clears metabolic waste products, speeding recovery."
  });

  applyCoachAdaptations();
  renderWorkoutRoutine();
  renderDashboardWorkoutPreview();
}

function renderWorkoutRoutine() {
  const container = document.getElementById('panel-workout-exercises-container');
  if (!container) return;
  container.innerHTML = '';

  activeRoutine.forEach((ex) => {
    const isSpecial = ex.id === 'ex-warmup' || ex.id === 'ex-cooldown';
    const card = document.createElement('div');
    card.className = `exercise-card glass-panel ${isSpecial ? 'border-purple' : ''}`;
    card.innerHTML = `
      <div class="ex-card-header">
        <div>
          <h3>${ex.name}</h3>
          <span class="ex-target-muscle">${ex.muscle}</span>
        </div>
        <span class="badge ${isSpecial ? 'badge-cyber' : 'badge-cyber'}">${ex.difficulty}</span>
      </div>
      <div class="ex-card-preview-box">
        <div class="exercise-viz-mini">
          <div class="anim-character ${ex.anim}"></div>
        </div>
      </div>
      
      <!-- AI Explanation ReasonChosen -->
      <div class="ex-ai-explanation" style="font-size: 11px; font-style: italic; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 8px 12px; border-radius: var(--border-radius-sm); border-left: 2px solid var(--accent-primary);">
        <strong>Coach Rationale:</strong> ${ex.reasonChosen}
      </div>

      <div class="ex-card-metrics">
        <div class="ex-metric-block">
          <span class="lbl">Sets</span>
          <span class="val">${ex.sets}</span>
        </div>
        <div class="ex-metric-block">
          <span class="lbl">Target Reps</span>
          <span class="val">${ex.reps}</span>
        </div>
        <div class="ex-metric-block">
          <span class="lbl">Rest Interval</span>
          <span class="val">${ex.rest}</span>
        </div>
      </div>
      
      <div style="display: flex; gap: 10px; margin-top: auto;">
        <button class="btn btn-primary" style="flex-grow: 1;" onclick="openExerciseTimer('${ex.id}')"><i class="fa-solid fa-play"></i> Guide & Rest</button>
        ${!isSpecial ? `<button class="btn btn-secondary btn-icon-round" title="Swap Alternative Exercise" onclick="swapExercise('${ex.id}')"><i class="fa-solid fa-arrows-rotate"></i></button>` : ''}
      </div>
    `;
    container.appendChild(card);
  });
}

function renderDashboardWorkoutPreview() {
  const container = document.getElementById('dash-workout-summary');
  if (!container) return;

  document.getElementById('dash-workout-type').innerText = `${state.profile.location === 'home' ? 'Home' : 'Gym'} • ${state.profile.goal.replace('-', ' ').toUpperCase()}`;

  container.innerHTML = '';
  activeRoutine.forEach(ex => {
    const isCompleted = ex.completedSets.every(c => c);
    container.innerHTML += `
      <div class="workout-summary-row" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.03); gap: 10px;">
        <div style="flex-grow: 1; min-width: 0;">
          <span style="font-size: 13px; font-weight: 600; display: block; overflow-wrap: break-word; ${isCompleted ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${ex.name}</span>
          <span style="font-size: 10px; color: var(--text-muted);">${ex.sets} sets x ${ex.reps}</span>
        </div>
        <span style="flex-shrink: 0;">${isCompleted ? '<i class="fa-solid fa-circle-check" style="color: var(--success);"></i>' : '<i class="fa-regular fa-circle" style="color: var(--text-muted);"></i>'}</span>
      </div>
    `;
  });
}

// Rest Timer & Exercise Guide Modal Controller
let timerInterval = null;
let currentTimerSeconds = 90;
let defaultTimerSeconds = 90;
let timerRunning = false;
let activeModalEx = null;

window.openExerciseTimer = function(id) {
  const ex = activeRoutine.find(e => e.id === id);
  if (!ex) return;
  activeModalEx = ex;

  document.getElementById('ex-modal-title').innerText = ex.name;
  document.getElementById('ex-modal-diff').innerText = ex.difficulty;
  document.getElementById('ex-modal-muscle').innerText = ex.muscle;
  document.getElementById('ex-modal-cals').innerText = `${ex.baseCals * ex.sets * 3} Est. kcal`;
  document.getElementById('ex-modal-safety').innerText = ex.safety;

  const stepsList = document.getElementById('ex-modal-steps');
  stepsList.innerHTML = '';
  ex.steps.forEach(step => {
    const li = document.createElement('li');
    li.innerText = step;
    stepsList.appendChild(li);
  });

  const animContainer = document.getElementById('ex-anim-container');
  animContainer.innerHTML = `<div class="anim-character ${ex.anim}"></div>`;

  const setsContainer = document.getElementById('ex-sets-checkboxes');
  setsContainer.innerHTML = '';
  for (let s = 0; s < ex.sets; s++) {
    const checked = ex.completedSets[s] ? 'checked' : '';
    setsContainer.innerHTML += `
      <input type="checkbox" id="check-set-${s}" class="set-check-input" ${checked} onchange="toggleSetCompletion('${ex.id}', ${s}, this.checked)">
      <label for="check-set-${s}" class="set-check-label">${s + 1}</label>
    `;
  }

  let restSec = 90;
  if (ex.rest.includes('s')) restSec = parseInt(ex.rest);
  if (ex.rest.includes('m')) restSec = parseFloat(ex.rest) * 60;
  
  defaultTimerSeconds = restSec;
  resetTimer();

  document.getElementById('exercise-guide-modal').classList.add('active');
};

window.toggleSetCompletion = function(exId, setIndex, isChecked) {
  const ex = activeRoutine.find(e => e.id === exId);
  if (!ex) return;
  ex.completedSets[setIndex] = isChecked;

  if (ex.completedSets.every(c => c)) {
    triggerWorkoutCompletionEffect();
  }
  
  if (isChecked) {
    resetTimer();
    startTimer();
  }
  
  renderWorkoutRoutine();
  renderDashboardWorkoutPreview();
  saveStateToLocalStorage();
};

function triggerWorkoutCompletionEffect() {
  if (!state.today.workoutCompleted) {
    state.today.workoutCompleted = true;
    state.streak++;
    state.today.caloriesConsumed = Math.max(0, state.today.caloriesConsumed - 220); // subtract burned estimation
    updateDashboardRings();
    saveStateToLocalStorage();
  }
}

// Synthesized Rest Beep using Web Audio API
function playTimerAlertBeep() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5);
  } catch (e) {
    console.log("AudioContext blocked or uninitialized");
  }
}

function formatTimerText(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  document.getElementById('btn-timer-start-pause').innerHTML = `<i class="fa-solid fa-pause"></i> Pause`;
  
  timerInterval = setInterval(() => {
    currentTimerSeconds--;
    document.getElementById('timer-countdown-val').innerText = formatTimerText(currentTimerSeconds);
    
    if (currentTimerSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      document.getElementById('btn-timer-start-pause').innerHTML = `<i class="fa-solid fa-play"></i> Start`;
      playTimerAlertBeep();
      
      const countdownEl = document.getElementById('timer-countdown-val');
      countdownEl.style.color = '#34C759';
      setTimeout(() => { countdownEl.style.color = 'var(--accent-primary)'; }, 2000);
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  document.getElementById('btn-timer-start-pause').innerHTML = `<i class="fa-solid fa-play"></i> Start`;
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  currentTimerSeconds = defaultTimerSeconds;
  document.getElementById('timer-countdown-val').innerText = formatTimerText(currentTimerSeconds);
  document.getElementById('btn-timer-start-pause').innerHTML = `<i class="fa-solid fa-play"></i> Start`;
}

// Nutrition Hub Module
let activeDietTab = 'vegetarian';

function renderNutritionHub() {
  const container = document.getElementById('nutrition-meals-container');
  const bannerConsumed = document.getElementById('nutri-cals-consumed');
  const bannerTarget = document.getElementById('nutri-cals-target');
  const bannerRemaining = document.getElementById('nutri-cals-remaining');
  const profileLabel = document.getElementById('nutri-diet-profile');
  const suppStatusLabel = document.getElementById('nutri-supps-status');
  const suppAltNote = document.getElementById('nutri-supps-replacement-note');
  
  if (!container) return;
  container.innerHTML = '';

  const suppEnabled = state.profile.supplementsEnabled;

  // Retrieve budget level
  const budgetSelect = document.getElementById('diet-budget-tier');
  const budgetTier = budgetSelect ? budgetSelect.value : "300";

  // Update banners
  bannerConsumed.innerText = state.today.caloriesConsumed;
  bannerTarget.innerText = state.metrics.targetCalories;
  bannerRemaining.innerText = Math.max(0, state.metrics.targetCalories - state.today.caloriesConsumed);
  profileLabel.innerText = `${activeDietTab.charAt(0).toUpperCase() + activeDietTab.slice(1)} • ₹${budgetTier}/day`;
  
  if (suppEnabled) {
    suppStatusLabel.innerText = "Enabled";
    suppStatusLabel.className = "val badge badge-success";
    suppAltNote.innerHTML = `<i class="fa-solid fa-circle-info"></i> Protein powders and creatine compounds are suggested to help hit target metrics.`;
  } else {
    suppStatusLabel.innerText = "Disabled";
    suppStatusLabel.className = "val badge badge-danger";
    suppAltNote.innerHTML = `<i class="fa-solid fa-leaf"></i> <strong>Natural replacements applied:</strong> Supplements are replaced by whole-food proteins (Greek yogurt, eggs, or lentils) to avoid processed products.`;
  }

  // Load baseline meals matching preference
  let meals = JSON.parse(JSON.stringify(MEAL_DATABASE[activeDietTab][budgetTier] || MEAL_DATABASE.vegetarian["300"]));

  // If supplements disabled, modify shake meals
  if (!suppEnabled) {
    meals = meals.map(meal => {
      if (meal.name.toLowerCase().includes('whey protein shake') || meal.name.toLowerCase().includes('plant protein shake')) {
        let replacementName = "Greek Yogurt & Pumpkin Seeds";
        let size = "250g Greek Yogurt + 30g pumpkin seeds";
        let cals = 350;
        let protein = 28;
        let carbs = 18;
        let fat = 15;
        
        if (activeDietTab === 'non-veg') {
          replacementName = "Hard Boiled Eggs & Roast Turkey";
          size = "3 eggs + 100g sliced roast turkey";
          cals = 330;
          protein = 33;
          carbs = 4;
          fat = 18;
        } else if (activeDietTab === 'vegan') {
          replacementName = "Organic Tofu Scramble with Seeds";
          size = "180g tofu scramble + 20g sunflower seeds";
          cals = 340;
          protein = 27;
          carbs = 12;
          fat = 16;
        }

        return {
          ...meal,
          name: replacementName,
          size: size,
          cals: cals,
          protein: protein,
          carbs: carbs,
          fat: fat,
          alts: "Cottage cheese (Paneer) or baked edamame beans.",
          reason: "Natural seed and high-bioavailability dairy replacement to bypass processed powder supplements."
        };
      }
      return meal;
    });
  }

  // Portion scaling ratio
  const rawSumCalories = meals.reduce((sum, m) => sum + m.cals, 0);
  const ratio = state.metrics.targetCalories / rawSumCalories;

  meals = meals.map(meal => {
    return {
      ...meal,
      cals: Math.round(meal.cals * ratio),
      protein: Math.round(meal.protein * ratio),
      carbs: Math.round(meal.carbs * ratio),
      fat: Math.round(meal.fat * ratio),
    };
  });

  // Swap meals if user previously clicked swap
  state.swappedMeals = state.swappedMeals || {};
  meals = meals.map((meal, index) => {
    if (state.swappedMeals[`${activeDietTab}-${budgetTier}-${index}`]) {
      return {
        ...meal,
        name: meal.alts,
        alts: meal.name,
        reason: `Context substitution: Swapped for ${meal.alts} to accommodate daily pantry availability.`
      };
    }
    return meal;
  });

  // Render cards
  meals.forEach((meal, index) => {
    const card = document.createElement('div');
    card.className = 'meal-card glass-panel';
    card.innerHTML = `
      <div class="meal-card-header">
        <h4>${meal.timing}</h4>
        <span class="time-label">${index === 0 ? '08:00 AM' : index === 1 ? '01:00 PM' : index === 2 ? '04:30 PM' : '08:00 PM'}</span>
      </div>
      <div class="meal-food-details">
        <span class="meal-food-name">${meal.name}</span>
        <span class="meal-food-size"><i class="fa-solid fa-scale-balanced"></i> Serving: ${meal.size}</span>
      </div>

      <!-- AI Explanation ReasonChosen -->
      <div class="meal-ai-explanation" style="font-size: 11px; font-style: italic; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 8px 12px; border-radius: var(--border-radius-sm); border-left: 2px solid var(--accent-purple);">
        <strong>Coach Rationale:</strong> ${meal.reason}
      </div>

      <div class="meal-nutrients-row">
        <span>
          <strong>${meal.cals}</strong>
          kcal
        </span>
        <span>
          <strong>${meal.protein}g</strong>
          Pro
        </span>
        <span>
          <strong>${meal.carbs}g</strong>
          Carb
        </span>
        <span>
          <strong>${meal.fat}g</strong>
          Fat
        </span>
      </div>
      <div class="meal-alternatives-box">
        <strong>Whole-Food Alternative:</strong> ${meal.alts}
      </div>
      
      <div style="display: flex; gap: 10px; margin-top: auto;">
        <button class="btn btn-outline" style="flex-grow: 1;" onclick="logMealCalories(${meal.cals}, ${meal.protein})"><i class="fa-solid fa-circle-check"></i> Log Meal</button>
        <button class="btn btn-secondary btn-icon-round" title="Swap Food Alternative" onclick="swapMealFood('${activeDietTab}', '${budgetTier}', ${index})"><i class="fa-solid fa-arrows-rotate"></i></button>
      </div>
    `;
    container.appendChild(card);
  });

  // Update Progress bars
  const pPct = Math.min(100, (state.today.proteinConsumed / state.metrics.macros.protein) * 100);
  document.getElementById('nutri-macro-p-text').innerText = `${state.today.proteinConsumed} / ${state.metrics.macros.protein}g`;
  document.getElementById('nutri-macro-p-bar').style.width = `${pPct}%`;

  const cPct = Math.min(100, (state.today.caloriesConsumed / state.metrics.targetCalories) * 100);
  document.getElementById('nutri-macro-c-text').innerText = `${Math.round(state.today.caloriesConsumed * 0.4 / 4)} / ${state.metrics.macros.carbs}g`;
  document.getElementById('nutri-macro-c-bar').style.width = `${Math.min(100, (state.today.caloriesConsumed * 0.4 / 4) / state.metrics.macros.carbs * 100)}%`;

  document.getElementById('nutri-macro-f-text').innerText = `${Math.round(state.today.caloriesConsumed * 0.25 / 9)} / ${state.metrics.macros.fat}g`;
  document.getElementById('nutri-macro-f-bar').style.width = `${Math.min(100, (state.today.caloriesConsumed * 0.25 / 9) / state.metrics.macros.fat * 100)}%`;

  // Render on Dashboard too
  renderDashboardMealsPreview(meals);
}

function renderDashboardMealsPreview(meals) {
  const container = document.getElementById('dash-meals-list');
  if (!container) return;
  container.innerHTML = '';

  document.getElementById('dash-diet-preference').innerText = activeDietTab.charAt(0).toUpperCase() + activeDietTab.slice(1);

  meals.forEach(meal => {
    container.innerHTML += `
      <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.03);">
        <div>
          <span style="font-size: 13px; font-weight: 600;">${meal.timing} - ${meal.name}</span>
          <br><span style="font-size: 10px; color: var(--text-muted);">${meal.cals} kcal • ${meal.protein}g Pro</span>
        </div>
      </div>
    `;
  });
}

window.logMealCalories = function(cals, pro) {
  document.getElementById('log-weight').value = state.today.weight;
  document.getElementById('log-water').value = "0";
  document.getElementById('log-sleep').value = "";
  document.getElementById('log-calories').value = cals;
  document.getElementById('log-protein').value = pro;
  document.getElementById('quick-log-modal').classList.add('active');
};

// Supplement Database Renderer
function renderSupplementCatalog(query = '') {
  const container = document.getElementById('supplement-catalog-container');
  if (!container) return;
  container.innerHTML = '';

  const cleanQuery = query.toLowerCase().trim();
  const isEnabled = state.profile.supplementsEnabled;

  SUPPLEMENTS_DB.forEach(supp => {
    if (cleanQuery && !supp.name.toLowerCase().includes(cleanQuery) && !supp.intro.toLowerCase().includes(cleanQuery)) {
      return;
    }

    const card = document.createElement('div');
    card.className = `supp-detail-card glass-panel`;
    card.innerHTML = `
      <div class="supp-card-header">
        <h3>${supp.name}</h3>
        <span class="supp-card-science-rating">${supp.rating}</span>
      </div>
      <p class="supp-card-intro">${supp.intro}</p>
      <div class="supp-card-detail-item">
        <strong>Daily Intake Guidance:</strong>
        <span>${supp.dosage}</span>
      </div>
      <div class="supp-card-detail-item">
        <strong>Side Effects & Precautions:</strong>
        <span>${supp.safety}</span>
      </div>
      <div class="supp-card-alternatives">
        <strong><i class="fa-solid fa-leaf"></i> Natural Food Alternatives:</strong><br>
        ${supp.alts}
      </div>
    `;
    container.appendChild(card);
  });
}

// Toast notification for plan updates
function showPlanUpdatedToast(msg) {
  let toast = document.getElementById('plan-updated-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'plan-updated-toast';
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.background = 'rgba(0, 242, 254, 0.9)';
    toast.style.color = '#06070A';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = '8px';
    toast.style.fontWeight = 'bold';
    toast.style.zIndex = '9999';
    toast.style.boxShadow = '0 4px 20px rgba(0, 242, 254, 0.4)';
    toast.style.transition = 'all 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    document.body.appendChild(toast);
  }
  toast.innerText = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
  }, 3000);
}

// AI Coach Chatbot Processor
async function simulateCoachResponse(query) {
  const chatHistory = document.getElementById('coach-chat-history');
  if (!chatHistory) return;

  const userMsg = document.createElement('div');
  userMsg.className = 'chat-message user';
  userMsg.innerHTML = `
    <div class="message-bubble">${query}</div>
    <span class="msg-time">Just now</span>
  `;
  chatHistory.appendChild(userMsg);
  chatHistory.scrollTop = chatHistory.scrollHeight;

  let coachMsgText = "";
  let adaptationApplied = null;

  try {
    const response = await fetch(`http://localhost:8000/users/1/coach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message_text: query })
    });
    if (response.ok) {
      const data = await response.json();
      coachMsgText = data.reply;
      adaptationApplied = data.adaptation;
      
      // Apply backend-suggested adaptations locally to workout/diet targets
      if (adaptationApplied) {
        if (adaptationApplied.type === "timer-reduction") {
          activeRoutine = activeRoutine.map(ex => {
            return { ...ex, sets: 2, rest: "45s", completedSets: [false, false] };
          });
        } else if (adaptationApplied.type === "knee-injury") {
          activeRoutine = activeRoutine.map(ex => {
            if (ex.name.toLowerCase().includes('squat')) {
              return {
                ...ex,
                ...EXERCISE_DATABASE.glute_bridge,
                id: ex.id,
                completedSets: Array(ex.sets).fill(false)
              };
            }
            return ex;
          });
        } else if (adaptationApplied.type === "equipment-swap") {
          activeRoutine = activeRoutine.map(ex => {
            if (ex.name.toLowerCase().includes('dumbbell') || ex.name.toLowerCase().includes('db_press')) {
              return {
                ...ex,
                ...EXERCISE_DATABASE.pushups,
                id: ex.id,
                completedSets: Array(ex.sets).fill(false)
              };
            }
            return ex;
          });
        }
        renderWorkoutRoutine();
        renderDashboardWorkoutPreview();
      }
    } else {
      throw new Error("API response error");
    }
  } catch (e) {
    console.warn("FastAPI backend coach service offline, using offline rule-based processor:", e);
    // Fall back to local rule-based processor
    const lowerQuery = query.toLowerCase();
    const conds = state.profile.healthConditions;

    if (lowerQuery.includes('20 min') || lowerQuery.includes('short')) {
      coachMsgText = `Noted, ${state.profile.name}. Shortened session requested. Sets are adjusted down to 2, and rest intervals reduced to 45s to speed up training density.`;
      adaptationApplied = {
        type: "timer-reduction",
        title: "Shortened Session (20 Mins)",
        desc: "Sets restricted to 2; rest intervals reduced to 45s."
      };
      activeRoutine = activeRoutine.map(ex => {
        return { ...ex, sets: 2, rest: "45s", completedSets: [false, false] };
      });
      renderWorkoutRoutine();
      renderDashboardWorkoutPreview();
    } else if (lowerQuery.includes('knee pain') || lowerQuery.includes('joint pain') || conds.includes('knee-pain')) {
      coachMsgText = "Safety override protocol active: I have swapped squats and lunges for low-impact floor Glute Bridges to isolate glutes/hamstrings without joint friction shear force.";
      adaptationApplied = {
        type: "knee-injury",
        title: "Knee Joint Safety Protocol",
        desc: "Squat movements replaced with low-impact Glute Bridges."
      };
      activeRoutine = activeRoutine.map(ex => {
        if (ex.name.toLowerCase().includes('squat')) {
          return {
            ...ex,
            ...EXERCISE_DATABASE.glute_bridge,
            id: ex.id,
            completedSets: Array(ex.sets).fill(false)
          };
        }
        return ex;
      });
      renderWorkoutRoutine();
      renderDashboardWorkoutPreview();
    } else if (lowerQuery.includes('no dumbbell') || lowerQuery.includes('no equipment')) {
      coachMsgText = "Bodyweight configuration applied: Replaced loaded dumbbell moves with bodyweight Push-ups, plank structures, and jumping jacks.";
      adaptationApplied = {
        type: "equipment-swap",
        title: "Bodyweight Exercises Swap",
        desc: "Replaced weights with high-tension bodyweight moves."
      };
      activeRoutine = activeRoutine.map(ex => {
        if (ex.name.toLowerCase().includes('dumbbell') || ex.name.toLowerCase().includes('db_press')) {
          return {
            ...ex,
            ...EXERCISE_DATABASE.pushups,
            id: ex.id,
            completedSets: Array(ex.sets).fill(false)
          };
        }
        return ex;
      });
      renderWorkoutRoutine();
      renderDashboardWorkoutPreview();
    } else if (lowerQuery.includes('skipped') || lowerQuery.includes('forgot breakfast')) {
      coachMsgText = `Nitrogen balance safety backup applied: I rolled your skipped breakfast macros (${Math.round(state.metrics.targetCalories * 0.18)} kcal) into your Lunch and Snacking portions.`;
      adaptationApplied = {
        type: "meal-rollover",
        title: "Breakfast Macro Rollover",
        desc: "Distributed deficit into remaining menus."
      };
    } else if (lowerQuery.includes('diabetes') || conds.includes('diabetes')) {
      coachMsgText = "Glycemic Control Check: For diabetes adaptation, focus meal carbs on high-fiber whole food sources (lentils, quinoa) rather than refined grain toast to maintain steady blood glucose spikes.";
    } else {
      coachMsgText = `I have logged your recovery notes. Make sure to log weight changes and maintain water levels at ${state.metrics.waterTarget} Liters today.`;
    }
  }

  const coachMsg = document.createElement('div');
  coachMsg.className = 'chat-message coach';
  coachMsg.innerHTML = `
    <div class="message-bubble">${coachMsgText}</div>
    <span class="msg-time">Just now</span>
  `;
  chatHistory.appendChild(coachMsg);
  chatHistory.scrollTop = chatHistory.scrollHeight;

  // Show "plan updated" toast notification
  showPlanUpdatedToast(adaptationApplied ? "Plan updated: " + adaptationApplied.title : "Recovery logs updated");

  if (adaptationApplied) {
    if (!state.adaptations.some(a => a.type === adaptationApplied.type)) {
      state.adaptations.push(adaptationApplied);
    }
    renderActiveCoachAdaptations();
  }
  
  saveStateToLocalStorage();
}


function renderActiveCoachAdaptations() {
  const container = document.getElementById('coach-adaptations-container');
  if (!container) return;

  if (state.adaptations.length === 0) {
    container.innerHTML = `
      <div class="empty-adaptations">
        <i class="fa-solid fa-shield-cat"></i>
        <p>No active overrides. Use chat commands to swap exercises, adjust times, or rollover macros!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  state.adaptations.forEach(ad => {
    const card = document.createElement('div');
    card.className = 'adaptation-active-card';
    card.innerHTML = `
      <i class="fa-solid fa-circle-nodes"></i>
      <div class="adaptation-details">
        <h5>${ad.title}</h5>
        <p>${ad.desc}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

// Chart.js Progress Analytics Renderer
let weightChart, macroChart, hydrationChart, frequencyChart;

function initAnalyticsCharts() {
  const wCtx = document.getElementById('chart-weight-trend');
  const mCtx = document.getElementById('chart-macro-intake');
  const hCtx = document.getElementById('chart-hydration-sleep');
  const fCtx = document.getElementById('chart-workout-consistency');

  if (!wCtx) return;

  weightChart = new Chart(wCtx, {
    type: 'line',
    data: {
      labels: state.weightHistory.map(w => w.date.substring(5)),
      datasets: [{
        label: `Weight (${state.profile.units === 'metric' ? 'kg' : 'lbs'})`,
        data: state.weightHistory.map(w => getDisplayWeight(w.weight)),
        borderColor: '#00F2FE',
        backgroundColor: 'rgba(0, 242, 254, 0.05)',
        tension: 0.3,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8' } },
        x: { grid: { display: false }, ticks: { color: '#94A3B8' } }
      }
    }
  });

  macroChart = new Chart(mCtx, {
    type: 'bar',
    data: {
      labels: state.intakeHistory.map(i => i.date.substring(5)),
      datasets: [
        {
          label: 'Calories (kcal)',
          data: state.intakeHistory.map(i => i.calories),
          backgroundColor: 'rgba(127, 0, 255, 0.6)',
          yAxisID: 'y'
        },
        {
          label: 'Protein (g)',
          data: state.intakeHistory.map(i => i.protein),
          backgroundColor: 'rgba(0, 242, 254, 0.8)',
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { position: 'left', grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8' } },
        y1: { position: 'right', grid: { display: false }, ticks: { color: '#94A3B8' } },
        x: { grid: { display: false }, ticks: { color: '#94A3B8' } }
      }
    }
  });

  hydrationChart = new Chart(hCtx, {
    type: 'line',
    data: {
      labels: state.intakeHistory.map(i => i.date.substring(5)),
      datasets: [
        {
          label: 'Water (L)',
          data: state.intakeHistory.map(i => i.water),
          borderColor: '#4FACFE',
          tension: 0.2
        },
        {
          label: 'Sleep (Hrs)',
          data: state.intakeHistory.map(i => i.sleep),
          borderColor: '#34C759',
          tension: 0.2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8' } },
        x: { grid: { display: false }, ticks: { color: '#94A3B8' } }
      }
    }
  });

  frequencyChart = new Chart(fCtx, {
    type: 'bar',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [{
        label: 'Sessions Completed',
        data: [4, 5, 3, 4],
        backgroundColor: '#7F00FF',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { max: 7, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8', stepSize: 1 } },
        x: { ticks: { color: '#94A3B8' } }
      }
    }
  });
}

function updateAnalyticsCharts() {
  if (!weightChart) return;

  const todayStr = getFormattedDate();
  const currentWeightIdx = state.weightHistory.findIndex(w => w.date === todayStr);
  if (currentWeightIdx !== -1) {
    state.weightHistory[currentWeightIdx].weight = state.today.weight;
  } else {
    state.weightHistory.push({ date: todayStr, weight: state.today.weight });
    if (state.weightHistory.length > 7) state.weightHistory.shift();
  }

  const todayIntake = state.intakeHistory[state.intakeHistory.length - 1];
  if (todayIntake) {
    todayIntake.calories = state.today.caloriesConsumed;
    todayIntake.protein = state.today.proteinConsumed;
    todayIntake.water = state.today.waterConsumed;
    todayIntake.sleep = state.today.sleepLogged;
  }

  weightChart.data.labels = state.weightHistory.map(w => w.date.substring(5));
  weightChart.data.datasets[0].data = state.weightHistory.map(w => getDisplayWeight(w.weight));
  weightChart.data.datasets[0].label = `Weight (${state.profile.units === 'metric' ? 'kg' : 'lbs'})`;
  weightChart.update();

  macroChart.data.labels = state.intakeHistory.map(i => i.date.substring(5));
  macroChart.data.datasets[0].data = state.intakeHistory.map(i => i.calories);
  macroChart.data.datasets[1].data = state.intakeHistory.map(i => i.protein);
  macroChart.update();

  hydrationChart.data.labels = state.intakeHistory.map(i => i.date.substring(5));
  hydrationChart.data.datasets[0].data = state.intakeHistory.map(i => i.water);
  hydrationChart.data.datasets[1].data = state.intakeHistory.map(i => i.sleep);
  hydrationChart.update();

  renderHistoryLogsList();
}

function renderHistoryLogsList() {
  const container = document.getElementById('progress-history-list');
  if (!container) return;
  container.innerHTML = '';

  const logs = [...state.intakeHistory].reverse();
  logs.forEach(log => {
    if (log.calories > 0 || log.protein > 0) {
      container.innerHTML += `
        <div class="history-log-row">
          <span class="history-log-date">${log.date}</span>
          <span class="history-log-stats">Intake: ${log.calories} kcal • Protein: ${log.protein}g • Water: ${log.water.toFixed(1)}L</span>
        </div>
      `;
    }
  });
}

// Spark weight chart rendering inside dashboard
let weightSparkChart;
function renderDashboardSparkWeight() {
  const ctx = document.getElementById('dash-weight-spark-chart');
  if (!ctx) return;

  if (weightSparkChart) weightSparkChart.destroy();

  weightSparkChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.weightHistory.map(w => w.date),
      datasets: [{
        data: state.weightHistory.map(w => w.weight),
        borderColor: '#00F2FE',
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.3,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { display: false }, y: { display: false } }
    }
  });
}

// Settings Controls
function loadSettingsFromState() {
  const p = state.profile;
  document.getElementById('settings-name').value = p.name || 'Alexander';
  
  if (p.units === 'imperial') {
    document.getElementById('settings-weight').value = Math.round(p.weight * 2.20462);
    document.getElementById('settings-height').value = Math.round(p.height / 2.54);
    // update units placeholders
    document.querySelectorAll('.unit-lbl-weight').forEach(el => el.innerText = 'lbs');
    document.querySelectorAll('.unit-lbl-height').forEach(el => el.innerText = 'in');
  } else {
    document.getElementById('settings-weight').value = p.weight;
    document.getElementById('settings-height').value = p.height;
    document.querySelectorAll('.unit-lbl-weight').forEach(el => el.innerText = 'kg');
    document.querySelectorAll('.unit-lbl-height').forEach(el => el.innerText = 'cm');
  }

  document.getElementById('settings-goal').value = p.goal;
  document.getElementById('settings-theme-mode').checked = (p.themeMode === 'dark');
  document.getElementById('settings-theme-accent').value = p.themeAccent;
  document.getElementById('settings-font-size').value = p.fontSize;
  document.getElementById('settings-units').value = p.units;
  document.getElementById('settings-voice-assist').checked = p.voiceAssist;
  document.getElementById('settings-supp-toggle').checked = p.supplementsEnabled;

  renderSettingsHealthConditionsChecklist();
  updateSupplementToggleUI(p.supplementsEnabled);

  // Sync accent color swatches
  document.querySelectorAll('.accent-swatch').forEach(s => {
    s.classList.toggle('active', s.getAttribute('data-accent') === p.themeAccent);
  });

  // Sync font-size buttons
  document.querySelectorAll('.font-size-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-size') === p.fontSize);
  });
}

function renderSettingsHealthConditionsChecklist() {
  const container = document.getElementById('settings-health-conditions-list');
  if (!container) return;
  container.innerHTML = '';

  const optionsList = [
    { key: "diabetes", label: "Diabetes" },
    { key: "hypertension", label: "High Blood Pressure" },
    { key: "heart-disease", label: "Heart Disease" },
    { key: "asthma", label: "Asthma" },
    { key: "knee-pain", label: "Knee Pain" },
    { key: "back-pain", label: "Back Pain" },
    { key: "joint-pain", label: "Joint Pain" },
    { key: "surgery", label: "Recent Surgery" },
    { key: "allergies", label: "Allergies" }
  ];

  optionsList.forEach(opt => {
    const isChecked = state.profile.healthConditions.includes(opt.key) ? 'checked' : '';
    container.innerHTML += `
      <label class="settings-health-item">
        <input type="checkbox" value="${opt.key}" ${isChecked} onchange="toggleSettingsHealthCheck(this.value, this.checked)">
        <span>${opt.label}</span>
      </label>
    `;
  });
}

window.toggleSettingsHealthCheck = function(key, checked) {
  let list = [...state.profile.healthConditions];
  if (checked) {
    if (list.includes('none')) list = [];
    list.push(key);
  } else {
    list = list.filter(k => k !== key);
    if (list.length === 0) list.push('none');
  }
  state.profile.healthConditions = list;
  calculatePhysiology();
  updateDashboardRings();
  generateWorkoutRoutine();
  saveStateToLocalStorage();
};

// Onboarding Controller
let currentOnboardingSlide = 1;

function setupOnboardingWizard() {
  const overlay = document.getElementById('onboarding-overlay');
  
  if (state.onboarded) {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');

  // Prefill fields from state.profile
  const p = state.profile;
  if (document.getElementById('user-name')) document.getElementById('user-name').value = p.name || '';
  if (document.getElementById('user-age')) document.getElementById('user-age').value = p.age || '';
  if (document.getElementById('user-gender')) document.getElementById('user-gender').value = p.gender || 'male';
  if (document.getElementById('user-height')) {
    if (p.units === 'imperial') {
      document.getElementById('user-height').value = Math.round(p.height / 2.54);
    } else {
      document.getElementById('user-height').value = Math.round(p.height);
    }
  }
  if (document.getElementById('user-weight')) {
    if (p.units === 'imperial') {
      document.getElementById('user-weight').value = Math.round(p.weight * 2.20462);
    } else {
      document.getElementById('user-weight').value = Math.round(p.weight);
    }
  }


  // Next / Prev button binds
  const nextBtns = document.querySelectorAll('.btn-next');
  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextSlide = parseInt(btn.getAttribute('data-next'));
      transitionOnboardingSlide(nextSlide);
    });
  });

  const prevBtns = document.querySelectorAll('.btn-prev');
  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const prevSlide = parseInt(btn.getAttribute('data-prev'));
      transitionOnboardingSlide(prevSlide);
    });
  });

  const skipBtns = document.querySelectorAll('.btn-skip');
  skipBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      transitionOnboardingSlide(parseInt(btn.getAttribute('data-next')));
    });
  });

  // Setup click bindings on onboarding cards
  setupOnboardingClicks();

  // Finish Onboarding
  document.getElementById('btn-finish-onboarding').addEventListener('click', () => {
    state.profile.name = document.getElementById('user-name').value || 'Alexander';
    state.profile.age = parseInt(document.getElementById('user-age').value) || 25;
    state.profile.gender = document.getElementById('user-gender').value;
    
    const heightVal = parseFloat(document.getElementById('user-height').value) || 175;
    const weightVal = parseFloat(document.getElementById('user-weight').value) || 70;
    
    // Store internally in metric
    if (state.profile.units === 'imperial') {
      state.profile.height = heightVal * 2.54;
      state.profile.weight = weightVal / 2.20462;
    } else {
      state.profile.height = heightVal;
      state.profile.weight = weightVal;
    }

    state.today.weight = state.profile.weight;
    state.profile.supplementsEnabled = document.getElementById('user-supplements').checked;

    // Health conditions list compilation
    const selectedHealths = [];
    document.querySelectorAll('#health-options .option-card.selected').forEach(card => {
      selectedHealths.push(card.getAttribute('data-value'));
    });
    state.profile.healthConditions = selectedHealths.length > 0 ? selectedHealths : ['none'];

    // Run physiological metrics BMR checks
    const calorieSafetyAlertTriggered = calculatePhysiology();
    if (calorieSafetyAlertTriggered) {
      alert("Calorie Safety Alert: Target energy budget is below critical metabolic rates. Plan adjusted upwards to support baseline metabolic safety.");
    }

    // Render stats review slide 8
    document.getElementById('result-bmi').innerText = state.metrics.bmi;
    document.getElementById('result-bmi-cat').innerText = state.metrics.bmiCategory;
    document.getElementById('result-bmr').innerText = formatCalories(state.metrics.bmr);
    document.getElementById('result-tdee').innerText = formatCalories(state.metrics.tdee);
    document.getElementById('result-target-cals').innerText = formatCalories(state.metrics.targetCalories);
    document.getElementById('result-macro-p').innerText = `${state.metrics.macros.protein}g`;
    document.getElementById('result-macro-c').innerText = `${state.metrics.macros.carbs}g`;
    document.getElementById('result-macro-f').innerText = `${state.metrics.macros.fat}g`;

    transitionOnboardingSlide(8);
  });

  document.getElementById('btn-enter-dashboard').addEventListener('click', () => {
    state.onboarded = true;
    overlay.classList.add('hidden');
    initializeWorkspace();
    saveStateToLocalStorage();
  });

  transitionOnboardingSlide(1);
}

function transitionOnboardingSlide(slideNum) {
  currentOnboardingSlide = slideNum;
  const pct = (slideNum / 8) * 100;
  document.getElementById('onboarding-progress').style.width = `${pct}%`;

  document.querySelectorAll('.onboarding-slide').forEach(slide => {
    slide.classList.remove('active');
  });
  document.querySelector(`.onboarding-slide[data-slide="${slideNum}"]`).classList.add('active');
}

function setupOnboardingClicks() {
  // Activity options Screen 2
  const actRows = document.querySelectorAll('#activity-options .option-card-row');
  actRows.forEach(row => {
    row.addEventListener('click', () => {
      actRows.forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      state.profile.activityLevel = row.getAttribute('data-value');
    });
  });

  // Goal options Screen 3
  const goalCards = document.querySelectorAll('#goal-options .option-card');
  goalCards.forEach(card => {
    card.addEventListener('click', () => {
      goalCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.profile.goal = card.getAttribute('data-value');
    });
  });

  // Workout Preference Location Screen 4
  const locCards = document.querySelectorAll('#location-options .option-card');
  locCards.forEach(card => {
    card.addEventListener('click', () => {
      locCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const val = card.getAttribute('data-value');
      state.profile.location = val;

      if (val === 'home') {
        document.getElementById('home-equipment-selection').classList.remove('hidden');
        document.getElementById('gym-equipment-selection').classList.add('hidden');
      } else {
        document.getElementById('home-equipment-selection').classList.add('hidden');
        document.getElementById('gym-equipment-selection').classList.remove('hidden');
      }
    });
  });

  // Home Equipment selectors checklist Screen 4
  const homeEqCards = document.querySelectorAll('#home-equipment-selection .option-card.checkbox-card');
  homeEqCards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      // Compile selected
      const list = [];
      document.querySelectorAll('#home-equipment-selection .option-card.checkbox-card.selected').forEach(c => {
        list.push(c.getAttribute('data-value'));
      });
      state.profile.equipment = list;
    });
  });

  // Gym Equipment selectors checklist Screen 4
  const gymSetupCards = document.querySelectorAll('#gym-equipment-selection .option-card');
  gymSetupCards.forEach(card => {
    card.addEventListener('click', () => {
      gymSetupCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.profile.gymSetup = card.getAttribute('data-value');
    });
  });

  // Diet options Screen 5
  const dietRows = document.querySelectorAll('#diet-options .option-card-row');
  dietRows.forEach(row => {
    row.addEventListener('click', () => {
      dietRows.forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      state.profile.diet = row.getAttribute('data-value');
    });
  });

  // Health options Screen 6
  const healthCards = document.querySelectorAll('#health-options .option-card.checkbox-card');
  healthCards.forEach(card => {
    card.addEventListener('click', () => {
      const val = card.getAttribute('data-value');
      if (val === 'none') {
        healthCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
      } else {
        document.querySelector('#health-options .option-card[data-value="none"]').classList.remove('selected');
        card.classList.toggle('selected');
      }
    });
  });
}

// Visual Centerpiece Workout Location Selector Event Bindings
function setupWorkoutCenterpieceSelector() {
  const homeCard = document.getElementById('btn-workout-select-home');
  const gymCard = document.getElementById('btn-workout-select-gym');
  const eqOffBtn = document.getElementById('btn-eq-toggle-off');
  const eqOnBtn = document.getElementById('btn-eq-toggle-on');

  if (!homeCard) return;

  homeCard.addEventListener('click', () => {
    homeCard.classList.add('active');
    gymCard.classList.remove('active');
    state.profile.location = 'home';
    generateWorkoutRoutine();
    saveStateToLocalStorage();
  });

  gymCard.addEventListener('click', () => {
    gymCard.classList.add('active');
    homeCard.classList.remove('active');
    state.profile.location = 'gym';
    generateWorkoutRoutine();
    saveStateToLocalStorage();
  });

  eqOffBtn.addEventListener('click', () => {
    eqOffBtn.classList.replace('btn-outline', 'btn-primary');
    eqOnBtn.classList.replace('btn-primary', 'btn-outline');
    state.profile.equipment = ['no-equipment'];
    generateWorkoutRoutine();
    saveStateToLocalStorage();
  });

  eqOnBtn.addEventListener('click', () => {
    eqOnBtn.classList.replace('btn-outline', 'btn-primary');
    eqOffBtn.classList.replace('btn-primary', 'btn-outline');
    state.profile.equipment = ['dumbbells', 'bands'];
    generateWorkoutRoutine();
    saveStateToLocalStorage();
  });
}

// Diet tabs handlers Vegetarian vs Non-Vegetarian vs Vegan
function setupDietTabs() {
  const tabs = document.querySelectorAll('.diet-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeDietTab = tab.getAttribute('data-diet');
      renderNutritionHub();
    });
  });
}

// Supplement Setting top-right square toggle UI update
function updateSupplementToggleUI(enabled) {
  const headerBtn = document.getElementById('btn-header-supp-toggle');
  const navItem = document.getElementById('nav-item-supplements');
  const navItemDrawer = document.getElementById('nav-item-supplements-drawer');

  if (enabled) {
    headerBtn.classList.add('active');
    if (navItem) navItem.style.display = 'flex';
    if (navItemDrawer) navItemDrawer.style.display = 'flex';
  } else {
    headerBtn.classList.remove('active');
    if (navItem) navItem.style.display = 'none';
    if (navItemDrawer) navItemDrawer.style.display = 'none';
  }
}

function handleSupplementToggle(enabled) {
  state.profile.supplementsEnabled = enabled;
  document.getElementById('settings-supp-toggle').checked = enabled;
  document.getElementById('user-supplements').checked = enabled;

  updateSupplementToggleUI(enabled);
  renderNutritionHub();
  renderSupplementCatalog();
  saveStateToLocalStorage();
}

// In-Sidebar Profile Panel Controller
function setupSideDrawerController() {
  const sidebar = document.querySelector('.app-sidebar');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const panel = document.getElementById('sidebar-profile-panel');
  const profileCard = document.getElementById('btn-sidebar-profile-card');
  const closeBtn = document.getElementById('btn-close-profile-panel');

  const openPanel = () => {
    if (panel) panel.classList.add('panel-open');
  };
  const closePanel = () => {
    if (panel) panel.classList.remove('panel-open');
  };

  // Toggle mobile sidebar
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('sidebar-open');
    });

    // Close mobile sidebar if clicking outside of it
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('sidebar-open') && !sidebar.contains(e.target) && e.target !== sidebarToggle) {
        sidebar.classList.remove('sidebar-open');
      }
    });
  }

  // Open profile sub-menu via the user card
  if (profileCard) {
    profileCard.addEventListener('click', (e) => {
      e.stopPropagation();
      openPanel();
    });
  }

  // Close profile sub-menu via X button
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePanel();
    });
  }

  // Navigation and actions inside sidebar/profile panel
  document.querySelectorAll('.drawer-item, .nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      // Close sidebar on mobile after navigating
      if (sidebar) sidebar.classList.remove('sidebar-open');
      
      const target = item.getAttribute('data-target');
      const act = item.getAttribute('data-action');

      if (target) {
        e.preventDefault();
        triggerNavigationChange(target);
      } else if (act) {
        e.preventDefault();
        closePanel();
        if (act === 'settings' || act === 'profile') {
          triggerNavigationChange('settings');
        } else if (act === 'privacy' || act === 'about' || act === 'help') {
          alert(`${act.charAt(0).toUpperCase() + act.slice(1)}: FitCore AI adheres strictly to HIPAA privacy codes and local storage encryption.`);
        }
      }
    });
  });

  // Logout
  const logoutBtn = document.getElementById('btn-drawer-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Log out of FitCore AI? This will reset your session parameters and start onboarding.')) {
        localStorage.removeItem('fitcore_expanded_state');
        location.reload();
      }
    });
  }
}




function triggerNavigationChange(targetPanelName) {
  document.querySelectorAll('.nav-item').forEach(l => {
    l.classList.remove('active');
    if (l.getAttribute('data-target') === targetPanelName) {
      l.classList.add('active');
    }
  });

  document.querySelectorAll('.app-panel').forEach(panel => {
    panel.classList.remove('active');
  });

  const targetPanel = document.getElementById(`panel-${targetPanelName}`);
  if (targetPanel) {
    targetPanel.classList.add('active');
  }

  document.getElementById('page-title').innerText = targetPanelName.charAt(0).toUpperCase() + targetPanelName.slice(1);
}

// Auth overlay screen bindings
function setupAuthenticationPortal() {
  const overlay = document.getElementById('auth-overlay');
  
  if (state.authenticated) {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');

  // Tabs
  const loginTab = document.getElementById('btn-auth-login-tab');
  const signupTab = document.getElementById('btn-auth-signup-tab');
  const loginForm = document.getElementById('form-auth-login');
  const signupForm = document.getElementById('form-auth-signup');

  loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  });

  signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  });

  // Sign in submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value || 'hariprasadns121@gmail.com';
    const password = document.getElementById('login-password').value || 'hari2006007';
    state.profile.email = email;

    // Try to login to backend and fetch profile if exists
    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (response.ok) {
        const userData = await response.json();
        // Load details from database
        state.profile.name = userData.name || 'Alexander';
        state.profile.age = userData.age || 25;
        state.profile.gender = userData.gender || 'male';
        state.profile.height = userData.height || 175;
        state.profile.weight = userData.weight || 70;
        state.profile.activityLevel = userData.activity_level || 'moderately-active';
        state.profile.goal = userData.goal || 'muscle-gain';
        state.profile.diet = userData.diet_preference || 'vegetarian';
        state.profile.supplementsEnabled = userData.supplements_enabled;
        
        if (userData.injuries) {
          state.profile.healthConditions = userData.injuries.split(", ").filter(x => x);
        } else {
          state.profile.healthConditions = ['none'];
        }
        
        state.onboarded = false;
      }
    } catch (err) {
      console.warn("Backend login offline or user does not exist yet:", err);
    }
    
    proceedToOnboarding();
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.email = document.getElementById('signup-email').value;
    proceedToOnboarding();
  });

  // Social log clicks
  document.getElementById('btn-auth-google').addEventListener('click', proceedToOnboarding);
  document.getElementById('btn-auth-apple').addEventListener('click', proceedToOnboarding);

  // Forgot password
  const forgotModal = document.getElementById('forgot-modal');
  document.getElementById('link-forgot-password').addEventListener('click', (e) => {
    e.preventDefault();
    forgotModal.classList.add('active');
  });
  document.getElementById('btn-close-forgot').addEventListener('click', () => forgotModal.classList.remove('active'));
  document.getElementById('btn-cancel-forgot').addEventListener('click', () => forgotModal.classList.remove('active'));
  document.getElementById('btn-submit-forgot').addEventListener('click', () => {
    const email = document.getElementById('forgot-email').value;
    if (email) {
      alert(`Password reset instructions dispatched to: ${email}`);
      forgotModal.classList.remove('active');
    }
  });

  function proceedToOnboarding() {
    state.authenticated = true;
    overlay.classList.add('hidden');
    if (state.onboarded) {
      initializeWorkspace();
    } else {
      setupOnboardingWizard();
    }
    saveStateToLocalStorage();
  }
}

// Posture Scan & Progress photo canvas helper
function setupProgressCanvasPhotoUploader() {
  const browseBtn = document.getElementById('btn-evo-browse');
  const uploadBox = document.getElementById('evo-upload-box');
  const canvasWrapper = document.getElementById('evo-analysis-wrapper');
  const fileInput = document.getElementById('evo-photo-file');
  const silhouette = document.getElementById('mock-body-silhouette');
  const analyzedImg = document.getElementById('evo-analyzed-img');
  const resultsOutput = document.getElementById('evo-results-output');

  if (!browseBtn) return;

  browseBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        uploadBox.classList.add('hidden');
        canvasWrapper.classList.remove('hidden');
        resultsOutput.classList.remove('hidden');
        
        // Show uploaded image overlayed on structural grid
        analyzedImg.src = event.target.result;
        analyzedImg.classList.remove('hidden');
        silhouette.style.opacity = '0.25'; // dim original silhouette outline
      };
      reader.readAsDataURL(file);
    }
  });

  // Handle markers hovers
  const nodes = document.querySelectorAll('.posture-node');
  const tooltip = document.getElementById('evo-node-tooltip');

  nodes.forEach(node => {
    node.addEventListener('mouseenter', () => {
      const tip = node.getAttribute('data-tip');
      tooltip.innerText = tip;
      tooltip.style.borderColor = 'var(--accent-purple)';
    });

    node.addEventListener('mouseleave', () => {
      tooltip.innerText = "Hover over markers to view metrics";
      tooltip.style.borderColor = 'var(--panel-border)';
    });
  });

  document.getElementById('btn-reset-evo-photo').addEventListener('click', () => {
    fileInput.value = '';
    analyzedImg.src = '';
    analyzedImg.classList.add('hidden');
    silhouette.style.opacity = '0.75';
    canvasWrapper.classList.add('hidden');
    resultsOutput.classList.add('hidden');
    uploadBox.classList.remove('hidden');
  });
}

// Theme Preferences Handler
function applyThemeAccentColors(accent) {
  // Remove all possible accent classes, then add the correct one
  document.body.classList.remove('accent-cyan', 'accent-purple', 'accent-red');
  document.body.classList.add(`accent-${accent}`);
  state.profile.themeAccent = accent;
}

function applyThemeDarkLight(isDark) {
  if (isDark) {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    state.profile.themeMode = 'dark';
  } else {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    state.profile.themeMode = 'light';
  }
}

function applyFontSize(size) {
  // Remove all possible font-size classes, then add the correct one
  document.body.classList.remove('font-small', 'font-medium', 'font-large');
  document.body.classList.add(`font-${size}`);
  state.profile.fontSize = size;
}

// Initialize Application Workspace parameters
function initializeWorkspace() {
  document.getElementById('sidebar-username').innerText = state.profile.name;
  document.getElementById('sidebar-usergoal').innerText = `Goal: ${state.profile.goal.replace('-', ' ').toUpperCase()}`;
  document.getElementById('dash-greeting-name').innerText = state.profile.name;
  document.getElementById('drawer-username').innerText = state.profile.name;
  document.getElementById('drawer-email-lbl').innerText = state.profile.email;

  // Set visual centerpiece states
  if (state.profile.location === 'home') {
    document.getElementById('btn-workout-select-home').classList.add('active');
    document.getElementById('btn-workout-select-gym').classList.remove('active');
  } else {
    document.getElementById('btn-workout-select-gym').classList.add('active');
    document.getElementById('btn-workout-select-home').classList.remove('active');
  }

  // Set active diet tab
  activeDietTab = state.profile.diet;
  document.querySelectorAll('.diet-tab-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-diet') === activeDietTab) {
      btn.classList.add('active');
    }
  });

  // Apply preference colors to body
  applyThemeAccentColors(state.profile.themeAccent);
  applyThemeDarkLight(state.profile.themeMode === 'dark');
  applyFontSize(state.profile.fontSize);

  calculatePhysiology();
  updateDashboardRings();
  generateWorkoutRoutine();
  renderNutritionHub();
  renderSupplementCatalog();
  renderActiveCoachAdaptations();
  loadSettingsFromState();

  if (weightChart) {
    updateAnalyticsCharts();
  } else {
    initAnalyticsCharts();
  }

  renderDashboardSparkWeight();
}

// Router binds
const NAV_ROUTINGS = document.querySelectorAll('.nav-item');
NAV_ROUTINGS.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('data-target');
    triggerNavigationChange(target);
  });
});

// Quick log modal
const quickLogModal = document.getElementById('quick-log-modal');
document.getElementById('btn-quick-log').addEventListener('click', () => {
  document.getElementById('log-weight').value = getDisplayWeight(state.today.weight);
  document.getElementById('log-water').value = "0";
  document.getElementById('log-sleep').value = state.today.sleepLogged || '';
  document.getElementById('log-calories').value = '';
  document.getElementById('log-protein').value = '';
  quickLogModal.classList.add('active');
});

document.getElementById('btn-close-log-modal').addEventListener('click', () => quickLogModal.classList.remove('active'));
document.getElementById('btn-cancel-log-modal').addEventListener('click', () => quickLogModal.classList.remove('active'));

document.getElementById('btn-submit-log-modal').addEventListener('click', () => {
  const weightInput = parseFloat(document.getElementById('log-weight').value);
  const water = parseFloat(document.getElementById('log-water').value);
  const sleep = parseFloat(document.getElementById('log-sleep').value);
  const addCals = parseInt(document.getElementById('log-calories').value) || 0;
  const addPro = parseInt(document.getElementById('log-protein').value) || 0;

  if (weightInput) {
    if (state.profile.units === 'imperial') {
      state.today.weight = weightInput / 2.20462;
    } else {
      state.today.weight = weightInput;
    }
    state.profile.weight = state.today.weight;
  }
  
  if (water) state.today.waterConsumed += water;
  if (sleep) state.today.sleepLogged = sleep;
  
  state.today.caloriesConsumed += addCals;
  state.today.proteinConsumed += addPro;

  calculatePhysiology();
  updateDashboardRings();
  renderNutritionHub();
  updateAnalyticsCharts();
  renderDashboardSparkWeight();
  quickLogModal.classList.remove('active');
  saveStateToLocalStorage();
});

// Hydration buttons redirects
document.getElementById('btn-add-water-250').addEventListener('click', () => {
  document.getElementById('log-weight').value = getDisplayWeight(state.today.weight);
  document.getElementById('log-water').value = "0.25";
  document.getElementById('log-sleep').value = "";
  document.getElementById('log-calories').value = "";
  document.getElementById('log-protein').value = "";
  quickLogModal.classList.add('active');
});
document.getElementById('btn-add-water-500').addEventListener('click', () => {
  document.getElementById('log-weight').value = getDisplayWeight(state.today.weight);
  document.getElementById('log-water').value = "0.5";
  document.getElementById('log-sleep').value = "";
  document.getElementById('log-calories').value = "";
  document.getElementById('log-protein').value = "";
  quickLogModal.classList.add('active');
});
document.getElementById('btn-log-sleep').addEventListener('click', () => {
  document.getElementById('log-weight').value = getDisplayWeight(state.today.weight);
  document.getElementById('log-water').value = "0";
  document.getElementById('log-sleep').value = state.today.sleepLogged + 1;
  document.getElementById('log-calories').value = "";
  document.getElementById('log-protein').value = "";
  quickLogModal.classList.add('active');
});

// Exercise Guide Modal controls
document.getElementById('btn-close-ex-modal').addEventListener('click', () => {
  document.getElementById('exercise-guide-modal').classList.remove('active');
  pauseTimer();
});

document.getElementById('btn-timer-start-pause').addEventListener('click', () => {
  if (timerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});
document.getElementById('btn-timer-reset').addEventListener('click', () => {
  resetTimer();
});
document.getElementById('btn-timer-add-30').addEventListener('click', () => {
  currentTimerSeconds += 30;
  document.getElementById('timer-countdown-val').innerText = formatTimerText(currentTimerSeconds);
});

document.getElementById('btn-next-exercise').addEventListener('click', () => {
  if (!activeModalEx) return;
  const idx = activeRoutine.findIndex(ex => ex.id === activeModalEx.id);
  const nextIdx = (idx + 1) % activeRoutine.length;
  openExerciseTimer(activeRoutine[nextIdx].id);
});
document.getElementById('btn-prev-exercise').addEventListener('click', () => {
  if (!activeModalEx) return;
  const idx = activeRoutine.findIndex(ex => ex.id === activeModalEx.id);
  const prevIdx = (idx - 1 + activeRoutine.length) % activeRoutine.length;
  openExerciseTimer(activeRoutine[prevIdx].id);
});

// Search Supps
document.getElementById('supp-search-input').addEventListener('input', (e) => {
  renderSupplementCatalog(e.target.value);
});

// AI Coach send
document.getElementById('btn-coach-send-message').addEventListener('click', () => submitCoachChat());
document.getElementById('coach-chat-input').addEventListener('keyup', (e) => {
  if (e.key === 'Enter') submitCoachChat();
});

function submitCoachChat() {
  const input = document.getElementById('coach-chat-input');
  const query = input.value.trim();
  if (!query) return;

  simulateCoachResponse(query);
  input.value = '';
}

document.querySelectorAll('.btn-quick-query').forEach(btn => {
  btn.addEventListener('click', () => {
    const q = btn.getAttribute('data-query');
    simulateCoachResponse(q);
  });
});

// Profile save settings
document.getElementById('btn-save-profile-settings').addEventListener('click', () => {
  state.profile.name = document.getElementById('settings-name').value;
  
  const heightInput = parseFloat(document.getElementById('settings-height').value);
  const weightInput = parseFloat(document.getElementById('settings-weight').value);
  const selectedUnits = document.getElementById('settings-units').value;

  state.profile.units = selectedUnits;

  // Convert and store internally in metric
  if (selectedUnits === 'imperial') {
    state.profile.height = heightInput * 2.54;
    state.profile.weight = weightInput / 2.20462;
  } else {
    state.profile.height = heightInput;
    state.profile.weight = weightInput;
  }

  state.today.weight = state.profile.weight;
  state.profile.goal = document.getElementById('settings-goal').value;

  // Settings switches
  applyThemeDarkLight(document.getElementById('settings-theme-mode').checked);
  applyThemeAccentColors(document.getElementById('settings-theme-accent').value);
  applyFontSize(document.getElementById('settings-font-size').value);
  state.profile.voiceAssist = document.getElementById('settings-voice-assist').checked;
  handleSupplementToggle(document.getElementById('settings-supp-toggle').checked);

  const warningTriggered = calculatePhysiology();
  if (warningTriggered) {
    alert("Calorie Safety Alert: Target energy budget is below critical metabolic rates. Plan adjusted upwards to support baseline metabolic safety.");
  }

  initializeWorkspace();
  alert("FitCore AI profile parameters updated and saved.");
  saveStateToLocalStorage();
});

// Supplement toggle bindings
document.getElementById('settings-supp-toggle').addEventListener('change', (e) => {
  handleSupplementToggle(e.target.checked);
});

// Live-preview theme/preference changes immediately on interaction
document.getElementById('settings-theme-mode').addEventListener('change', (e) => {
  applyThemeDarkLight(e.target.checked);
});

document.getElementById('settings-theme-accent').addEventListener('change', (e) => {
  applyThemeAccentColors(e.target.value);
});

document.getElementById('settings-font-size').addEventListener('change', (e) => {
  applyFontSize(e.target.value);
});


document.getElementById('btn-header-supp-toggle').addEventListener('click', () => {
  handleSupplementToggle(!state.profile.supplementsEnabled);
});

// Reset Factory
document.getElementById('btn-clear-data').addEventListener('click', () => {
  if (confirm("Warning: This will perform a Factory Reset on FitCore AI. All local session parameters will be cleared.")) {
    localStorage.removeItem('fitcore_expanded_state');
    location.reload();
  }
});

// Export profile
document.getElementById('btn-export-data').addEventListener('click', () => {
  const jsonStr = JSON.stringify(state, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `fitcore_expanded_profile_${getFormattedDate()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

// Load system setup
window.addEventListener('DOMContentLoaded', () => {
  loadStateFromLocalStorage();
  setupAuthenticationPortal();
  setupWorkoutCenterpieceSelector();
  setupDietTabs();
  setupSideDrawerController();
  setupProgressCanvasPhotoUploader();
  
  if (state.onboarded) {
    initializeWorkspace();
  }

  // Bind Diet Budget Tier dropdown
  const budgetSelect = document.getElementById('diet-budget-tier');
  if (budgetSelect) {
    budgetSelect.addEventListener('change', () => {
      renderNutritionHub();
      saveStateToLocalStorage();
    });
  }

  // Bind Recovery Score click
  const submitRecoveryBtn = document.getElementById('btn-submit-recovery-score');
  if (submitRecoveryBtn) {
    submitRecoveryBtn.addEventListener('click', () => {
      const sleep = parseFloat(document.getElementById('rec-sleep').value);
      const energy = parseFloat(document.getElementById('rec-energy').value);
      const soreness = parseFloat(document.getElementById('rec-soreness').value);
      const stress = parseFloat(document.getElementById('rec-stress').value);

      // Score = Average percentage (scale 1-10 to 10-100)
      const score = Math.round(((sleep + energy + soreness + stress) / 40) * 100);
      state.today.recoveryScore = score;
      
      const badge = document.getElementById('recovery-score-badge');
      if (badge) {
        badge.innerText = `${score}%`;
        if (score >= 80) {
          badge.className = "badge badge-success";
        } else if (score >= 60) {
          badge.className = "badge badge-cyber";
        } else {
          badge.className = "badge badge-danger";
        }
      }

      // Check if low recovery triggers adaptations
      if (score < 60) {
        alert(`Recovery fatigue alert: Daily recovery score is ${score}%. FitCore AI has scaled down active workout volumes (reduced sets, added rest intervals) to support nervous system recovery.`);
        
        // Add adaptation log
        const recoveryAdaptation = {
          type: "recovery-fatigue",
          title: "Recovery Fatigue Adaptation",
          desc: "Scaled sets down by 1 and added 30s to rest times."
        };
        if (!state.adaptations.some(a => a.type === recoveryAdaptation.type)) {
          state.adaptations.push(recoveryAdaptation);
        }
      } else {
        // Revert adaptations
        state.adaptations = state.adaptations.filter(a => a.type !== 'recovery-fatigue');
      }

      generateWorkoutRoutine();
      renderActiveCoachAdaptations();
      updateDashboardRings();
      saveStateToLocalStorage();
    });
  }
});

// Meal food substitution swapper
window.swapMealFood = function(pref, budget, index) {
  state.swappedMeals = state.swappedMeals || {};
  const key = `${pref}-${budget}-${index}`;
  state.swappedMeals[key] = !state.swappedMeals[key];
  
  renderNutritionHub();
  saveStateToLocalStorage();
  alert("Substitute food item swapped successfully.");
};

// Exercise Alternative swapper
window.swapExercise = function(id) {
  const exIndex = activeRoutine.findIndex(e => e.id === id);
  if (exIndex === -1) return;
  
  const currentNames = activeRoutine.map(e => e.name);
  const keys = Object.keys(EXERCISE_DATABASE);
  
  const candidates = keys.filter(k => {
    const exObj = EXERCISE_DATABASE[k];
    // Check location preference (Home vs Gym)
    const matchesLocation = exObj.tags.includes(state.profile.location);
    // Avoid duplicates
    const matchesDuplicate = !currentNames.includes(exObj.name);
    return matchesLocation && matchesDuplicate;
  });
  
  if (candidates.length > 0) {
    const newKey = candidates[Math.floor(Math.random() * candidates.length)];
    const sourceEx = EXERCISE_DATABASE[newKey];
    
    // Maintain active set indices
    const currentEx = activeRoutine[exIndex];
    activeRoutine[exIndex] = {
      ...sourceEx,
      id: currentEx.id,
      sets: currentEx.sets,
      reps: currentEx.reps,
      rest: currentEx.rest,
      completedSets: Array(currentEx.sets).fill(false),
      reasonChosen: `Context adaptation: Swapped for ${sourceEx.name} to accommodate available environment space.`
    };
    
    renderWorkoutRoutine();
    renderDashboardWorkoutPreview();
    saveStateToLocalStorage();
    alert(`Exercise swapped to: ${sourceEx.name}`);
  } else {
    alert("No additional alternative movements found matching this environment split.");
  }
};

// Coach NLP adaptations overrides
function applyCoachAdaptations() {
  const is20m = state.adaptations.some(a => a.type === 'timer-reduction');
  const isKnee = state.adaptations.some(a => a.type === 'knee-injury');
  const isBodyweight = state.adaptations.some(a => a.type === 'equipment-swap');
  const isRecovery = state.adaptations.some(a => a.type === 'recovery-fatigue');

  let activeModifierText = 'None';
  if (is20m) activeModifierText = '20-Min Workout Limit';
  if (isKnee) activeModifierText = 'Knee Safety Swap';
  if (isBodyweight) activeModifierText = 'Bodyweight Only';
  if (isRecovery) activeModifierText = 'Recovery Deload Mode';

  const labelEl = document.getElementById('workout-modifier-active');
  if (labelEl) labelEl.innerText = activeModifierText;
}

// Checklist Sync Manager
function updateChecklistStatus() {
  // 1. Workout checklist
  const chkWorkout = document.getElementById('chk-todo-workout');
  if (chkWorkout) {
    chkWorkout.checked = state.today.workoutCompleted;
  }

  // 2. Nutrition checklist (Target reached)
  const chkDiet = document.getElementById('chk-todo-diet');
  if (chkDiet) {
    chkDiet.checked = (state.today.caloriesConsumed >= state.metrics.targetCalories * 0.8 && state.today.proteinConsumed >= state.metrics.macros.protein * 0.8);
  }

  // 3. Hydration checklist
  const chkWater = document.getElementById('chk-todo-water');
  if (chkWater) {
    chkWater.checked = (state.today.waterConsumed >= state.metrics.waterTarget);
  }

  // 4. Recovery checklist
  const chkRecovery = document.getElementById('chk-todo-recovery');
  if (chkRecovery) {
    chkRecovery.checked = (state.today.recoveryScore !== undefined);
  }
}

// ===================== SETTINGS ACCORDION =====================

function toggleAccordion(id) {
  const item = document.getElementById(id);
  if (!item) return;
  const isOpen = item.classList.contains('open');
  // Close all others first
  document.querySelectorAll('.settings-accordion-item').forEach(el => el.classList.remove('open'));
  // Toggle this one
  if (!isOpen) {
    item.classList.add('open');
  }
}

// Accent swatch picker
document.addEventListener('DOMContentLoaded', () => {
  const swatches = document.querySelectorAll('.accent-swatch');
  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      const accent = swatch.getAttribute('data-accent');
      // Sync hidden select
      const sel = document.getElementById('settings-theme-accent');
      if (sel) sel.value = accent;
      applyThemeAccentColors(accent);
    });
  });

  // Font size buttons
  const fontBtns = document.querySelectorAll('.font-size-btn');
  fontBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      fontBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const size = btn.getAttribute('data-size');
      // Sync hidden select
      const sel = document.getElementById('settings-font-size');
      if (sel) sel.value = size;
      applyFontSize(size);
    });
  });
});

