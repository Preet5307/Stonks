// API client for SIP Analyzer Backend
// All calls go through Vite proxy → FastAPI at localhost:8000

import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const getTopFunds = (userProfile) =>
    api.post('/funds/top10', userProfile).then(r => r.data)

export const simulateFund = (schemeCode, { sipAmount, horizonYears, goalAmount }) =>
    api.get(`/funds/${schemeCode}/simulate`, {
        params: { sip_amount: sipAmount, horizon_years: horizonYears, goal_amount: goalAmount }
    }).then(r => r.data)

export const sendChat = (message, history, userProfile, topFund) =>
    api.post('/chat', {
        message,
        history,
        user_profile: userProfile,
        top_fund: topFund
    }).then(r => r.data)
