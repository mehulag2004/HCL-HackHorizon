# Stage 2: Design
## Solution Design & Technical Approach

### 1. User Journeys

Our solution is designed around two primary users: the customer completing the onboarding process and the reviewer responsible for verifying submitted applications.

#### Customer Journey

1. The customer registers and begins an application by entering details such as name, date of birth, address, and ID number.
2. The customer uploads the required documents: identity proof, address proof, and photograph.
3. The system validates each document and provides feedback within seconds. Each document receives one of the following statuses:
   - **Passed:** The document meets the prototype's validation checks.
   - **Fix needed:** A potential issue is identified, along with a plain-language explanation.
   - **Unreadable:** The document quality is insufficient for reliable processing.
4. The customer re-uploads only the documents that require correction.
5. Once the required checks are complete, the application status changes to **Ready for review**.
6. The reviewer makes the final decision. The customer is notified when the application is approved, rejected, or requires additional information.

#### Reviewer Journey

1. The reviewer opens the dashboard, where applications can be filtered by statuses such as **Ready for review** and **Flagged**.
2. The reviewer views the form details alongside the fields extracted from the submitted documents.
3. The system displays validation flags, confidence information, and explanations to support the review.
4. The reviewer chooses to approve the application, reject it, or request additional information.
5. If additional information is requested, the reviewer may provide a note. The system can assist in rewriting the note in clear, customer-friendly language.

#### Application Status Flow

`Draft → Needs action ⇄ Ready for review → Approved / Rejected`

The status flow keeps customers informed and helps reviewers understand which applications require attention.

### 2. System Architecture

The proposed prototype uses a modular architecture in which the customer and reviewer interfaces communicate with a backend API. The backend manages authentication, applications, document uploads, status updates, and notifications. A separate AI service performs document validation.

```text
┌──────────────────────┐       REST       ┌──────────────────────────────┐
│ React                │ ◄──────────────► │ Node.js / Express API        │
│ Customer Interface   │                  │ Authentication               │
│ Reviewer Dashboard   │                  │ Applications and Status      │
└──────────────────────┘                  │ Notifications                │
                                         └──────────┬───────────┬────────┘
                                                    │           │
                                         ┌──────────▼────┐  ┌───▼─────────────┐
                                         │ MongoDB      │  │ Flask AI Service│
                                         │ Users        │  │ Validation      │
                                         │ Applications │  │ Pipeline         │
                                         │ Documents    │  └───┬─────────────┘
                                         │ Results      │      │
                                         │ Audit Logs   │  ┌───▼────────────────┐
                                         └──────────────┘  │ 1. Quality Check   │
                                                           │ 2. OCR             │
                                         ┌──────────────┐  │ 3. Field Extraction│
                                         │ File Storage│◄─│ 4. Rule Engine     │
                                         │ Local / S3  │  │ 5. Explanation     │
                                         └──────────────┘  └────────────────────┘
```

#### Architectural Rationale

We propose keeping the AI pipeline in a separate Flask service to maintain separation of concerns. This allows the validation logic to be tested independently, updated without major changes to the main backend, and adapted to different OCR or language models as needed.

For the hackathon prototype, local file storage may be used. A cloud storage solution such as S3 can be considered for a production-oriented deployment.

### 3. AI-Assisted Validation Pipeline

The document validation pipeline is the core component of our demonstration. It combines image processing, OCR, structured field extraction, deterministic validation rules, and user-friendly explanations.

| Stage | Function | Proposed Technology |
|---|---|---|
| **1. Image quality assessment** | Checks blur, brightness, resolution, and possible cropping | OpenCV |
| **2. OCR** | Extracts text from the uploaded document | Tesseract or EasyOCR; a vision model may be considered |
| **3. Field extraction** | Converts extracted text into structured fields such as name, date of birth, ID number, address, issue date, and expiry date | LLM with a strict JSON schema |
| **4. Rule engine** | Performs deterministic checks, including name matching, date-of-birth matching, expiry validation, document recency where applicable, and ID format checks | Python |
| **5. Explanation generation** | Converts validation failures into clear, actionable guidance for the customer | LLM |
| **6. Confidence assessment** | Routes low-confidence OCR or extraction results for human review instead of presenting them as reliable findings | Confidence thresholds |

#### Key Design Principle

**The LLM assists with extraction and explanation; deterministic rules determine validation outcomes.**

This approach makes the system more consistent, explainable, and auditable while reducing the risk of unsupported conclusions from the language model. Low-confidence results will be clearly flagged and will not automatically lead to final rejection.

### 4. Database Design

The prototype will use MongoDB to store user accounts, application information, uploaded document metadata, validation results, and reviewer activity.

#### Users

`_id, name, email, passwordHash, role (customer | reviewer)`

Stores account information and user roles.

#### Applications

`_id, userId, formData { fullName, dob, address, idNumber }, status, createdAt, updatedAt`

Stores the applicant's form details and the current application status.

#### Documents

`_id, applicationId, type (id | address | photo), filePath, version, uploadedAt`

Stores document metadata and version information.

#### Validation Results

`_id, documentId, qualityScore, extractedFields {}, checks [{ rule, passed, message }], confidence, createdAt`

Stores quality assessment, extracted fields, rule-check results, and confidence information.

#### Audit Log

`_id, applicationId, actor, action, timestamp`

Records important actions performed by customers and reviewers.

#### Document and Result History

The design retains document versions and their corresponding validation results during the prototype, allowing the system to display resubmission history and support evaluation. A real deployment would apply a defined retention and deletion policy.

### 5. API Design

The backend will expose REST endpoints for authentication, application management, document upload, validation results, and reviewer actions.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/applications` | Create a new application |
| GET | `/api/applications/:id` | Retrieve application details and status |
| POST | `/api/applications/:id/documents` | Upload a document and trigger validation |
| GET | `/api/applications/:id/results` | Retrieve per-document validation feedback |
| GET | `/api/reviewer/applications?status=` | Retrieve reviewer applications filtered by status |
| PATCH | `/api/reviewer/applications/:id` | Approve, reject, or request additional information |
| POST | `/validate` (Flask service) | Execute the validation pipeline for a document |

The main backend will communicate with the Flask service internally. The AI service will return structured validation results for the application backend to store and display.

### 6. Security and Privacy

Privacy and security are important design considerations because identity documents may contain sensitive personal information.

Our prototype will follow these safeguards:

- **Synthetic data:** Use synthetic or sample documents for development and demonstration.
- **Data masking:** Mask ID numbers in the interface, displaying only the last four digits where appropriate.
- **Role-based access control:** Customers can access only their own applications, while reviewer access is restricted to authorised users.
- **File validation:** Validate file types and size limits before processing uploads.
- **Secure file handling:** Store uploaded files outside the publicly accessible application directory.
- **Audit logging:** Record reviewer actions and important application status changes.
- **Retention policy:** In a real deployment, documents would be deleted or securely archived according to an approved retention policy after the relevant decision and legal requirements.
- **Human oversight:** The AI system will not make the final approval or rejection decision.

### 7. Expected Design Outcome

The proposed design brings document quality checks and consistency validation into the early stages of onboarding. Customers receive immediate guidance when a document needs correction, while reviewers receive structured information and transparent validation results.

The architecture is intentionally modular and limited to the requirements of a hackathon prototype, while keeping privacy, explainability, and human review central to the design.
