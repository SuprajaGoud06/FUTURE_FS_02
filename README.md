# LeadFlow CRM

A complete, production-ready Client Lead Management System (Mini CRM) built with a modern tech stack.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS (v3), Shadcn UI, React Router, Axios, Framer Motion, Recharts, React Hook Form
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT Authentication
- **Security**: Helmet, Rate Limiter, CORS, bcrypt

## Folder Structure
- `/frontend` - Contains the Vite React application
- `/backend` - Contains the Express server

## Installation & Setup

1. **Clone the repository** (or use the provided directory).
2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   ```
   - Copy `.env.example` to `.env` and fill in your `MONGODB_URI` and `JWT_SECRET`.
   - Seed the database with fake data:
     ```bash
     npm run seed
     ```
   - Start the backend server:
     ```bash
     npm run dev
     ```

3. **Setup Frontend**:
   ```bash
   cd frontend
   npm install
   ```
   - Start the frontend server:
     ```bash
     npm run dev
     ```

4. **Login**:
   - Access `http://localhost:5173`
   - Use the seeded admin credentials:
     - **Email**: `admin@leadflow.com`
     - **Password**: `password123`

## API Documentation

### Auth
- `POST /api/auth/login` - Authenticate user & get token
- `POST /api/auth/register` - Register a new user

### Leads
- `GET /api/leads` - Get leads (supports pagination, search `keyword`, filters `status`, `source`)
- `GET /api/leads/:id` - Get specific lead with activities, notes, and tasks
- `POST /api/leads` - Create a lead manually
- `PUT /api/leads/:id` - Update a lead
- `DELETE /api/leads/:id` - Delete a lead
- `POST /api/leads/:id/note` - Add a note to a lead

### Dashboard
- `GET /api/dashboard` - Get dashboard statistics (leads count, revenue, pie chart, bar chart, recent activity)

### Public Contact Form
- `POST /api/public/contact` - Endpoint for public websites to send leads directly to the CRM

## Deployment Guide
- **Frontend**: Can be deployed to Vercel easily. Just push the `frontend` folder and Vercel will auto-detect Vite.
- **Backend**: Can be deployed to Render or Heroku. Make sure to set `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production` in the environment variables.
- **Database**: Host your MongoDB on MongoDB Atlas and get the connection string.
