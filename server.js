const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const supabase = require('./supabaseClient'); // Supabase client helper

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // allow all origins for development
        methods: ['GET', 'POST', 'DELETE']
    }
});

const PORT = process.env.PORT || 3000;

// Socket.io connection handling
io.on('connection', socket => {
    console.log('A user connected');
    socket.on('disconnect', () => console.log('User disconnected'));
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // serve static files (index.html, script.js, styles.css)

// ---------- API Routes ----------

// GET all appointments
app.get('/api/appointments', async (req, res) => {
    const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: true })
        .order('time', { ascending: true });

    if (error) return res.status(500).json({ message: error.message });

    const formatted = data.map(a => ({
        id: a.id,
        date: a.date,
        time: a.time,
        patientName: a.patient_name,
        patientPhone: a.patient_phone,
        bookedAt: a.booked_at
    }));
    res.json(formatted);
});

// POST new appointment
app.post('/api/appointments', async (req, res) => {
    const { date, time, patientName, patientPhone } = req.body;

    const { data, error } = await supabase
        .from('appointments')
        .insert({
            date,
            time,
            patient_name: patientName,
            patient_phone: patientPhone
        })
        .select()
        .single();

    if (error) {
        console.log("SUPABASE ERROR:", error);
        return res.status(400).json({ message: error.message });
    }

    io.emit('appointmentsUpdated');
    res.status(201).json({
        id: data.id,
        date: data.date,
        time: data.time,
        patientName: data.patient_name,
        patientPhone: data.patient_phone,
        bookedAt: data.booked_at
    });
});

// DELETE a single appointment
app.delete('/api/appointments/:id', async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) return res.status(500).json({ message: error.message });
    io.emit('appointmentsUpdated');
    res.json({ message: 'Appointment deleted' });
});

// DELETE all appointments (Clear All)
app.delete('/api/appointments', async (req, res) => {
    const { error } = await supabase.from('appointments').delete().neq('id', 0);
    if (error) return res.status(500).json({ message: error.message });
    io.emit('appointmentsUpdated');
    res.json({ message: 'All appointments cleared' });
});

// Root route – serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
