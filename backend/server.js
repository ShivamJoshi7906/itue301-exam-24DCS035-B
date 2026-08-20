require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Mongoose Models
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors());
app.use(express.json());

// In-memory data arrays for Tasks 3 & 4 (as specified: do not use MongoDB initially for these endpoints)
let appointmentsInMemory = [
  {
    patientName: 'Marshal',
    doctorName: 'Shivam Joshi',
    date: '2026-08-25',
    timeSlot: '10:00 AM - 10:30 AM',
    status: 'pending'
  },
  {
    patientName: 'Dhruvi',
    doctorName: 'Shreya Adroja',
    date: '2026-08-26',
    timeSlot: '11:00 AM - 11:30 AM',
    status: 'confirmed'
  }
];

const doctorsInMemory = [
  { name: 'Shivam Joshi', specialisation: 'Cardiologist', available: true },
  { name: 'Shreya Adroja', specialisation: 'Dermatologist', available: true },
  { name: 'Mayur Patel', specialisation: 'Orthopedic Specialist', available: false }
];

const patientsInMemory = [
  { name: 'Marshal', email: 'marshal@medcare.com', phone: '9876543210', bloodGroup: 'O+', age: 25 },
  { name: 'Dhruvi', email: 'dhruvi@medcare.com', phone: '9876543211', bloodGroup: 'A+', age: 22 },
  { name: 'Aryan', email: 'aryan@medcare.com', phone: '9876543212', bloodGroup: 'B+', age: 24 },
  { name: 'Arth', email: 'arth@medcare.com', phone: '9876543213', bloodGroup: 'AB+', age: 21 },
  { name: 'Heer', email: 'heer@medcare.com', phone: '9876543214', bloodGroup: 'O-', age: 26 },
  { name: 'Ved', email: 'ved@medcare.com', phone: '9876543215', bloodGroup: 'A-', age: 23 },
  { name: 'Vishesh', email: 'vishesh@medcare.com', phone: '9876543216', bloodGroup: 'B-', age: 27 },
  { name: 'Udit', email: 'udit@medcare.com', phone: '9876543217', bloodGroup: 'AB-', age: 20 }
];

// Custom middleware: requestLogger
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.path} [${timestamp}]`);
  next();
};

app.use(requestLogger);

// REST API Endpoints

// GET /api/v1/appointments -> Return all appointments
app.get('/api/v1/appointments', (req, res) => {
  res.status(200).json(appointmentsInMemory);
});

// POST /api/v1/appointments -> Create a new appointment
app.post('/api/v1/appointments', (req, res, next) => {
  try {
    const { patientName, doctorName, date, timeSlot, status } = req.body;
    if (!patientName || !doctorName || !date || !timeSlot) {
      const err = new Error('Missing required fields: patientName, doctorName, date, timeSlot');
      err.status = 400;
      throw err;
    }
    const newAppt = {
      patientName,
      doctorName,
      date,
      timeSlot,
      status: status || 'pending'
    };
    appointmentsInMemory.push(newAppt);
    res.status(201).json(newAppt);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/doctors -> Return all doctors
app.get('/api/v1/doctors', (req, res) => {
  res.status(200).json(doctorsInMemory);
});

// GET /api/v1/patients -> Return all patients
app.get('/api/v1/patients', (req, res) => {
  res.status(200).json(patientsInMemory);
});

// PATCH /api/v1/appointments-status -> Update status of an appointment
app.patch('/api/v1/appointments-status', (req, res, next) => {
  try {
    const { doctorName, index, status } = req.body;
    if (!doctorName || index === undefined || !status) {
      const err = new Error('Missing fields doctorName, index, or status');
      err.status = 400;
      throw err;
    }

    // Find all appointments matching this doctor
    let doctorAppts = appointmentsInMemory.filter(
      (appt) => appt.doctorName.toLowerCase() === doctorName.toLowerCase()
    );

    if (index < 0 || index >= doctorAppts.length) {
      const err = new Error('Invalid appointment index');
      err.status = 400;
      throw err;
    }

    // Get the target appointment
    const targetAppt = doctorAppts[index];

    // Find this exact appointment in the main in-memory array and update it
    const mainIdx = appointmentsInMemory.findIndex(
      (appt) => appt.doctorName.toLowerCase() === doctorName.toLowerCase() &&
        appt.patientName === targetAppt.patientName &&
        appt.date === targetAppt.date &&
        appt.timeSlot === targetAppt.timeSlot
    );

    if (mainIdx !== -1) {
      appointmentsInMemory[mainIdx].status = status;
      res.status(200).json(appointmentsInMemory[mainIdx]);
    } else {
      const err = new Error('Appointment not found');
      err.status = 404;
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// MongoDB Mongoose Validation Test Endpoint (Task 5 demo)
app.get('/api/v1/test-db', async (req, res, next) => {
  try {
    // Connect to MongoDB using the URI from environment variables
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      return res.status(500).json({ error: 'MONGO_URI not configured in env' });
    }

    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected successfully for test run.');
    }

    // Clear existing test collections to prevent email uniqueness duplication failures during multiple tests
    await Patient.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});

    // 1. Demonstrate successful save operations
    const samplePatient = new Patient({
      name: 'Marshal',
      email: 'marshal@medcare.com',
      phone: '9876543210',
      bloodGroup: 'O+',
      age: 25
    });
    const savedPatient = await samplePatient.save();

    const sampleDoctor = new Doctor({
      name: 'Shivam Joshi',
      email: 'shivam@doctor.com',
      specialisation: 'Cardiologist',
      available: true
    });
    const savedDoctor = await sampleDoctor.save();

    const sampleAppointment = new Appointment({
      patientId: savedPatient._id,
      doctorId: savedDoctor._id,
      date: new Date('2026-09-01'),
      timeSlot: '09:00 AM - 10:00 AM',
      status: 'confirmed',
      reason: 'Chronic leg pain evaluation'
    });
    const savedAppointment = await sampleAppointment.save();

    // 2. Demonstrate at least one validation failure
    let validationErrors = [];

    // Validation failure: missing required field (name)
    try {
      const invalidPatient = new Patient({
        email: 'nobody@example.com'
      });
      await invalidPatient.save();
    } catch (e) {
      validationErrors.push({ test: 'Missing required field (name)', message: e.message });
    }

    // Validation failure: invalid blood group
    try {
      const invalidPatientBlood = new Patient({
        name: 'Pam Beesly',
        email: 'pam@dundermifflin.com',
        bloodGroup: 'Z+' // Invalid Group
      });
      await invalidPatientBlood.save();
    } catch (e) {
      validationErrors.push({ test: 'Invalid blood group (Z+)', message: e.message });
    }

    // Validation failure: invalid status
    try {
      const invalidApptStatus = new Appointment({
        patientId: savedPatient._id,
        doctorId: savedDoctor._id,
        date: new Date(),
        timeSlot: '12:00 PM',
        status: 'completed' // Invalid status
      });
      await invalidApptStatus.save();
    } catch (e) {
      validationErrors.push({ test: 'Invalid status (completed)', message: e.message });
    }

    // Validation failure: reason exceeds 300 characters
    try {
      const invalidApptReason = new Appointment({
        patientId: savedPatient._id,
        doctorId: savedDoctor._id,
        date: new Date(),
        timeSlot: '12:00 PM',
        status: 'pending',
        reason: 'a'.repeat(301) // 301 characters
      });
      await invalidApptReason.save();
    } catch (e) {
      validationErrors.push({ test: 'Reason > 300 chars', message: e.message });
    }

    res.status(200).json({
      message: 'MongoDB test run completed.',
      savedPatient,
      savedDoctor,
      savedAppointment,
      validationErrors
    });
  } catch (err) {
    next(err);
  }
});

// Global Error-Handling Middleware (Must be the last middleware)
app.use((err, req, res, next) => {
  console.error('Error occurred:', err.message);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Unhandled Server Error'
  });
});

// Connect DB & Start Server
const startServer = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected successfully');
    } catch (err) {
      console.error('MongoDB connection error:', err.message);
    }
  } else {
    console.log('MONGO_URI not specified. Running in memory-only mode.');
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
