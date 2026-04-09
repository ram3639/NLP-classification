import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

from url_extractor import extract_text_from_url
from pdf_extractor import extract_text_from_pdf
from gemini_service import analyze_text_with_gemini, chat_with_document

# Load env before initializing
load_dotenv()

app = FastAPI(title="Web Classifier API")

# Configure CORS for Vite client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    document_text: str
    question: str

@app.post("/api/process")
async def process_input(
    input_type: str = Form(...),
    text: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """
    Process input based on input_type ('text', 'url', 'file').
    Extracts text and runs it through Gemini analysis.
    """
    try:
        extracted_text = ""
        
        if input_type == 'text':
            if not text:
                raise HTTPException(status_code=400, detail="Text input is required")
            extracted_text = text
            
        elif input_type == 'url':
            if not url:
                raise HTTPException(status_code=400, detail="URL input is required")
            extracted_text = extract_text_from_url(url)
            
        elif input_type == 'file':
            if not file:
                raise HTTPException(status_code=400, detail="File upload is required")
            file_bytes = await file.read()
            extracted_text = extract_text_from_pdf(file_bytes)
            
        else:
            raise HTTPException(status_code=400, detail="Invalid input_type. Must be 'text', 'url', or 'file'")

        if not extracted_text or not extracted_text.strip():
            raise HTTPException(status_code=400, detail="No readable text found in the input")

        # Run with Gemini
        analysis_result = analyze_text_with_gemini(extracted_text)
        
        # Include original text to be used for the follow-up chat
        return {
            "success": True,
            "data": analysis_result,
            "original_text": extracted_text
        }
        
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def ask_document(req: ChatRequest):
    """
    Follow up question about the document.
    """
    try:
        if not req.document_text or not req.question:
             raise HTTPException(status_code=400, detail="document_text and question are required")
             
        answer = chat_with_document(req.document_text, req.question)
        return {"success": True, "answer": answer}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Web Classifier API is running"}
