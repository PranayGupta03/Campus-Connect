import google.generativeai as genai
import os

os.environ["GOOGLE_API_KEY"] = "AIzaSyC56RTrOE9XYRZIXjlaI8C8JTlIL7odJ84"
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])

try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(m.name)
except Exception as e:
    print(f"Error listing models: {e}")
