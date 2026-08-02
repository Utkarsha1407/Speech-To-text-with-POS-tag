# 🎙️ LexiVoice — Speech-to-Text POS Tagger
### AI Mini Project | NLP with NLTK + Web Speech API

---

## 📌 Project Overview

**LexiVoice** is a professional-grade AI mini project that:
1. Captures speech from the microphone via the **Web Speech API**
2. Sends the transcribed text to a **Flask** backend
3. Performs **Part-of-Speech (POS) Tagging** using **NLTK**
4. Visualizes each word with its grammatical role, color-coded

---

## 🛠️ Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | HTML5, CSS3, JavaScript |
| Speech    | Web Speech API          |
| Backend   | Python 3, Flask         |
| NLP       | NLTK (POS Tagger)       |
| Tokenizer | NLTK punkt              |

---

## 📁 Project Structure

```
speech_pos_tagger/
├── app.py                  # Flask backend + NLTK logic
├── requirements.txt        # Python dependencies
├── README.md               # This file
├── templates/
│   └── index.html          # Main HTML page
└── static/
    ├── css/
    │   └── style.css       # Dark industrial UI styles
    └── js/
        └── app.js          # Speech recognition + API calls
```

---

## ⚙️ Setup & Run Instructions

### Prerequisites
- Python 3.8 or higher  →  https://www.python.org/downloads/
- pip (comes with Python)
- Google Chrome or Microsoft Edge (for speech recognition)

---

### Step 1 — Open Terminal / Command Prompt

- **Windows**: Press `Win + R`, type `cmd`, hit Enter
- **Mac/Linux**: Open Terminal

---

### Step 2 — Navigate to the Project Folder

```bash
cd path/to/speech_pos_tagger
```

---

### Step 3 — (Optional but Recommended) Create a Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac / Linux
python3 -m venv venv
source venv/bin/activate
```

---

### Step 4 — Install Dependencies

```bash
pip install -r requirements.txt
```

This installs **Flask** and **NLTK**.

---

### Step 5 — Run the App

```bash
python app.py
```

You should see:
```
============================================================
  🎙️  Speech-to-Text POS Tagger — AI Mini Project
============================================================
  Open in browser: http://127.0.0.1:5000
============================================================
```

> NLTK will automatically download required data (punkt, averaged_perceptron_tagger) on first run.

---

### Step 6 — Open in Browser

Open **Google Chrome** or **Microsoft Edge** and go to:

```
http://127.0.0.1:5000
```

---

## 🎯 How to Use

1. **Click the microphone button** → Allow mic permissions when prompted
2. **Speak clearly** → Your speech appears in the text box
3. **Click "Analyze Text"** (or press `Ctrl + Enter`)
4. **View Results**:
   - Each word is color-coded by POS tag
   - Hover over any word to see its tag details
   - The summary panel shows tag distribution
   - The legend panel explains all tags
5. **Click "⧉ Copy"** to copy tagged output

---

## 📖 POS Tags Explained

| Tag   | Name                     | Example           |
|-------|--------------------------|-------------------|
| NN    | Noun (Singular)          | dog, city         |
| NNS   | Noun (Plural)            | dogs, cities      |
| NNP   | Proper Noun              | London, Python    |
| VB    | Verb (Base Form)         | run, eat          |
| VBD   | Verb (Past Tense)        | ran, ate          |
| VBG   | Verb (Gerund)            | running, eating   |
| JJ    | Adjective                | big, happy        |
| RB    | Adverb                   | quickly, very     |
| DT    | Determiner               | the, a, an        |
| IN    | Preposition              | in, on, at        |
| PRP   | Personal Pronoun         | he, she, it       |
| CC    | Coordinating Conjunction | and, but, or      |
| MD    | Modal Verb               | can, will, should |

---

## 🔧 VS Code Tips

1. Open the project folder in VS Code:  
   `File → Open Folder → select speech_pos_tagger`

2. Install the **Python extension** by Microsoft

3. Select your Python interpreter:  
   `Ctrl+Shift+P → Python: Select Interpreter`

4. Open the integrated terminal:  
   `Ctrl + `` ` ``

5. Run `python app.py` in the terminal

---

## ❗ Troubleshooting

| Problem                          | Solution                                            |
|----------------------------------|-----------------------------------------------------|
| Mic button does nothing          | Use Chrome or Edge; Firefox lacks Web Speech API    |
| "Microphone access denied"       | Click the lock icon in browser URL bar → Allow mic  |
| ModuleNotFoundError: flask       | Run `pip install -r requirements.txt`               |
| NLTK data missing error          | Run `python -c "import nltk; nltk.download('all')"` |
| Port 5000 already in use         | Change `app.run(port=5001)` in app.py               |

---

## 📝 Sample Sentences to Try

- *"The quick brown fox jumps over the lazy dog."*
- *"Artificial intelligence is transforming the world rapidly."*
- *"She will have been running for three hours before sunset."*
- *"Can you please explain how neural networks actually work?"*

---

## 👨‍💻 Project Credits

Built for **AI Mini Project** using:
- [Flask](https://flask.palletsprojects.com/) — Python web framework
- [NLTK](https://www.nltk.org/) — Natural Language Toolkit
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — Browser speech recognition
