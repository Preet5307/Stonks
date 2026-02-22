# Scoring SOP
# Architecture Layer 1 | B.L.A.S.T.

## Final Score Formula (FIXED — from gemini.md)

```
Final Score (0–10) =
  0.40 × Quant Score
+ 0.30 × Risk Stability Score
+ 0.20 × AI Quality Score
+ 0.10 × Cost Efficiency Score
```

## Component Normalization

All sub-scores are normalized to 0–10 before weighting.

### Quant Score (40%)
- Source: cousin's backend → `annual_returns_pct` + `stability_score`
- Formula: `quant_raw = (annual_returns_pct / 30) * 6 + (stability_score / 10) * 4`
  - Capped at 10. 30% annual return = max 6 points; perfect stability = 4 points
- Returns above 30% treated as 30% (outlier protection)

### Risk Stability Score (30%)
- Source: cousin's backend → `risk_level` + `goal_achievement_probability`
- Formula:
  - risk_level: Low=10, Moderate=6, High=3
  - goal_prob_score = goal_achievement_probability × 10
  - `risk_raw = 0.5 × risk_level_score + 0.5 × goal_prob_score`

### AI Quality Score (20%)
- Source: Groq Llama analysis of fund data
- Groq returns a score (0–10) after evaluating:
  - Sector concentration (overly concentrated = penalty)
  - Fund manager consistency (if data available)
  - Category peer comparison
- If Groq fails: default to 5.0 (neutral) and log the failure

### Cost Efficiency Score (10%)
- Source: mfapi.in or AMFI → `expense_ratio`
- Formula: `cost_score = max(0, 10 - (expense_ratio / 0.1))`
  - 0.1% expense ratio = 10 points; 1% = 0 points
  - Direct funds (lower ER) naturally score higher

## Ranking Rules
1. Compute Final Score for all eligible funds
2. Filter by user profile:
   - Risk tolerance: If user=Conservative, exclude funds with risk_level=High
   - Horizon: If user horizon < 3Y, exclude funds with recommended horizon > 3Y
   - Goal type: Boost ELSS funds by 0.5 points when goal=tax_saving
3. Sort descending by Final Score
4. Return top 10 (or top 5 for dashboard spotlight)
5. Add risk_label, expected_5y_corpus, volatility_tier to each result
