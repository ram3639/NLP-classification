import os
import json
import google.generativeai as genai

def analyze_text_with_gemini(text: str) -> dict:
    """Uses Gemini to identify multiple articles, summarize, extract entities, and do sentiment analysis individually."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise Exception("GEMINI_API_KEY environment variable is not set")
    
    genai.configure(api_key=api_key)
    
    # We use gemini-2.5-flash
    model = genai.GenerativeModel('gemini-2.5-flash-lite', generation_config={"response_mime_type": "application/json"})
    
    prompt = f"""
You are an expert NLP analyst. The following text may contain ONE OR MORE distinct news articles, sections, or topics. 
Analyze the text and separate it into its distinct articles/topics. For EACH distinct article/topic, provide its category, summary, entities, and sentiment.

The text:
'''
{text[:20000]}
'''

Return ONLY a valid JSON object with the following schema:
{{
  "articles": [
    {{
      "id": "String, a simple unique slug based on the title (e.g. 'article-finance-q1')",
      "title": "String, a short cohesive headline for this section",
      "category": "String, single best field/category (e.g., Finance, Tech, Sports, etc.)",
      "summary": "String, concise 2-3 sentence TL;DR of this specific article/section.",
      "entities": [
          "String (Names of Mentioned Companies, People, specific Locations, Dates, etc. within this section)"
      ],
      "sentiment": "String, exactly one of 'Positive', 'Negative', or 'Neutral'"
    }}
  ]
}}
    """
    
    response = model.generate_content(prompt)
    try:
        data = json.loads(response.text)
        if "articles" not in data:
            # Fallback if the LLM didn't respect outer key
            return {"articles": [data]}
        return data
    except json.JSONDecodeError:
        raise Exception("Failed to parse the JSON response from Gemini API.")

def chat_with_document(text: str, question: str) -> str:
    """Allows 'Ask the Document' follow up question explaining terms and linking context."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise Exception("GEMINI_API_KEY environment variable is not set")
        
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-2.5-flash')
    
    prompt = f"""
You are a highly helpful and educational assistant. Using the following document context, answer the user's question. 

Important instructions:
1. If the user asks for the meaning of a word or phrase, explain it clearly like a dictionary or teacher.
2. Quote or refer to related content directly from the document text to ground your answer.

Document Context:
'''
{text[:30000]}
'''

User's Question: {question}

Answer clearly, thoughtfully, and concisely based on the context provided.
"""
    response = model.generate_content(prompt)
    return response.text
