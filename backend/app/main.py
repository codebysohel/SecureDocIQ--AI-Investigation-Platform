# Ensure you have installed the required libraries first:
# pip install pypdf striprtf

import os
import re
import sqlite3
import hmac
import hashlib
import base64
import json
import time
import secrets
import uuid
from io import BytesIO
from pypdf import PdfReader
from striprtf.striprtf import rtf_to_text
from typing import List, Optional, Dict
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
from chromadb.utils import embedding_functions
from dotenv import load_dotenv
import requests

dotenv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
load_dotenv(dotenv_path)

JWT_SECRET = os.getenv("JWT_SECRET", "9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1")
MODEL_NAME = os.getenv("OPENROUTER_MODEL", "openai/gpt-oss-20b:free")
MAX_FILE_SIZE = 10 * 1024 * 1024

app = FastAPI(title="The Dark Intelligence Secure Command Microservice")

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SQLITE_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "security_audit.db")
conn = sqlite3.connect(SQLITE_PATH, check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    hashed_password TEXT,
    salt TEXT,
    created_at INTEGER
)
""")
cursor.execute("""
CREATE TABLE IF NOT EXISTS anomalies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp INTEGER,
    ip_address TEXT,
    event_type TEXT,
    severity TEXT,
    details TEXT
)
""")
conn.commit()

class RegisterRequest(BaseModel):
    username: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class QueryRequest(BaseModel):
    prompt: str

RATE_LIMIT_STORE: Dict[str, List[float]] = {}

def get_client_ip(request: Optional[Request]) -> str:
    """Safely extracts client host IP address, falling back to 'UNKNOWN' if null."""
    if request and request.client and request.client.host:
        return request.client.host
    return "UNKNOWN"

def check_rate_limit(ip_address: str, limit: int, window: int = 60) -> bool:
    now = time.time()
    if ip_address not in RATE_LIMIT_STORE:
        RATE_LIMIT_STORE[ip_address] = []
    RATE_LIMIT_STORE[ip_address] = [t for t in RATE_LIMIT_STORE[ip_address] if now - t < window]
    if len(RATE_LIMIT_STORE[ip_address]) >= limit:
        return False
    RATE_LIMIT_STORE[ip_address].append(now)
    return True

def hash_password(password: str) -> tuple[str, str]:
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 100000)
    return key.hex(), salt

def verify_password(password: str, hashed: str, salt: str) -> bool:
    key = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 100000)
    return key.hex() == hashed

def generate_session_token(user_id: int, username: str) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": int(time.time()) + 3600
    }
    header_b64 = base64.urlsafe_b64encode(json.dumps(header).encode()).decode().rstrip("=")
    payload_b64 = (
        base64.urlsafe_b64encode(
            json.dumps(payload).encode()
        ).decode().rstrip("=")
    )
    signature = hmac.new(JWT_SECRET.encode(), f"{header_b64}.{payload_b64}".encode(), hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(signature).decode().rstrip("=")
    return f"{header_b64}.{payload_b64}.{sig_b64}"

def verify_session_token(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        
        def pad_b64(s): 
            return s + "=" * (-len(s) % 4)
            
        signature = hmac.new(JWT_SECRET.encode(), f"{header_b64}.{payload_b64}".encode(), hashlib.sha256).digest()
        expected_sig = base64.urlsafe_b64encode(signature).decode().rstrip("=")
        if not hmac.compare_digest(sig_b64, expected_sig):
            return None
        payload = json.loads(base64.urlsafe_b64decode(pad_b64(payload_b64)).decode())
        if payload["exp"] < time.time():
            return None
        return payload
    except Exception as e:
        print("JWT VERIFY ERROR:", e)
        return None

def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header.")
    token = auth_header.split(" ")[1]
    payload = verify_session_token(token)
    if not payload:
        client_ip = get_client_ip(request)
        log_anomaly(client_ip, "AUTH_BREACH_ATTEMPT", "HIGH", "Invalid or expired JWT signature.")
        raise HTTPException(status_code=401, detail="Session expired.")
    return payload

def log_anomaly(ip: str, event_type: str, severity: str, details: str):
    cursor.execute(
        "INSERT INTO anomalies (timestamp, ip_address, event_type, severity, details) VALUES (?, ?, ?, ?, ?)",
        (int(time.time()), ip, event_type, severity, details)
    )
    conn.commit()

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "chroma_db")
os.makedirs(DB_PATH, exist_ok=True)

try:
    emb_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
    chroma_client = chromadb.PersistentClient(path=DB_PATH)
except Exception as e:
    print("CHROMA INITIALIZATION ERROR")
    print(e)
    raise

MOCK_INTELLIGENCE_RECORDS = [
    {
        "id": "CASE-9021",
        "title": "Gotham Harbor Chemical Infiltration",
        "location": "Gotham Harbor, Pier 12",
        "content": "On location at Gotham Harbor, Pier 12, active movements detected. Case Summary: A high-grade chemical transport ship was intercepted by suspected henchmen wearing smiling theater masks. Chemical compound VX-9 was confirmed stolen. Suspects/Vehicles associated: Joker, Harley Quinn.",
        "threat_level": "CRITICAL"
    }
]

def get_user_collection(user_id: int):
    """Dynamically returns an isolated user-specific collection.
    If the collection is completely empty, it populates it with default mock records.
    """
    user_id_str = str(user_id)
    coll_name = f"user_collection_{user_id_str}"
    coll = chroma_client.get_or_create_collection(
        name=coll_name,
        embedding_function=emb_fn
    )
    if coll.count() == 0:
        for record in MOCK_INTELLIGENCE_RECORDS:
            coll.add(
                documents=[record["content"]],
                metadatas=[{
                    "title": record["title"],
                    "location": record["location"],
                    "threat_level": record["threat_level"],
                    "id": record["id"],
                    "filename": "gotham_harbor_mock.txt"
                }],
                ids=[record["id"]]
            )
    return coll

@app.post("/api/auth/register")
def register_user(request: RegisterRequest, req: Request):
    client_ip = get_client_ip(req)
    if not check_rate_limit(client_ip, 5):
        log_anomaly(client_ip, "RATE_LIMIT_EXCEEDED", "MEDIUM", "User registration flooded.")
        raise HTTPException(status_code=429, detail="Rate limit exceeded.")
    username = request.username.strip()
    if not re.match(r"^[a-zA-Z0-9_]{3,20}$", username):
        raise HTTPException(status_code=400, detail="Invalid username format.")
    hashed_pw, salt = hash_password(request.password)
    try:
        cursor.execute(
            "INSERT INTO users (username, hashed_password, salt, created_at) VALUES (?, ?, ?, ?)",
            (username, hashed_pw, salt, int(time.time()))
        )
        conn.commit()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Username is already registered.")
    return {"status": "SUCCESS", "message": "User registered securely."}

@app.post("/api/auth/login")
def login_user(request: LoginRequest, req: Request):
    client_ip = get_client_ip(req)
    if not check_rate_limit(client_ip, 5):
        raise HTTPException(status_code=429, detail="Rate limit exceeded.")
    cursor.execute("SELECT id, hashed_password, salt FROM users WHERE username = ?", (request.username,))
    row = cursor.fetchone()
    if not row or not verify_password(request.password, row[1], row[2]):
        log_anomaly(client_ip, "LOGIN_FAILED", "MEDIUM", f"Failed login: {request.username}")
        raise HTTPException(status_code=401, detail="Invalid credentials.")
    token = generate_session_token(row[0], request.username)
    return {"status": "SUCCESS", "token": token, "username": request.username}

@app.get("/api/analytics")
def get_analytics(user: dict = Depends(get_current_user)):
    try:
        user_collection = get_user_collection(user["user_id"])
        total_vectors = user_collection.count()
    except Exception:
        total_vectors = 0
    return {
        "active_investigations": max(1, total_vectors),
        "indexed_documents": total_vectors,
        "active_threat_level": "SEVERE" if total_vectors > 5 else "NOMINAL",
        "recent_alerts": [
            {"id": 1, "msg": "Intrusion analysis vectors synchronized.", "severity": "LOW"}
        ],
        "threat_hotspots": [
            {"district": "Secure Substation Terminal", "incidents": total_vectors, "risk_score": 10 if total_vectors == 0 else 75}
        ]
    }

@app.post("/api/upload")
async def upload_document(
    file: UploadFile = File(...), 
    classification: str = Form("CONFIDENTIAL"),
    user: dict = Depends(get_current_user),
    req: Request = None
):
    client_ip = get_client_ip(req)
    if not check_rate_limit(client_ip, 10):
        raise HTTPException(status_code=429, detail="Rate limit exceeded.")
    try:
        content_bytes = await file.read()

        if len(content_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail=f"File too large. Max size is {MAX_FILE_SIZE / (1024 * 1024)}MB."
            )

        allowed_extensions = {".txt", ".md", ".pdf", ".rtf"}
        file_extension = os.path.splitext(file.filename)[1].lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type: {file_extension}. Allowed types are: {', '.join(allowed_extensions)}"
            )
        
        text = ""
        if file_extension in (".txt", ".md"):
            text = content_bytes.decode("utf-8", errors="ignore")
        elif file_extension == ".pdf":
            try:
                pdf = PdfReader(BytesIO(content_bytes))
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(e)}")
        elif file_extension == ".rtf":
            try:
                rtf_data = content_bytes.decode("utf-8", errors="ignore")
                text = rtf_to_text(rtf_data)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to read RTF file: {str(e)}")
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {file_extension}")
        
        # Strip and normalize multiple spacing issues to improve formatting
        text = re.sub(r"\s+", " ", text).strip()

        print("\n" + "=" * 80)
        print("FILE NAME:", file.filename)
        print("FILE TYPE:", file_extension)
        print("TEXT LENGTH:", len(text))
        print("FIRST 1000 CHARACTERS:")
        print(text[:1000])
        print("=" * 80 + "\n")

        if not text.strip():
            raise HTTPException(status_code=400, detail="Uploaded file is empty or contains no readable text.")

        title_match = re.search(r"(?:SUBJECT|TITLE|INCIDENT TYPE|CASE FILE ID):\s*(.*)", text, re.IGNORECASE)
        location_match = re.search(r"(?:LOCATION|TARGET ENTITY):\s*(.*)", text, re.IGNORECASE)
        title = title_match.group(1).strip() if title_match else f"Ingested Dossier: {file.filename}"
        location = location_match.group(1).strip() if location_match else "GRID_NODE_UNKNOWN"
        threat_level = "CRITICAL" if "secret" in text.lower() or "critical" in text.lower() else "ELEVATED"

        chunk_size = 500
        overlap = 100
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunks.append(text[start:end])
            start += (chunk_size - overlap)

        user_collection = get_user_collection(user["user_id"])

        try:
            user_collection.delete(
                where={
                    "filename": file.filename
                }
            )
            print("Old file vectors deleted successfully.")
        except Exception as e:
            print("DELETE ERROR:", e)

        print("=" * 80)
        print("TOTAL CHUNKS CREATED:", len(chunks))
        print("=" * 80)

        for idx, chunk in enumerate(chunks):
            chunk_id = str(uuid.uuid4())
            user_collection.add(
                documents=[chunk],
                metadatas=[{
                    "title": title,
                    "location": location,
                    "threat_level": threat_level,
                    "id": chunk_id,
                    "filename": file.filename,
                    "chunk_idx": idx 
                }],
                ids=[chunk_id]
            )
            print(f"Stored chunk {idx+1}: {chunk_id}")
            print(f"""
Chunk {idx}
Characters: {len(chunk)}
Preview: {chunk[:200]}
""")
        
        print("=" * 80)
        print("VERIFYING CHROMA STORAGE")
        stored_chunks_for_file = user_collection.get(
            where={
                "filename": file.filename
            },
            include=["documents", "metadatas"]
        )
        print("Stored IDs:", stored_chunks_for_file.get("ids", []))
        print("Stored Metadata Sample:", stored_chunks_for_file.get("metadatas", [])[:2])
        print("Stored Documents count:", len(stored_chunks_for_file.get("documents", [])))
        print("Total documents in this user collection:", user_collection.count())
        print("=" * 80)

        return {
            "status": "SUCCESSFULLY_INDEXED",
            "filename": file.filename,
            "file_size_kb": round(len(content_bytes) / 1024.0, 2),
            "chunks_generated": len(chunks),
            "classification": classification,
            "indexing_node": "CHROMA_VECTOR_DB_01"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to index: {str(e)}")

@app.post("/api/query")
def submit_query(request: QueryRequest, user: dict = Depends(get_current_user), req: Request = None):
    client_ip = get_client_ip(req)
    if not check_rate_limit(client_ip, 15):
        raise HTTPException(status_code=429, detail="Rate limit exceeded.")
    try:
        user_id_str = str(user["user_id"])
        user_collection = get_user_collection(user["user_id"])
        
        print("="*80)
        print("COLLECTION COUNT FOR USER:", user_collection.count())
        print("USER ID:", user_id_str)
        print("QUERY PROMPT:", request.prompt)
        print("="*80)

        results = user_collection.query(
            query_texts=[request.prompt],
            n_results=8,
            include=["documents", "metadatas", "distances"]
        )
        
        print("=" * 80)
        print("RAW CHROMA RESPONSE:")
        sanitized_results = {k: v for k, v in results.items() if k != "documents"}
        print(sanitized_results)
        if results.get("documents"):
            print(f"  Documents (first 200 chars of each): {[doc[:200] for doc in results['documents'][0]]}")
        print("=" * 80)

        retrieved_documents = results.get("documents", [[]])[0] or []
        retrieved_metadatas = results.get("metadatas", [[]])[0] or []
        retrieved_distances = results.get("distances", [[]])[0] or []

        print("RETRIEVED METADATA:")
        for meta in retrieved_metadatas:
            print(meta)

        print("=" * 80)
        print("QUERY:", request.prompt)
        if retrieved_documents:
            print("RESULTS FOUND (chunks):", len(retrieved_documents))
        else:
            print("RESULTS FOUND (chunks): 0")
        for i, doc in enumerate(retrieved_documents):
            print(f"\nDOCUMENT {i+1} (First 500 chars):")
            print(doc[:500])
        print("=" * 80)

        if (
            not retrieved_documents
            or len(retrieved_documents) == 0
            or all(not d or not d.strip() for d in retrieved_documents)
        ):
            return {
                "user_query": request.prompt,
                "rag_response": "The uploaded documents do not contain enough information.",
                "retrieved_evidence": [],
                "confidence_score": 0.0
            }

        context_block = ""
        for i, (doc, meta) in enumerate(zip(retrieved_documents, retrieved_metadatas)):
            context_block += f"""

DOCUMENT {i+1}

Title:
{meta.get("title", "Unknown Title")}

Location:
{meta.get("location", "Unknown Location")}

Threat:
{meta.get("threat_level", "Unknown Level")}

Content:
{doc}

"""

        openrouter_key = os.getenv("OPENROUTER_API_KEY")
        if openrouter_key and openrouter_key != "your_actual_openrouter_api_key_here":
            try:
                headers = {
                    "Authorization": f"Bearer {openrouter_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:3000",
                    "X-Title": "The Dark Intelligence Command"
                }
                
                payload = {
                    "model": MODEL_NAME,
                    "temperature": 0.2,
                    "top_p": 0.9,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are an expert Retrieval-Augmented Generation assistant.\n\n"
                                "You MUST answer ONLY from the retrieved context.\n\n"
                                "Never invent facts.\n\n"
                                "Never use outside knowledge.\n\n"
                                "If the answer cannot be found,\n"
                                "say:\n\n"
                                "\"The uploaded documents do not contain enough information.\"\n\n"
                                "When multiple chunks discuss the same topic:\n\n"
                                "• merge them\n"
                                "• remove repetition\n"
                                "• produce one coherent explanation\n\n"
                                "When the user asks for:\n\n"
                                "Summary\n"
                                "Explanation\n"
                                "Comparison\n"
                                "Timeline\n"
                                "People\n"
                                "Locations\n"
                                "Dates\n"
                                "Tables\n\n"
                                "Generate the requested format.\n\n"
                                "Do not copy the context.\n\n"
                                "Instead synthesize it.\n\n"
                                "Use Markdown.\n\n"
                                "Bold important names.\n\n"
                                "Keep the response concise but complete."
                            )
                        },
                        {
                            "role": "user",
                            "content": f"""
### Retrieved Context

{context_block}

---

User Question:

{request.prompt}

Answer ONLY using the retrieved context.

If the answer is partially available,
state what is known and clearly mention what information is missing.

Do not fabricate missing information.

Cite the relevant document number whenever possible
(for example: Document 2).
"""
                        }
                    ]
                }
                
                response = requests.post(
                    url="https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=60
                )
                
                if response.status_code == 200:
                    response_json = response.json()
                    
                    # Added tracing block for print diagnostic telemetry
                    print("=" * 80)
                    print("OPENROUTER STATUS:", response.status_code)
                    print(json.dumps(response_json, indent=2)[:3000])
                    print("=" * 80)
                    
                    if "choices" not in response_json or not response_json["choices"]:
                        raise HTTPException(
                            status_code=500,
                            detail="OpenRouter returned an invalid or empty response structure."
                        )
                    response_msg = response_json['choices'][0]['message']['content']
                else:
                    fallback_msg = f"• **FALLBACK DETECTED** (OpenRouter API Error: {response.status_code})\n"
                    fallback_msg += "• Downstream LLM not available. Providing raw retrieved evidence for analysis:\n"
                    for i, doc in enumerate(retrieved_documents[:3]):
                        fallback_msg += f"  • Document Segment {i+1}: {doc.strip()[:200]}...\n"
                    
                    print("OPENROUTER STATUS:", response.status_code)
                    print("OPENROUTER RESPONSE:", response.text)
                    
                    response_msg = fallback_msg
            
            except requests.exceptions.Timeout:
                response_msg = "• **TIMEOUT ERROR**: The downstream inference engine failed to respond within 60 seconds."
            except requests.exceptions.RequestException as e:
                response_msg = f"• **NETWORK ERROR**: Downstream interface request failed: {str(e)}"
            except Exception as e:
                response_msg = f"• **UNEXPECTED ERROR**: {str(e)}"
        else:
            primary_meta = retrieved_metadatas[0] if len(retrieved_metadatas) > 0 else {}
            response_msg = f"• **COGNITIVE DECRYPTION COMPLETE** (Local mode - OPENROUTER_API_KEY not set)\n"
            response_msg += f"• **Target Dossier:** {primary_meta.get('title', 'Unknown Case')}\n"
            for idx, doc in enumerate(retrieved_documents):
                response_msg += f"• **Evidence Segment {idx+1}:** {doc.strip()}\n"

        formatted_evidence = []
        for i in range(len(retrieved_documents)):
            doc_text = retrieved_documents[i]
            meta = retrieved_metadatas[i] if i < len(retrieved_metadatas) else {}
            distance = retrieved_distances[i] if i < len(retrieved_distances) else None
            
            similarity = None
            if distance is not None:
                similarity = round(1 / (1 + distance), 4) 
            
            formatted_evidence.append({
                "id": meta.get("id", f"NODE-{i}"),
                "title": meta.get("title", "Security Incident"),
                "location": meta.get("location", "GRID_A"),
                "entities": [],
                "content": doc_text,
                "threat_level": meta.get("threat_level", "ELEVATED"),
                "similarity_score": similarity
            })

        if retrieved_distances:
            similarities = [1 / (1 + d) for d in retrieved_distances]
            confidence = round(sum(similarities) / len(similarities), 2)
        else:
            confidence = 0.0

        return {
            "user_query": request.prompt,
            "rag_response": response_msg,
            "retrieved_evidence": formatted_evidence,
            "confidence_score": confidence
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query processor anomaly: {str(e)}")

@app.get("/api/monitoring/anomalies")
def get_anomalies(user: dict = Depends(get_current_user)):
    cursor.execute("SELECT timestamp, ip_address, event_type, severity, details FROM anomalies ORDER BY timestamp DESC LIMIT 50")
    rows = cursor.fetchall()
    return [{"timestamp": r[0], "ip_address": r[1], "event_type": r[2], "severity": r[3], "details": r[4]} for r in rows]