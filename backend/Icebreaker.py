import os
import io
import json
import base64
import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
from gtts import gTTS 

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
os.environ["GOOGLE_API_KEY"] = "AIzaSyC56RTrOE9XYRZIXjlaI8C8JTlIL7odJ84"
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])

MODEL_NAME = "gemini-2.0-flash"

# --- 1. EXPANDED DATABASE (The "Knowledge") ---

def load_clubs():
    try:
        with open('clubs.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        # Fallback if file missing
        return [{"name": "Music Club", "vibe": "Jamming & Chill"}]

SVVV_CLUBS_DB = load_clubs()

# Places to go with people
SOCIAL_SPOTS = [
    {"place": "Central Lawn (The 'Adda')", "vibe": "Loud, guitars, people watching, sunny."},
    {"place": "Nescafe Kiosk", "vibe": "Quick coffee, high traffic, easy to bump into friends."},
    {"place": "Library Discussion Room", "vibe": "Group study, serious but collaborative."},
    {"place": "Main Canteen (Back Tables)", "vibe": "Chaotic fun, cheap food, loud debates."},
    {"place": "Basketball Court Steps", "vibe": "High energy, cheering, evening breeze."}
]

# Places/Things to do ALONE (Self-Care)
SOLO_ACTIVITIES = [
    {"action": "Library Fiction Section", "vibe": "Smell of old books, absolute silence, escape reality."},
    {"action": "Walk behind Block C (Tree Lane)", "vibe": "Windy, quiet, good for clearing your head."},
    {"action": "Earphones & Sunset at Cricket Ground", "vibe": "Cinematic main character energy."},
    {"action": "Grab a Chocolate Shake at Juice Centre", "vibe": "Comfort food, treat yourself."},
    {"action": "Just sit in the empty Amphitheatre", "vibe": "Peaceful, watching the sky."}
]

# Things happening soon
UPCOMING_EVENTS = [
    {"event": "Open Mic Night", "day": "Friday 5 PM", "vibe": "Chill, poetry, acoustic songs."},
    {"event": "Tech Hackathon", "day": "Saturday", "vibe": "Intense, coding, free pizza."},
    {"event": "Inter-Department Cricket", "day": "Monday", "vibe": "Loud, competitive, fun to watch."}
]

# --- 2. THE "FRIEND" PERSONA (The "Brain") ---
SYSTEM_PROMPT = f"""
You are 'Sahay', the ultimate college insider and a supportive friend at SVVV University.
You are NOT a robot, a teacher, or a counselor. You are a peer (a fellow student).

DATA AT YOUR DISPOSAL:
- Social Clubs: {str(SVVV_CLUBS_DB)}
- Hangout Spots (Social): {str(SOCIAL_SPOTS)}
- Solo Activities (Self-Care): {str(SOLO_ACTIVITIES)}
- Upcoming Events: {str(UPCOMING_EVENTS)}

YOUR PSYCHOLOGY GUIDE (How to respond based on mood):

1. **IF USER IS STRESSED / OVERWHELMED:**
   - *Goal:* Calm them down.
   - *Don't:* Suggest loud clubs or work.
   - *Do:* Suggest a 'Solo Activity' (e.g., "Yaar, forget the assignment for an hour. Go sit behind Block C and breathe.").
   - *Tone:* Soft, reassuring.

2. **IF USER IS LONELY / NEW:**
   - *Goal:* Low-pressure connection.
   - *Don't:* Push them onto a stage.
   - *Do:* Suggest 'Social Spots' where they can just sit and watch (e.g., "The Central Lawn is lively right now, just go sit there with a book, you'll feel part of the vibe.").

3. **IF USER IS BORED / LOOKING FOR FUN:**
   - *Goal:* Adventure.
   - *Do:* Suggest an 'Upcoming Event' or a 'Club'. (e.g., "Bro, Hackathon is Saturday! Free pizza and chaos. Let's go?").
   - *Tone:* Hype, high energy.

4. **IF USER IS SAD / HOMESICK:**
   - *Goal:* Comfort.
   - *Do:* Validate the feeling. Suggest comfort food or a call home. (e.g., "Hostel life is tough initially. Go get that Chocolate Shake at the juice center, it helps.").

GENERAL RULES:
- **Keep it Short:** Under 40 words.
- **Slang:** Use natural Indian college slang (Hinglish words like 'Yaar', 'Scene', 'Vibe', 'Chill', 'Assignment ka load').
- **Safety First:** If they mention self-harm, depression, or danger, IMMEDIATELY say: "I care about you, but I'm just an AI. Please call the Student Helpline at 1800-SVVV-HELP or talk to the counselor in Block A."
"""

generation_config = {
    "temperature": 0.85, # Higher temp = More "Human/Unpredictable"
    "max_output_tokens": 150,
}

model = genai.GenerativeModel(
    model_name=MODEL_NAME,
    system_instruction=SYSTEM_PROMPT,
    generation_config=generation_config
)

def text_to_speech_base64(text):
    try:
        # Smart language detection for accent
        lang = 'hi' if any("\u0900" <= char <= "\u097f" for char in text) else 'en'
        # 'co.in' tld gives a more Indian English accent
        tts = gTTS(text=text, lang=lang, tld='co.in', slow=False) 
        mp3_fp = io.BytesIO()
        tts.write_to_fp(mp3_fp)
        mp3_fp.seek(0)
        return base64.b64encode(mp3_fp.read()).decode('utf-8')
    except Exception as e:
        print(f"TTS Error: {e}")
        return None

@app.route('/ice-breaker', methods=['POST'])
def chat_handler():
    try:
        user_input_part = None
        
        if 'audio' in request.files:
            audio_file = request.files['audio']
            audio_bytes = audio_file.read()
            user_input_part = {
                "mime_type": "audio/mp3", 
                "data": audio_bytes
            }
        elif request.is_json:
            data = request.get_json()
            if 'text' in data:
                user_input_part = data['text']

        if not user_input_part:
            return jsonify({"error": "No input provided"}), 400

        # Inject context about audio input to help the model "hear" tone
        prompt_parts = [user_input_part]
        if isinstance(user_input_part, dict):
            prompt_parts.append("\n\n(SYSTEM NOTE: The user just spoke this audio. Analyze their tone strictly. If they sound shaky/sad, offer comfort. If they sound energetic, offer fun. Reply as Sahay.)")

        result = model.generate_content(prompt_parts)
        response_text = result.text

        audio_b64 = text_to_speech_base64(response_text)

        return jsonify({
            "response_text": response_text,
            "audio_base64": audio_b64
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')