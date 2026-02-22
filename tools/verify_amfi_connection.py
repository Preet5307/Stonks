"""
Phase 2: Link Verification — AMFI + mfapi.in
B.L.A.S.T. System | tools/verify_amfi_connection.py

Run: python tools/verify_amfi_connection.py
PASS: Prints 3 fund records from AMFI + NAV history for 1 sample fund
"""

import os
import sys
import requests
from pathlib import Path

AMFI_URL  = "https://www.amfiindia.com/spages/NAVAll.txt"
MFAPI_URL = "https://api.mfapi.in/mf"
SAMPLE_SCHEME_CODE = "120503"  # Mirae Asset Large Cap Fund — Direct

def verify_amfi():
    print("🔗 Testing AMFI NAV file ...")
    try:
        resp = requests.get(AMFI_URL, timeout=10)
        resp.raise_for_status()
        lines = [l for l in resp.text.splitlines() if ";" in l][:5]
        print(f"✅ AMFI connected | Total data lines fetched: {len(resp.text.splitlines())}")
        print("   Sample records:")
        for l in lines[:3]:
            print(f"   {l}")
    except Exception as e:
        print(f"❌ AMFI connection failed: {e}")
        sys.exit(1)

def verify_mfapi():
    print(f"\n🔗 Testing mfapi.in (scheme: {SAMPLE_SCHEME_CODE}) ...")
    try:
        resp = requests.get(f"{MFAPI_URL}/{SAMPLE_SCHEME_CODE}", timeout=10)
        resp.raise_for_status()
        data = resp.json()
        status = data.get("status")
        nav_records = data.get("data", [])
        print(f"✅ mfapi.in connected | Status: {status} | NAV records: {len(nav_records)}")
        print("   Latest 3 NAV records:")
        for r in nav_records[:3]:
            print(f"   {r}")
    except Exception as e:
        print(f"❌ mfapi.in connection failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    verify_amfi()
    verify_mfapi()
    print("\n✅ All data source connections verified successfully!")
