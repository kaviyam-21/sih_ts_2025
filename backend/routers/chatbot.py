from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import json
import random

router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    suggestions: Optional[List[str]] = None

# Simple knowledge base for the chatbot
KNOWLEDGE_BASE = {
    "submissions": {
        "keywords": ["submit", "submission", "upload", "certificate", "achievement"],
        "responses": [
            "You can submit your achievements and certificates through the Submissions page. Make sure to include proper documentation and descriptions.",
            "To submit a new achievement, go to the Submissions tab and fill out the form with your project details and upload supporting documents.",
            "The submission process requires you to provide a title, description, and supporting files. Faculty will review and verify your submissions."
        ]
    },
    "mentorship": {
        "keywords": ["mentor", "mentorship", "guidance", "help", "advice"],
        "responses": [
            "You can find mentors through the Mentorship page. The system will match you with faculty based on your project topics and their expertise.",
            "To request mentorship, go to the Mentorship tab, enter your project details, and browse recommended mentors based on skill matching.",
            "Faculty mentors can help guide your projects and provide expert advice in their areas of specialization."
        ]
    },
    "events": {
        "keywords": ["event", "hackathon", "workshop", "competition", "activity"],
        "responses": [
            "You can discover and participate in various events through the Event Discovery page. These include hackathons, workshops, and competitions.",
            "The Event Discovery tab shows all available events with details about dates, requirements, and how to participate.",
            "Events are a great way to showcase your skills and earn certificates that can be submitted for verification."
        ]
    },
    "portfolio": {
        "keywords": ["portfolio", "profile", "resume", "cv", "skills"],
        "responses": [
            "Your portfolio showcases all your verified achievements and skills. You can view and manage it through the Portfolio page.",
            "The Portfolio tab displays your verified submissions, certificates, and achievements in an organized format.",
            "Your portfolio is automatically updated when faculty approve your submissions and achievements."
        ]
    },
    "general": {
        "keywords": ["hello", "hi", "help", "how", "what", "where", "when"],
        "responses": [
            "Hello! I'm here to help you navigate the Skillfolio platform. You can ask me about submissions, mentorship, events, or your portfolio.",
            "Hi there! I can assist you with questions about the platform features, how to submit achievements, find mentors, or discover events.",
            "Welcome to Skillfolio! I'm your virtual assistant. Feel free to ask me about any platform features or how to get started."
        ]
    }
}

def get_chatbot_response(message: str) -> ChatResponse:
    """Generate a response based on the user's message."""
    message_lower = message.lower()
    
    # Find the best matching category
    best_match = None
    max_matches = 0
    
    for category, data in KNOWLEDGE_BASE.items():
        matches = sum(1 for keyword in data["keywords"] if keyword in message_lower)
        if matches > max_matches:
            max_matches = matches
            best_match = category
    
    # Get response from the best matching category
    if best_match and max_matches > 0:
        responses = KNOWLEDGE_BASE[best_match]["responses"]
        response = random.choice(responses)
    else:
        # Default response for unmatched queries
        response = "I understand you're looking for help. Could you be more specific about what you need assistance with? I can help with submissions, mentorship, events, or portfolio-related questions."
    
    # Generate suggestions based on the response
    suggestions = [
        "How do I submit a certificate?",
        "How to find a mentor?",
        "What events are available?",
        "How to view my portfolio?"
    ]
    
    return ChatResponse(response=response, suggestions=suggestions)

@router.get("/")
async def get_chatbot():
    """Get chatbot welcome message."""
    return {"message": "Skillfolio Chatbot is ready to help!"}

@router.post("/chat", response_model=ChatResponse)
async def chat_with_bot(chat_message: ChatMessage):
    """Chat with the bot."""
    try:
        response = get_chatbot_response(chat_message.message)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat message: {str(e)}")

@router.get("/suggestions")
async def get_suggestions():
    """Get common question suggestions."""
    return {
        "suggestions": [
            "How do I submit my achievements?",
            "How to find a mentor for my project?",
            "What events can I participate in?",
            "How to view my verified certificates?",
            "How does the mentorship matching work?",
            "What types of achievements can I submit?"
        ]
    }