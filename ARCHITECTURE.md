# CLIQ: High-Level Architecture Overview

CLIQ is a futuristic, AI-powered personal stylist and beauty companion. The architecture is designed to be seamless, highly scalable, and modular, bridging cutting-edge generative AI with a luxury user experience.

---

## 🏗️ System Components

The platform operates on a modernized three-tier architecture, augmented by external AI processing engines.

### 1. The Presentation Layer (Frontend)
- **Framework:** React + Vite
- **Styling & UX:** Custom CSS with Glassmorphism aesthetics, driven by `framer-motion` for fluid, staggered micro-animations and page transitions.
- **Purpose:** Delivers a premium, editorial-style luxury dashboard. Handles state management, dynamic photo collages, and real-time user feedback (e.g., loading states while AI generates outfits).

### 2. The Orchestration Layer (Backend API)
- **Framework:** Node.js + Express
- **Purpose:** Acts as the central nervous system. It securely intercepts requests from the frontend, routes data to the appropriate AI engines, and structures the responses. It abstracts complex multi-step polling tasks (like waiting for virtual try-on images to render) away from the client.

### 3. The Data & Authentication Layer
- **Provider:** Supabase (PostgreSQL)
- **Purpose:** Securely manages user authentication and stores persistent data, including the user's virtual wardrobe (clothing items) and generated beauty insights. 

---

## 🧠 The AI Engines

CLIQ's core intelligence relies on two distinct AI models working in tandem:

### The "Brain" (Logic & Styling AI)
- **Provider:** NVIDIA NIM (Llama 3 70B)
- **Function:** Analyzes the structured data of a user's wardrobe (colors, styles, categories) and mathematically curates cohesive outfits based on styling rules. It also parses user concerns to generate bespoke, step-by-step skincare routines. It enforces strict JSON outputs for the backend to ingest.

### The "Eyes" (Vision & Rendering AI)
- **Provider:** Proprietary Vision AI Engine
- **Function:** Handles all pixel-level processing. It scans user-uploaded selfies for deep skin analysis (hydration, texture, pores) and performs the heavy lifting for virtual try-ons—seamlessly stitching the user's face onto the AI-generated outfit combinations.

---

## 🔄 Core Data Flow (Example: The AI Stylist)
1. **Request:** The user clicks "Consult Stylist" on the frontend.
2. **Retrieve:** The backend fetches the user's entire available wardrobe from Supabase.
3. **Decide:** The wardrobe list is sent to the NVIDIA LLM, which selects the perfect Top and Bottom combination.
4. **Render:** The backend sends the LLM's clothing choices + the user's selfie to the Vision AI engine.
5. **Deliver:** The backend continuously polls the Vision AI until the final, photorealistic try-on image is ready, then returns it to the frontend for display.
