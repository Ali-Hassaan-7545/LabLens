# 🔬 LabLens - AI-Powered Medical Lab Report Assistant

> Understand your lab reports in simple language using voice AI

LabLens is a voice-based RAG (Retrieval-Augmented Generation) assistant that helps patients understand their medical lab reports by simply uploading a PDF and asking questions using their voice. The AI responds back in natural, easy-to-understand speech.

---

## ✨ Features

- 🎤 **Voice Input** — Ask questions using your microphone (with live waveform animation)
- 📄 **PDF Analysis** — Upload any lab report PDF
- 🧠 **RAG-Powered** — Uses medical reference database for accurate answers
- 🎙️ **Voice Output** — AI responds via natural speech
- 📖 **History Tracking** — Review past questions and reports
- 🔒 **Login System** — Simple authentication
- 🎨 **Modern UI** — Clean medical-themed interface

---

## 🛠️ Tech Stack

### Backend (n8n Workflows)
- **n8n** — Workflow automation
- **Qdrant** — Vector database (self-hosted via Docker)
- **Google Gemini** — Text embeddings (`gemini-embedding-001`)
- **Groq** — Speech-to-Text (Whisper)
- **OpenRouter** — LLM (DeepSeek Chat v3.1)
- **ElevenLabs** — Text-to-Speech

### Frontend
- **HTML5 / CSS3 / Vanilla JavaScript**
- **Web Audio API** for voice recording
- **LocalStorage** for history & session management

---

## 📸 Screenshots

### Login Page
Split-screen design with brand panel and secure login form.

### Dashboard
Modern sidebar navigation with three sections:
- 📊 **Analyze** — Upload PDF + record voice
- 📄 **Reports** — View all uploaded reports
- 📖 **History** — Past questions and responses

---

## 🚀 Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) (for n8n & Qdrant)
- Modern browser (Chrome, Edge, Firefox)
- API keys:
  - [Groq](https://console.groq.com/keys)
  - [Google AI Studio](https://aistudio.google.com/apikey)
  - [OpenRouter](https://openrouter.ai/keys)
  - [ElevenLabs](https://elevenlabs.io/app/settings/api-keys)

### Installation

**1. Start Qdrant Vector Database**
```bash
docker run -p 6333:6333 qdrant/qdrant