/* ============================================================
   LexiVoice — Speech POS Tagger Frontend Logic
   ============================================================ */

const micBtn       = document.getElementById('micBtn');
const micZone      = document.getElementById('micZone');
const micHint      = document.getElementById('micHint');
const micStatus    = document.getElementById('micStatus');
const waveBars     = document.getElementById('waveBars');
const textInput    = document.getElementById('textInput');
const analyzeBtn   = document.getElementById('analyzeBtn');
const clearBtn     = document.getElementById('clearBtn');
const copyBtn      = document.getElementById('copyBtn');
const toggleLegend = document.getElementById('toggleLegend');
const taggedText   = document.getElementById('taggedText');
const summaryGrid  = document.getElementById('summaryGrid');
const legendGrid   = document.getElementById('legendGrid');
const statsRow     = document.getElementById('statsRow');
const outputPanel  = document.getElementById('outputPanel');
const summaryPanel = document.getElementById('summaryPanel');
const legendPanel  = document.getElementById('legendPanel');
const toast        = document.getElementById('toast');

// ---- Speech Recognition Setup ----
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;
let interimText = '';

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous     = true;
  recognition.interimResults = true;
  recognition.lang           = 'en-US';

  recognition.onstart = () => {
    isRecording = true;
    micBtn.classList.add('active');
    micZone.classList.add('active');
    waveBars.classList.add('active');
    micStatus.textContent = '● RECORDING';
    micStatus.classList.add('recording');
    micHint.textContent = 'Listening... speak now';
  };

  recognition.onresult = (e) => {
    let final = '';
    for (let i = 0; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript;
      else interimText = e.results[i][0].transcript;
    }
    if (final) textInput.value = (textInput.value + ' ' + final).trim();
    micHint.textContent = interimText ? `"${interimText}"` : 'Listening...';
  };

  recognition.onend = () => {
    isRecording = false;
    micBtn.classList.remove('active');
    micZone.classList.remove('active');
    waveBars.classList.remove('active');
    micStatus.textContent = '● IDLE';
    micStatus.classList.remove('recording');
    micHint.textContent = 'Click the microphone to start speaking';
    interimText = '';
  };

  recognition.onerror = (e) => {
    recognition.stop();
    if (e.error === 'not-allowed') {
      showToast('⚠ Microphone access denied. Please allow mic permissions.');
    } else if (e.error === 'no-speech') {
      showToast('No speech detected. Try again.');
    }
  };
} else {
  micBtn.disabled = true;
  micBtn.title = 'Speech API not supported in this browser';
  micHint.textContent = 'Speech recognition not supported. Use Chrome/Edge.';
  micHint.style.color = 'var(--accent3)';
}

micBtn.addEventListener('click', () => {
  if (!recognition) return;
  if (isRecording) {
    recognition.stop();
  } else {
    try { recognition.start(); }
    catch (e) { console.warn(e); }
  }
});

// ---- Analyze ----
analyzeBtn.addEventListener('click', doAnalyze);
textInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) doAnalyze();
});

async function doAnalyze() {
  const text = textInput.value.trim();
  if (!text) { showToast('Please enter or speak some text first.'); return; }

  analyzeBtn.innerHTML = '<span class="loader"></span> Analyzing...';
  analyzeBtn.disabled = true;

  try {
    const res = await fetch('/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    if (data.error) { showToast('Error: ' + data.error); return; }

    renderStats(data.stats);
    renderTagged(data.tokens);
    renderSummary(data.summary);
    renderLegend();
    showToast('✓ Analysis complete!');
  } catch (err) {
    showToast('Server error. Is Flask running?');
    console.error(err);
  } finally {
    analyzeBtn.innerHTML = '<span>Analyze Text</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';
    analyzeBtn.disabled = false;
  }
}

function renderStats(stats) {
  document.getElementById('statWords').textContent = stats.total_words;
  document.getElementById('statSents').textContent = stats.sentences;
  document.getElementById('statTags').textContent  = stats.unique_tags;
  statsRow.style.display = 'grid';
}

function renderTagged(tokens) {
  taggedText.innerHTML = '';
  tokens.forEach(t => {
    const wrap = document.createElement('span');
    wrap.className = 'token-wrap';

    const word = document.createElement('span');
    word.className = 'token-word';
    word.textContent = t.word;
    word.style.background = t.color;

    const tag = document.createElement('span');
    tag.className = 'token-tag';
    tag.textContent = t.tag;
    tag.style.color = t.color;

    const tip = document.createElement('span');
    tip.className = 'token-tooltip';
    tip.innerHTML = `<strong>${t.tag} — ${t.name}</strong>e.g. ${t.example || '—'}`;

    wrap.appendChild(word);
    wrap.appendChild(tag);
    wrap.appendChild(tip);
    taggedText.appendChild(wrap);
    taggedText.appendChild(document.createTextNode(' '));
  });
  outputPanel.style.display = 'block';
}

function renderSummary(summary) {
  summaryGrid.innerHTML = '';
  summary.forEach((item, i) => {
    const chip = document.createElement('div');
    chip.className = 'summary-chip';
    chip.style.background = hexToRgba(item.color, 0.12);
    chip.style.borderColor = hexToRgba(item.color, 0.3);
    chip.style.color = item.color;
    chip.style.animationDelay = (i * 0.03) + 's';
    chip.innerHTML = `
      <span class="chip-tag">${item.tag}</span>
      <span class="chip-name">${item.name}</span>
      <span class="chip-count">${item.count}</span>
    `;
    summaryGrid.appendChild(chip);
  });
  summaryPanel.style.display = 'block';
}

// ---- Full Legend ----
const ALL_POS = [
  ["CC","Coordinating Conjunction","and, but, or","#FF6B6B"],
  ["CD","Cardinal Number","one, two, 3","#FF9F43"],
  ["DT","Determiner","the, a, an","#FECA57"],
  ["EX","Existential There","there is","#48DBFB"],
  ["FW","Foreign Word","café, résumé","#FF9FF3"],
  ["IN","Preposition / Sub. Conj.","in, on, because","#54A0FF"],
  ["JJ","Adjective","big, happy","#5F27CD"],
  ["JJR","Adj. Comparative","bigger, faster","#6C5CE7"],
  ["JJS","Adj. Superlative","biggest, fastest","#7C83FD"],
  ["MD","Modal Verb","can, will, should","#00B894"],
  ["NN","Noun (Singular)","dog, city","#00CEC9"],
  ["NNS","Noun (Plural)","dogs, cities","#26DE81"],
  ["NNP","Proper Noun","London, John","#20BF6B"],
  ["NNPS","Proper Noun (Plural)","Vikings, Alps","#45AAF2"],
  ["PRP","Personal Pronoun","he, she, it","#FED330"],
  ["PRP$","Possessive Pronoun","his, her, their","#26DE81"],
  ["RB","Adverb","quickly, very","#2BCBBA"],
  ["RBR","Adverb Comparative","faster, more","#45AAF2"],
  ["RBS","Adverb Superlative","fastest, most","#4B7BEC"],
  ["TO","\"to\"","to go, to be","#D1D8E0"],
  ["UH","Interjection","oh, wow, uh","#FC5C65"],
  ["VB","Verb (Base)","run, eat","#E74C3C"],
  ["VBD","Verb (Past)","ran, ate","#E55039"],
  ["VBG","Verb (Gerund)","running, eating","#F39C12"],
  ["VBN","Verb (Past Part.)","run, eaten","#E67E22"],
  ["VBP","Verb (Non-3rd)","run, eat","#D35400"],
  ["VBZ","Verb (3rd Pers.)","runs, eats","#C0392B"],
  ["WDT","Wh-Determiner","which, that","#9B59B6"],
  ["WP","Wh-Pronoun","who, what","#8E44AD"],
  ["WRB","Wh-Adverb","where, when, why","#6C3483"],
];

function renderLegend() {
  if (legendGrid.children.length) { legendPanel.style.display = 'block'; return; }
  ALL_POS.forEach(([tag, name, ex, color]) => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.style.borderLeftColor = color;
    item.innerHTML = `
      <span class="legend-tag" style="color:${color}">${tag}</span>
      <div class="legend-info">
        <div class="legend-name">${name}</div>
        <div class="legend-example">e.g. ${ex}</div>
      </div>
    `;
    legendGrid.appendChild(item);
  });
  legendPanel.style.display = 'block';
}

toggleLegend.addEventListener('click', () => {
  const hidden = legendGrid.style.display === 'none';
  legendGrid.style.display = hidden ? 'grid' : 'none';
  toggleLegend.textContent = hidden ? 'Hide ▴' : 'Show ▾';
});

// ---- Clear ----
clearBtn.addEventListener('click', () => {
  textInput.value = '';
  taggedText.innerHTML = '';
  summaryGrid.innerHTML = '';
  statsRow.style.display = 'none';
  outputPanel.style.display = 'none';
  summaryPanel.style.display = 'none';
  legendPanel.style.display = 'none';
  legendGrid.style.display = 'none';
  toggleLegend.textContent = 'Show ▾';
});

// ---- Copy ----
copyBtn.addEventListener('click', () => {
  const items = taggedText.querySelectorAll('.token-wrap');
  let out = '';
  items.forEach(w => {
    const word = w.querySelector('.token-word').textContent;
    const tag  = w.querySelector('.token-tag').textContent;
    out += `${word}/${tag} `;
  });
  navigator.clipboard.writeText(out.trim()).then(() => showToast('Copied to clipboard!'));
});

// ---- Toast ----
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- Utility ----
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}
