# Stage 1: Discover and Frame
## Project Problem Discovery & Selection

### 1. Background and Context

Banks, insurance companies, and fintech organisations are required to verify a customer's identity and address before activating an account. In India, this process is governed by applicable Know Your Customer (KYC) regulations, including the Reserve Bank of India's Master Direction on KYC for regulated entities.

A typical onboarding process involves filling out an application form, uploading identity and address documents, undergoing verification, and receiving an approval or rejection. When document issues are discovered only after submission, the process becomes time-consuming for both customers and verification teams.

Our project focuses on improving this experience by identifying common document issues at the point of upload, before an application enters the manual review process.

### 2. Problem Discovery

During our initial problem exploration, we identified three potential challenges in the customer onboarding process.

| Candidate Problem | Primary Stakeholders Affected | Observed Challenge | Impact | Feasibility in a 4-Hour Prototype | Measurable Outcomes | Demo Potential |
|---|---|---|---|---|---|---|
| **A. Document errors are detected too late** | Customers and verification teams | Blurry, expired, mismatched, or incomplete documents are rejected after submission | High: leads to rejection, resubmission, onboarding delays, and additional review effort | High: OCR and an LLM can be applied to a limited set of document types | First-time rejection rate, resubmissions, onboarding readiness time | High: upload an incorrect document and demonstrate immediate feedback |
| **B. Customers are unsure which documents to submit** | Customers | Requirements may be unclear or difficult to understand | Medium: increases confusion and incorrect submissions | High: can be addressed using a retrieval-based guidance system (RAG) | Reduction in incorrect submissions | Medium |
| **C. Verification teams are overloaded with manual checks** | Employees and operations teams | Applications are reviewed sequentially, including those that are already complete and correct | High: increases processing time and operational workload | Medium: requires representative application data and prioritisation logic | Review time per application | Medium |

### 3. Selected Problem

**We have selected Problem A: Document errors are detected too late.**

#### Problem Statement

During digital customer onboarding, applicants frequently submit documents that may be blurry, expired, mismatched, or incomplete. These issues are often identified only during manual verification, resulting in application rejection, repeated submissions, delayed account activation, and avoidable workload for verification teams.

Currently, applicants may not receive clear and immediate feedback at the time of document upload. As a result, they are unable to correct errors before submitting their applications.

We aim to address this gap by developing an AI-assisted document validation system that provides immediate, actionable feedback during onboarding.

#### Why We Selected This Problem

- **Addresses a root cause:** Incorrect or poor-quality document submissions contribute to customer confusion, repeated reviews, and operational delays.
- **Benefits multiple stakeholders:** Applicants receive timely guidance, while verification teams receive more complete and consistent applications.
- **Achievable within the hackathon timeframe:** A focused prototype can use OCR, rule-based validation, and an LLM for field extraction and user-friendly explanations.
- **Demonstrates measurable value:** The solution can be evaluated using a controlled set of synthetic applications and a clear before-and-after demonstration.

### 4. Project Assumptions

To keep the prototype focused, feasible, and privacy-conscious, we have defined the following assumptions:

- The prototype will use synthetic or sample documents only. No real customer personal data will be collected or stored.
- The initial version will support three document categories: identity proof, address proof, and photograph.
- Documents will be in English.
- The solution will represent a generic bank or financial services organisation.
- AI will assist with document checks, while the final approval or rejection decision will remain with a human reviewer.
- Validation results will be advisory and will not be presented as official legal or government verification.

### 5. Risks, Limitations, and Mitigation

| Risk or Limitation | Mitigation |
|---|---|
| OCR may misread text in low-quality images | Display confidence or validation warnings and allow the applicant to retry or request human review |
| LLM output may be inaccurate | Use deterministic, rule-based checks for expiry dates and field matching wherever possible; use the LLM primarily for extraction assistance and explanations |
| Sensitive information may be exposed | Use synthetic data, minimise data retention, mask document numbers in the interface, and apply secure storage practices if storage is used |
| Automated checks may produce unfair or incorrect flags | Explain each flag clearly and retain human authority over final decisions |
| Prototype checks may not reflect official verification | Clearly communicate that the system provides preliminary assistance and does not replace regulatory or government verification |

### 6. Project Scope

#### In Scope

- Customer onboarding application form
- Document upload interface
- AI-assisted document validation
- Immediate feedback and correction guidance
- Application status page
- Basic reviewer dashboard

#### Out of Scope

- Direct integration with government verification APIs
- Liveness detection or facial matching
- Payment processing
- Multi-language document support
- Automated final approval or rejection

### 7. Proposed Outcome

Our proposed solution is an **AI-assisted KYC document pre-validation system** that identifies common document issues during the onboarding process and explains how applicants can correct them before submission.

By moving basic document quality and consistency checks closer to the upload stage, the prototype aims to reduce avoidable rejections, minimise repeated submissions, improve the applicant experience, and help verification teams focus on applications that require human judgement.
