#!/usr/bin/env python3
"""
Test script to verify Supabase Edge Function `classify-product` is reachable.

Usage:
  python scripts/test_classify.py

This script loads env vars from `.env.local` or `.env`, then sends a simple
POST to the function and prints status + response body.
"""
import os
import sys
import json
from dotenv import load_dotenv
import requests

# Load environment file (prefer .env.local)
env_files = [".env.local", ".env"]
loaded = False
for f in env_files:
    if os.path.exists(f):
        load_dotenv(f)
        print(f"Loaded environment from {f}")
        loaded = True
        break
if not loaded:
    print("No .env.local or .env file found in the project root; continuing and relying on process env vars if present.")

VITE_SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
VITE_SUPABASE_PUBLISHABLE_KEY = os.getenv("VITE_SUPABASE_PUBLISHABLE_KEY") or os.getenv("VITE_SUPABASE_ANON_KEY")

if not VITE_SUPABASE_URL:
    print("Error: VITE_SUPABASE_URL not set in environment. Set it in .env.local or .env and try again.")
    sys.exit(1)

url = f"{VITE_SUPABASE_URL.rstrip('/')}/functions/v1/classify-product"
headers = {
    "Content-Type": "application/json",
}
if VITE_SUPABASE_PUBLISHABLE_KEY:
    headers["apikey"] = VITE_SUPABASE_PUBLISHABLE_KEY
    headers["Authorization"] = f"Bearer {VITE_SUPABASE_PUBLISHABLE_KEY}"

payload = {
    "productName": "Test Headphones",
    "productDescription": "A pair of wireless bluetooth headphones with noise cancelling"
}

print(f"Sending POST to {url}")
try:
    resp = requests.post(url, headers=headers, json=payload, timeout=15)
    print(f"Status: {resp.status_code}")
    print("Response:")
    try:
        print(json.dumps(resp.json(), indent=2))
    except Exception:
        print(resp.text)
except requests.exceptions.RequestException as e:
    print("Request failed:", e)
    sys.exit(2)
