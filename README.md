# Hospital Appointment System — MedCare Plus

A professional, feature-rich web application implementing a Hospital Appointment System featuring a React frontend with React Router, an Express.js backend REST API, and MongoDB/Mongoose database configuration.

---

## Features Implemented

1. **Vibrant & Clean Landing Page**: Built with modern typography, smooth color gradients, and role-based entry flows.
2. **Demo User Accounts with Realistic Indian Names**:
   - **Doctors**: Shivam Joshi (Cardiologist), Shreya Patel (Dermatologist), Mayur Shah (Orthopedic Specialist).
   - **Patients**: Marshal, Dhruvi, Aryan, Arth, Heer, Ved, Vishesh, Udit.
3. **Role-Based Login Options**:
   - **Sign in as Patient**: Choose from realistic patient profiles and access patient-specific actions (Book Appointment, View Doctors, My Appointments).
   - **Sign in as Doctor**: Log in as a clinical specialist, view stats, and confirm or cancel patient appointments.
   - **Sign in as Administrator**: Control center offering sub-views for Stats Dashboard, System Doctors, System Patients, and System Appointments without page reloads using proper React Router links.
4. **Security & Route Protection**: Built-in routing protection prevents unauthorized navigation between roles (e.g., Patient trying to access Admin pages).
5. **MongoDB/Mongoose Integration**: Robust schema validation for Patients, Doctors, and Appointments.

---

## Required Environment Variables

Create a `.env` file inside the root folder with:
```env
MONGO_URI=mongodb://127.0.0.1:27017/medcareplus
PORT=5000
```
*(An example structure is provided in `.env.example`)*

---

## Getting Started

### 1. Run the Backend Server
```bash
cd backend
npm install
npm start
```
The backend server will run on `http://localhost:5000`.

### 2. Run the Frontend Development Server
```bash
cd frontend
npm install
npm run dev
```
The frontend application runs on `http://localhost:5173`.

---

## Available API Endpoints

- `GET /api/v1/doctors` - Returns all doctor specialists.
- `GET /api/v1/patients` - Returns all demo patient profiles.
- `GET /api/v1/appointments` - Returns all appointments.
- `POST /api/v1/appointments` - Creates a new appointment.
- `PATCH /api/v1/appointments-status` - Updates appointment status (confirm or cancel).
- `GET /api/v1/test-db` - Automatically connects to MongoDB, tests Mongoose model validation, saves sample data, and prints validation errors.
