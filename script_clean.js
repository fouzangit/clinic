// Application State
const state = {
    currentView: 'roleSelection',
    selectedDate: null,
    selectedTime: null,
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    appointments: []
};

// Doctor Credentials
const DOCTOR_CREDENTIALS = {
    id: '20062006',
    password: 'khaleel12ka4'
};

// Time Slots Configuration (20-minute intervals)
const TIME_SLOTS = [
    '09:00 AM', '09:20 AM', '09:40 AM',
    '10:00 AM', '10:20 AM', '10:40 AM',
    '11:00 AM', '11:20 AM', '11:40 AM',
    '12:00 PM', '12:20 PM', '12:40 PM',
    '02:00 PM', '02:20 PM', '02:40 PM',
    '03:00 PM', '03:20 PM', '03:40 PM',
    '04:00 PM', '04:20 PM', '04:40 PM',
    '05:00 PM', '05:20 PM', '05:40 PM'
];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
    initializeCalendar();
    setupEventListeners();
});

// Load appointments from localStorage
function loadAppointments() {
    const saved = localStorage.getItem('clinicAppointments');
    if (saved) {
        state.appointments = JSON.parse(saved);
    }
}

// Save appointments to localStorage
function saveAppointments() {
    localStorage.setItem('clinicAppointments', JSON.stringify(state.appointments));
}

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        state.currentMonth--;
        if (state.currentMonth < 0) {
            state.currentMonth = 11;
            state.currentYear--;
        }
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        state.currentMonth++;
        if (state.currentMonth > 11) {
            state.currentMonth = 0;
            state.currentYear++;
        }
        renderCalendar();
    });
}

// View Navigation
function showView(viewName) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(`${viewName}View`).classList.add('active');
    state.currentView = viewName;
}

function showRoleSelection() {
    showView('roleSelection');
}

function showPatientPortal() {
    showView('patient');
    renderCalendar();
}

function showDoctorLogin() {
    showView('doctorLogin');
    document.getElementById('loginForm').reset();
    document.getElementById('loginError').classList.remove('active');
}

function showDoctorDashboard() {
    showView('doctorDashboard');
    renderDoctorDashboard();
}

// Calendar Functions
function initializeCalendar() {
    renderCalendar();
}

function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const monthYear = document.getElementById('monthYear');

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    monthYear.textContent = `${monthNames[state.currentMonth]} ${state.currentYear}`;

    // Clear calendar
    calendar.innerHTML = '';

    // Add day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day header';
        dayHeader.textContent = day;
        calendar.appendChild(dayHeader);
    });

    // Get first day of month and number of days
    const firstDay = new Date(state.currentYear, state.currentMonth, 1).getDay();
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    const today = new Date();

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day other-month';
        calendar.appendChild(emptyDay);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        const currentDate = new Date(state.currentYear, state.currentMonth, day);
        const dateString = formatDate(currentDate);

        // Check if today
        if (currentDate.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }

        // Check if selected
        if (state.selectedDate === dateString) {
            dayElement.classList.add('selected');
        }

        // Disable past dates
        if (currentDate < today.setHours(0, 0, 0, 0)) {
            dayElement.classList.add('disabled');
        } else {
            dayElement.addEventListener('click', () => selectDate(currentDate));
        }

        calendar.appendChild(dayElement);
    }
}

function selectDate(date) {
    state.selectedDate = formatDate(date);
    state.selectedTime = null;
    renderCalendar();
    showTimeSlots();
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Time Slots Functions
function showTimeSlots() {
    const timeslotsSection = document.getElementById('timeslotsSection');
    const selectedDateDisplay = document.getElementById('selectedDateDisplay');
    const timeslotsGrid = document.getElementById('timeslotsGrid');

    timeslotsSection.style.display = 'block';
    selectedDateDisplay.textContent = `Selected: ${formatDateDisplay(state.selectedDate)}`;

    // Clear previous time slots
    timeslotsGrid.innerHTML = '';

    // Render time slots
    TIME_SLOTS.forEach((time, index) => {
        const slot = document.createElement('div');
        slot.className = 'timeslot';
        slot.textContent = time;

        // Check if slot is already booked
        const isBooked = state.appointments.some(apt =>
            apt.date === state.selectedDate && apt.time === time
        );

        if (isBooked) {
            slot.classList.add('booked');
            slot.textContent += ' (Booked)';
        } else {
            slot.addEventListener('click', () => selectTimeSlot(time));
            // Add animation delay
            slot.style.animationDelay = `${index * 0.05}s`;
        }

        timeslotsGrid.appendChild(slot);
    });
}

function selectTimeSlot(time) {
    state.selectedTime = time;
    openBookingModal();
}

// Booking Modal Functions
function openBookingModal() {
    const modal = document.getElementById('bookingModal');
    const summary = document.getElementById('appointmentSummary');

    summary.innerHTML = `
        <p><strong>Date:</strong> ${formatDateDisplay(state.selectedDate)}</p>
        <p><strong>Time:</strong> ${state.selectedTime}</p>
    `;

    modal.classList.add('active');
    document.getElementById('patientName').value = '';
    document.getElementById('patientPhone').value = '';
}

function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    modal.classList.remove('active');
}

function confirmBooking() {
    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();

    if (!name || !phone) {
        alert('Please fill in all fields');
        return;
    }

    // Create appointment
    const appointment = {
        id: Date.now(),
        date: state.selectedDate,
        time: state.selectedTime,
        patientName: name,
        patientPhone: phone,
        bookedAt: new Date().toISOString()
    };

    // Add to appointments
    state.appointments.push(appointment);
    saveAppointments();

    // Close modal and show confirmation
    closeBookingModal();
    alert(`Appointment booked successfully!\n\nDate: ${formatDateDisplay(state.selectedDate)}\nTime: ${state.selectedTime}\nPatient: ${name}`);

    // Refresh time slots
    showTimeSlots();
}

// Close modal when clicking outside
document.getElementById('bookingModal').addEventListener('click', (e) => {
    if (e.target.id === 'bookingModal') {
        closeBookingModal();
    }
});

// Doctor Login Functions
function handleDoctorLogin(event) {
    event.preventDefault();

    const id = document.getElementById('doctorId').value.trim();
    const password = document.getElementById('doctorPassword').value.trim();
    const errorElement = document.getElementById('loginError');

    errorElement.classList.remove('active');

    if (id === DOCTOR_CREDENTIALS.id && password === DOCTOR_CREDENTIALS.password) {
        showDoctorDashboard();
    } else {
        errorElement.textContent = 'Invalid credentials. Please try again.';
        errorElement.classList.add('active');
    }
}

function logout() {
    showRoleSelection();
}

// Doctor Dashboard Functions
function renderDoctorDashboard() {
    const totalAppointments = state.appointments.length;
    const today = formatDate(new Date());
    const todayAppointments = state.appointments.filter(apt => apt.date === today).length;

    document.getElementById('totalAppointments').textContent = totalAppointments;
    document.getElementById('todayAppointments').textContent = todayAppointments;

    renderAppointmentsList();
}

function renderAppointmentsList() {
    const appointmentsList = document.getElementById('appointmentsList');

    if (state.appointments.length === 0) {
        appointmentsList.innerHTML = `
            <div class="no-appointments">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <path d="M16 2v4M8 2v4M3 10h18"></path>
                </svg>
                <p>No appointments scheduled yet</p>
            </div>
        `;
        return;
    }

    // Sort appointments by date and time
    const sortedAppointments = [...state.appointments].sort((a, b) => {
        if (a.date !== b.date) {
            return new Date(a.date) - new Date(b.date);
        }
        return a.time.localeCompare(b.time);
    });

    appointmentsList.innerHTML = '';

    sortedAppointments.forEach((appointment, index) => {
        const card = document.createElement('div');
        card.className = 'appointment-card';
        card.style.animationDelay = `${index * 0.1}s`;

        const today = formatDate(new Date());
        const isToday = appointment.date === today;

        card.innerHTML = `
            <div class="appointment-header">
                <div class="appointment-date-time">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <path d="M16 2v4M8 2v4M3 10h18"></path>
                    </svg>
                    <span>${formatDateDisplay(appointment.date)}</span>
                </div>
                <div class="appointment-header-actions">
                    ${isToday ? '<span class="appointment-badge">Today</span>' : ''}
                    <button class="btn-cancel" onclick="cancelAppointment('${appointment.id}')" title="Cancel Appointment">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="appointment-details">
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Time</span>
                    <span class="appointment-detail-value">${appointment.time}</span>
                </div>
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Patient Name</span>
                    <span class="appointment-detail-value">${appointment.patientName}</span>
                </div>
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Phone</span>
                    <span class="appointment-detail-value">${appointment.patientPhone}</span>
                </div>
            </div>
        `;

        timeslotsSection.style.display = 'block';
        selectedDateDisplay.textContent = `Selected: ${formatDateDisplay(state.selectedDate)}`;

        // Clear previous time slots
        timeslotsGrid.innerHTML = '';

        // Render time slots
        TIME_SLOTS.forEach((time, index) => {
            const slot = document.createElement('div');
            slot.className = 'timeslot';
            slot.textContent = time;

            // Check if slot is already booked
            const isBooked = state.appointments.some(apt =>
                apt.date === state.selectedDate && apt.time === time
            );

            if (isBooked) {
                slot.classList.add('booked');
                slot.textContent += ' (Booked)';
            } else {
                slot.addEventListener('click', () => selectTimeSlot(time));
                // Add animation delay
                slot.style.animationDelay = `${index * 0.05}s`;
            }

            timeslotsGrid.appendChild(slot);
        });
    }

function selectTimeSlot(time) {
            state.selectedTime = time;
            openBookingModal();
        }

// Booking Modal Functions
function openBookingModal() {
            const modal = document.getElementById('bookingModal');
            const summary = document.getElementById('appointmentSummary');

            summary.innerHTML = `
        <p><strong>Date:</strong> ${formatDateDisplay(state.selectedDate)}</p>
        <p><strong>Time:</strong> ${state.selectedTime}</p>
    `;

            modal.classList.add('active');
            document.getElementById('patientName').value = '';
            document.getElementById('patientPhone').value = '';
        }

function closeBookingModal() {
            const modal = document.getElementById('bookingModal');
            modal.classList.remove('active');
        }

function confirmBooking() {
            const name = document.getElementById('patientName').value.trim();
            const phone = document.getElementById('patientPhone').value.trim();

            if (!name || !phone) {
                alert('Please fill in all fields');
                return;
            }

            // Create appointment
            const appointment = {
                id: Date.now(),
                date: state.selectedDate,
                time: state.selectedTime,
                patientName: name,
                patientPhone: phone,
                bookedAt: new Date().toISOString()
            };

            // Add to appointments
            state.appointments.push(appointment);
            saveAppointments();

            // Close modal and show confirmation
            closeBookingModal();
            alert(`Appointment booked successfully!\n\nDate: ${formatDateDisplay(state.selectedDate)}\nTime: ${state.selectedTime}\nPatient: ${name}`);

            // Refresh time slots
            showTimeSlots();
        }

// Close modal when clicking outside
document.getElementById('bookingModal').addEventListener('click', (e) => {
            if (e.target.id === 'bookingModal') {
                closeBookingModal();
            }
        });

    // Doctor Login Functions
    function handleDoctorLogin(event) {
        event.preventDefault();

        const id = document.getElementById('doctorId').value.trim();
        const password = document.getElementById('doctorPassword').value.trim();
        const errorElement = document.getElementById('loginError');

        errorElement.classList.remove('active');

        if (id === DOCTOR_CREDENTIALS.id && password === DOCTOR_CREDENTIALS.password) {
            showDoctorDashboard();
        } else {
            errorElement.textContent = 'Invalid credentials. Please try again.';
            errorElement.classList.add('active');
        }
    }

    function logout() {
        showRoleSelection();
    }

    // Doctor Dashboard Functions
    function renderDoctorDashboard() {
        const totalAppointments = state.appointments.length;
        const today = formatDate(new Date());
        const todayAppointments = state.appointments.filter(apt => apt.date === today).length;

        document.getElementById('totalAppointments').textContent = totalAppointments;
        document.getElementById('todayAppointments').textContent = todayAppointments;

        renderAppointmentsList();
    }

    function renderAppointmentsList() {
        const appointmentsList = document.getElementById('appointmentsList');

        if (state.appointments.length === 0) {
            appointmentsList.innerHTML = `
            <div class="no-appointments">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <path d="M16 2v4M8 2v4M3 10h18"></path>
                </svg>
                <p>No appointments scheduled yet</p>
            </div>
        `;
            return;
        }

        // Sort appointments by date and time
        const sortedAppointments = [...state.appointments].sort((a, b) => {
            if (a.date !== b.date) {
                return new Date(a.date) - new Date(b.date);
            }
            return a.time.localeCompare(b.time);
        });

        appointmentsList.innerHTML = '';

        sortedAppointments.forEach((appointment, index) => {
            const card = document.createElement('div');
            card.className = 'appointment-card';
            card.style.animationDelay = `${index * 0.1}s`;

            const today = formatDate(new Date());
            const isToday = appointment.date === today;

            card.innerHTML = `
            <div class="appointment-header">
                <div class="appointment-date-time">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <path d="M16 2v4M8 2v4M3 10h18"></path>
                    </svg>
                    <span>${formatDateDisplay(appointment.date)}</span>
                </div>
                <div class="appointment-header-actions">
                    ${isToday ? '<span class="appointment-badge">Today</span>' : ''}
                    <button class="btn-cancel" onclick="cancelAppointment('${appointment.id}')" title="Cancel Appointment">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="appointment-details">
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Time</span>
                    <span class="appointment-detail-value">${appointment.time}</span>
                </div>
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Patient Name</span>
                    <span class="appointment-detail-value">${appointment.patientName}</span>
                </div>
                <div class="appointment-detail">
                    <span class="appointment-detail-label">Phone</span>
                    <span class="appointment-detail-value">${appointment.patientPhone}</span>
                </div>
            </div>
        `;

            appointmentsList.appendChild(card);
        });
    }

    // Cancel Individual Appointment Function
    function cancelAppointment(appointmentId) {
        const appointment = state.appointments.find(apt => apt.id == appointmentId);

        if (!appointment) {
            alert('Appointment not found.');
            return;
        }

        const confirmCancel = confirm(
            `Are you sure you want to cancel this appointment?\n\n` +
            `Patient: ${appointment.patientName}\n` +
            `Date: ${formatDateDisplay(appointment.date)}\n` +
            `Time: ${appointment.time}\n\n` +
            `This action cannot be undone.`
        );

        if (confirmCancel) {
            // Remove appointment from array
            state.appointments = state.appointments.filter(apt => apt.id != appointmentId);

            // Save to localStorage
            saveAppointments();

            // Refresh dashboard
            renderDoctorDashboard();

            alert('Appointment cancelled successfully.');
        }
    }

    // Clear All Appointments Function
    function clearAllAppointments() {
        if (state.appointments.length === 0) {
            alert('There are no appointments to clear.');
            return;
        }

        const confirmClear = confirm(
            `Are you sure you want to clear ALL appointments?\n\n` +
            `This will permanently delete ${state.appointments.length} appointment(s).\n\n` +
            `This action cannot be undone.`
        );

        if (confirmClear) {
            // Clear all appointments
            state.appointments = [];

            // Save to localStorage
            saveAppointments();

            // Refresh dashboard
            renderDoctorDashboard();

            alert('All appointments have been cleared successfully.');
        }
    }

