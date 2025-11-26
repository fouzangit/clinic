-- Supabase Table Creation Script for Clinic Appointment System
-- Run this in your Supabase SQL Editor

CREATE TABLE appointments (
  id BIGSERIAL PRIMARY KEY,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on date and time for faster queries
CREATE INDEX idx_appointments_date_time ON appointments(date, time);

-- Enable Row Level Security (RLS)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow all operations (you can restrict this later)
CREATE POLICY "Allow all operations on appointments"
ON appointments
FOR ALL
USING (true)
WITH CHECK (true);
