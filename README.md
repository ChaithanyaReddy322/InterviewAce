# 🧠 AI Interview Mocker – Practice Like a Pro!

Welcome to **AI Interview Mocker**, your personal AI-powered mock interview platform designed to simulate real-world interview scenarios with ease and accuracy. Whether you're a fresher or a professional, our tool helps you **build confidence, improve communication**, and get job-ready!

> ⚡ Built with **Gemini API** for smart, contextual, and customized interview experiences.

---

## 🚀 Key Features

- 🎯 **Personalized AI Interviews** – Automatically generate 5+ job-relevant questions based on your job role or description.
- 🎤 **Voice-Enabled Interaction** – Answer questions via mic and record responses in real-time.
- 🎥 **Video & Audio Support** – Simulate face-to-face interviews with ease.
- 📊 **Smart Feedback Engine** – Get instant feedback using **Generative AI** including performance metrics and improvement suggestions.
- 🧠 **Easy-to-Use Dashboard** – Track previous interviews, view scores, and monitor progress.
- 📂 **Session History** – Revisit past sessions to improve your responses over time.
- 🔒 **Secure & Private** – Your data stays with you. No third-party tracking.

---
### 🏆 Impactful Metrics

| Metric | Achievement |
|--------|-------------|
| 🚀 Total Users | 200+ Professionals |
| ⏱️ Onboarding Time Reduction | 60% Faster |
| 🎙️ Speech-to-Text Accuracy | 90%+ |
| 🤖 AI-Generated Interviews | 1000+ Sessions |

## 🖼️ Screenshots

| Landing Page | Dashboard | Interview Setup | Feedback |
|--------------|-----------|------------------|-----------|
| ![](https://github.com/user-attachments/assets/34d207b8-26a6-4956-ac74-c0108dacee92) | ![](https://github.com/user-attachments/assets/a1cc7993-c9e8-461f-9b36-a527143331fd) | ![](https://github.com/user-attachments/assets/d8df9845-b5b0-4446-a5fd-4bb267a2b3b2) | ![](https://github.com/user-attachments/assets/1bbb12a4-861b-46f1-bcba-b1ac3cdce4ef) |

---

## 🛠️ Tech Stack

- **Frontend**: Next.Js, TailwindCSS, ShadCN
- **AI/ML**: Google Gemini API (LLM), Generative Feedback System, Langchain
- **Auth & Session**: Clerk
- **Database**: Drizzle, Postgres

---

## 📦 Installation & Setup

```bash
# Clone the repo
git clone https://github.com/SHARUN266/AI-mock-interview
cd AI-mock-interview

# Install dependencies
npm install 

# Set up environments
# Add your Gemini API Key in .env or config file
GEMINI_API_KEY=your-key-here

# Run the app
npm run dev

# Open in browser
http://localhost:3000  # or http://127.0.0.1:5000
```

---

## 💡 Use Cases

- 🧑‍🎓 Students preparing for campus placements  
- 👨‍💼 Working professionals targeting career switches  
- 🧑‍🏫 Institutions wanting scalable mock interview platforms  
- 🌐 Developers exploring LLM/AI integration projects  

---

## 🤝 Contributing

Contributions are welcome! If you’d like to improve features, fix bugs, or enhance performance, please:
1. Fork the repository
2. Create a new branch
3. Submit a Pull Request (PR)


## 🔗 Connect With Us

- 🌐 Website: [ai-interview-mocker-two.vercel.app/]
- 📬 Email: [sharunattari266@gmail.com]
- 🧠 Built with ❤️ using `@google/genai` (Google Gen AI SDK)

---

## 🧠 AI Integration & Architecture

The application has been migrated to the modern **Google Gen AI SDK (`@google/genai`)** and employs a secure architecture:

1. **Centralized AI Service (`lib/ai.js`)**: All prompts, schemas, client initialization, retry logic, and safety fallback handlers are consolidated into a single reusable module.
2. **Server-Side API Proxying**: To prevent leakage of credentials in client-side bundles, all generative content requests are handled on the server via dedicated endpoints under `/api/interview/*` and `/api/resume/*`.
3. **Secure Environment Variables**: The API key is stored exclusively as `GEMINI_API_KEY` on the server and is never exposed as a `NEXT_PUBLIC_` prefixed variable.
4. **Structured JSON Validation**: Leverages Gemini's native `responseMimeType: "application/json"` and strict `responseSchema` configurations, complete with automated retry mechanisms to ensure parseable JSON payloads.
