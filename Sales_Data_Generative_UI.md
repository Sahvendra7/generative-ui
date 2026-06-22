# Sales Data Generative UI

## Overview
A conversational analytics dashboard where an AI dynamically generates and renders interactive React chart components in response to natural language queries using Next.js React Server Components and the Vercel AI SDK.

## Problem Statement
Traditional dashboards require users to navigate multiple filters and reports to find insights. AI chat interfaces allow natural language queries, but most LLMs only return text or tables. This project implements **Generative UI**, where the AI returns fully functional React components such as charts directly in the chat interface.

## Core Idea
Instead of generating text:

User Question → LLM → Tool Call → Database Query → React Component → Interactive Chart

The user receives visualizations rather than raw data.

## Key Design Decision

### Chosen Approach
- React Server Components (RSC)
- Vercel AI SDK
- useUIState
- useActions

### Alternative
Client-side JSON parsing and chart rendering.

### Why Chosen
- Less frontend complexity
- Better security
- Easier scalability
- Cleaner architecture

### Trade-off
Strong dependency on Next.js App Router and React Server Components.

## Architecture

### Input
Natural language analytics questions.

### Processing Flow
1. User submits query.
2. LLM determines required visualization.
3. LLM calls a tool.
4. Server queries PostgreSQL.
5. React component is generated.
6. Component streams to client.

### Output
Interactive chart rendered directly inside chat.

## Tech Stack

| Layer | Technology |
|---------|------------|
| Frontend | Next.js App Router |
| Rendering | React Server Components |
| Styling | TailwindCSS |
| Charts | Recharts |
| AI Integration | Vercel AI SDK |
| LLM Provider | OpenAI |
| State Management | createAI, useUIState, useActions |
| Database | PostgreSQL |
| Deployment | Vercel |

## Implementation Roadmap

### Phase 1 – Database
- Design schema
- Create PostgreSQL database
- Generate mock SaaS data
- Seed ~5000 records

### Phase 2 – Visualization Components
- Revenue Bar Chart
- Demographics Pie Chart
- Trend Line Chart

### Phase 3 – AI SDK Integration
- Configure createAI
- Manage AI state
- Configure server actions

### Phase 4 – Tool Calling
- Define tools
- Query database
- Return React components

### Phase 5 – Deployment
- Loading states
- Skeleton UI
- Error handling
- Deploy application

## Success Metrics

| Metric | Target |
|----------|----------|
| UI Rendering Latency | < 2 seconds |
| Tool Call Accuracy | > 95% |
| Bundle Size | < 150 KB |

## Resume Bullet Points

- Implemented Generative UI using Next.js React Server Components, enabling AI-generated charts directly inside conversational interfaces.
- Reduced frontend complexity by moving chart generation logic from client-side parsing to server-side tool calling.
- Built a natural-language-to-SQL analytics pipeline that converts user questions into interactive visualizations.

## ATS Keywords

- Generative UI
- Tool Calling
- Function Calling
- React Server Components
- Next.js
- Vercel AI SDK
- PostgreSQL
- Recharts
- Data Visualization
- AI Agents
- Conversational Interfaces
- Full-Stack Development

## Learning Outcomes

1. Tool Calling with LLMs
2. React Server Component streaming
3. Conversational UI architecture
4. AI-powered analytics systems
5. Full-stack AI application development
6. Production deployment of Generative UI applications

## Project Value

This project demonstrates modern AI engineering skills spanning:
- Frontend Engineering
- Full-Stack Development
- AI Product Development
- Data Visualization
- LLM Application Architecture

It showcases how AI can generate not only content, but interactive user interfaces.
