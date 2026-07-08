# Command Deck - MERN Stack Application

A full-stack voice-controlled productivity application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Voice Commands**: Control the app with voice using Web Speech API
- **Reminders**: Time-based reminders with repeat options (daily, weekly, monthly)
- **Notes**: Simple text notes with timestamps
- **Expenses**: Track expenses by category with totals
- **Schedule**: Calendar events with date/time selection
- **Voice Command Log**: History of voice commands with success/failure status
- **Dictation**: Speech-to-text for quick note taking
- **User Authentication**: Secure JWT-based authentication
- **Responsive Design**: Works on mobile and desktop
- **Persistent Data**: MongoDB backend for data storage

## Tech Stack

### Frontend
- React 18
- React Bootstrap for UI
- React Speech Recognition (for voice commands)
- React Router v6
- Context API for state management

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing

## Getting Started

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd command-deck-mern
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

### Environment Variables

Create a `.env` file in the `backend` directory:

```
MONGO_URI=mongodb://localhost:27017/commanddeck
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

### Running the Application

1. Start MongoDB (if using local):
```bash
mongod
```

2. Start the backend server:
```bash
cd backend
npm run dev   # for development with nodemon
# or
npm start     # for production
```

3. Start the frontend:
```bash
cd ../frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. Register a new account or login
2. Use the voice button (microphone icon) to give voice commands
   - Examples:
     - "Remind me to call mom at 5 pm"
     - "Spent 250 on food"
     - "Add a note buy groceries after work"
     - "Schedule a meeting with the team at 3 pm"
     - "Go to expenses"
     - "Show dashboard"
3. Use the navigation menu to access different sections:
   - Dashboard: Overview of your data
   - Reminders: Manage time-based reminders
   - Notes: Create and manage text notes
   - Expenses: Track spending by category
   - Schedule: View and manage calendar events
   - Voice Log: See history of voice commands
   - Dictation: Speech-to-text for quick note taking

## API Endpoints

### Authentication
- `POST /api/users` - Register user
- `POST /api/auth` - Login user
- `GET /api/auth` - Get current user

### Reminders
- `GET /api/reminders` - Get all reminders
- `POST /api/reminders` - Create reminder
- `PUT /api/reminders/:id` - Update reminder
- `DELETE /api/reminders/:id` - Delete reminder

### Notes
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Schedule
- `GET /api/schedule` - Get all schedule items
- `POST /api/schedule` - Create schedule item
- `PUT /api/schedule/:id` - Update schedule item
- `DELETE /api/schedule/:id` - Delete schedule item

### Voice Commands
- `POST /api/voice` - Log voice command
- `GET /api/voice` - Get voice command history
- `DELETE /api/voice/:id` - Delete voice command entry

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Inspired by productivity apps and voice assistants
- Built with the MERN stack for full-stack JavaScript development
- Uses Web Speech API for voice recognition and synthesis