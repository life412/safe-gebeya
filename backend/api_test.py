import urllib.request
import urllib.error
import json
import random
import string
import time
import hmac
import hashlib
import os

BASE_URL = "http://localhost:8080/api"
STARPAY_SECRET = os.getenv("STARPAY_WEBHOOK_SECRET", "dummy_secret")

def random_phone():
    return "+2519" + "".join(random.choices(string.digits, k=8))

def request(method, path, data=None, token=None, headers=None):
    url = BASE_URL + path
    req_headers = {"Content-Type": "application/json"}
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    if headers:
        req_headers.update(headers)
        
    encoded_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=encoded_data, headers=req_headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:
            return e.code, json.loads(body)
        except:
            return e.code, {"error": body}
    except Exception as e:
        return 500, {"error": str(e)}

def run_tests():
    print("--- SAFE-GEBEYA API AUTOMATED TEST ---")
    
    # 1. Register Seller
    seller_phone = random_phone()
    print(f"\n1. Registering Seller ({seller_phone})...")
    status, res = request("POST", "/register", {"phone": seller_phone, "password": "password123", "role": "SELLER"})
    print(f"Status: {status} | Response: {res}")
    assert status == 201, "Seller registration failed"
    seller_id = res.get("user_id")
    
    # 2. Login Seller
    print("\n2. Logging in Seller...")
    status, res = request("POST", "/login", {"phone": seller_phone, "password": "password123"})
    print(f"Status: {status} | Response: {res}")
    assert status == 200, "Seller login failed"
    seller_token = res.get("token")
    
    # 3. Submit KYC (Seller)
    print("\n3. Submitting KYC for Seller...")
    kyc_payload = {
        "bank_account_name": "Test Seller",
        "bank_account_number": "100012345678",
        "bank_code": "CBE",
        "document_url": "https://example.com/id.jpg"
    }
    status, res = request("POST", "/seller/kyc", kyc_payload, seller_token)
    print(f"Status: {status} | Response: {res}")
    assert status == 200, "KYC submission failed"
    
    # 4. Create Product
    print("\n4. Creating Product...")
    product_payload = {
        "name": "Test Laptop",
        "category": "Electronics",
        "price": 50000.0,
        "description": "A very nice test laptop.",
        "specifications": {"brand": "Dell", "ram": "16GB"},
        "image_urls": ["https://example.com/laptop.jpg"]
    }
    status, res = request("POST", "/products", product_payload, seller_token)
    print(f"Status: {status} | Response: {res}")
    assert status == 201, "Product creation failed"
    product_id = res.get("product").get("id")
    
    # 5. Register Buyer
    buyer_phone = random_phone()
    print(f"\n5. Registering Buyer ({buyer_phone})...")
    status, res = request("POST", "/register", {"phone": buyer_phone, "password": "password123", "role": "BUYER"})
    print(f"Status: {status} | Response: {res}")
    assert status == 201, "Buyer registration failed"
    
    # 6. Login Buyer
    print("\n6. Logging in Buyer...")
    status, res = request("POST", "/login", {"phone": buyer_phone, "password": "password123"})
    print(f"Status: {status} | Response: {res}")
    assert status == 200, "Buyer login failed"
    buyer_token = res.get("token")
    
    # 7. Checkout (Buyer)
    print("\n7. Buyer Checkout...")
    status, res = request("POST", "/escrow/checkout", {"product_id": product_id}, buyer_token)
    print(f"Status: {status} | Response: {res}")
    assert status == 200, "Checkout failed"
    transaction_id = res.get("transaction_id")
    
    # 8. Simulate StarPay Webhook
    print("\n8. Simulating StarPay Webhook (FUNDS_SECURED)...")
    event_id = "".join(random.choices(string.ascii_letters, k=10))
    webhook_payload = {
        "transaction_id": transaction_id,
        "payment_status": "SUCCESS",
        "amount": 50000.0,
        "event_id": event_id
    }
    payload_bytes = json.dumps(webhook_payload).encode('utf-8')
    mac = hmac.new(STARPAY_SECRET.encode('utf-8'), msg=payload_bytes, digestmod=hashlib.sha256)
    signature = mac.hexdigest()
    
    status, res = request("POST", "/webhooks/starpay", webhook_payload, headers={"x-starpay-signature": signature})
    print(f"Status: {status} | Response: {res}")
    
    # 9. Fulfill Order (Seller)
    print("\n9. Seller Fulfills Order...")
    status, res = request("POST", f"/escrow/{transaction_id}/fulfill", {"delivery_evidence_url": "https://example.com/receipt.jpg"}, seller_token)
    print(f"Status: {status} | Response: {res}")
    
    # 10. Confirm Receipt (Buyer)
    print("\n10. Buyer Confirms Receipt...")
    status, res = request("POST", f"/escrow/{transaction_id}/confirm", {}, buyer_token)
    print(f"Status: {status} | Response: {res}")
    
    print("\n--- TEST COMPLETE ---")

if __name__ == "__main__":
    run_tests()
