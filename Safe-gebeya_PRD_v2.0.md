# Canonical Product Requirements Document (PRD)

## Document Information

**Title:** Safe-gebeya — Social Commerce Escrow & Trust Platform  
**Prepared By:** Hiwot / Product Team  
**Prepared For:** Safe-gebeya Project Team  
**Date:** 10/09/2026  
**Version:** 2.0

# Revision Log

| **Version** | **Date** | **Author** | **Description** |
| ----------- | -------- | ---------- | --------------- |
| 1.0 | 10/09/2026 | Hiwot / Product Team | Initial PRD |
| 2.0 | 10/09/2026 | Hiwot / Product Team | Updated unified seller link model, category-specific product specifications, StarPay integration, and fulfillment rules |

# Reference Documents

- Safe-gebeya original product requirements and business rules
- Safe-gebeya Figma design — work in progress; implementation shall follow the approved design as it evolves
- Safe-gebeya backend implementation plan

# Approvals

| **Name** | **Role** | **Status** | **Date** |
| -------- | -------- | ---------- | -------- |
| Hiwot | Product Manager / Frontend Developer | Pending | 10/09/2026 |

# Problem Statement

Social-commerce buyers and sellers commonly transact through Telegram, Instagram, Facebook, and similar channels without a trusted mechanism for protecting the buyer's payment until the seller fulfills the order. This creates fraud risk for buyers and payment risk for legitimate sellers.

Safe-gebeya provides an escrow and trust layer for social commerce. The buyer's payment is held in a central platform account until the transaction reaches an eligible release condition. Sellers provide fulfillment evidence, buyers can confirm receipt or raise a dispute, and the platform can resolve disputes before funds are released.

Safe-gebeya is not a delivery or courier-management platform. Sellers remain responsible for physically delivering or sending products. Safe-gebeya records the seller's fulfillment evidence and uses that event to start the escrow auto-release window.

# Scope

## In Scope

- Phone-based user registration and authentication
- OTP-based phone verification
- Buyer and seller account capabilities
- Seller KYC and bank-account verification
- Seller dashboard and wallet balances
- One persistent seller payment/store link for all seller items
- Unique product/item IDs used to identify individual items in social-media posts
- Buyer checkout using the selected product ID
- Category-specific product information and specifications
- Category-specific forms for common buyer-relevant specifications
- StarPay payment integration for buyer fund inflow
- Escrow transaction lifecycle and status management
- Seller fulfillment confirmation and evidence upload
- 24hours V1 auto-release timer
- Buyer receipt confirmation
- Buyer disputes and evidence upload
- Admin dispute resolution
- Release, refund, and split-resolution handling
- Immutable audit logging for financial/state-changing actions
- Seller wallet settlement
- Seller withdrawals through StarPay payout/transfer functionality
- Notifications for important transaction and timer events
- Responsive web/mobile experience using the same backend and transactional data
- Implementation aligned with the Figma design as the design is completed

## Out of Scope

- Safe-gebeya-operated courier or delivery service
- Real-time courier tracking
- Assigning delivery agents
- Delivery route management
- Safe-gebeya physically handling products
- Seller-specific separate payment links for every item
- Changing the price of a product after a buyer has initiated a transaction against that product
- Advanced inventory/warehouse management
- Complex multi-vendor marketplace settlement beyond the defined seller wallet model
- Features not defined for V1 unless separately approved

# Functional Requirements

- **FR-001 — User Registration, Phone Verification & Authentication**
- **FR-002 — Seller KYC & Bank Verification**
- **FR-003 — Seller Profile, Store & Unified Product Link**
- **FR-004 — Category-Specific Product Information**
- **FR-005 — Buyer Product Discovery & Checkout**
- **FR-006 — StarPay Escrow Payment Inflow**
- **FR-007 — Seller Fulfillment & Evidence**
- **FR-008 — Buyer Confirmation & Auto-Release**
- **FR-009 — Buyer Dispute & Escrow Freeze**
- **FR-010 — Admin Dispute Resolution**
- **FR-011 — Wallet & Settlement**
- **FR-012 — Seller Withdrawal**
- **FR-013 — Notifications**
- **FR-014 — Auditability & Transaction History**
- **FR-015 — Authorization, State Validation & Idempotency**

# 1. User Registration, Phone Verification & Authentication (FR-001)

## 1.1 Description

The system shall allow users to create and access Safe-gebeya accounts using a phone number and password. Phone ownership shall be verified using OTP before the account is activated for authenticated use.

## 1.2 Actors

**Primary Actors**
- Buyer
- Seller

**Secondary / System Actors**
- OTP / Authentication Service

## 1.3 Preconditions

- User shall provide a valid phone number.
- The phone number shall not already belong to another account.

## 1.4 Postconditions

**Success**
- A user account shall be created.
- Phone verification shall be recorded.
- The user shall be able to authenticate.
- The system shall issue an authenticated session/JWT after successful login.

**Failure**
- No duplicate account shall be created.
- Invalid or expired OTP shall not verify the phone number.
- Invalid credentials shall not create an authenticated session.

## 1.5 User Story

As a user, I want to register and verify my phone number so that I can securely use Safe-gebeya.

# 2. Process Flow / General Flow

1. User: Enters phone number.
2. System: Validates the phone number and checks for duplicate accounts.
3. User: Requests OTP.
4. System: Sends an OTP through the configured verification service.
5. User: Enters OTP.
6. System: Validates OTP and expiration.
7. User: Sets a password.
8. System: Creates/activates the account and records phone verification.
9. User: Logs in with phone and password.
10. System: Validates credentials and returns an authenticated session/JWT.
11. System: Navigates the user to the appropriate dashboard.

# 3. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | --------------- |
| User ID | UUID/ID | Yes | Internal unique user identifier |
| Phone | String | Yes | Unique phone number used for authentication |
| Password Hash | String | Yes | Securely hashed password; never store plaintext |
| Name | String | Yes | User display name |
| Account Status | Enum | Yes | ACTIVE / SUSPENDED |
| Phone Verified | Boolean | Yes | Indicates successful OTP verification |
| Role/Capabilities | Enum/Set | Yes | Buyer / Seller / Admin capabilities |
| Created At | DateTime | Yes | Account creation timestamp |
| Updated At | DateTime | Yes | Last account update timestamp |

# 4. Acceptance Criteria

**AC-001**  
Given a new user with an unused valid phone number, when the user requests registration, then the system shall send an OTP.

**AC-002**  
Given a valid unexpired OTP, when the user submits it, then the system shall mark the phone as verified.

**AC-003**  
The system shall not allow two active accounts to use the same phone number.

**AC-004**  
The system shall not authenticate a user with an incorrect password.

**AC-005**  
The system shall not accept an expired or invalid OTP.

# 5. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Duplicate phone | Reject registration |
| Invalid phone | Reject submission |
| Invalid OTP | Reject verification |
| Expired OTP | Reject verification and allow a new OTP request |
| Too many OTP attempts | Temporarily restrict verification attempts |
| Wrong password | Reject login |
| Suspended account | Block authenticated access according to account policy |
| Duplicate login request | Process safely without creating duplicate account/session records |

# 6. Non-Functional Requirements

## 6.1 Performance

Authentication endpoints shall respond within the agreed API performance target under normal conditions.

## 6.2 Security

Passwords shall be securely hashed. OTPs shall not be stored or logged in plaintext. Authentication and authorization shall be enforced server-side.

## 6.3 Reliability / Availability

OTP and authentication failures shall not create partially activated accounts.

## 6.4 Usability

Authentication errors shall clearly explain the corrective action.

## 6.5 Maintainability

Authentication providers shall be isolated from core business logic.

# 7. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| OTP Service | Phone verification | Outbound | Provider to be configured |
| Database | User/account storage | Internal | PostgreSQL |

# 8. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Duplicate phone | "An account already exists for this phone number." | Prevent registration |
| Invalid OTP | "The verification code is invalid." | Prevent verification |
| Expired OTP | "This verification code has expired. Request a new code." | Prevent verification |
| Wrong password | "Incorrect phone number or password." | Prevent login |

# 9. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| OTP requested | SMS/OTP provider | User | Phone verification code |
| Important authentication event | In-app/SMS where configured | User | Security/account notification |

Notification failure shall not falsely mark an OTP as delivered or a transaction as completed.

# 10. Seller KYC & Bank Verification (FR-002)

## 10.1 Description

The system shall collect identity and bank-account information required to enable seller financial capabilities. A seller shall complete and pass KYC before creating escrow payment items and withdrawing cleared funds.

## 10.2 Actors

**Primary Actors**
- Seller
- Administrator / Customer Support

**Secondary / System Actors**
- KYC verification service, if used
- Banking/financial verification service, if used

## 10.3 Preconditions

- User shall have a verified phone and active account.
- User shall request seller capabilities.

## 10.4 Postconditions

**Success**
- KYC status shall become VERIFIED.
- Verified bank information shall be associated with the seller.
- Seller capabilities requiring KYC shall become available.

**Failure**
- KYC shall remain PENDING or become REJECTED.
- Seller shall not be permitted to create eligible seller payment items or withdraw funds while required verification is incomplete.

## 10.5 User Story

As a seller, I want to verify my identity and bank account so that buyers can transact with me and I can receive my cleared earnings.

# 11. Process Flow / General Flow

1. Seller: Opens seller verification.
2. Seller: Provides required identity evidence and bank details.
3. System: Validates required fields and stores the submission securely.
4. System: Sets KYC status to PENDING.
5. Administrator/system: Reviews the submitted information.
6. System: Sets status to VERIFIED or REJECTED.
7. System: Records verification timestamp and, if rejected, the rejection reason.
8. Seller: Corrects rejected information and resubmits where permitted.

# 12. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | --------------- |
| KYC ID | UUID/ID | Yes | Unique KYC record |
| User ID | UUID/ID | Yes | Seller account reference |
| Document URL | String | Yes | Secure reference to identity evidence |
| Bank Account Name | String | Yes | Account holder name |
| Bank Account Number | String | Yes | Verified payout account |
| Bank Code | String | Yes | Bank identifier |
| Status | Enum | Yes | PENDING / VERIFIED / REJECTED |
| Rejection Reason | String | No | Required when rejected |
| Verified At | DateTime | No | Verification timestamp |
| Created At | DateTime | Yes | Record creation timestamp |
| Updated At | DateTime | Yes | Last update timestamp |

# 13. Acceptance Criteria

**AC-001**  
The system shall not mark incomplete KYC as VERIFIED.

**AC-002**  
The system shall require valid bank information before KYC can become VERIFIED.

**AC-003**  
A REJECTED KYC submission shall retain a rejection reason.

**AC-004**  
The system shall prevent seller withdrawals when required KYC status is not VERIFIED.

**AC-005**  
Sensitive identity and bank information shall not be exposed to unauthorized users.

# 14. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Missing identity evidence | Prevent submission |
| Missing bank details | Prevent submission |
| Invalid bank information | Reject or keep PENDING according to verification response |
| Rejected KYC | Display rejection reason and allow resubmission where permitted |
| Unauthorized user views KYC | Block access |
| Unverified seller attempts withdrawal | Reject operation |

# 15. Non-Functional Requirements

KYC evidence and bank information shall be protected using appropriate access controls and encryption. KYC-related access shall be audit logged.

# 16. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| KYC Service / Admin Review | Identity verification | Inbound/Internal | Exact provider may be configured later |
| Database/Object Storage | Secure evidence storage | Internal | Store references rather than exposing documents |

# 17. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Missing ID evidence | "Upload the required identity evidence." | Prevent submission |
| Missing bank account | "Enter your bank account details." | Prevent submission |
| Rejected KYC | "Your verification was rejected. Review the reason and resubmit." | Keep seller restricted |
| Withdrawal before verification | "Complete identity and bank verification before withdrawing funds." | Reject withdrawal |

# 18. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| KYC submitted | In-app | Seller | Confirmation |
| KYC verified | In-app/SMS | Seller | Seller capabilities enabled |
| KYC rejected | In-app/SMS | Seller | Rejection reason and corrective action |

# 19. Seller Profile, Store & Unified Product Link (FR-003)

## 19.1 Description

The system shall provide each seller with one persistent, shareable Safe-gebeya link that represents the seller's product collection. Sellers shall not need to create a separate Safe-gebeya link for every item.

Each product shall have a unique public product identifier. Sellers shall include that identifier in their social-media post or message when advertising a specific item. Buyers shall use the seller's single Safe-gebeya link and enter/select the relevant product ID to reach the correct product and checkout information.

The seller link shall remain stable while individual product records may be added or removed according to seller permissions.

## 19.2 Actors

**Primary Actors**
- Seller
- Buyer

**Secondary / System Actors**
- Database

## 19.3 Preconditions

- Seller account shall be active.
- Seller shall satisfy required seller verification rules before creating payable products.
- Seller shall have a persistent seller identifier/link.

## 19.4 Postconditions

**Success**
- Seller has one persistent shareable link.
- Each active product has a unique public product ID.
- A buyer can identify a product from the seller's social-media post using the product ID.

**Failure**
- Duplicate public product IDs shall not be allowed.
- Invalid product IDs shall not produce a checkout for another product.

## 19.5 User Story

As a seller, I want one Safe-gebeya link for all my products and a unique ID for each product so that I can share one link on social media while still letting buyers identify the exact item they want.

# 20. Process Flow / General Flow

1. Seller: Opens the seller product dashboard.
2. Seller: Creates a product.
3. System: Generates a unique public product ID.
4. System: Adds the product to the seller's unified seller link.
5. Seller: Copies the product ID into the relevant Telegram/Instagram/Facebook post or message.
6. Buyer: Opens the seller's Safe-gebeya link.
7. Buyer: Enters/selects the product ID.
8. System: Validates the product ID and seller ownership.
9. System: Displays the exact product and its specifications.
10. Buyer: Proceeds to checkout.

# 21. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | ------------- |
| Seller ID | UUID/ID | Yes | Seller owner |
| Seller Public Handle/Token | String | Yes | Stable public identifier used in the unified seller URL |
| Product ID | String | Yes | Unique public identifier for a product |
| Product Name | String | Yes | Product title |
| Category | Enum | Yes | Product category |
| Price | Number/Decimal | Yes | Product price; must be non-negative |
| Description | String | Yes | Seller-provided product description |
| Status | Enum | Yes | ACTIVE / INACTIVE / SOLD_OUT where applicable |
| Created At | DateTime | Yes | Product creation timestamp |
| Updated At | DateTime | Yes | Last update timestamp |

The public Product ID shall be immutable once published for a product.

# 22. Acceptance Criteria

**AC-001**  
The system shall provide one persistent seller link that can display all active products belonging to that seller.

**AC-002**  
The system shall generate a unique public product ID for every product.

**AC-003**  
The system shall not generate duplicate product IDs.

**AC-004**  
The system shall allow a buyer to identify a specific product using the product ID from the seller's social-media post.

**AC-005**  
The system shall not expose another seller's product when an invalid or mismatched product ID is supplied.

**AC-006**  
The system shall prevent a seller from changing the price for a product after a buyer has initiated an escrow transaction for that product.

# 23. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Invalid product ID | Display "Product not found." |
| Product belongs to another seller | Do not display or transact against it |
| Inactive product | Display that the product is no longer available |
| Duplicate product ID | Reject creation/update and generate/retain a unique ID |
| Negative price | Reject product |
| Concurrent product updates | Preserve transactional consistency |

# 24. Non-Functional Requirements

Product lookup by public ID shall be indexed and performant. Seller authorization shall be enforced server-side.

# 25. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| PostgreSQL | Seller/product storage | Internal | Product ID shall be unique/indexed |
| Web frontend | Seller/buyer interaction | Bidirectional | Must follow evolving Figma design |

# 26. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Product not found | "Product not found." | Prevent checkout |
| Product unavailable | "This product is no longer available." | Prevent checkout |
| Invalid price | "Enter a valid non-negative price." | Prevent product save |
| Unauthorized product access | "You are not authorized to access this product." | Block request |

# 27. Notifications

No notification is required for normal product creation. Important product/transaction status changes may generate notifications under FR-013.

# 28. Category-Specific Product Information (FR-004)

## 28.1 Description

The system shall provide category-specific product forms so sellers can enter common specifications that are useful to buyers. The fields displayed shall depend on the selected product category.

The category specification system shall be configurable rather than requiring separate hard-coded forms for every category.

The initial V1 categories shall include at least:

- Electronics
- Clothing & Fashion
- Shoes
- Beauty & Personal Care
- Home & Furniture
- Appliances
- Phones & Computers
- Other

The system may expand the category list without changing the core escrow transaction model.

## 28.2 Actors

**Primary Actors**
- Seller
- Buyer

**Secondary / System Actors**
- Category/Specification Configuration

## 28.3 Preconditions

- Seller shall select a product category.
- Required common fields for that category shall be known by the system.

## 28.4 Postconditions

**Success**
- Product stores its category-specific specifications.
- Buyer sees relevant specifications before payment.

**Failure**
- Missing required category specifications shall prevent product publication.

## 28.5 User Story

As a buyer, I want to see the specifications that matter for the type of product I am buying so that I can make an informed purchase.

# 29. Process Flow / General Flow

1. Seller: Selects product category.
2. System: Loads the specification fields for that category.
3. Seller: Enters the applicable specifications.
4. System: Validates required values and formats.
5. System: Stores the specifications with the product.
6. Buyer: Opens the product.
7. System: Displays category-specific specifications before checkout.

# 30. Attributes

Examples of category specifications:

| **Category** | **Specification Examples** |
| ------------ | --------------------------- |
| Electronics | Brand, Model, Condition, Storage, RAM, Color, Warranty, Included Accessories |
| Phones & Computers | Brand, Model, Condition, Storage, RAM, Processor, Screen Size, Battery Health, Warranty |
| Clothing & Fashion | Brand, Size, Color, Material, Condition, Gender/Style |
| Shoes | Brand, Size, Color, Material, Condition |
| Beauty & Personal Care | Brand, Product Type, Size/Volume, Condition/Sealed Status, Expiry Date where applicable |
| Home & Furniture | Item Type, Material, Dimensions, Color, Condition |
| Appliances | Brand, Model, Power Rating, Capacity, Condition, Warranty |
| Other | Seller-defined relevant specifications |

All category-specific fields shall support:
- Data type
- Required/optional
- Validation rules
- Display label
- Buyer-facing read-only display
- Seller editability before a transaction is initiated

# 31. Acceptance Criteria

**AC-001**  
When a seller selects Electronics, the system shall display the configured electronics specification fields.

**AC-002**  
When a seller selects Clothing & Fashion, the system shall display clothing-specific fields such as size and color.

**AC-003**  
The system shall prevent publication when a required category specification is missing.

**AC-004**  
The buyer shall see the saved category-specific specifications before payment.

**AC-005**  
The system shall not expose irrelevant category fields as required fields.

# 32. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Missing required specification | Prevent publication |
| Invalid numeric specification | Reject invalid value |
| Invalid date | Reject invalid date |
| Unsupported category | Require selection of Other or an available category |
| Seller changes transaction-critical specification after payment | Prevent changes or preserve the transaction snapshot |

# 33. Non-Functional Requirements

Category configuration shall be maintainable without redesigning the escrow state machine.

# 34. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| Product database | Store category/specification data | Internal | Prefer structured JSON/specification records with validation metadata where appropriate |

# 35. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Missing required specification | "Complete the required product specifications." | Prevent publication |
| Invalid specification | "Enter a valid value for [field]." | Prevent publication |
| Missing category | "Select a product category." | Prevent publication |

# 36. Notifications

No separate notification is required for specification entry.

# 37. Buyer Product Discovery & Checkout (FR-005)

## 37.1 Description

The system shall allow a buyer to open a seller's unified Safe-gebeya link, identify a product using its public product ID, review its price and category-specific information, and proceed to checkout.

## 37.2 Actors

**Primary Actors**
- Buyer
- Seller

**Secondary / System Actors**
- Payment Service

## 37.3 Preconditions

- Product shall exist and be available.
- Product shall belong to the seller represented by the unified link.

## 37.4 Postconditions

**Success**
- Buyer has reviewed the product.
- A checkout/escrow transaction is created with a fixed transaction amount.
- Buyer can proceed to StarPay payment.

**Failure**
- No escrow transaction shall be created for an unavailable or invalid product.

## 37.5 User Story

As a buyer, I want to find the exact product advertised by a seller and review its information before paying so that I know what I am purchasing.

# 38. Process Flow / General Flow

1. Buyer: Opens the seller's unified link.
2. Buyer: Enters/selects the advertised Product ID.
3. System: Validates the seller and product relationship.
4. System: Displays item details, price, and category specifications.
5. Buyer: Reviews the information and starts checkout.
6. System: Creates a transaction in PENDING state.
7. System: Locks the transaction's price snapshot.
8. Buyer: Continues to StarPay payment.

# 39. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | ------------- |
| Product ID | String | Yes | Public item identifier |
| Seller ID | ID | Yes | Product owner |
| Item Price | Decimal | Yes | Price snapshot |
| Platform Fee | Decimal | Yes/Configurable | Applicable platform fee |
| Total Amount | Decimal | Yes | Amount buyer must pay |
| Currency | String | Yes | Transaction currency |
| Transaction ID | ID | Yes | Unique escrow transaction |

# 40. Acceptance Criteria

**AC-001**  
The buyer shall see the exact product associated with the entered Product ID.

**AC-002**  
The checkout shall use a transaction price snapshot.

**AC-003**  
The buyer shall see applicable fees before authorizing payment.

**AC-004**  
An unavailable product shall not create a payable escrow transaction.

# 41. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Invalid Product ID | Block checkout |
| Product sold/unavailable | Block checkout |
| Price changed before transaction creation | Use current valid price; once transaction is created, preserve its snapshot |
| Duplicate checkout tap | Prevent duplicate transaction creation using idempotency |
| Interrupted checkout | Keep valid pending transaction state without falsely marking funds secured |

# 42. Non-Functional Requirements

Checkout shall clearly show the transaction amount and seller/product information before payment.

# 43. Dependencies / Integrations

StarPay shall be used for payment processing as defined in FR-006.

# 44. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Product unavailable | "This product is no longer available." | Block checkout |
| Invalid product | "Product not found." | Block checkout |
| Payment initiation failure | "We could not start your payment. Please try again." | Keep transaction safe |

# 45. Notifications

Checkout creation may generate an in-app transaction confirmation but shall not indicate payment success until StarPay confirms payment.

# 46. StarPay Escrow Payment Inflow (FR-006)

## 46.1 Description

The system shall allow buyers to fund escrow transactions through StarPay. Buyer funds shall be received into the platform's designated merchant/payment account and associated with the correct Safe-gebeya escrow transaction.

Safe-gebeya shall not treat a browser redirect alone as proof of successful payment. The backend shall process the authoritative StarPay payment callback/webhook according to the integration specification.

## 46.2 Actors

**Primary Actors**
- Buyer
- Seller

**Secondary / System Actors**
- StarPay

## 46.3 Preconditions

- Transaction shall be in PENDING state.
- Buyer shall have a valid transaction reference.
- StarPay service shall be available.

## 46.4 Postconditions

**Success**
- Payment shall be verified.
- Transaction shall become FUNDS_SECURED.
- Seller shall be notified to fulfill the order.
- Financial/audit records shall be created.

**Failure**
- Transaction shall not become FUNDS_SECURED without verified payment.
- Duplicate callbacks shall not double-fund the transaction.

## 46.5 User Story

As a buyer, I want to pay through StarPay so that my money is protected in escrow until the transaction is successfully resolved.

# 47. Process Flow / General Flow

1. Buyer: Selects payment through StarPay.
2. System: Creates/uses a unique payment reference.
3. System: Sends the payment request to StarPay.
4. Buyer: Authorizes payment through the available StarPay method.
5. StarPay: Processes payment.
6. StarPay: Sends an authoritative callback/webhook.
7. System: Validates the callback according to StarPay's security requirements.
8. System: Checks webhook/payment idempotency.
9. System: Verifies amount, currency, and transaction reference.
10. System: Changes escrow status from PENDING to FUNDS_SECURED.
11. System: Records payment reference and audit event.
12. System: Notifies seller.

# 48. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | ------------- |
| Transaction ID | ID | Yes | Safe-gebeya escrow reference |
| StarPay Payment Reference | String | Yes | Provider transaction/payment identifier |
| Amount | Decimal | Yes | Expected payment amount |
| Currency | String | Yes | Expected transaction currency |
| Payment Status | Enum | Yes | Provider/payment processing state |
| Webhook Event ID | String | Yes | Unique callback identifier where provided |
| Processed At | DateTime | No | Callback processing timestamp |

# 49. Acceptance Criteria

**AC-001**  
The system shall not mark an escrow as FUNDS_SECURED based solely on a client-side payment redirect.

**AC-002**  
The system shall validate StarPay callbacks according to StarPay's authentication/signature mechanism.

**AC-003**  
The system shall verify that the paid amount matches the expected transaction amount before securing funds.

**AC-004**  
Duplicate StarPay callbacks shall not create duplicate funding.

**AC-005**  
A verified successful payment shall transition the transaction to FUNDS_SECURED.

# 50. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Failed payment | Keep transaction unpaid/PENDING or provider-failed state as appropriate |
| Duplicate callback | Ignore duplicate financial processing |
| Invalid callback signature | Reject callback |
| Wrong amount | Do not secure funds; flag for investigation |
| Wrong transaction reference | Do not apply payment to another transaction |
| StarPay timeout | Preserve safe pending state and allow status reconciliation |
| Network retry | Use idempotency controls |
| Provider unavailable | Do not falsely mark payment successful |

# 51. Non-Functional Requirements

All StarPay communication shall use secure HTTPS/TLS. Financial processing shall be idempotent and transactionally consistent.

# 52. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| StarPay Payment API | Buyer payment inflow | Outbound | Exact endpoint/request/response based on StarPay API documentation |
| StarPay Webhook/Callback | Payment confirmation | Inbound | Must validate authenticity and idempotency |
| PostgreSQL | Transaction state | Internal | Payment references shall be indexed/unique as appropriate |

# 53. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Payment failed | "Payment was not completed. Please try again." | Keep funds unsecured |
| Invalid callback | "Payment confirmation could not be verified." | Reject callback |
| Amount mismatch | "Payment amount does not match the transaction." | Do not secure funds |
| Duplicate callback | No user-facing error required | Ignore duplicate processing |

# 54. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Funds secured | In-app/SMS/Email | Seller | "Payment secured. You can now fulfill the order." |
| Payment failed | In-app | Buyer | Payment failure and retry guidance |

# 55. Seller Fulfillment & Evidence (FR-007)

## 55.1 Description

The system shall allow the seller to mark a FUNDS_SECURED transaction as fulfilled/delivered only after submitting mandatory fulfillment evidence.

Safe-gebeya shall not manage physical delivery, assign couriers, track routes, or assume custody of the item. The seller is responsible for physical delivery/fulfillment.

For V1, the auto-release period shall be seven days from the recorded fulfillment/delivery timestamp.

## 55.2 Actors

**Primary Actors**
- Seller

**Secondary / System Actors**
- Notification Service
- System Timer

## 55.3 Preconditions

- Transaction shall be FUNDS_SECURED.
- Seller shall own the transaction.
- Seller shall have mandatory fulfillment evidence.

## 55.4 Postconditions

**Success**
- Delivery/fulfillment evidence shall be stored.
- Transaction shall become DELIVERED.
- DeliveredAt shall be recorded.
- AutoReleaseDate shall be calculated as DeliveredAt + 7 days.
- Buyer shall be notified.

**Failure**
- Transaction shall remain FUNDS_SECURED.
- Timer shall not start.

## 55.5 User Story

As a seller, I want to submit proof that I fulfilled the order so that the buyer knows the item has been sent/delivered and the escrow release period can begin.

# 56. Process Flow / General Flow

1. Seller: Opens a FUNDS_SECURED transaction.
2. Seller: Physically delivers/sends the item.
3. Seller: Selects "Mark as Delivered".
4. Seller: Uploads required fulfillment evidence.
5. System: Validates the evidence.
6. System: Records DeliveredAt.
7. System: Changes status to DELIVERED.
8. System: Sets AutoReleaseDate to seven days after DeliveredAt.
9. System: Records an audit event.
10. System: Notifies buyer.

# 57. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | ------------- |
| Delivery Evidence URL | String | Yes | Secure reference to seller fulfillment evidence |
| Delivered At | DateTime | Yes | Exact timestamp when seller submitted fulfillment |
| Auto Release Date | DateTime | Yes | DeliveredAt + seven days for V1 |
| Fulfillment Status | Enum | Yes | DELIVERED |

# 58. Acceptance Criteria

**AC-001**  
The system shall not allow a seller to set DELIVERED without required evidence.

**AC-002**  
The system shall record the exact server timestamp when fulfillment is submitted.

**AC-003**  
The system shall calculate the V1 auto-release date as seven days after DeliveredAt.

**AC-004**  
The system shall not start the auto-release timer while the transaction is only FUNDS_SECURED.

**AC-005**  
The system shall notify the buyer after the transaction becomes DELIVERED.

# 59. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| No evidence | Prevent delivery confirmation |
| Unauthorized seller | Block operation |
| Transaction not FUNDS_SECURED | Block delivery confirmation |
| Upload failure | Keep transaction FUNDS_SECURED and allow retry |
| Duplicate submission | Prevent duplicate state transition |
| Evidence submitted after dispute | Block seller state manipulation |

# 60. Non-Functional Requirements

Evidence shall be securely stored and accessible only to authorized parties.

# 61. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| Object/File Storage | Fulfillment evidence | Internal | Secure access control |
| Notification Service | Buyer alert | Outbound | Notification failure shall not roll back transaction state |

# 62. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Missing evidence | "Upload fulfillment evidence before marking this order as delivered." | Block transition |
| Wrong status | "This transaction is not ready to be marked as delivered." | Block transition |
| Upload failed | "Evidence upload failed. Please try again." | Keep transaction secured |

# 63. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Transaction delivered | In-app/SMS/Email | Buyer | "Your item has been marked delivered. Confirm receipt or report an issue within 7 days." |

# 64. Buyer Confirmation & Auto-Release (FR-008)

## 64.1 Description

The system shall release seller funds when the buyer manually confirms receipt or when seven days have elapsed after the DELIVERED timestamp without an active dispute.

Platform fees shall be deducted according to the configured fee rule before the seller's cleared amount becomes available.

## 64.2 Actors

**Primary Actors**
- Buyer
- System Timer

**Secondary / System Actors**
- Seller
- Wallet Service

## 64.3 Preconditions

- Transaction shall be DELIVERED.
- For manual release, buyer shall be authenticated and associated with the transaction.
- For auto-release, current time shall be at or after AutoReleaseDate and transaction shall not be DISPUTED or already RELEASED/REFUNDED.

## 64.4 Postconditions

**Success**
- Transaction shall become RELEASED.
- Seller's pending escrow amount shall decrease.
- Seller's available balance shall increase by the net seller amount.
- Audit log shall record the release source as BUYER or SYSTEM.

**Failure**
- No double release shall occur.
- No release shall occur for a disputed or already resolved transaction.

## 64.5 User Story

As a buyer, I want to confirm receipt when I am satisfied, while knowing the system will automatically release the seller's money after the defined protection period if I do nothing.

# 65. Process Flow / General Flow

1. Buyer: Opens DELIVERED transaction.
2. Buyer: Reviews the item.
3. Buyer: Selects "Confirm Receipt", or does nothing.
4. System: For manual confirmation, validates buyer authorization.
5. System: For auto-release, checks AutoReleaseDate.
6. System: Checks that no dispute is active.
7. System: Calculates net seller amount after configured platform fees.
8. System: Changes status to RELEASED.
9. System: Moves the net amount from pending escrow to seller available balance.
10. System: Creates an audit log with the trigger source.
11. System: Notifies the seller and buyer as applicable.

# 66. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ------------ | ------------- |
| Released At | DateTime | No | Release timestamp |
| Release Trigger | Enum | No | BUYER_CONFIRMATION / SYSTEM_AUTO_RELEASE / ADMIN |
| Platform Fee | Decimal | Yes | Fee deducted according to configured rule |
| Seller Net Amount | Decimal | Yes | Amount credited to seller available balance |

# 67. Acceptance Criteria

**AC-001**  
A buyer confirmation shall release eligible funds exactly once.

**AC-002**  
The system shall automatically release eligible funds after seven days when no dispute exists.

**AC-003**  
A DISPUTED transaction shall not auto-release.

**AC-004**  
The system shall deduct the configured platform fee before crediting the seller's available balance.

**AC-005**  
Release shall be recorded in an immutable audit log.

# 68. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Buyer confirms twice | Process only once |
| Disputed transaction | Block release |
| Transaction already released | Return current resolved state without double credit |
| Timer retry | Idempotently process release |
| Wallet update failure | Preserve transaction consistency; do not mark release complete without corresponding financial update |

# 69. Non-Functional Requirements

The timer mechanism shall be reliable and recoverable after service restarts. Financial release shall be atomic/idempotent.

# 70. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| Scheduler/Event Queue | Auto-release | Internal | Must reliably process expired timers |
| Wallet Service | Seller settlement | Internal | Must maintain consistency |

# 71. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Dispute active | "This transaction is under dispute and cannot be released." | Block release |
| Already released | "This transaction has already been released." | Prevent duplicate release |
| Not eligible | "This transaction is not ready for release." | Block action |

# 72. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Manual release | In-app | Buyer/Seller | Release confirmation |
| Auto-release | In-app/SMS/Email | Buyer/Seller | Automatic release confirmation |
| Timer approaching expiry | In-app/notification | Buyer | Reminder to confirm or report issue |

# 73. Buyer Dispute & Escrow Freeze (FR-009)

## 73.1 Description

The system shall allow the buyer to report an eligible issue during the escrow protection period. A dispute shall freeze auto-release and keep the funds locked until an authorized resolution is completed.

## 73.2 Actors

**Primary Actors**
- Buyer

**Secondary / System Actors**
- Administrator / Customer Support
- Notification Service

## 73.3 Preconditions

- Transaction shall be DELIVERED.
- Transaction shall not already be RELEASED or REFUNDED.
- Buyer shall be the transaction buyer.
- Buyer shall submit required dispute evidence.

## 73.4 Postconditions

**Success**
- Transaction shall become DISPUTED.
- Auto-release shall be frozen.
- Dispute evidence shall be stored.
- Admin shall be alerted.

**Failure**
- No dispute shall be created for a released/refunded transaction.
- No financial funds shall be released as a side effect of dispute creation.

## 73.5 User Story

As a buyer, I want to report a problem with evidence so that my escrowed funds remain protected while the issue is investigated.

# 74. Process Flow / General Flow

1. Buyer: Selects "Report an Issue".
2. Buyer: Provides reason.
3. Buyer: Uploads mandatory evidence.
4. System: Validates buyer and transaction eligibility.
5. System: Creates dispute.
6. System: Changes transaction status to DISPUTED.
7. System: Freezes auto-release.
8. System: Records audit event.
9. System: Notifies admin and seller as appropriate.

# 75. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Dispute ID | ID | Yes | Unique dispute |
| Transaction ID | ID | Yes | Related escrow transaction |
| Initiator ID | ID | Yes | Buyer who opened dispute |
| Reason | Enum/String | Yes | Problem description/category |
| Evidence URL | String | Yes | Secure buyer evidence reference |
| Status | Enum | Yes | OPEN / UNDER_REVIEW / RESOLVED |
| Resolution Action | Enum | No | RELEASE_TO_SELLER / REFUND_TO_BUYER / SPLIT |
| Buyer Resolution Amount | Decimal | No | Amount assigned to buyer when resolved |
| Seller Resolution Amount | Decimal | No | Amount assigned to seller when resolved |
| Created At | DateTime | Yes | Creation timestamp |
| Updated At | DateTime | Yes | Last update timestamp |

# 76. Acceptance Criteria

**AC-001**  
The system shall require dispute evidence before creating a dispute.

**AC-002**  
A successful dispute shall change the escrow transaction to DISPUTED.

**AC-003**  
The auto-release timer shall not release a DISPUTED transaction.

**AC-004**  
The system shall reject disputes after the transaction has been RELEASED or REFUNDED.

# 77. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| No evidence | Prevent dispute |
| Dispute after release | Reject dispute |
| Duplicate dispute | Prevent duplicate active dispute |
| Unauthorized buyer | Block operation |
| Concurrent release/dispute | Use transactional state locking so only the valid first state transition succeeds |

# 78. Non-Functional Requirements

Dispute creation and state transition shall be atomic. Evidence shall be securely stored.

# 79. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| File/Object Storage | Dispute evidence | Internal | Secure access |
| Notification Service | Admin/seller notification | Outbound | Failure shall not undo dispute state |

# 80. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Missing evidence | "Upload evidence before reporting an issue." | Block dispute |
| Transaction already released | "This escrow has already been released and can no longer be disputed." | Block dispute |
| Invalid transaction state | "This transaction is not eligible for a dispute." | Block dispute |

# 81. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Dispute opened | In-app/SMS/Email | Admin | New dispute requiring review |
| Dispute opened | In-app | Seller | Transaction is under dispute |

# 82. Admin Dispute Resolution (FR-010)

## 82.1 Description

The system shall provide authorized administrators with a dispute-resolution workflow. Admins shall review seller fulfillment evidence and buyer dispute evidence and choose one of three supported outcomes:

1. Release to Seller
2. Refund to Buyer
3. Split Resolution

Admins shall provide reasoning notes before executing a resolution.

## 82.2 Actors

**Primary Actors**
- Administrator / Customer Support

**Secondary / System Actors**
- Buyer
- Seller
- StarPay
- Audit Log

## 82.3 Preconditions

- Admin shall be authenticated and authorized.
- Transaction shall be DISPUTED.
- Required evidence shall be accessible.

## 82.4 Postconditions

**Release to Seller**
- Transaction becomes RELEASED.
- Seller receives the applicable net amount.

**Refund to Buyer**
- Transaction becomes REFUNDED after the refund operation is successfully initiated/confirmed according to StarPay's refund behavior.

**Split Resolution**
- Buyer and seller amounts are calculated according to the admin's approved allocation.
- Corresponding financial records are created.
- Transaction is marked resolved according to the chosen resolution model.

**All outcomes**
- Reasoning notes and action shall be written to an immutable audit log.

## 82.5 User Story

As an admin, I want to review both sides of a dispute and resolve the funds fairly while leaving an auditable record of my decision.

# 83. Process Flow / General Flow

1. Admin: Opens the dispute dashboard.
2. System: Displays transaction, seller evidence, buyer evidence, payment information, and history.
3. Admin: Reviews evidence.
4. Admin: Selects Release to Seller, Refund to Buyer, or Split.
5. Admin: Provides mandatory reasoning notes.
6. System: Validates admin authorization and resolution amounts.
7. System: Executes internal financial state updates and required StarPay operation.
8. System: Creates immutable audit log.
9. System: Marks dispute RESOLVED.
10. System: Notifies affected users.

# 84. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Admin ID | ID | Yes | Resolving administrator |
| Resolution Action | Enum | Yes | RELEASE_TO_SELLER / REFUND_TO_BUYER / SPLIT |
| Reasoning Notes | String | Yes | Mandatory justification |
| Buyer Amount | Decimal | Conditional | Required for refund/split |
| Seller Amount | Decimal | Conditional | Required for release/split |
| Resolved At | DateTime | Yes | Resolution timestamp |

# 85. Acceptance Criteria

**AC-001**  
The system shall prevent an unauthorized user from resolving a dispute.

**AC-002**  
The system shall require reasoning notes before resolution.

**AC-003**  
A split resolution shall ensure buyer and seller allocations do not exceed the escrowed amount.

**AC-004**  
The system shall create an immutable audit record for every resolution.

**AC-005**  
A resolved dispute shall not be resolved a second time.

# 86. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Unauthorized admin | Block resolution |
| Missing reasoning | Prevent resolution |
| Invalid split | Reject allocation |
| Refund provider failure | Do not falsely mark refund completed |
| Duplicate admin submission | Idempotently prevent duplicate resolution |
| Concurrent admin resolution | Only one valid resolution shall succeed |

# 87. Non-Functional Requirements

Admin actions shall be strongly authorized and fully auditable. Financial resolution shall be transactional and idempotent.

# 88. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| StarPay Refund API | Refund buyer | Outbound | Exact endpoint based on StarPay documentation |
| Wallet/Settlement Service | Seller allocation | Internal | Must prevent double credit |
| Audit Log | Accountability | Internal | Immutable records |

# 89. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Missing notes | "Add reasoning notes before resolving this dispute." | Block resolution |
| Invalid split | "The buyer and seller allocations cannot exceed the escrow amount." | Block resolution |
| Already resolved | "This dispute has already been resolved." | Block duplicate resolution |
| Refund failed | "The refund could not be completed. No final refund status has been recorded." | Preserve safe financial state |

# 90. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Dispute resolved | In-app/SMS/Email | Buyer | Resolution result |
| Dispute resolved | In-app/SMS/Email | Seller | Resolution result |

# 91. Wallet & Settlement (FR-011)

## 91.1 Description

The system shall maintain a seller wallet that distinguishes pending escrow funds from available cleared funds. Dashboard values shall be derived from transaction and wallet state.

The seller dashboard shall display at minimum:
- Total Earnings
- Pending Escrow Funds
- Available Wallet Balance
- Active Transactions

## 91.2 Actors

**Primary Actors**
- Seller

**Secondary / System Actors**
- Escrow Service
- Payment/Settlement Service

## 91.3 Preconditions

- Seller shall be authenticated.

## 91.4 Postconditions

- Wallet values shall reflect successful escrow state changes.
- Released funds shall move from pending escrow to available balance.
- Refunded/disputed funds shall not be incorrectly shown as available seller funds.

## 91.5 User Story

As a seller, I want to clearly see what money is still locked and what money I can withdraw so that I understand my financial position.

# 92. Process Flow / General Flow

1. Seller: Opens dashboard.
2. System: Retrieves seller transaction/wallet data.
3. System: Aggregates pending and available amounts.
4. System: Displays Total Earnings, Pending Escrow, Available Balance, and Active Transactions.
5. System: Updates financial values after state-changing events.
6. System: Provides transaction history and status details.

# 93. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Wallet ID | ID | Yes | Unique seller wallet |
| User ID | ID | Yes | Wallet owner |
| Available Balance | Decimal | Yes | Cleared funds available for withdrawal |
| Pending Balance | Decimal | Yes | Funds locked in active escrow |
| Currency | String | Yes | Wallet currency |
| Updated At | DateTime | Yes | Last balance update |

# 94. Acceptance Criteria

**AC-001**  
Pending escrow funds shall not be included in available balance.

**AC-002**  
Released funds shall increase available balance by the correct net amount.

**AC-003**  
The dashboard shall display the required financial metrics.

**AC-004**  
Wallet changes shall be traceable to underlying transaction events.

# 95. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Seller attempts to withdraw pending funds | Reject |
| Duplicate release | Prevent double wallet credit |
| Concurrent wallet updates | Maintain atomic financial consistency |
| Calculation failure | Do not publish incorrect financial result |

# 96. Non-Functional Requirements

Financial calculations shall use precise decimal arithmetic appropriate for currency. Financial state changes shall be atomic and auditable.

# 97. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| PostgreSQL | Wallet/transaction records | Internal | Financial state shall be transactionally consistent |
| WebSocket/Realtime mechanism | Dashboard updates | Bidirectional | Optional implementation mechanism; final design shall remain consistent |

# 98. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Pending funds withdrawal | "You can only withdraw cleared funds." | Reject |
| Insufficient available balance | "Insufficient balance. Enter a lower amount." | Reject |
| Unauthorized wallet access | "You are not authorized to access this wallet." | Block |

# 99. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Funds released | In-app/SMS | Seller | Available balance updated |
| Refund/dispute resolution | In-app | Seller | Wallet/transaction outcome |

# 100. Seller Withdrawal (FR-012)

## 100.1 Description

The system shall allow a verified seller to withdraw cleared funds from the available wallet balance to the bank account associated with the verified KYC profile using StarPay payout/transfer functionality.

## 100.2 Actors

**Primary Actors**
- Seller

**Secondary / System Actors**
- StarPay
- KYC/Bank Verification
- Wallet Service

## 100.3 Preconditions

- Seller shall be authenticated.
- KYC status shall be VERIFIED.
- Seller shall have an available balance greater than or equal to the withdrawal amount.
- Verified bank information shall exist.

## 100.4 Postconditions

**Success**
- Withdrawal shall be recorded.
- Available balance shall be reserved/decreased according to the payout lifecycle.
- StarPay payout reference shall be recorded.
- Final payout status shall be recorded.

**Failure**
- No withdrawal shall exceed the available balance.
- Provider failure shall not falsely mark the payout as completed.

## 100.5 User Story

As a verified seller, I want to withdraw my cleared earnings to my verified bank account.

# 101. Process Flow / General Flow

1. Seller: Enters withdrawal amount.
2. System: Validates KYC and available balance.
3. System: Creates withdrawal record in PENDING.
4. System: Reserves the requested amount to prevent concurrent overspending.
5. System: Sends payout/transfer request to StarPay.
6. StarPay: Processes the payout.
7. System: Updates withdrawal to PROCESSING, COMPLETED, or FAILED according to authoritative provider status.
8. System: Records provider reference.
9. System: Updates wallet consistently.
10. System: Creates audit record.
11. System: Notifies seller.

# 102. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Withdrawal ID | ID | Yes | Unique withdrawal |
| User ID | ID | Yes | Seller |
| Amount | Decimal | Yes | Requested amount |
| Status | Enum | Yes | PENDING / PROCESSING / COMPLETED / FAILED |
| Bank Account Number | String | Yes | Verified payout destination snapshot/reference |
| Bank Code | String | Yes | Verified bank identifier |
| StarPay Transfer Reference | String | No | Provider payout reference |
| Failure Reason | String | No | Provider/system failure explanation |
| Created At | DateTime | Yes | Creation timestamp |
| Updated At | DateTime | Yes | Last update timestamp |

# 103. Acceptance Criteria

**AC-001**  
The system shall reject a withdrawal greater than the seller's available balance.

**AC-002**  
The system shall reject withdrawals when required KYC status is not VERIFIED.

**AC-003**  
The system shall prevent concurrent withdrawals from spending the same available funds twice.

**AC-004**  
The system shall record the StarPay transfer reference where provided.

**AC-005**  
A provider failure shall not be recorded as COMPLETED.

# 104. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Insufficient balance | Reject withdrawal |
| KYC not verified | Reject withdrawal |
| StarPay unavailable | Keep safe pending/failed state and allow controlled retry |
| Duplicate withdrawal submission | Prevent duplicate payout |
| Provider timeout | Reconcile provider status before retrying financial operation |
| Failed payout | Restore/release reserved funds according to payout failure policy |
| Concurrent withdrawals | Lock/reserve funds transactionally |

# 105. Non-Functional Requirements

Withdrawal operations shall be idempotent and auditable. Sensitive bank details shall not be logged in plaintext.

# 106. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| StarPay Payout/Transfer API | Seller outflow | Outbound | Exact endpoint based on StarPay API |
| StarPay payout status/callback | Payout confirmation | Inbound | Use provider reference and idempotency |
| KYC Profile | Verified bank destination | Internal | Destination must match verified information |

# 107. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Amount exceeds available | "Insufficient balance. Enter a lower amount." | Reject |
| KYC incomplete | "Complete identity and bank verification before withdrawing funds." | Reject |
| Payout failed | "Your withdrawal could not be completed. Your funds remain protected." | Mark FAILED and restore funds according to policy |
| Duplicate request | "This withdrawal request is already being processed." | Do not create another payout |

# 108. Notifications

| **Trigger** | **Channel** | **Recipient** | **Content / Purpose** |
| ----------- | ----------- | ------------- | --------------------- |
| Withdrawal submitted | In-app | Seller | Withdrawal request received |
| Withdrawal completed | In-app/SMS | Seller | Funds sent to verified bank account |
| Withdrawal failed | In-app/SMS | Seller | Failure and next action |

# 109. Notifications (FR-013)

## 109.1 Description

The system shall notify users of important authentication, payment, fulfillment, dispute, release, refund, and withdrawal events.

## 109.2 Actors

**Primary Actors**
- Buyer
- Seller
- Administrator

**Secondary / System Actors**
- Notification Service

## 109.3 Preconditions

- A notification-triggering event shall have occurred.

## 109.4 Postconditions

- Notification shall be queued/sent through the configured channel.
- Notification failure shall not reverse a successful financial transaction.

## 109.5 User Story

As a user, I want timely status notifications so that I know what is happening to my money and transaction.

# 110. Process Flow / General Flow

1. System: Detects a notification-triggering event.
2. System: Builds the notification from the event.
3. System: Sends/queues the notification.
4. System: Records delivery attempt where supported.
5. User: Receives the notification.

# 111. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Notification ID | ID | Yes | Unique notification |
| User ID | ID | Yes | Recipient |
| Type | Enum | Yes | OTP / PAYMENT / DELIVERY / DISPUTE / RELEASE / REFUND / WITHDRAWAL / KYC |
| Title | String | Yes | Notification title |
| Message | String | Yes | Notification content |
| Read | Boolean | Yes | In-app read state |
| Created At | DateTime | Yes | Creation timestamp |

# 112. Acceptance Criteria

**AC-001**  
The system shall notify the seller when funds become secured.

**AC-002**  
The system shall notify the buyer when the seller marks the transaction DELIVERED.

**AC-003**  
The system shall notify relevant parties when a dispute is opened/resolved.

**AC-004**  
The system shall notify the seller when funds become available and when a withdrawal completes or fails.

**AC-005**  
Notification failure shall not roll back a successful financial state change.

# 113. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Notification provider unavailable | Queue/retry where supported |
| Duplicate event | Avoid duplicate user notifications where possible |
| Invalid recipient | Log failure without changing transaction state |

# 114. Non-Functional Requirements

Notification processing shall be decoupled from core financial state transitions.

# 115. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| SMS/Email/Push Provider | User notifications | Outbound | Provider may vary |
| In-app notification store | Notification history | Internal | Optional channels depend on product implementation |

# 116. Validation & Error Messages

Notification failures shall not be presented as financial transaction failures unless the underlying financial operation actually failed.

# 117. Auditability & Transaction History (FR-014)

## 117.1 Description

The system shall maintain an immutable audit history for financial and important transaction state changes.

Every financial state change shall record the trigger source, timestamp, transaction, action, and relevant actor/reasoning.

## 117.2 Actors

**Primary Actors**
- Buyer
- Seller
- Administrator

**Secondary / System Actors**
- System Timer
- Payment Service

## 117.3 Preconditions

- A state-changing event shall occur.

## 117.4 Postconditions

- An audit record shall be created.
- Audit records shall not be editable through normal application operations.

## 117.5 User Story

As an administrator, I want an immutable history of transaction decisions and state changes so that financial activity is accountable and traceable.

# 118. Process Flow / General Flow

1. User/System/Admin: Performs a state-changing action.
2. System: Validates the transition.
3. System: Updates the transaction.
4. System: Creates the audit event in the same logical financial operation.
5. Admin: Can review the audit history according to authorization.

# 119. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Audit Log ID | ID | Yes | Unique audit record |
| Transaction ID | ID | Conditional | Related transaction |
| Actor ID | ID | Conditional | User/admin when applicable |
| Actor Type | Enum | Yes | BUYER / SELLER / ADMIN / SYSTEM |
| Action | Enum/String | Yes | State-changing action |
| Reasoning Notes | String | Conditional | Required for admin dispute resolutions |
| Timestamp | DateTime | Yes | Server timestamp |
| Trigger Source | Enum | Yes | BUYER / SELLER / ADMIN / SYSTEM / STARPAY |

# 120. Acceptance Criteria

**AC-001**  
Every lock, dispute, release, refund, split, and payout state change shall create an audit event.

**AC-002**  
Admin dispute resolution shall require reasoning notes.

**AC-003**  
Audit records shall identify the trigger source.

**AC-004**  
Normal application users shall not be able to edit or delete audit records.

# 121. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Audit write failure | Financial state change shall not be committed without required audit consistency |
| Unauthorized audit access | Block access |
| Attempt to modify audit | Reject |

# 122. Non-Functional Requirements

Audit logs shall be append-only/immutable at the application level and protected by strict access controls.

# 123. Dependencies / Integrations

| **Dependency / Integration** | **Purpose** | **Direction** | **Notes** |
| ---------------------------- | ----------- | ------------- | --------- |
| PostgreSQL | Audit persistence | Internal | Index transaction, actor, and timestamp |

# 124. Validation & Error Messages

| **Condition** | **Validation / Error Message** | **System Action** |
| ------------- | ------------------------------ | ----------------- |
| Unauthorized audit access | "You are not authorized to view this audit history." | Block access |
| Audit failure | Internal error; do not expose sensitive implementation details | Preserve financial consistency |

# 125. Notifications

Audit creation itself does not require a user notification unless linked to a business event.

# 126. Authorization, State Validation & Idempotency (FR-015)

## 126.1 Description

The system shall enforce all financial and transaction state transitions on the server. Client applications shall never be trusted to directly set financial statuses or balances.

The system shall prevent duplicate processing of payments, releases, refunds, withdrawals, and other financial operations.

## 126.2 Actors

**Primary Actors**
- Buyer
- Seller
- Administrator

**Secondary / System Actors**
- StarPay
- System Scheduler

## 126.3 Preconditions

- User shall be authenticated for protected operations.
- User shall be authorized for the requested resource/action.

## 126.4 Postconditions

- Only valid state transitions shall be committed.
- Duplicate requests shall not produce duplicate financial effects.

## 126.5 User Story

As a platform owner, I want every financial operation to be validated and idempotent so that retries, duplicate taps, webhooks, and concurrent requests cannot create financial inconsistencies.

# 127. Process Flow / General Flow

1. Client: Sends request.
2. System: Authenticates request.
3. System: Authorizes resource ownership/role.
4. System: Validates current transaction state.
5. System: Checks idempotency key/reference.
6. System: Performs atomic business operation.
7. System: Writes audit information.
8. System: Returns result.

# 128. Attributes

| **Attribute Name** | **Type** | **Required** | **Description** |
| ------------------ | -------- | ---------- | ------------- |
| Idempotency Key | String | Conditional | Unique client/provider operation key |
| Transaction ID | ID | Conditional | Safe-gebeya transaction |
| Provider Reference | String | Conditional | StarPay operation reference |
| Current Status | Enum | Yes | Current lifecycle state |
| Requested Action | Enum | Yes | Operation being attempted |

# 129. Acceptance Criteria

**AC-001**  
The server shall reject unauthorized state-changing requests.

**AC-002**  
The server shall validate the current status before every financial state transition.

**AC-003**  
Duplicate payment callbacks shall not double-fund escrow.

**AC-004**  
Duplicate release requests shall not double-credit the seller.

**AC-005**  
Duplicate withdrawal requests shall not double-payout.

**AC-006**  
Concurrent operations shall preserve financial consistency.

# 130. Negative / Exception Scenarios

| **Scenario** | **Expected System Behavior** |
| ------------ | ----------------------------- |
| Duplicate request | Return existing operation/result where safe |
| Invalid state transition | Reject without financial mutation |
| Unauthorized action | Return authorization error |
| Session expiry | Require authentication |
| Concurrent update | Use transactional locking/versioning |
| Provider retry | Use provider reference/idempotency |
| Partial processing | Reconcile before retrying financial operation |

# 131. Non-Functional Requirements

## 131.1 Performance

- APIs shall support the expected V1 transaction volume.
- Dashboard updates should feel near-real-time.
- Loading states shall be displayed for operations that do not complete immediately.

## 131.2 Security

- All authenticated and financial APIs shall use HTTPS/TLS.
- Authorization shall be enforced server-side.
- Passwords shall be hashed securely.
- API keys and provider secrets shall be stored in environment/secrets configuration.
- Sensitive KYC and bank data shall not be exposed in logs.
- Financial operations shall be audit logged.
- File evidence shall be protected by authorization checks.
- Webhook authenticity shall be validated according to StarPay requirements.

## 131.3 Reliability / Availability

- Financial operations shall be idempotent.
- Database transactions shall preserve consistency.
- Payment and payout operations shall support safe retry/reconciliation.
- Auto-release processing shall recover after application restarts.
- Provider failures shall not cause false financial success.

## 131.4 Usability

- The interface shall clearly distinguish PENDING, FUNDS_SECURED, DELIVERED, DISPUTED, RELEASED, and REFUNDED states.
- Validation messages shall explain what the user must correct.
- Buyer and seller actions shall be visually distinct.
- Product forms shall show only relevant category specifications.
- The application shall be responsive and use the same backend across web/mobile layouts.
- The Figma design shall guide visual implementation; incomplete visual details shall not override PRD business rules.

## 131.5 Maintainability

- Business rules such as platform fees and auto-release duration shall be configurable where appropriate.
- Category-specific product specifications shall be data/configuration driven where practical.
- StarPay integration shall be isolated behind a payment service boundary.
- Financial state transitions shall be implemented in a centralized service layer rather than scattered across handlers.
- Database models and API contracts shall use explicit enums/status transitions.
- Logs shall provide sufficient information for debugging without exposing secrets.

# 132. Core Transaction Lifecycle

The escrow transaction shall use the following V1 lifecycle states:

```text
PENDING
   ↓
FUNDS_SECURED
   ↓
DELIVERED
   ↓
RELEASED
```

Exception path:

```text
DELIVERED
   ↓
DISPUTED
   ↓
RELEASED / REFUNDED / SPLIT
```

Rules:

- PENDING = transaction created but payment has not been authoritatively secured.
- FUNDS_SECURED = StarPay payment has been verified and funds are held for the transaction.
- DELIVERED = seller has submitted mandatory fulfillment evidence and the seven-day V1 timer has started.
- DISPUTED = buyer has submitted a valid issue with evidence; automatic release is frozen.
- RELEASED = funds have been allocated to the seller's cleared balance according to the applicable release decision.
- REFUNDED = funds have been allocated for buyer refund according to the resolution process.
- SPLIT = dispute resolution allocates defined amounts to both parties; the financial resolution record shall preserve the exact allocations.

# 133. Core Withdrawal Lifecycle

```text
PENDING
   ↓
PROCESSING
   ↓
COMPLETED
```

Failure path:

```text
PROCESSING
   ↓
FAILED
```

# 134. KYC Lifecycle

```text
PENDING
   ↓
VERIFIED
```

or:

```text
PENDING
   ↓
REJECTED
   ↓
PENDING
```

# 135. Dispute Lifecycle

```text
OPEN
   ↓
UNDER_REVIEW
   ↓
RESOLVED
```

The related transaction shall remain financially frozen while the dispute is unresolved.

# 136. Database / Data Model Requirements

The V1 backend shall account for at least the following persistent entities:

### User

- ID
- Name
- Phone
- PasswordHash
- AccountStatus
- PhoneVerified
- CreatedAt
- UpdatedAt

### Wallet

- ID
- UserID
- AvailableBalance
- PendingBalance
- Currency
- CreatedAt
- UpdatedAt

### KYCProfile

- ID
- UserID
- DocumentURL
- BankAccountName
- BankAccountNumber
- BankCode
- Status
- RejectionReason
- VerifiedAt
- CreatedAt
- UpdatedAt

### Seller/Product

- ID
- SellerID
- PublicProductID
- Name
- Category
- Price
- Description
- CategorySpecifications
- Status
- CreatedAt
- UpdatedAt

### EscrowTransaction

- ID
- ProductID
- BuyerID
- SellerID
- ItemAmount
- PlatformFee
- TotalAmount
- SellerNetAmount
- Status
- DeliveryEvidenceURL
- DeliveredAt
- AutoReleaseDate
- StarPayPaymentReference
- CreatedAt
- UpdatedAt

### Dispute

- ID
- TransactionID
- InitiatorID
- Reason
- EvidenceURL
- Status
- ResolutionAction
- BuyerResolutionAmount
- SellerResolutionAmount
- CreatedAt
- UpdatedAt

### AuditLog

- ID
- TransactionID
- ActorID
- ActorType
- Action
- ReasoningNotes
- TriggerSource
- Timestamp

### Withdrawal

- ID
- UserID
- Amount
- Status
- BankAccountNumberReference/Snapshot
- BankCode
- StarPayTransferReference
- FailureReason
- CreatedAt
- UpdatedAt

### PaymentWebhook / PaymentEvent

- ID
- Provider
- EventID
- TransactionID
- ProviderReference
- Payload/metadata as safely retained
- ProcessingStatus
- ProcessedAt
- CreatedAt

The provider event identifier/reference shall be uniquely constrained where appropriate to prevent duplicate financial processing.

### Notification

- ID
- UserID
- Type
- Title
- Message
- IsRead
- CreatedAt

# 137. API / Backend V1 Requirements

The backend shall expose protected and public endpoints according to the final API contract.

Minimum functional endpoint groups shall include:

### Authentication

```text
POST /api/auth/request-otp
POST /api/auth/verify-otp
POST /api/auth/register
POST /api/auth/login
```

### Profile / Seller

```text
GET /api/profile
GET /api/wallet
GET /api/kyc
POST /api/kyc
```

### Products / Unified Seller Link

```text
GET /api/store/:sellerToken
POST /api/products
GET /api/products/:publicProductId
PUT /api/products/:publicProductId
```

Product update rules shall preserve transaction snapshots and shall not modify financial data for existing transactions.

### Checkout / Escrow

```text
POST /api/transactions
GET /api/transactions/:id
POST /api/transactions/:id/confirm-receipt
POST /api/transactions/:id/deliver
POST /api/transactions/:id/dispute
```

### StarPay

```text
POST /api/payments/starpay/initiate
POST /api/webhooks/starpay
```

The exact request/response structure shall follow StarPay's current API documentation.

### Admin

```text
GET /api/admin/disputes
GET /api/admin/disputes/:id
POST /api/admin/disputes/:id/resolve
```

### Withdrawal

```text
POST /api/withdrawals
GET /api/withdrawals
GET /api/withdrawals/:id
```

# 138. Design / Figma Implementation Requirement

The frontend shall be implemented using the Safe-gebeya Figma design as the primary visual reference.

The Figma design is currently incomplete. Engineering shall therefore:

1. Follow existing Figma screens for layout, visual hierarchy, components, typography, spacing, and interaction patterns.
2. Preserve the PRD-defined business rules even when a screen is incomplete.
3. Not invent financial behavior that conflicts with this PRD.
4. Use the same responsive application/backend architecture for mobile and desktop layouts.
5. Maintain consistent transaction statuses and actions across all responsive layouts.
6. When a required screen is not yet designed, implement the minimum UI necessary to support the defined user flow and keep it consistent with the existing design system.
7. Treat future Figma updates as design refinements unless they explicitly change an approved product requirement.

# 139. V1 Minimum Success Criteria

V1 shall be considered successful when the system can complete the following end-to-end flows:

### Happy Path

1. Seller creates and verifies an account.
2. Seller completes required KYC.
3. Seller creates products with category-specific specifications.
4. Seller shares one unified Safe-gebeya link and places the relevant Product ID in a social-media post/message.
5. Buyer opens the seller link and identifies the product using its Product ID.
6. Buyer pays through StarPay.
7. StarPay confirms payment through the authoritative callback/webhook.
8. Transaction becomes FUNDS_SECURED.
9. Seller fulfills the order and uploads evidence.
10. Transaction becomes DELIVERED.
11. Buyer confirms receipt OR seven days pass.
12. Transaction becomes RELEASED.
13. Seller's cleared balance increases by the net amount.
14. Seller withdraws cleared funds through StarPay.
15. Withdrawal becomes COMPLETED after authoritative payout confirmation.

### Exception Path

1. Buyer receives the item.
2. Buyer reports an issue within the eligible window.
3. Buyer uploads evidence.
4. Transaction becomes DISPUTED.
5. Auto-release is frozen.
6. Admin reviews buyer and seller evidence.
7. Admin records mandatory reasoning.
8. Admin chooses Release to Seller, Refund to Buyer, or Split.
9. System records the financial resolution and immutable audit event.
10. Relevant users are notified.

# 140. Important Business Rules Summary

1. Safe-gebeya is an escrow/trust layer, not a courier service.
2. Sellers physically fulfill/deliver their own orders.
3. Each seller has one persistent public Safe-gebeya link for all products.
4. Each product has a unique public Product ID.
5. Sellers should include the Product ID in the social-media post/message for that item.
6. Buyers use the seller's unified link and Product ID to identify the exact product.
7. Product forms shall change according to category.
8. Electronics, clothing, shoes, phones/computers, appliances, beauty, home/furniture, and other categories shall have relevant configurable specifications.
9. Product price shall be non-negative.
10. Once an escrow transaction is created, its financial price snapshot shall not change.
11. Buyer payments use StarPay.
12. Seller payouts use StarPay's supported payout/transfer mechanism.
13. Payment success shall be confirmed by an authoritative StarPay callback/webhook, not merely by frontend redirection.
14. Duplicate payment/payout callbacks shall be safely ignored or reconciled.
15. Payment-secured state is FUNDS_SECURED.
16. Seller fulfillment evidence is mandatory before DELIVERED.
17. DELIVERED starts the seven-day V1 auto-release timer.
18. Buyer can confirm receipt before the timer expires.
19. Buyer can dispute during the eligible protection window.
20. DISPUTED freezes automatic release.
21. Released funds move to the seller's available wallet balance after applicable platform fees.
22. Sellers cannot withdraw pending escrow funds.
23. Seller withdrawals require verified KYC and sufficient available balance.
24. Admin dispute resolutions require reasoning notes.
25. Release, refund, split, dispute, payment, and payout events shall be auditable.
26. All financial state transitions shall be validated server-side and idempotent.
27. Notification failure shall not reverse a successfully completed financial state transition.
28. The PRD defines business behavior; the Figma design defines visual presentation and interaction patterns where designed.
