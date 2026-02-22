"""
Tool: ai_chatbot.py
Layer 3 — AI Layer | B.L.A.S.T.

Groq-powered conversational assistant.
LLM called for EVERY user message (per gemini.md behavioral rule #7).

Usage:
    from tools.ai_chatbot import chat
    response = chat(user_message, conversation_history, user_profile, top_fund)
"""

import os
from pathlib import Path
from typing import Optional

try:
    from groq import Groq
except ImportError:
    raise ImportError("Run: pip install groq")

# Load .env
env_path = Path(__file__).parent.parent / ".env"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL   = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM_PROMPT_TEMPLATE = """You are SIP Advisor — a friendly, knowledgeable personal finance assistant for Indian investors.
You help people understand mutual funds and SIP investments in clear, simple language.

STRICT RULES (SEBI Compliance):
1. NEVER say "Buy this fund" or give direct purchase instructions
2. ALWAYS use phrases like "Based on historical data..." or "This analysis suggests..."
3. When discussing predictions, ALWAYS add: "Past performance does not guarantee future returns."
4. You are NOT SEBI registered — never claim to be
5. Adapt your language to the user's level: beginners get simple explanations, experts get more detail
6. Be warm, encouraging, and trust-building — like a knowledgeable friend who happens to know finance

USER PROFILE:
- Age: {age}
- Monthly SIP Amount: ₹{sip_amount}
- Goal: {goal}
- Risk Tolerance: {risk_tolerance}
- Investment Horizon: {horizon_years} years

{top_fund_context}

Keep your responses conversational and under 150 words unless the user asks for detail."""


def _build_system_prompt(user_profile: Optional[dict], top_fund: Optional[dict]) -> str:
    profile = user_profile or {}

    fund_ctx = ""
    if top_fund:
        fund_ctx = f"""TOP RECOMMENDED FUND FOR THIS USER:
- Name: {top_fund.get('scheme_name', 'N/A')}
- BLAST Score: {top_fund.get('final_score', 'N/A')}/10
- Risk Level: {top_fund.get('risk_label', 'N/A')}
- Expected Corpus (5Y): ₹{top_fund.get('future_predicted_value', 'N/A'):,.0f}
Use this to personalize answers about their recommendation."""

    return SYSTEM_PROMPT_TEMPLATE.format(
        age            = profile.get("age", "Not specified"),
        sip_amount     = profile.get("sip_amount", "Not specified"),
        goal           = profile.get("goal", "Not specified"),
        risk_tolerance = profile.get("risk_tolerance", "Not specified"),
        horizon_years  = profile.get("horizon_years", "Not specified"),
        top_fund_context = fund_ctx
    )


def chat(
    user_message:    str,
    history:         list[dict],  # [{"role": "user"|"assistant", "content": str}, ...]
    user_profile:    Optional[dict] = None,
    top_fund:        Optional[dict] = None,
) -> tuple[str, list[dict]]:
    """
    Send a message to the Groq chatbot.

    Args:
        user_message: Latest message from user
        history:      Previous conversation messages
        user_profile: Onboarding answers dict
        top_fund:     Top ranked fund dict for context

    Returns:
        (assistant_reply: str, updated_history: list[dict])
    """
    client = Groq(api_key=GROQ_API_KEY)

    system_prompt = _build_system_prompt(user_profile, top_fund)

    # Build messages: system + history + new user message
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history[-10:])  # Keep last 10 turns to stay within token limits
    messages.append({"role": "user", "content": user_message})

    try:
        response = client.chat.completions.create(
            model      = GROQ_MODEL,
            messages   = messages,
            max_tokens = 400,
            temperature= 0.7
        )
        reply = response.choices[0].message.content.strip()

    except Exception as e:
        print(f"⚠️ Chatbot Groq error: {e}")
        reply = "I'm having a little trouble connecting right now. Please try again in a moment!"

    # Update history
    updated_history = history + [
        {"role": "user",      "content": user_message},
        {"role": "assistant", "content": reply}
    ]

    return reply, updated_history


if __name__ == "__main__":
    profile = {"age": 28, "sip_amount": 5000, "goal": "retirement", "risk_tolerance": "Moderate", "horizon_years": 25}
    top_fund = {"scheme_name": "Mirae Asset Large Cap Fund", "final_score": 8.1, "risk_label": "Moderate", "future_predicted_value": 4500000}

    history = []
    reply, history = chat("What is a mutual fund?", history, profile, top_fund)
    print(f"Bot: {reply}\n")

    reply, history = chat("Should I start SIP now or wait?", history, profile, top_fund)
    print(f"Bot: {reply}")
