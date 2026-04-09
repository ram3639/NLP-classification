import requests
from bs4 import BeautifulSoup

def extract_text_from_url(url: str) -> str:
    """Fetches text from a given URL using requests and beautifulsoup4."""
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.extract()

        # Get text
        text = soup.get_text(separator=' ', strip=True)
        return text
    except Exception as e:
        raise Exception(f"Failed to extract text from URL: {str(e)}")
