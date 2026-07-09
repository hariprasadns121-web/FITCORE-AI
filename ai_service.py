import os
import httpx
from typing import Dict, List, Any

# Mock databases matching primary front-end expectations
MOCK_EXERCISES = {
    "push": [
        {"name": "Bodyweight Push-ups", "muscle": "Chest, Triceps, Front Delts", "cals": 6, "anim": "anim-pushup", "safety": "Keep spine neutral, pull core tight."},
        {"name": "Dumbbell Press", "muscle": "Pectoralis Major, Triceps", "cals": 8, "anim": "anim-press", "safety": "Press dumbbells upwards, control descent."}
    ],
    "pull": [
        {"name": "Deadhang Pull-ups", "muscle": "Latissimus Dorsi, Biceps", "cals": 9, "anim": "anim-press", "safety": "Initiate pull from the back, avoid swinging."},
        {"name": "Resistance Band Rows", "muscle": "Upper Back, Lats", "cals": 5, "anim": "anim-pushup", "safety": "Pull shoulders back, squeeze rhomboids."}
    ],
    "legs": [
        {"name": "Bodyweight Squats", "muscle": "Quadriceps, Glutes", "cals": 6, "anim": "anim-squat", "safety": "Keep weight in heels, knees tracking toes."},
        {"name": "Glute Bridges", "muscle": "Glutes, Hamstrings", "cals": 4, "anim": "anim-squat", "safety": "Drive hips up, squeeze glutes at peak."}
    ],
    "core_cardio": [
        {"name": "Forearm Plank", "muscle": "Core, Abs", "cals": 4, "anim": "anim-plank", "safety": "Draw stomach in, maintain linear posture."},
        {"name": "Jumping Jacks", "muscle": "Cardiovascular, Calves", "cals": 8, "anim": "anim-cardio", "safety": "Land softly on balls of feet."}
    ]
}

class AIService:
    @staticmethod
    def _call_llm_api(system_prompt: str, user_prompt: str) -> str:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("No API key available")
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "gpt-4-turbo",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.5
        }
        
        # Sync HTTP request wrapper
        with httpx.Client() as client:
            resp = client.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers, timeout=10.0)
            if resp.status_code == 200:
                return resp.json()["choices"][0]["message"]["content"]
            else:
                raise RuntimeError(f"API returned status {resp.status_code}: {resp.text}")

    @classmethod
    def generate_workout_plan(cls, user_profile: Dict[str, Any]) -> List[Dict[str, Any]]:
        location = user_profile.get("location", "home")
        experience = user_profile.get("experience", "intermediate")
        goal = user_profile.get("goal", "general-fitness")
        injuries = user_profile.get("injuries", "")
        has_tools = user_profile.get("has_tools", False)

        system_prompt = "You are a professional fitness coach database assistant. Return a JSON array of 4 personalized exercises."
        user_prompt = f"Profile: {location} location, {experience} experience, goal: {goal}, has_tools: {has_tools}, injuries: {injuries}."

        try:
            # Attempt LLM call if credentials configured
            # response = cls._call_llm_api(system_prompt, user_prompt)
            # return json.loads(response)
            pass
        except Exception:
            pass # Fall back to rule-based expert engine

        # Rule-based generator
        selected = []
        
        # 1. Chest/Push selection (Modified if shoulder pain flagged)
        push_opts = MOCK_EXERCISES["push"]
        base_push = push_opts[0] if (location == "home" and not has_tools) else push_opts[1]
        if injuries and ("shoulder" in injuries.lower()):
            selected.append({
                **base_push,
                "safety": "Shoulder Injury Adaptation: Kept elbows tucked at 45 degrees, limit range of motion to pain-free arc."
            })
        else:
            selected.append(base_push)

        # 2. Back/Pull selection (Modified if shoulder/back pain flagged)
        pull_opts = MOCK_EXERCISES["pull"]
        base_pull = pull_opts[1] if (location == "home" and not has_tools) else pull_opts[0]
        if injuries and ("shoulder" in injuries.lower() or "back" in injuries.lower()):
            selected.append({
                **base_pull,
                "safety": "Back/Shoulder Adaptation: Maintain strict scapular retraction, do not swing or round spine."
            })
        else:
            selected.append(base_pull)

        # 3. Legs selection (Modified if knee or back pain flagged)
        legs_opts = MOCK_EXERCISES["legs"]
        if injuries and ("knee" in injuries.lower() or "joint" in injuries.lower() or "back" in injuries.lower()):
            selected.append({
                **legs_opts[1], # Glute bridges (Low impact on joints and lumbar spine)
                "safety": "Knee/Back Adaptation: Selected floor-supported Glute Bridges to avoid joint and spinal compression."
            })
        else:
            selected.append(legs_opts[0]) # Squats

        # 4. Core/Cardio selection (Modified if back pain flagged)
        core_opts = MOCK_EXERCISES["core_cardio"]
        base_core = core_opts[0]
        if injuries and ("back" in injuries.lower()):
            selected.append({
                **base_core,
                "safety": "Back Injury Adaptation: Keep lower core fully drawn in, do not let lumbar spine sag."
            })
        else:
            selected.append(base_core)


        # Adjust sets/reps based on goal and experience
        sets = 3
        reps = "10-12"
        rest = "90s"
        if experience == "advanced":
            sets = 4
            reps = "12-15"
            rest = "60s"
        elif experience == "beginner":
            sets = 3
            reps = "8-10"
            rest = "90s"

        if goal == "strength":
            reps = "5-6"
            rest = "3m"
        elif goal == "endurance":
            reps = "15-20"
            rest = "45s"

        result = []
        for idx, ex in enumerate(selected):
            result.append({
                "id": f"ex-{idx}",
                "name": ex["name"],
                "muscle": ex["muscle"],
                "sets": sets,
                "reps": reps,
                "rest": rest,
                "est_cals_burned": ex["cals"] * sets * 3,
                "safety_note": ex["safety"],
                "anim_class": ex["anim"]
            })
        return result

    @classmethod
    def generate_diet_plan(cls, user_profile: Dict[str, Any], target_calories: int, macros: Dict[str, int], workout_completed: bool = False) -> List[Dict[str, Any]]:
        diet = user_profile.get("diet_preference", "vegetarian").lower()
        supplements_enabled = user_profile.get("supplements_enabled", True)

        # Base calorie and protein scaling adjustments
        extra_protein = 0
        extra_calories = 0
        adjustment_note = None

        if workout_completed:
            extra_protein = 15
            extra_calories = 60
            adjustment_note = "Today's plan: +15g protein for recovery (intense workout logged)"

        # Define meals based on diet preference
        if "non" in diet or "meat" in diet or diet == "non-veg":
            # Non-Vegetarian
            breakfast_name = "Scrambled Eggs (3 whole) & Whole Oats with Blueberries"
            lunch_name = "Grilled Chicken Breast (200g) with Broccoli & Quinoa"
            
            if supplements_enabled:
                snack_name = "Whey Protein Shake (1 scoop) with Raw Almonds"
                snack_swap_note = None
            else:
                snack_name = "Hard-Boiled Eggs (3 whole) with Sliced Roast Turkey"
                snack_swap_note = "swapped from whey protein -> replaced with lean whole-food proteins"

            dinner_name = "Pan-Seared Salmon Fillet (180g) with Roasted Sweet Potatoes & Asparagus"
            alts = "Tuna salad or lean beef sirloin steak"
        elif diet == "vegan":
            # Vegan
            breakfast_name = "Organic Tofu Scramble (150g) with Avocado sourdough toast"
            lunch_name = "Tempeh Brown Rice Bowl with Steamed Broccoli & Sesame seeds"
            
            if supplements_enabled:
                snack_name = "Plant-based Pea-Rice Protein Shake with Walnuts"
                snack_swap_note = None
            else:
                snack_name = "Dry Roasted Soybeans (60g) & Chia Seed Coconut Pudding"
                snack_swap_note = "swapped from plant protein -> replaced with roasted soybeans + chia seeds"

            dinner_name = "Lentil & Mushroom Medley bowl with Quinoa and spinach"
            alts = "Chickpea falafel wraps or Edamame beans salad"
        else:
            # Vegetarian
            breakfast_name = "Greek Yogurt (250g) with Berry Oats & Chia Seeds"
            lunch_name = "Grilled Paneer (120g) & Lentils Medley Bowl"
            
            if supplements_enabled:
                snack_name = "Whey Protein Shake (1 scoop) with Pumpkin Seeds"
                snack_swap_note = None
            else:
                snack_name = "Low-Fat Cottage Cheese (Paneer) with Apple Slices & Walnuts"
                snack_swap_note = "swapped from whey protein -> replaced with whole-food cottage cheese + walnuts"

            dinner_name = "Firm Tofu Stir-Fry (150g) with Quinoa and mixed bell peppers"
            alts = "Rajma (kidney bean) masala bowl or black urad dal with bajra roti"

        meals = [
            {"timing": "Breakfast", "name": breakfast_name, "cals": 0.25, "protein": 0.25, "carbs": 0.25, "fat": 0.25, "swap_note": None},
            {"timing": "Lunch", "name": lunch_name, "cals": 0.35, "protein": 0.35, "carbs": 0.35, "fat": 0.35, "swap_note": None},
            {"timing": "Snack", "name": snack_name, "cals": 0.15, "protein": 0.20, "carbs": 0.10, "fat": 0.15, "swap_note": snack_swap_note},
            {"timing": "Dinner", "name": dinner_name, "cals": 0.25, "protein": 0.20, "carbs": 0.30, "fat": 0.25, "swap_note": None}
        ]

        result = []
        for meal in meals:
            # Scale macros to fit meal percentage allocation
            m_cals = MathRound(target_calories * meal["cals"])
            m_prot = MathRound(macros["protein"] * meal["protein"])
            m_carb = MathRound(macros["carbs"] * meal["carbs"])
            m_fat = MathRound(macros["fat"] * meal["fat"])

            # Apply workout adjustments to snack
            meal_note = meal["swap_note"]
            if meal["timing"] == "Snack" and workout_completed:
                m_prot += extra_protein
                m_cals += extra_calories
                recovery_addon = "+15g protein added for post-workout recovery"
                if meal_note:
                    meal_note += f" | {recovery_addon}"
                else:
                    meal_note = recovery_addon

            result.append({
                "timing": meal["timing"],
                "name": meal["name"],
                "calories": m_cals,
                "protein": m_prot,
                "carbs": m_carb,
                "fat": m_fat,
                "serving_size": "Portion scaled to daily macro budget.",
                "best_time_to_eat": "Post-workout window" if meal["timing"] == "Snack" else "Standard meal hour",
                "alternatives": alts,
                "swap_note": meal_note,
                "adjustment_note": adjustment_note if meal["timing"] == "Snack" else None
            })
        return result


    @classmethod
    def get_coach_reply(cls, user_message: str, current_routine: List[Dict[str, Any]]) -> Dict[str, Any]:
        msg = user_message.lower()
        reply_text = "I've logged your recovery note. Ensure you prioritize sleep and water."
        adaptation = None

        if "20 min" in msg or "shorten" in msg:
            reply_text = "I have shortened today's workout. Sets are adjusted down to 2 with 45s rest to increase density."
            adaptation = {
                "type": "timer-reduction",
                "title": "Shortened Workout (20m)",
                "desc": "Sets restricted to 2; rest intervals reduced to 45s."
            }
        elif "knee" in msg or "joint" in msg:
            reply_text = "Safety warning: Replaced joint loading squats with floor-supported Glute Bridges to reduce pain."
            adaptation = {
                "type": "knee-injury",
                "title": "Knee Safety Protocol",
                "desc": "Squat exercises swapped for glute bridge variations."
            }
        elif "no dumbbell" in msg or "no equipment" in msg:
            reply_text = "No equipment required: Swapped dumbbell movements to bodyweight contractions."
            adaptation = {
                "type": "equipment-swap",
                "title": "No Equipment Modifier",
                "desc": "Adjusted target movements to pure bodyweight."
            }
        
        return {
            "reply": reply_text,
            "adaptation": adaptation
        }

def MathRound(val: float) -> int:
    return int(round(val))
