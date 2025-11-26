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
