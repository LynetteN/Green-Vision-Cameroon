# GreenVision Cameroon 🌱🇨🇲

GreenVision Cameroon is an AI-powered agritech application designed to assist farmers in Central Africa (specifically Cameroon) with early detection of crop diseases. It focuses on key staple crops like Cassava and Huckleberry (Njamarjama).

## 🚀 What the App Does

The application serves as a digital extension officer, providing three core services:

1.  **AI Disease Diagnosis (Visual)**:
    -   Users can scan leaves using their camera or upload photos.
    -   The app utilizes **Google Gemini 2.5 Flash** to analyze the image for specific symptoms (e.g., Mosaic patterns, leaf curling, chlorosis).
    -   It provides a diagnosis with a confidence score and retrieves treatment protocols based on local agricultural research (simulated RAG).

2.  **"Lili" - The Voice Assistant (Audio)**:
    -   A conversational AI agent powered by **Gemini 2.5 Native Audio (Live API)**.
    -   "Lili" speaks **Cameroon Pidgin English** and maintains a soft-spoken, sisterly persona.
    -   Farmers can ask questions verbally and receive immediate spoken advice without typing.

3.  **Local Context**:
    -   Displays local weather conditions (mocked for Douala).
    -   Provides treatment protocols specific to the region (e.g., referencing IITA/IRAD papers).

## 🛠️ Tech Stack

-   **Frontend**: React 19, TypeScript
-   **Styling**: Tailwind CSS
-   **AI/LLM**: Google Gemini API (@google/genai SDK)
    -   *Vision*: `gemini-2.5-flash` for image analysis.
    -   *Voice*: `gemini-2.5-flash-native-audio-preview` for real-time low-latency conversation.
-   **Icons**: Lucide React

## 🔮 Future Improvements & Roadmap

To make this application production-ready for rural Cameroon, the following improvements are planned:

### 1. 📶 Offline Capabilities (Critical)
Internet access in rural farms is often intermittent or non-existent.
-   **PWA Implementation**: Convert the app to a Progressive Web App (PWA) with service workers to cache UI assets.
-   **TensorFlow.js / MediaPipe**: Integrate lightweight client-side models (TFJS) for initial disease screening without an internet connection.
-   **Local Storage**: Cache specific disease protocols and "My Garden" history locally on the device.

### 2. 🌦️ Real-time Data Integration
-   Replace the hardcoded weather card with a real connection to OpenWeatherMap or a local meteorological service API to provide accurate, hyper-local forecasts.

### 3. 🌍 Localization
-   Add a toggle for **French** language support (Cameroon is bilingual).
-   Further refine "Lili's" Pidgin vocabulary based on user feedback.

### 4. 👤 Backend & Community
-   Implement a backend (Firebase/Supabase) to save user scan history permanently.
-   Add a "Community" feature for farmers to share sightings of outbreaks (e.g., a heat map of Cassava Mosaic Disease).

## 📦 How to Run

1.  Clone the repository.
2.  Ensure you have a valid **Google Gemini API Key** set in your environment variables (`process.env.API_KEY`).
3.  Install dependencies and start the development server.

---
*Built with ❤️ for the farmers of Cameroon.*
