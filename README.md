# 🍲 MealMate

A full-stack recipe and meal planning web app.

**Live demo:** PASTE_YOUR_LIVE_LINK
*(The first load may take about a minute while the free server wakes up.)*

## Features
- Secure login (bcrypt password hashing, JWT in an httpOnly cookie)
- Recipe collection with photos, search, categories and favourites
- Weekly meal planner
- Grocery list generated from planned meals, scaled by number of people
- Preparation tasks with email reminders (local setup only)
- Step-by-step cooking mode
- Dashboard with a weekly chart

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Services:** Cloudinary, Nodemailer, node-cron, Vercel, Render

## Run Locally

Create `server/.env`:

    PORT=5001
    MONGO_URI=
    JWT_SECRET=
    CLOUDINARY_CLOUD_NAME=
    CLOUDINARY_API_KEY=
    CLOUDINARY_API_SECRET=
    EMAIL_USER=
    EMAIL_PASS=

Start the backend:

    cd server
    npm install
    npm run dev

In a second terminal, start the frontend:

    cd client
    npm install
    npm run dev

## Author
Vandana R
