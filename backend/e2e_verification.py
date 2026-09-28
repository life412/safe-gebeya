import requests
import time
import sys

BASE_URL = "http://localhost:8080/api"

def print_header(title):
    print(f"\n{'='*50}\n{title}\n{'='*50}")

def print_result(test_name, condition, details="", actual=None, expected=None, response_text=None):
    if condition:
        print(f"✅ PASS | {test_name} ")
    else:
        err_msg = f"❌ FAIL | {test_name} "
        if expected is not None and actual is not None:
            err_msg += f" (Expected {expected}, got {actual})"
        if details:
            err_msg += f" - {details}"
        if response_text:
            err_msg += f" | Body: {response_text}"
        print(err_msg)
        sys.exit(1)

def run_tests():
    print_header("STARTING E2E VERIFICATION")
    
    # ---------------------------------------------------------
    # 1. Authentication & RBAC
    # ---------------------------------------------------------
    print_header("1. Authentication & RBAC")
    
    # Positive: Register Seller
    seller_phone = f"+2519{int(time.time())}"
    res = requests.post(f"{BASE_URL}/register", json={
        "phone": seller_phone,
        "password": "password123",
        "role": "SELLER"
    })
    print_result("Register Seller", res.status_code == 201, actual=res.status_code, expected=201)
    
    # Positive: Login Seller
    res = requests.post(f"{BASE_URL}/login", json={
        "phone": seller_phone,
        "password": "password123"
    })
    print_result("Login Seller", res.status_code == 200, actual=res.status_code, expected=200)
    seller_token = res.json()["token"]
    seller_headers = {"Authorization": f"Bearer {seller_token}"}
    
    # Positive: Register Buyer
    buyer_phone = f"+2519{int(time.time())+1}"
    res = requests.post(f"{BASE_URL}/register", json={
        "phone": buyer_phone,
        "password": "password123",
        "role": "BUYER"
    })
    print_result("Register Buyer", res.status_code == 201, actual=res.status_code, expected=201)
    
    res = requests.post(f"{BASE_URL}/login", json={
        "phone": buyer_phone,
        "password": "password123"
    })
    buyer_token = res.json()["token"]
    buyer_headers = {"Authorization": f"Bearer {buyer_token}"}
    
    # Negative: Invalid Password
    res = requests.post(f"{BASE_URL}/login", json={
        "phone": buyer_phone,
        "password": "wrongpassword"
    })
    print_result("Login Negative (Wrong Password)", res.status_code == 401, actual=res.status_code, expected=401)
    
    # Negative: RBAC - Buyer trying to submit KYC (Seller route)
    res = requests.post(f"{BASE_URL}/seller/kyc", json={}, headers=buyer_headers)
    print_result("RBAC Negative (Buyer accessing Seller route)", res.status_code == 403, actual=res.status_code, expected=403)
    
    # ---------------------------------------------------------
    # 2. Seller KYC & Store Management
    # ---------------------------------------------------------
    print_header("2. Seller KYC & Products")
    
    # Positive: Submit KYC
    res = requests.post(f"{BASE_URL}/seller/kyc", json={
        "document_url": "http://example.com/id.jpg",
        "bank_account_name": "Test Seller",
        "bank_account_number": "1000123456789",
        "bank_code": "CBE"
    }, headers=seller_headers)
    print_result("Submit KYC", res.status_code == 200, actual=res.status_code, expected=200)
    
    # Create an admin to approve KYC
    # Create an admin via API (enabled for testing in auth.go)
    admin_phone = f"+2519{int(time.time())+2}"
    res = requests.post(f"{BASE_URL}/register", json={
        "phone": admin_phone, "password": "password123", "role": "ADMIN"
    })
    print_result("Register Admin", res.status_code == 201, actual=res.status_code, expected=201)
    
    res = requests.post(f"{BASE_URL}/login", json={"phone": admin_phone, "password": "password123"})
    print_result("Login Admin", res.status_code == 200, actual=res.status_code, expected=200)
    admin_token = res.json()["token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    # Approve KYC via API
    kyc_list = requests.get(f"{BASE_URL}/seller/kyc", headers=seller_headers).json()
    seller_kyc_id = kyc_list["id"] if "id" in kyc_list else kyc_list.get("kyc", {}).get("id")
    # Actually wait, GetKYC returns the profile for the seller.
    res = requests.post(f"{BASE_URL}/admin/kyc/{seller_kyc_id}/verify", headers=admin_headers)
    print_result("Admin Verify KYC", res.status_code == 200, actual=res.status_code, expected=200)

    # Positive: Create Product
    res = requests.post(f"{BASE_URL}/products", json={
        "name": "Test Laptop",
        "category": "Electronics",
        "price": 50000,
        "description": "A good laptop",
        "specifications": {"ram": "16GB", "storage": "512GB"},
        "image_urls": ["http://example.com/laptop.jpg"]
    }, headers=seller_headers)
    print_result("Create Product", res.status_code == 201, actual=res.status_code, expected=201)
    product_id = res.json()["product"]["id"]
    
    # Negative: Create Product Unauthenticated
    res = requests.post(f"{BASE_URL}/products", json={"name": "Test"}, headers={})
    print_result("Create Product Negative (No Auth)", res.status_code == 401, actual=res.status_code, expected=401)
    
    # ---------------------------------------------------------
    # 3. Escrow Checkout
    # ---------------------------------------------------------
    print_header("3. Escrow Checkout")
    
    # Positive: Checkout
    res = requests.post(f"{BASE_URL}/escrow/checkout", json={
        "product_id": product_id
    }, headers=buyer_headers)
    print_result("Buyer Checkout", res.status_code == 200, actual=res.status_code, expected=200)
    escrow_id = res.json()["transaction_id"]
    
    # Negative: Checkout non-existent product
    res = requests.post(f"{BASE_URL}/escrow/checkout", json={
        "product_id": "00000000-0000-0000-0000-000000000000"
    }, headers=buyer_headers)
    print_result("Checkout Negative (Invalid Product)", res.status_code == 404, actual=res.status_code, expected=404)
    
    # ---------------------------------------------------------
    # 4. Escrow Lifecycle
    # ---------------------------------------------------------
    print_header("4. Escrow Lifecycle & Validation")
    
    # Negative: Try to mark as delivered while PENDING
    res = requests.post(f"{BASE_URL}/escrow/{escrow_id}/fulfill", json={
        "delivery_evidence_url": "http://example.com/receipt.jpg"
    }, headers=seller_headers)
    print_result("Fulfill Negative (Invalid State transition)", res.status_code == 400, details="Blocked transition from PENDING to DELIVERED", actual=res.status_code, expected=400)
    
    res = requests.post(f"{BASE_URL}/webhooks/starpay", json={
        "transaction_id": escrow_id,
        "payment_status": "SUCCESS",
        "amount": 1500.50,
        "event_id": f"evt_{int(time.time())}"
    }, headers={"x-starpay-signature": "dummy_signature"})
    print_result("Simulate StarPay Webhook (FUNDS_SECURED)", res.status_code == 200, actual=res.status_code, expected=200, response_text=res.text)

    # Positive: Fulfill (Mark as Delivered)
    res = requests.post(f"{BASE_URL}/escrow/{escrow_id}/fulfill", json={
        "delivery_evidence_url": "http://example.com/receipt.jpg"
    }, headers=seller_headers)
    print_result("Seller Fulfill (DELIVERED)", res.status_code == 200, actual=res.status_code, expected=200)
    
    # ---------------------------------------------------------
    # 5. Dispute & Resolution (SPLIT)
    # ---------------------------------------------------------
    print_header("5. Dispute & Split Resolution")
    
    # Positive: Open Dispute
    res = requests.post(f"{BASE_URL}/escrow/{escrow_id}/dispute", json={
        "reason": "Item arrived broken"
    }, headers=buyer_headers)
    print_result("Buyer Opens Dispute", res.status_code == 200, actual=res.status_code, expected=200)
    
    # Admin Resolves Dispute
    dispute_list = requests.get(f"{BASE_URL}/admin/disputes", headers=admin_headers).json()["disputes"]
    dispute_id = [d["id"] for d in dispute_list if d["transaction_id"] == escrow_id][0]
    
    res = requests.post(f"{BASE_URL}/admin/disputes/{dispute_id}/resolve", json={
        "action": "SPLIT",
        "notes": "Both parties share fault. 50/50 split."
    }, headers=admin_headers)
    print_result("Admin Resolves Dispute (SPLIT)", res.status_code == 200, actual=res.status_code, expected=200)
    
    # Negative: Try to resolve again
    res = requests.post(f"{BASE_URL}/admin/disputes/{dispute_id}/resolve", json={
        "action": "REFUND_BUYER",
        "notes": "Try again"
    }, headers=admin_headers)
    print_result("Admin Resolve Negative (Already Resolved)", res.status_code == 400, actual=res.status_code, expected=400)
    
    print_header("✅ ALL TESTS PASSED SUCCESSFULLY")

if __name__ == "__main__":
    try:
        run_tests()
    except requests.exceptions.ConnectionError:
        print("❌ FAIL | Cannot connect to backend. Is it running on port 8080?")
        sys.exit(1)
