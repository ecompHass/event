# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**e-vent** is a Christian event ticketing platform designed to provide an alternative to existing platforms (Sympla, Eventbrite, etc.) with lower fees and better usability specifically for the Christian community in Brazil.

### Key Goals
- Zero service fees (initially) with transparent payment processing costs
- Better UX than existing platforms (stable login, functional favorites, better search)
- Focused on Christian/evangelical community events
- Mobile-first approach (iOS, Android, Web)

## Project Status

This project is in the **planning phase** with only documentation files:
- `README.md` - Initial project objectives and pain points
- `prd.md` - Comprehensive Product Requirements Document with user personas and MVP features
- `diagrama-fluxo.md` - Mermaid flowchart showing user journeys
- `LICENSE` - Apache License 2.0

**No code has been written yet.**

## Key User Personas (from PRD)

1. **Event Organizers** (pastors, church leaders) - Need simple event creation, ticket management, and check-in tools
2. **Event Participants** (church members, young adults) - Need easy discovery, simple purchase flow, and reliable ticket access
3. **Platform Administrators** - Need content moderation and platform management tools

## MVP Features Required

### Organizer Journey
- Church/ministry profile creation
- Event page creation with details, images, location
- Ticket type management (free, paid, batched pricing)
- Real-time sales dashboard
- QR code check-in system

### Participant Journey  
- Quick registration/login (email, Google/Apple)
- Event search and filtering by location, date, category
- Simple purchase flow (Pix, credit card)
- Digital ticket storage with QR codes
- Organizer favorites with notifications

### Technical Requirements
- Mobile-first responsive design
- <2 second page load times
- 99.9% uptime
- LGPD compliance
- Secure payment processing

## Business Model
- Phase 1: Zero platform fees, only transparent payment processing costs passed to buyers
- Future: Minimal service fees compared to competitors

## Success Metrics (6 months)
- 50 registered event organizers
- 1,000 tickets sold through platform  
- 4.5+ star app store ratings
- Active user feedback collection