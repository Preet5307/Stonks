"""
tools/cousin_filter.py  ← COUSIN PLUGS HIS FILTERING CODE HERE
Layer 3 — Fund Pool Provider | B.L.A.S.T.

HOW TO INTEGRATE COUSIN'S CODE:
  1. Replace the body of `_cousin_get_funds()` with his filtering logic.
  2. Ensure it returns a list of dicts matching the schema below.
  3. No other file needs to change.

Expected output schema per fund dict:
  {
      "scheme_code": str,
      "scheme_name": str,
      "amc":         str,
      "category":    str,
      "nav":         float,
      "nav_date":    str,   # "DD-MMM-YYYY"
  }
"""

from tools.fetch_fund_list import get_fund_list

# ---------------------------------------------------------------------------
# Goal → preferred fund categories (same map as before, kept here for clarity)
# ---------------------------------------------------------------------------
GOAL_CATEGORY_MAP = {
    "wealth":     ["Large Cap", "Mid Cap", "Flexi Cap", "Multi Cap", "Large & Mid Cap",
                   "Aggressive Hybrid", "Value", "Focused"],
    "retirement": ["Large Cap", "Flexi Cap", "Multi Cap", "Balanced",
                   "Aggressive Hybrid", "Large & Mid Cap"],
    "house":      ["Large Cap", "Balanced", "Aggressive Hybrid", "Large & Mid Cap", "Flexi Cap"],
    "education":  ["Large Cap", "Large & Mid Cap", "Flexi Cap", "Balanced", "Aggressive Hybrid"],
    "tax_saving": ["ELSS"],
}

POOL_SIZE = 50   # Number of funds to pass to the scoring engine


# ---------------------------------------------------------------------------
# ← COUSIN: Replace THIS function with your filtering/ML code
# ---------------------------------------------------------------------------
def _cousin_get_funds(user_profile: dict, pool_size: int) -> list[dict]:
    """
    PLACEHOLDER — selects `pool_size` high-quality Direct equity funds from
    the AMFI cache, filtered by the user's goal, sorted stably by scheme_code.

    COUSIN: Replace this with your backend. Accept `user_profile` dict and
    return up to `pool_size` fund dicts matching the schema in this file's docstring.
    """
    all_funds   = get_fund_list()
    user_goal   = user_profile.get("goal", "wealth").lower()
    preferred   = GOAL_CATEGORY_MAP.get(user_goal, GOAL_CATEGORY_MAP["wealth"])

    eligible = [
        f for f in all_funds
        if "direct" in f.get("scheme_name", "").lower()
        and any(kw.lower() in f.get("category", "").lower() for kw in preferred)
    ]

    # Stable sort — same criteria → same pool every run
    eligible_sorted = sorted(eligible, key=lambda f: f.get("scheme_code", ""))
    return eligible_sorted[:pool_size]


# ---------------------------------------------------------------------------
# PUBLIC INTERFACE — do not modify
# ---------------------------------------------------------------------------
def get_fund_pool(user_profile: dict) -> list[dict]:
    """
    Returns up to POOL_SIZE fund dicts for scoring.
    Calls cousin's code (or placeholder). Always returns a list.
    """
    try:
        funds = _cousin_get_funds(user_profile, POOL_SIZE)
        print(f"   📥 cousin_filter: {len(funds)} funds in pool for goal='{user_profile.get('goal','?')}'")
        return funds
    except Exception as e:
        print(f"   ⚠️ cousin_filter failed: {e} — returning empty pool")
        return []
