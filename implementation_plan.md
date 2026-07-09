# Implementation Plan - FitCore AI Application

Build and refine **"FitCore AI"**, an adaptive AI fitness companion, across:
1. **FastAPI Backend (Python)**: Serve metrics calculations, log histories, AI-driven diets/workouts, and NLP coach adaptations.
2. **Flutter Mobile & Web App**: High-fidelity, premium Dart application with 10 motion-rich screens, rest timers, skeleton loading screens, and SVG-like looping silhouette workout animations.
3. **HTML/JS Web App**: Premium glassmorphism client located in the workspace root, integrated with the FastAPI backend.

---

## User Review Required

> [!IMPORTANT]
> - **FastAPI Static Hosting**: The backend will expose static file routes to host `index.html`, `style.css`, and `app.js` directly. This makes testing the web version locally seamless (accessing it via `http://localhost:8000`).
> - **API Credentials**: The backend `ai_service.py` utilizes OpenAI API or falls back on a rule-based expert system. If `OPENAI_API_KEY` is not provided in environment variables, it automatically uses the rule-based expert engine that implements the research-backed guidelines from the prompt.
> - **Flutter Platform Targets**: The Flutter application in `/frontend` will run on Android, iOS, and Web.

---

## Proposed Changes

### 1. Python FastAPI Backend

#### [MODIFY] [backend/main.py](file:///c:/Users/Hari/OneDrive/Documents/fitness/backend/main.py)
- Expose endpoints to serve the static frontend files (`index.html`, `style.css`, `app.js`) directly at the server root.
- Ensure CORS rules allow localhost client communication.
- Refine existing metrics, diet, workout, and coach routes to match the onboarding schemas.

#### [MODIFY] [backend/ai_service.py](file:///c:/Users/Hari/OneDrive/Documents/fitness/backend/ai_service.py)
- Enrich the rule-based expert engine to match goals, lifestyle levels, and injuries perfectly.
- Expand exercise animations identifiers (`anim-pushup`, `anim-squat`, etc.) to map to simple visual vector loops in frontends.
- Ensure supplement suggestions are toggled. If disabled, automatically replace whey/casein in plans with Greek yogurt, cottage cheese (paneer), boiled eggs, or tofu.

---

### 2. Flutter Cross-Platform Frontend (`frontend`)

#### [MODIFY] [frontend/lib/main.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/main.dart)
- Upgrade `FitnessStateProvider` to support:
  - Full onboarding state (all fields skippable).
  - Selected lifestyle types, experience levels, goals, and diet preference.
  - Active logs: weight, calories consumed, protein consumed, water consumed, sleep logged, workout completed.
  - Integration with the `/register`, `/metrics`, `/workout`, `/diet`, and `/coach` backend endpoints.

#### [MODIFY] [frontend/lib/screens/onboarding.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/onboarding.dart)
- Rewrite onboarding step flow to match prompt:
  1. Welcome Splash / Brand page.
  2. Name (optional, skippable).
  3. Age, Height, Weight, Gender (optional, skippable).
  4. Lifestyle type (Mostly sitting, non-athletic movement, sporty/trains regularly, just starting out).
  5. Experience level & Goal (skippable).
  6. Diet Preference (Vegetarian / Non-Vegetarian switch).
  7. Injuries/limitations selection chips.
  8. Animated metrics reveal (BMI, BMR, TDEE, Calories, Macros) with tap explanations.

#### [MODIFY] [frontend/lib/screens/dashboard.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/dashboard.dart)
- Update layout to include all 5 primary navigation targets:
  1. **Home/Dashboard**: Home/Gym selector with glow, streak ring animation, snapshot metrics, top-right Supplement Toggle.
  2. **Workout Screen**: Without/With Tools switch, exercise list, safety notes, targeted muscles body map, check animations on set completion.
  3. **Diet Plans**: Vegetarian/Non-Veg tabs, macro splits ring, automatic recovery adjustments (e.g. +15g protein toast/badges for post-workout).
  4. **Supplement Science**: Educational list, ingredient search tool (hides if Supplement Toggle is OFF).
  5. **AI Coach**: Chat bubble interface, toast notifications for updates.

#### [NEW] [frontend/lib/screens/workout.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/workout.dart)
- Create a workout screen representing exercise list and details.
- Build a custom circular rest timer widget with synthesized alerts.
- Incorporate simple looping vector skeleton/figure illustrations to demonstrate exercise movements.
- Build check-off animations for sets and progress bar updates.

#### [NEW] [frontend/lib/screens/supplement.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/supplement.dart)
- Implement search screen allowing users to ask for ingredients and amounts.
- Provide structured details on dosages, safety/warnings, and whole food equivalents.

#### [NEW] [frontend/lib/screens/progress.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/progress.dart)
- Render interactive charts using `fl_chart` for weight, calories, protein, and consistency.
- Add history logs list and weekly/monthly performance summary reports.

#### [NEW] [frontend/lib/screens/profile.dart](file:///c:/Users/Hari/OneDrive/Documents/fitness/frontend/lib/screens/profile.dart)
- Settings panel to edit any parameter, mirror supplement toggle, view privacy notice, and perform dummy login.

---

### 3. Root Web Frontend (`index.html` & `app.js`)

#### [MODIFY] [app.js](file:///c:/Users/Hari/OneDrive/Documents/fitness/app.js)
- Enhance communication with FastAPI endpoints (`/register`, `/users/{id}/metrics`, etc.) when active, falling back to local storage if API is offline.
- Connect Chat with FastAPI `/users/{id}/coach` for AI coach updates.
- Refine set check triggers, rest beep alerts, and weekly progress cards.

---

## Verification Plan

### Automated Tests
- Test Python backend server startup:
  `python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000`
- Compile and run Flutter web locally:
  `flutter run -d chrome`

### Manual Verification
- Test Onboarding flow in both apps (all steps skippable, thin progress bar).
- Verify supplement toggle swaps whey for whole food equivalents.
- Check chat response adapts workout plans and pops a success toast.
- Verify rest timer alert sounds a clean synthesized beep upon completion.
