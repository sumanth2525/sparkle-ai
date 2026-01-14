# Services Directory

This directory contains all service layer code for backend integration.

## Structure

- `api.js` - Contains all API functions for communicating with your backend
- Additional service files can be added here as needed (e.g., `storage.js`, `auth.js`, etc.)

## Usage

Import the API functions in your components:

```javascript
import { chatAPI, notesAPI } from '../services/api';

// In your component
const response = await chatAPI.sendMessage('Hello!');
```

## Backend Integration Steps

1. Update `API_BASE_URL` in `api.js` with your backend URL
2. Replace placeholder functions with actual API calls
3. Add authentication tokens to API headers
4. Handle errors appropriately
5. Add loading states in your components

## Example Backend Endpoints

Your backend should provide endpoints like:
- `POST /api/chat` - Send chat message
- `GET /api/chat/history` - Get chat history
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create a note
- `PUT /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note
- `POST /api/create` - Generate content
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

