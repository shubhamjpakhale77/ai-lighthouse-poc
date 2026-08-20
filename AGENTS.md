# Project Agent Instructions

This project is an AI-driven business analytics workspace built with React, TypeScript, and Vite. Use these instructions as the source of truth for implementation.

## Core Principles
- Follow the product and UX specifications in the specs folder.
- Prefer reusable components over large monolithic components.
- Keep the app shell and business widgets modular.
- Match the established design language: dark sidebar, light content surfaces, clean cards, subtle borders, blue accents.
- Use TypeScript for all frontend logic.
- Keep API access isolated from UI components.

## Source of Truth
The product requirements and technical guidance live in:
- specs/01-prd.md
- specs/02-ux-spec.md
- specs/03-technical-spec.md
- specs/04-qa-checklist.md

## Implementation Guidance
- Build the shell first: sidebar, top bar, content area, right insight panel.
- Break the UI into small reusable components.
- Use mock data first before wiring live APIs.
- Add loading, empty, and error states.
- Do not inline all logic into a single page component.
- Keep styling consistent with the screenshot and the defined tokens.

## Quality Bar
- Ensure a clean TypeScript build.
- Avoid brittle one-off styling.
- Maintain accessibility for keyboard and screen-reader use.
- Keep desktop-first structure while preserving responsive behavior.
