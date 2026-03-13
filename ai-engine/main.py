from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import random
from typing import List

app = FastAPI(title="ShieldGig AI Engine", version="1.0.0")

# --- DATA MODELS ---
class RiskRequest(BaseModel):
    city: str
    latitude: float
    longitude: float
    platform: str

class RiskResponse(BaseModel):
    risk_score: int
    risk_category: str
    recommended_premium: int

class ClaimRequest(BaseModel):
    worker_id: str
    city: str
    claim_amount: float
    recent_claims_count: int

class FraudResponse(BaseModel):
    is_fraud: bool
    fraud_probability: float
    flag_reason: str = None

# --- DUMMY AI LOGIC ---
@app.post("/predict-risk", response_model=RiskResponse)
def predict_risk(request: RiskRequest):
    """
    Simulates an AI model calculating environmental risk for a gig worker.
    In a real system, this would use Scikit-learn to analyze weather data.
    """
    # Simulate risk calculation based on city
    high_risk_cities = ["Mumbai", "Chennai", "Delhi"]
    base_risk = random.randint(10, 30)
    
    if request.city in high_risk_cities:
        base_risk += random.randint(30, 60)
    
    # Cap risk score at 100
    risk_score = min(base_risk, 100)
    
    # Determine category & premium
    if risk_score <= 30:
        category = "Low Risk"
        premium = 20
    elif risk_score <= 60:
        category = "Medium Risk"
        premium = 40
    else:
        category = "High Risk"
        premium = 60
        
    return RiskResponse(
        risk_score=risk_score,
        risk_category=category,
        recommended_premium=premium
    )

@app.post("/detect-fraud", response_model=FraudResponse)
def detect_fraud(request: ClaimRequest):
    """
    Simulates a fraud detection Isolation Forest model.
    Flags unrealistic claims based on frequency and location matching.
    """
    fraud_prob = random.uniform(0.01, 0.20) # base tiny probability
    is_fraud = False
    reason = None
    
    # Simple rule-based anomaly simulation
    if request.recent_claims_count >= 3:
        fraud_prob += 0.60
        is_fraud = True
        reason = "Unusual claim frequency"
        
    if request.claim_amount > 5000:
        fraud_prob += 0.40
        is_fraud = True
        reason = "Claim amount exceeds maximum possible threshold"
        
    # Cap prob at 1.0
    fraud_prob = min(fraud_prob, 1.0)
    
    return FraudResponse(
        is_fraud=is_fraud,
        fraud_probability=fraud_prob,
        flag_reason=reason
    )

@app.get("/health")
def health_check():
    return {"status": "healthy"}
