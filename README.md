# CalmDesk — Serverless AI Productivity Workspace

[![AWS Serverless](https://img.shields.io/badge/AWS-Serverless-FF9900?style=flat-square&logo=amazonaws&logoColor=white)](https://aws.amazon.com/serverless/)
[![AWS CDK v2](https://img.shields.io/badge/IaC-AWS%20CDK%20v2-232F3E?style=flat-square&logo=amazonaws&logoColor=white)](https://aws.amazon.com/cdk/)
[![Amazon Bedrock](https://img.shields.io/badge/AI-Amazon%20Bedrock-00A8E1?style=flat-square)](https://aws.amazon.com/bedrock/)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

**CalmDesk** is a full-stack, 100% serverless personal productivity workspace and command center built on **Amazon Web Services (AWS)** and powered by **Amazon Bedrock** generative AI. It unifies task management, project tracking, rich notes with S3 file attachments, calendar scheduling, goal milestones, quick-capture inbox, analytics, and a context-grounded AI assistant into a single web application.

> **Live Deployment:** [https://d1kqrlprxl0slb.cloudfront.net](https://d1kqrlprxl0slb.cloudfront.net)

---

## Table of Contents

- [Problems Solved](#problems-solved)
- [Architecture](#architecture)
- [AWS Services & Tech Stack](#aws-services--tech-stack)
- [Key Features & Screenshots](#key-features--screenshots)
- [Project Structure](#project-structure)
- [Getting Started & Deployment](#getting-started--deployment)
- [Security & Multi-Tenant Isolation](#security--multi-tenant-isolation)
- [Documentation & Reports](#documentation--reports)
- [Authors](#authors)
- [License](#license)

---

## Problems Solved

1. **Digital Tool Fragmentation & Context Switching**  
   Productivity workflows are commonly scattered across separate apps for notes, Kanban boards, calendars, cloud storage, and external AI chatbots. CalmDesk consolidates all of these into one synchronized workspace.
2. **Idle Server Costs**  
   Traditional monolithic deployments using always-on VMs (EC2) and relational databases (RDS) incur fixed monthly costs even when idle. CalmDesk scales down to zero when inactive using pay-per-request serverless primitives (`$0.00/month` baseline under AWS Free Tier).
3. **Weak Edge Security & Cross-Tenant Leakage**  
   API endpoints are gated at the ingress layer by an Amazon API Gateway `CognitoUserPoolsAuthorizer`, rejecting unauthenticated requests with `HTTP 401` before Lambda execution and partitioning DynamoDB data by verified Cognito `sub` UUIDs.
4. **LLM Hallucinations in Generic AI Assistants**  
   Instead of generic ungrounded answers, CalmDesk injects the user's real-time tasks, projects, notes, and calendar events into Amazon Bedrock prompts with strict anti-hallucination instructions and low temperature (`0.3`).

---

## Architecture

CalmDesk uses a decoupled, event-driven 3-tier serverless architecture provisioned via **AWS CDK v2 (TypeScript)**:

```mermaid
flowchart LR
    User["Browser (React 18 SPA)"] -->|HTTPS| CF["Amazon CloudFront CDN"]
    CF -->|Static Assets| S3Web["Amazon S3 (Frontend Bucket)"]
    User -->|Sign Up / Sign In| Cognito["AWS Cognito User & Identity Pools"]
    User -->|JWT Bearer Token| APIGW["Amazon API Gateway + Cognito Authorizer"]
    APIGW -->|Authorized Requests| Lambda["AWS Lambda Microservices (Node.js 20)"]
    Lambda -->|CRUD / User Partitioned| DDB["Amazon DynamoDB (Single-Table)"]
    Lambda -->|Contextual Inference| Bedrock["Amazon Bedrock (Nova Micro / Claude 3 Haiku)"]
    User -->|Presigned URLs| S3Files["Amazon S3 (Attachments Bucket)"]
```

---

## AWS Services & Tech Stack

| Layer | Technology / AWS Service | Role in CalmDesk |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, React-Bootstrap, Bootstrap 5, Vite | Responsive Single-Page Application with light/dark themes |
| **CDN & Hosting** | Amazon CloudFront + Amazon S3 | Global edge caching, HTTPS enforcement, and SPA routing (`403`/`404` -> `index.html`) |
| **Authentication** | AWS Cognito (User Pool & Identity Pool) | Email verification, password policies, RS256 JWT tokens, federated S3 access |
| **API & Security** | Amazon API Gateway (REST) | Request routing, CORS preflight, and `CognitoUserPoolsAuthorizer` edge gating |
| **Compute** | AWS Lambda (Node.js 20.x, TypeScript, `esbuild`) | Stateless microservices (`createNote`, `listNotes`, `getNote`, `updateNote`, `deleteNote`, `aiAssist`) |
| **Database** | Amazon DynamoDB | Single-table NoSQL storage (`PAY_PER_REQUEST`), isolated by `userId` (`claims.sub`) |
| **Generative AI** | Amazon Bedrock (`amazon.nova-micro-v1:0`, Claude 3 Haiku fallback) | Grounded daily briefings, task prioritization, and workspace Q&A |
| **IaC** | AWS CDK v2 (TypeScript) | Reproducible CloudFormation stack synthesis and deployment |

---

## Key Features & Screenshots

- **Authentication Gate:** Self-signup, 6-digit email verification, and Cognito JWT login.
- **Executive Dashboard:** Bedrock AI daily briefing, live KPI counters, today's agenda, and daily quote.
- **Kanban Task Board:** 3-column workflow (*To Do*, *In Progress*, *Completed*) with priority filters and deadlines.
- **Projects Workspace:** Initiative cards with dynamic task-linked completion percentages.
- **Notes & Attachments:** Markdown notes with tag filtering and private S3 file attachments via presigned URLs.
- **Calendar, Goals, Inbox & Analytics:** Monthly schedule grid, 5-category goal trackers, quick-capture triage inbox, and productivity metrics.
- **Context-Aware AI Assistant:** Real-time Q&A grounded strictly in your actual workspace records.

| Executive Dashboard | Kanban Task Board |
| :---: | :---: |
| ![Executive Dashboard](screenshots/screenshot_dashboard.png) | ![Kanban Tasks](screenshots/screenshot_tasks.png) |

| Projects & Workspaces | Context-Aware Bedrock AI |
| :---: | :---: |
| ![Projects](screenshots/screenshot_projects.png) | ![AI Assistant](screenshots/screenshot_ai.png) |

---

## Project Structure

```text
.
├── .github/workflows/          # GitHub Actions CI build & typecheck workflow
├── packages/
│   ├── backend/                # AWS Lambda microservices (Node.js 20 + TypeScript + esbuild)
│   │   ├── src/
│   │   │   ├── aiAssist.ts     # Amazon Bedrock grounded AI handler
│   │   │   ├── createNote.ts   # Create workspace item
│   │   │   ├── listNotes.ts    # List user-scoped workspace items
│   │   │   ├── getNote.ts      # Fetch single item by ID
│   │   │   ├── updateNote.ts   # Update item with DynamoDB reserved-keyword mapping
│   │   │   ├── deleteNote.ts   # Delete item (user-scoped)
│   │   │   └── libs/           # Shared DynamoDB DocumentClient helpers
│   │   └── build.js            # esbuild bundler for Lambda functions
│   ├── frontend/               # React 18 + Vite + TypeScript SPA
│   │   └── src/
│   │       ├── components/     # AppLayout, AiAssistantModal, NewNoteModal, NewTaskModal
│   │       ├── content/        # Dashboard, Tasks, Projects, Notes, Calendar, Goals, Inbox, Analytics, Settings, Auth
│   │       ├── hooks/          # WorkspaceProvider & ThemeContext
│   │       └── libs/           # Cognito authClient, workspaceApi, S3 helpers
│   ├── infra/                  # AWS CDK v2 TypeScript infrastructure stacks
│   │   └── cdk/
│   │       ├── aws-sdk-js-notes-app-stack.ts
│   │       ├── aws-sdk-js-notes-app-frontend-stack.ts
│   │       └── notes-api.ts
│   └── scripts/                # CDK output -> frontend .env population script
├── screenshots/                # Application UI screenshots
├── CalmDesk_Project_Report.pdf # Formal 5-page technical project report
├── CalmDesk_Project_Report.docx# Word version of the project report
├── GENERAL_PROJECT_DESCRIPTION.md
├── PROJECT_EXPLANATION.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE
└── package.json                # Yarn workspaces root configuration
```

---

## Getting Started & Deployment

### Prerequisites

- **Node.js** `>= 18` (Node 20 recommended)
- **Yarn** (`3.3.1` via Corepack: `corepack enable`)
- **AWS CLI** configured with appropriate credentials (`aws configure`)
- **AWS CDK v2** (`npm install -g aws-cdk`)
- **Amazon Bedrock** model access enabled in `us-east-1` for `amazon.nova-micro-v1:0` (and optionally `anthropic.claude-3-haiku-20240307-v1:0`)

### 1. Install Dependencies

```bash
yarn install
```

### 2. Build Backend Lambda Functions

```bash
yarn build:backend
```

### 3. Bootstrap & Deploy Infrastructure to AWS

```bash
cd packages/infra
yarn cdk bootstrap
yarn cdk deploy --all
```

### 4. Configure & Build Frontend

Create `packages/frontend/.env` using the CDK stack outputs (or run `yarn prepare:frontend` from root):

```env
VITE_API_URL=https://<your-api-id>.execute-api.<region>.amazonaws.com/prod/
VITE_FILES_BUCKET=<your-files-bucket-name>
VITE_REGION=<your-aws-region>
VITE_IDENTITY_POOL_ID=<your-cognito-identity-pool-id>
VITE_USER_POOL_ID=<your-cognito-user-pool-id>
VITE_USER_POOL_CLIENT_ID=<your-cognito-user-pool-client-id>
```

Then run locally or build for production:

```bash
# Run local development server
yarn start:frontend

# Or build production bundle
yarn build:frontend
```

---

## Security & Multi-Tenant Isolation

- **API Gateway Cognito Authorizer:** Every API route validates the RS256 JWT `Authorization` header before invoking Lambda. Unauthenticated calls are rejected at the edge with `HTTP 401 Unauthorized`.
- **Cryptographic Tenant Partitioning:** Lambda handlers extract `claims.sub` from `event.requestContext.authorizer.claims` and enforce strict per-user ownership on all reads, updates, and deletes.
- **Least-Privilege IAM:** Lambda execution roles are scoped specifically to the application DynamoDB table ARN and `bedrock:InvokeModel` on the configured model ARNs.
- **Private S3 Origins:** Frontend assets are served exclusively through CloudFront, and user file attachments use Cognito Identity Pool federated credentials with presigned URLs.

---

## Documentation & Reports

- [Formal Project Report (PDF)](CalmDesk_Project_Report.pdf)
- [Formal Project Report (DOCX)](CalmDesk_Project_Report.docx)
- [Technical Architecture & AWS Walkthrough](PROJECT_EXPLANATION.md)
- [General Project Description](GENERAL_PROJECT_DESCRIPTION.md)

---

## Authors

- **Satyam Agarwal**
- **Aryan Raj Patra**
- **Neerjyoti Patowary**

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
