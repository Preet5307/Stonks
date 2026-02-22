"""
Phase 2: Link Verification — Groq API
B.L.A.S.T. System | tools/verify_groq_connection.py

Run: python tools/verify_groq_connection.py
PASS: Prints model name and a short test response
"""

import os
import sys
from pathlib import Path

# Load .env manually (no python-dotenv needed)
env_path = Path(__file__).parent.parent / ".env"
for line in env_path.read_text().splitlines():
    if "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())

try:
    from groq import Groq
except ImportError:
    print("❌ groq package not installed. Run: pip install groq")
    sys.exit(1)

def verify():
    api_key = os.environ.get("GROQ_API_KEY")
    model   = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

    if not api_key:
        print("❌ GROQ_API_KEY not found in .env")
        sys.exit(1)

    print(f"🔗 Testing Groq API with model: {model} ...")
    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user",   "content": "Say 'Groq connected successfully' and nothing else."}
        ],
        max_tokens=20,
        temperature=0
    )
    reply = response.choices[0].message.content.strip()
    print(f"✅ Groq connected | Model: {model}")
    print(f"   Response: {reply}")

if __name__ == "__main__":
    verify()
