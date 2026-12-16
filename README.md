
# SmartNotes AI

## Live Demo

[🚀 Launch SmartNotes AI](https://smartnotes-ai-35lk.onrender.com)

- Password-protected demo.
- Access credentials available upon request.
- Hosted on Render with MongoDB Atlas.
- Initial loading may take longer due to free cloud hosting.

SmartNotes AI is an AI-powered full-stack study application
that transforms study material into structured and
easy-to-understand learning content.

## Features

- AI-powered summarization
- Automatic title generation
- Simple explanations
- Exam revision notes
- Text-based flashcards and practice quizzes
- Persistent note storage
- Search and recent notes history
- Copy and delete functionality
- Live word count and compression statistics
- Dark and light themes
- Responsive user interface

## Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### AI Integration
- Google Gemini API

### Development Tools
- VS Code
- Git
- GitHub
- npm

## Application Architecture

Frontend → REST API → Express.js → Gemini API
                                  → MongoDB

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notes | Retrieve saved notes |
| POST | /api/notes | Generate and save AI notes |
| DELETE | /api/notes/:id | Delete a saved note |

## Installation

1. Clone the repository.
2. Install dependencies using npm install.
3. Create a .env file in the root directory.
4. Configure MONGO_URI and GEMINI_API_KEY.
5. Start the server using node server.js.
6. Open http://localhost:3000 in your browser.

## Security

API keys and database credentials are stored in
environment variables and excluded from version control.

The current version is intended for local demonstration.
Authentication and rate limiting are required before
public deployment.

## Developer


## Developer

**Mohit Sharma**

Aspiring Full Stack Developer

University Maharaja College  
University of Rajasthan, Jaipur

### Connect with me

[![Instagram](https://img.shields.io/badge/Instagram-@itsmgeel-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/itsmgeel/)
