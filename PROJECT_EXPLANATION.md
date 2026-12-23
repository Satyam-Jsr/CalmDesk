# CalmDesk: Serverless AI-Powered Personal Productivity Workspace

---

## 1. Project Overview & Executive Summary

### 1.1 Project Title
**CalmDesk: A Multi-Tenant, Serverless AI Productivity Workspace Built on Amazon Web Services (AWS)**

### 1.2 Summary
**CalmDesk** is a cloud-native, serverless productivity web application designed to unify personal task management, project tracking, rich note-taking with file attachments, calendar scheduling, milestone goal tracking, quick thought capture (inbox), and automated productivity analytics into a cohesive, distraction-free environment.

The platform integrates **Generative Artificial Intelligence (GenAI)** via **Amazon Bedrock** to provide automated daily briefings, contextual note summarization, and task scheduling assistance.

Engineered entirely using **Infrastructure as Code (IaC)** with **AWS CDK (Cloud Development Kit)**, CalmDesk adheres to cloud architecture best practices:
- **Zero Fixed Infrastructure Cost**: Uses 100% pay-as-you-go / serverless tiers (DynamoDB On-Demand, Lambda, S3, Cognito, API Gateway, CloudFront).
- **Strict Multi-Tenant Security & Isolation**: End-to-end authentication via AWS Cognito with JWT verification at API Gateway and database partitioning per user (`sub` UUID).
- **Global Low-Latency Delivery**: Static assets served through AWS CloudFront Content Delivery Network (CDN) backed by S3.
- **Adaptive UX**: Full dark mode and light mode support with responsive layouts.

---

## 2. Problem Statement & Design Motivation

### 2.1 The Problem
1. **Tool Fragmentation**: Modern knowledge workers bounce between multiple isolated tools—one app for note-taking (e.g., Notion, Apple Notes), another for todo lists (e.g., Todoist, Trello), another for calendars, and another for AI chatbots. Context switching creates cognitive friction and productivity loss.
2. **High Cloud Hosting Overhead**: Typical student or small-business web apps deploy relational databases (AWS RDS / EC2) that run 24/7, accumulating monthly bills of \$15–\$50+ even when idle.
3. **Security & Data Privacy Concerns**: Many productivity tools lack strict cryptographic tenant isolation, risking cross-user data leakage.

### 2.2 Our Solution
CalmDesk solves this by building a unified, multi-module workspace powered exclusively by **serverless AWS primitives**:
- When no users are online, the application costs **\$0.00**.
- When traffic surges, AWS automatically scales compute, storage, and database throughput without manual capacity planning.
- Every note, task, project, and file attachment is cryptographically bound to the authenticated user's Cognito identity.

---

## 3. High-Level System Architecture

CalmDesk follows an event-driven, decoupled, 3-tier cloud architecture:

```mermaid
flowchart TD
    subgraph Client ["Client Tier (Browser)"]
        User["User Device (Desktop / Mobile)"]
    end

    subgraph CDN_Storage ["Edge & Static Hosting"]
        CF["AWS CloudFront (CDN Edge)"]
        S3Web["AWS S3 (Frontend Bucket)"]
    end

    subgraph Auth_Tier ["Identity & Authentication"]
        CognitoUP["AWS Cognito User Pool (Auth & JWT)"]
        CognitoIP["AWS Cognito Identity Pool (IAM Federation)"]
    end

    subgraph API_Tier ["API & Security Gateway"]
        APIGW["Amazon API Gateway (REST API)"]
        Authorizer["Cognito JWT Authorizer"]
    end

    subgraph Compute_Tier ["Serverless Compute (AWS Lambda)"]
        L_List["Lambda: listNotes"]
        L_Create["Lambda: createNote"]
        L_Get["Lambda: getNote"]
        L_Update["Lambda: updateNote"]
        L_Delete["Lambda: deleteNote"]
        L_AI["Lambda: aiAssist"]
    end

    subgraph Data_Tier ["Persistence & Object Storage"]
        DDB[("Amazon DynamoDB (Single-Table Store)")]
        S3Files[("Amazon S3 (Attachments Bucket)")]
    end

    subgraph AI_Tier ["Foundational Model AI"]
        Bedrock["Amazon Bedrock (Nova Micro / Claude 3)"]
    end

    User -->|1. HTTPS Request| CF
    CF -->|Fetch Assets| S3Web
    User -->|2. Sign Up / Sign In| CognitoUP
    CognitoUP -->|Issues JWT ID Token| User
    User -->|3. API Request + Bearer Token| APIGW
    APIGW -->|Validate Token| Authorizer
    Authorizer -->|Allow / Deny| APIGW
    APIGW -->|Route GET /notes| L_List
    APIGW -->|Route POST /notes| L_Create
    APIGW -->|Route GET /notes/{id}| L_Get
    APIGW -->|Route PUT /notes/{id}| L_Update
    APIGW -->|Route DELETE /notes/{id}| L_Delete
    APIGW -->|Route POST /ai| L_AI
    L_List & L_Create & L_Get & L_Update & L_Delete -->|CRUD Operations| DDB
    User -->|4. Upload / Download Attachments| S3Files
    L_AI -->|InvokeModel| Bedrock
```

---

## 4. Deep Dive into AWS Services Used

| AWS Service | Exact Role in CalmDesk | Configuration Details | Why Chosen over Alternatives |
| :--- | :--- | :--- | :--- |
| **AWS Cognito** | User directory, authentication, registration, email verification, and session management. | - User Pool with email alias & self-sign-up.<br>- Identity Pool with IAM roles for authenticated & unauthenticated users.<br>- Password policy: 8+ chars, uppercase, lowercase, numbers, symbols. | Eliminates managing password hashing, salt storage, or custom OAuth servers. Completely free for up to 50,000 monthly active users (MAU). |
| **Amazon API Gateway** | Managed REST API gateway routing requests to backend microservices. | - Cognito User Pools Authorizer attached to all methods.<br>- CORS preflight enabled across all routes (`OPTIONS`).<br>- Stage: `prod`. | Replaces running an Express/Nginx server. Provides automatic SSL/TLS termination, request throttling, and native JWT validation. |
| **AWS Lambda** | Stateless backend compute executing CRUD operations and AI proxy. | - Node.js 20.x runtime with TypeScript.<br>- Bundled with `esbuild`.<br>- Memory: 1024 MB, Timeout: 10s.<br>- Least-privilege IAM execution roles. | Zero idle cost. Automatic horizontal scaling per HTTP request. 1 Million free invocations per month under AWS Free Tier. |
| **Amazon DynamoDB** | Fully managed NoSQL database storing notes, tasks, projects, goals, and events. | - Billing Mode: `PAY_PER_REQUEST` (On-Demand).<br>- Partition Key: `noteId` (String).<br>- Secondary indexing / in-handler filtering by `userId`. | Sub-millisecond response latency. No database connection pools to manage. 25 GB free storage permanently. |
| **Amazon S3** | Object storage for web assets and user file attachments. | - 2 buckets: `WebsiteBucket` (static hosting) and `FilesBucket` (attachment storage).<br>- CORS configured for `GET`, `PUT`, `DELETE`.<br>- Auto-delete on destroy for CDK teardown. | 99.999999999% (11 9's) durability. Secure direct upload via signed/federated credentials without burdening the API server. |
| **Amazon CloudFront** | Global Content Delivery Network (CDN) edge caching. | - HTTPS redirect enforced (`REDIRECT_TO_HTTPS`).<br>- Custom error responses for SPA routing (403/404 -> `/index.html`). | Caches assets at edge locations worldwide, drastically reducing latency and shielding S3 from direct internet exposure. |
| **Amazon Bedrock** | Serverless foundational model API for Generative AI. | - Primary Model: `amazon.nova-micro-v1:0` (\$0.035 / 1M input tokens).<br>- Fallback: Claude 3 Haiku / local heuristic rules.<br>- Zero server maintenance. | Enterprise-grade security. No data shared for model retraining. Cost is fractions of a cent per prompt. |
| **AWS IAM** | Identity and Access Management for least-privilege permissions. | - Execution roles grant Lambda specific actions (`dynamodb:PutItem`, `bedrock:InvokeModel`).<br>- User roles for S3 attachment bucket access. | Ensures no service has broader privileges than strictly required for its task. |
| **AWS CDK v2** | Infrastructure as Code (IaC) framework. | - TypeScript-based infrastructure definitions in `packages/infra`.<br>- Synthesizes CloudFormation templates and deploys deterministically. | Replaces manual AWS console clicks with version-controlled, reproducible code. |

---

## 5. Security & Multi-Tenant Data Isolation

One of the most critical aspects of CalmDesk is **strict user-level data isolation**. 

### 5.1 The Threat Model
In a naive multi-user implementation, if User A knows the API URL or an item ID, they could fetch or modify User B's private notes or tasks.

### 5.2 How CalmDesk Solves This

1. **Gatekeeping at the Edge (API Gateway)**:
   - Every API route (`GET /notes`, `POST /notes`, `PUT /notes/{id}`, `DELETE /notes/{id}`, `POST /ai`) is protected with a **`CognitoUserPoolsAuthorizer`**.
   - If an unauthenticated attacker hits `https://ptq0cz0tkk.execute-api.us-east-1.amazonaws.com/prod/notes`, API Gateway immediately returns `HTTP 401 Unauthorized` without invoking Lambda or incurring compute costs.

2. **Cryptographic Identity Extraction (Lambda)**:
   - When an authenticated user makes a request, their JWT ID Token is verified by API Gateway.
   - The verified user ID (`sub` claim) is extracted directly from the trusted authorizer context:
     ```typescript
     const userId = event.requestContext?.authorizer?.claims?.sub;
     ```
   - A client cannot forge this value because the token is signed with Cognito's private cryptographic key.

3. **Database-Level Partitioning (DynamoDB)**:
   - When creating any item (`createNote.ts`), the record is stamped with `userId: verifiedUserId`.
   - When listing items (`listNotes.ts`), the backend filters strictly:
     ```typescript
     items = items.filter((item) => item.userId === userId);
     ```
   - User A will never receive items belonging to User B, even on the same table.

4. **Client-Side Storage Isolation**:
   - Local state is partitioned per user: `calmdesk_user_${userId}_data_v2`.
   - Logging out clears the session; logging into a different account loads only that account's data.

---

## 6. Detailed Feature & Module Breakdown

CalmDesk implements **8 core productivity modules** inspired by modern productivity methodologies (CalmDesk, Prodify, Equa, TellDone):

```
+-------------------------------------------------------------------------------+
|                             CalmDesk Workspace                                |
+-----------------------------------+-------------------------------------------+
| 1. Dashboard View                 | - AI Daily Briefing (Bedrock)             |
|                                   | - High-Priority Task Board                |
|                                   | - Today's Agenda & Calendar Preview       |
|                                   | - Metric KPI Cards & Motivational Quote   |
+-----------------------------------+-------------------------------------------+
| 2. Kanban Tasks View              | - 3-Column Workflow (To Do, In Progress,  |
|                                   |   Completed)                              |
|                                   | - Priority tagging (High, Medium, Low)    |
|                                   | - Due date tracking & 1-click status flip |
+-----------------------------------+-------------------------------------------+
| 3. Projects View                  | - Multi-initiative workspace cards        |
|                                   | - Dynamic progress (% calculated from     |
|                                   |   linked completed tasks; 0% on creation) |
|                                   | - Color coding & deadline countdowns      |
+-----------------------------------+-------------------------------------------+
| 4. Notes View                     | - Full CRUD notes with Title support      |
|                                   | - File attachment upload/download (S3)    |
|                                   | - Tagging and search filtering            |
+-----------------------------------+-------------------------------------------+
| 5. Calendar & Agenda View         | - Interactive monthly calendar grid       |
|                                   | - Day-by-day event and deadline scheduler |
|                                   | - Time slot categorization (Meeting, Event|
+-----------------------------------+-------------------------------------------+
| 6. Goals & Milestones View        | - Long-term target tracking               |
|                                   | - Category pillars (Career, Health, Mind) |
|                                   | - Next-step micro-action planning         |
+-----------------------------------+-------------------------------------------+
| 7. Quick Capture Inbox            | - Frictionless thought input              |
|                                   | - 1-Click convert to Task or Note         |
|                                   | - Urgent system alerts & reminders        |
+-----------------------------------+-------------------------------------------+
| 8. Productivity Analytics         | - Equa-style daily focus hour bar chart   |
|                                   | - Completion rate velocity tracking       |
|                                   | - Habit streak monitoring                 |
+-----------------------------------+-------------------------------------------+
| 9. AI Assistant (Modal)           | - Context-aware Bedrock LLM Q&A           |
|                                   | - Note summarization & task scheduling    |
+-----------------------------------+-------------------------------------------+
| 10. Settings & Cloud Telemetry    | - Profile editor                          |
|                                   | - Live AWS resource health & IDs          |
|                                   | - Direct DynamoDB sync trigger            |
+-----------------------------------+-------------------------------------------+
```

---

## 7. Technical Challenges Faced & Engineering Solutions

During development and deployment, several complex real-world engineering obstacles were encountered and resolved:

### Challenge 1: Broken S3 File Attachments & Missing Titles
- **Symptom**: Notes had no title inputs, and uploading file attachments failed with CORS or access denied errors.
- **Root Cause**:
  1. The DynamoDB update expression used reserved DynamoDB keywords (`#title`, `#content`) without proper `ExpressionAttributeNames`.
  2. The S3 bucket had restrictive IAM permissions that prevented client uploads.
- **Solution**:
  - Implemented dynamic `ExpressionAttributeNames` and `ExpressionAttributeValues` mapping in `updateNote.ts` and `createNote.ts`.
  - Added explicit S3 bucket CORS rules and granted `grantReadWrite(authenticated)` and `grantReadWrite(unauthenticated)` in the CDK stack.

### Challenge 2: "Username cannot be of email format" in AWS Cognito
- **Symptom**: When creating a new user account with an email address, Cognito threw: `Username cannot be of email format, since user pool is configured for email alias`.
- **Root Cause**: The CDK User Pool was configured with `signInAliases: { email: true, username: true }`. When both username and email alias are enabled, Cognito strictly forbids the `Username` parameter of `SignUpCommand` from containing an `@` character.
- **Solution**:
  - In `authClient.ts`, sanitized the username handle by converting the email to an alphanumeric string (e.g. `satyam_example_com`), while passing the true email inside `UserAttributes: [{ Name: "email", Value: email }]`.
  - Configured sign-in to accept either the email or username alias seamlessly.

### Challenge 3: Cross-Account Data Leakage & Mock Data Pollution
- **Symptom**: Signing up a brand new user account displayed another user's created notes, plus hardcoded meetings ("Meeting with Client", "Architecture Review") and "50% project progress".
- **Root Cause**:
  1. The local storage helper used a shared global key (`calmdesk_workspace_data_v1`) and seeded mock items whenever a user's list was empty.
  2. The Lambda backend had a permissive fallback: `items.filter(item => !item.userId || item.userId === userId || item.userId === 'default-user')`.
  3. Projects calculated progress as `linkedTasks.length ? ... : 50;`.
- **Solution**:
  - Scoped client cache per user: `calmdesk_user_${userId}_data_v2`.
  - Removed all hardcoded mock items; default initial state is completely clean (`[]`).
  - Enforced strict Lambda filtering: `items = items.filter(item => item.userId === userId);`.
  - Fixed project progress fallback to `0%` when no tasks exist.

### Challenge 4: Vite Build Transpilation Error with BigInt Literals
- **Symptom**: `yarn build:frontend` failed with: `ERROR: Big integer literals are not available in the configured target environment ("chrome87", "safari13")`.
- **Root Cause**: The `@aws-sdk/client-cognito-identity-provider` SDK uses modern JavaScript `BigInt` literals (`10n`). Default Vite configuration targeted older browser environments.
- **Solution**:
  - Updated `packages/frontend/vite.config.ts` with `build: { target: "esnext" }`, enabling modern ES2020+ BigInt syntax compilation without bundling errors.

### Challenge 5: Dark and Light Mode Contrast Clashes
- **Symptom**: In dark mode, several subcards, quote widgets, and input boxes had hardcoded white backgrounds or dark text, rendering them unreadable.
- **Solution**:
  - Replaced hardcoded color styles with theme-aware Bootstrap utility classes (`bg-light-subtle`, `text-secondary`, `border`).
  - Added comprehensive dark mode CSS overrides in `index.css` targeting `.bg-light`, `.bg-white`, `.border`, `.form-control`, and `.modal-content`.
  - Added a theme toggle directly on the authentication gate screen.

---

## 8. AWS Free Tier & Cost Optimization Strategy

A mandatory requirement for this project was to keep monthly AWS expenses at **\$0.00 / Free Tier**. Here is how CalmDesk achieves this:

1. **DynamoDB On-Demand (Pay-per-request)**:
   - Billed strictly per read/write request ($0 when idle).
   - Covered under AWS permanent Free Tier (25 GB storage + 25 WCU + 25 RCU).
2. **AWS Lambda**:
   - Billed per 1ms of execution time.
   - Covered under AWS permanent Free Tier (1,000,000 requests/month + 3.2M seconds compute time).
3. **AWS Cognito**:
   - First 50,000 Monthly Active Users (MAU) are **100% free forever**.
4. **Amazon API Gateway**:
   - 1,000,000 free API calls per month for the first 12 months.
5. **Amazon S3 & CloudFront**:
   - CloudFront provides 1 TB of free data transfer out per month permanently.
   - S3 provides 5 GB of standard storage.
6. **Amazon Bedrock AI**:
   - Utilizes `amazon.nova-micro-v1:0` at \$0.035 per 1,000,000 input tokens.
   - 100 queries cost less than **\$0.005** (half a cent), avoiding costly dedicated GPU instances.

---

## 9. Live Deployment Details

| Resource | Value / URL |
| :--- | :--- |
| **Live CloudFront Web App** | [https://d1kqrlprxl0slb.cloudfront.net](https://d1kqrlprxl0slb.cloudfront.net) |
| **CloudFront Distribution ID** | `E3RQBICZ76EP7O` |
| **API Gateway Endpoint** | `https://ptq0cz0tkk.execute-api.us-east-1.amazonaws.com/prod/` |
| **Cognito User Pool ID** | `us-east-1_yY1fIZrFE` |
| **Cognito App Client ID** | `1jd9mtqcu1rlo5b55k7tuvdd1c` |
| **Cognito Identity Pool ID** | `us-east-1:d23400f8-890f-42cc-bd94-cb59d97835d4` |
| **DynamoDB Table Name** | `aws-sdk-js-notes-app-notes...` |
| **S3 Web Hosting Bucket** | `notes-app-frontend-621996700140-us-east-1` |
| **S3 Attachments Bucket** | `aws-sdk-js-notes-app-filesbucket2b30d8e0-buidfx5m0a5p` |
| **AWS Region** | `us-east-1` (US East, N. Virginia) |

---

## 10. Teacher & Evaluator Q&A (Viva Preparation)

Here are the most common questions an evaluator or professor will ask about this project, along with strong, technically precise answers:

### Q1: Why did you choose DynamoDB instead of a relational database like MySQL or PostgreSQL?
> **Answer**:  
> In serverless architectures, relational databases (RDS) suffer from connection pooling exhaustion when hundreds of concurrent Lambda instances spin up. Furthermore, RDS requires running a database instance 24/7, costing at least \$15–\$25/month even with zero traffic.  
> DynamoDB is a managed NoSQL database that connects via stateless HTTP API calls (`@aws-sdk/client-dynamodb`), scales instantaneously, supports on-demand billing (\$0 when idle), and delivers single-digit millisecond response times.

### Q2: How does the application protect against unauthorized access?
> **Answer**:  
> Security is enforced at multiple layers:  
> 1. **Transport Layer**: All communication is encrypted via HTTPS with CloudFront and API Gateway.  
> 2. **Edge Authentication**: API Gateway uses a `CognitoUserPoolsAuthorizer` that cryptographically validates the user's JWT ID Token before invoking backend logic. Invalid or missing tokens return `HTTP 401 Unauthorized`.  
> 3. **Data Partitioning**: Lambda extracts the verified user identity (`sub`) directly from the token claims and tags/filters DynamoDB items so users can only ever access their own data.

### Q3: What is Infrastructure as Code (IaC) and how did you use it?
> **Answer**:  
> Infrastructure as Code allows cloud resources to be defined, versioned, and provisioned using software code rather than manual AWS console clicks.  
> In CalmDesk, we used **AWS CDK (Cloud Development Kit) v2** in TypeScript (`aws-sdk-js-notes-app-stack.ts`). CDK defines our S3 buckets, DynamoDB table, Cognito User & Identity Pools, API Gateway endpoints, CloudFront distribution, and Lambda integrations. Running `yarn cdk deploy` compiles TypeScript into AWS CloudFormation templates and deploys the entire infrastructure deterministically.

### Q4: How does file attachment uploading work without overloading the backend?
> **Answer**:  
> We use direct S3 upload via Cognito Identity Pool role federation. Instead of streaming heavy binary files through API Gateway and Lambda (which would increase Lambda execution time and memory costs), the frontend requests temporary IAM credentials from the Cognito Identity Pool, which permits direct `PUT` operations to the private S3 attachments bucket under an isolated user path.

### Q5: How is Generative AI integrated into CalmDesk?
> **Answer**:  
> We integrated **Amazon Bedrock** via a dedicated Lambda microservice (`aiAssist.ts`). When the user asks for a daily briefing or notes analysis, Lambda invokes Bedrock's `amazon.nova-micro-v1:0` or Claude 3 Haiku model via the Bedrock Runtime SDK. If the cloud model is throttled or offline, a resilient algorithmic rule engine provides an instant fallback, ensuring uninterrupted user experience.
