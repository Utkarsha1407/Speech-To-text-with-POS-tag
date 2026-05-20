from flask import Flask, render_template, request, jsonify
import nltk
import json

# Download required NLTK data on startup
def download_nltk_data():
    packages = ['punkt', 'averaged_perceptron_tagger', 'punkt_tab', 'averaged_perceptron_tagger_eng']
    for pkg in packages:
        try:
            nltk.download(pkg, quiet=True)
        except Exception:
            pass

download_nltk_data()

app = Flask(__name__)

# POS tag descriptions
POS_DESCRIPTIONS = {
    "CC":  {"name": "Coordinating Conjunction", "color": "#FF6B6B", "example": "and, but, or"},
    "CD":  {"name": "Cardinal Number",           "color": "#FF9F43", "example": "one, two, 3"},
    "DT":  {"name": "Determiner",                "color": "#FECA57", "example": "the, a, an"},
    "EX":  {"name": "Existential There",         "color": "#48DBFB", "example": "there is"},
    "FW":  {"name": "Foreign Word",              "color": "#FF9FF3", "example": "café, résumé"},
    "IN":  {"name": "Preposition/Sub. Conj.",    "color": "#54A0FF", "example": "in, on, at, because"},
    "JJ":  {"name": "Adjective",                 "color": "#5F27CD", "example": "big, small, happy"},
    "JJR": {"name": "Adjective (Comparative)",   "color": "#6C5CE7", "example": "bigger, faster"},
    "JJS": {"name": "Adjective (Superlative)",   "color": "#7C83FD", "example": "biggest, fastest"},
    "LS":  {"name": "List Item Marker",          "color": "#A29BFE", "example": "1., 2., A."},
    "MD":  {"name": "Modal Verb",                "color": "#00B894", "example": "can, will, should"},
    "NN":  {"name": "Noun (Singular)",           "color": "#00CEC9", "example": "dog, city, table"},
    "NNS": {"name": "Noun (Plural)",             "color": "#26DE81", "example": "dogs, cities"},
    "NNP": {"name": "Proper Noun (Singular)",    "color": "#20BF6B", "example": "London, John"},
    "NNPS":{"name": "Proper Noun (Plural)",      "color": "#45AAF2", "example": "Vikings, Alps"},
    "PDT": {"name": "Predeterminer",             "color": "#FC5C65", "example": "all, both, half"},
    "POS": {"name": "Possessive Ending",         "color": "#FD9644", "example": "'s"},
    "PRP": {"name": "Personal Pronoun",          "color": "#FED330", "example": "he, she, it, they"},
    "PRP$":{"name": "Possessive Pronoun",        "color": "#26DE81", "example": "his, her, their"},
    "RB":  {"name": "Adverb",                    "color": "#2BCBBA", "example": "quickly, very"},
    "RBR": {"name": "Adverb (Comparative)",      "color": "#45AAF2", "example": "faster, more"},
    "RBS": {"name": "Adverb (Superlative)",      "color": "#4B7BEC", "example": "fastest, most"},
    "RP":  {"name": "Particle",                  "color": "#A55EEA", "example": "up, off, out"},
    "SYM": {"name": "Symbol",                    "color": "#778CA3", "example": "@, +, ="},
    "TO":  {"name": "\"to\"",                   "color": "#D1D8E0", "example": "to go, to be"},
    "UH":  {"name": "Interjection",              "color": "#FC5C65", "example": "oh, wow, uh"},
    "VB":  {"name": "Verb (Base Form)",          "color": "#E74C3C", "example": "run, eat, be"},
    "VBD": {"name": "Verb (Past Tense)",         "color": "#E55039", "example": "ran, ate, was"},
    "VBG": {"name": "Verb (Gerund/Participle)",  "color": "#F39C12", "example": "running, eating"},
    "VBN": {"name": "Verb (Past Participle)",    "color": "#E67E22", "example": "run, eaten"},
    "VBP": {"name": "Verb (Non-3rd Pers. Sing.)","color": "#D35400", "example": "run, eat"},
    "VBZ": {"name": "Verb (3rd Pers. Sing.)",    "color": "#C0392B", "example": "runs, eats"},
    "WDT": {"name": "Wh-Determiner",            "color": "#9B59B6", "example": "which, that"},
    "WP":  {"name": "Wh-Pronoun",               "color": "#8E44AD", "example": "who, what"},
    "WP$": {"name": "Possessive Wh-Pronoun",    "color": "#7D3C98", "example": "whose"},
    "WRB": {"name": "Wh-Adverb",               "color": "#6C3483", "example": "where, when, why"},
    ".":   {"name": "Sentence Terminator",       "color": "#95A5A6", "example": ". ! ?"},
    ",":   {"name": "Comma",                     "color": "#95A5A6", "example": ","},
    ":":   {"name": "Colon / Semicolon",         "color": "#95A5A6", "example": ": ;"},
    "``":  {"name": "Opening Quotation",         "color": "#95A5A6", "example": "\""},
    "''":  {"name": "Closing Quotation",         "color": "#95A5A6", "example": "\""},
    "-LRB-":{"name": "Left Bracket",            "color": "#95A5A6", "example": "( ["},
    "-RRB-":{"name": "Right Bracket",           "color": "#95A5A6", "example": ") ]"},
    "$":   {"name": "Dollar Sign",               "color": "#95A5A6", "example": "$"},
    "#":   {"name": "Pound Sign",               "color": "#95A5A6", "example": "#"},
}

def get_tag_info(tag):
    info = POS_DESCRIPTIONS.get(tag)
    if info:
        return info
    # Fallback for unknown tags
    return {"name": f"Tag: {tag}", "color": "#95A5A6", "example": ""}


def analyze_text(text):
    tokens = nltk.word_tokenize(text)
    tagged = nltk.pos_tag(tokens)

    results = []
    tag_counts = {}

    for word, tag in tagged:
        info = get_tag_info(tag)
        results.append({
            "word": word,
            "tag": tag,
            "name": info["name"],
            "color": info["color"],
            "example": info["example"]
        })
        tag_counts[tag] = tag_counts.get(tag, 0) + 1

    # Build summary
    summary = []
    for tag, count in sorted(tag_counts.items(), key=lambda x: -x[1]):
        info = get_tag_info(tag)
        summary.append({
            "tag": tag,
            "name": info["name"],
            "color": info["color"],
            "count": count
        })

    stats = {
        "total_words": len(tokens),
        "unique_tags": len(tag_counts),
        "sentences": len(nltk.sent_tokenize(text)),
    }

    return {"tokens": results, "summary": summary, "stats": stats}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()
    text = data.get("text", "").strip()
    if not text:
        return jsonify({"error": "No text provided"}), 400
    try:
        result = analyze_text(text)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("\n" + "="*60)
    print("  🎙️  Speech-to-Text POS Tagger — AI Mini Project")
    print("="*60)
    print("  Open in browser: http://127.0.0.1:5000")
    print("="*60 + "\n")
    app.run(debug=True)
