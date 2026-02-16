-- Initialize IT Ticketing System with Sample Data
USE it_ticketing;

-- Insert Default Admin User (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@company.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'admin');

-- Insert Sample Agents
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('agent1', 'agent1@company.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Smith', 'agent'),
('agent2', 'agent2@company.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane Doe', 'agent');

-- Insert Sample Users
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('user1', 'user1@company.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alice Johnson', 'user'),
('user2', 'user2@company.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bob Wilson', 'user');

-- Insert Sample Tickets
INSERT INTO tickets (ticket_number, title, description, status, priority, category, created_by, assigned_to) VALUES
('TKT-0001', 'Cannot access email', 'User is unable to access their company email account. Getting authentication error.', 'open', 'high', 'Email', 4, 2),
('TKT-0002', 'Printer not working', 'Office printer on floor 3 is not printing documents.', 'in_progress', 'medium', 'Hardware', 5, 3),
('TKT-0003', 'Software installation request', 'Need Adobe Creative Cloud installed on workstation.', 'open', 'low', 'Software', 4, NULL),
('TKT-0004', 'Network connection issues', 'Intermittent network connectivity issues in conference room B.', 'resolved', 'high', 'Network', 5, 2);

-- Insert Sample SLA Tracking Records
INSERT INTO sla_tracking (ticket_id, event_type, shift_type, accumulated_minutes, notes) VALUES
(1, 'assigned', 'AM', 0, 'Ticket assigned to agent2'),
(2, 'assigned', 'PM', 0, 'Ticket assigned to agent3'),
(2, 'responded', 'PM', 15.5, 'Initial response sent to user'),
(4, 'assigned', 'AM', 0, 'Ticket assigned to agent2'),
(4, 'responded', 'AM', 8.2, 'Initial response sent to user'),
(4, 'resolved', 'AM', 45.8, 'Network issue resolved');
