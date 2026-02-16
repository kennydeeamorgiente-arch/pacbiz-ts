const db = require('../config/database');

// Track SLA events (assigned, paused, resumed, responded, resolved)
async function trackSLAEvent(ticketId, eventType, userId = null) {
    try {
        let shiftType = null;
        
        // Get user's current shift if userId is provided
        if (userId) {
            const [userShift] = await db.query(`
                SELECT u.id, s.shift_name as shift_type
                FROM users u
                LEFT JOIN shifts s ON (
                    (s.shift_name = 'AM' AND HOUR(NOW()) BETWEEN 6 AND 13) OR
                    (s.shift_name = 'PM' AND HOUR(NOW()) BETWEEN 14 AND 21) OR
                    (s.shift_name = 'GY' AND (HOUR(NOW()) BETWEEN 22 AND 23 OR HOUR(NOW()) BETWEEN 0 AND 5))
                )
                WHERE u.id = ?
            `, [userId]);
            
            if (userShift.length > 0) {
                shiftType = userShift[0].shift_type;
            }
        }

        // Insert SLA tracking record
        await db.query(`
            INSERT INTO sla_tracking (ticket_id, event_type, shift_type, notes)
            VALUES (?, ?, ?, ?)
        `, [ticketId, eventType, shiftType, `Event: ${eventType} at ${new Date().toISOString()}`]);

        console.log(`SLA event tracked: ${eventType} for ticket ${ticketId}`);
    } catch (error) {
        console.error('Error tracking SLA event:', error);
    }
}

// Calculate total SLA minutes for a ticket
async function calculateSLAMinutes(ticketId) {
    try {
        const [events] = await db.query(`
            SELECT * FROM sla_tracking 
            WHERE ticket_id = ? 
            ORDER BY event_timestamp ASC
        `, [ticketId]);

        let totalMinutes = 0;
        let timerActive = false;
        let lastStart = null;

        for (const event of events) {
            switch (event.event_type) {
                case 'assigned':
                case 'resumed':
                    if (!timerActive) {
                        timerActive = true;
                        lastStart = new Date(event.event_timestamp);
                    }
                    break;

                case 'paused':
                    if (timerActive && lastStart) {
                        const endTime = new Date(event.event_timestamp);
                        const minutes = calculateShiftAwareMinutes(lastStart, endTime, event.shift_type);
                        totalMinutes += minutes;
                        timerActive = false;
                        lastStart = null;
                    }
                    break;

                case 'responded':
                case 'resolved':
                    if (timerActive && lastStart) {
                        const endTime = new Date(event.event_timestamp);
                        const minutes = calculateShiftAwareMinutes(lastStart, endTime, event.shift_type);
                        totalMinutes += minutes;
                        timerActive = false;
                        lastStart = null;
                    }
                    break;
            }
        }

        // If timer is still active, calculate up to current time
        if (timerActive && lastStart) {
            const currentTime = new Date();
            const currentShift = getCurrentShift();
            const minutes = calculateShiftAwareMinutes(lastStart, currentTime, currentShift);
            totalMinutes += minutes;
        }

        return totalMinutes;
    } catch (error) {
        console.error('Error calculating SLA minutes:', error);
        return 0;
    }
}

// Calculate minutes considering only active shift hours
function calculateShiftAwareMinutes(startTime, endTime, shiftType) {
    if (!shiftType) return 0;

    let totalMinutes = 0;
    let current = new Date(startTime);
    const end = new Date(endTime);

    while (current < end) {
        if (isInShift(current, shiftType)) {
            totalMinutes++;
        }
        current.setMinutes(current.getMinutes() + 1);
    }

    return totalMinutes;
}

// Check if a time is within a specific shift
function isInShift(time, shiftType) {
    const hour = time.getHours();
    
    switch (shiftType) {
        case 'AM':
            return hour >= 6 && hour < 14;
        case 'PM':
            return hour >= 14 && hour < 22;
        case 'GY':
            return hour >= 22 || hour < 6;
        default:
            return false;
    }
}

// Get current shift based on current time
function getCurrentShift() {
    const hour = new Date().getHours();
    
    if (hour >= 6 && hour < 14) return 'AM';
    if (hour >= 14 && hour < 22) return 'PM';
    return 'GY';
}

// Get SLA status for a ticket
async function getSLAStatus(ticketId) {
    try {
        const totalMinutes = await calculateSLAMinutes(ticketId);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = Math.round(totalMinutes % 60);
        
        return {
            totalMinutes,
            formattedTime: `${hours}h ${minutes}m`,
            isActive: await isTimerActive(ticketId)
        };
    } catch (error) {
        console.error('Error getting SLA status:', error);
        return {
            totalMinutes: 0,
            formattedTime: '0h 0m',
            isActive: false
        };
    }
}

// Check if SLA timer is currently active for a ticket
async function isTimerActive(ticketId) {
    try {
        const [lastEvent] = await db.query(`
            SELECT event_type FROM sla_tracking 
            WHERE ticket_id = ? 
            ORDER BY event_timestamp DESC 
            LIMIT 1
        `, [ticketId]);

        if (lastEvent.length === 0) return false;
        
        const eventType = lastEvent[0].event_type;
        return eventType === 'assigned' || eventType === 'resumed';
    } catch (error) {
        console.error('Error checking timer status:', error);
        return false;
    }
}

// Auto-pause tickets when shift ends
async function handleShiftChange() {
    try {
        const currentShift = getCurrentShift();
        
        // Find all active tickets
        const [activeTickets] = await db.query(`
            SELECT DISTINCT ticket_id FROM sla_tracking 
            WHERE id IN (
                SELECT MAX(id) FROM sla_tracking 
                GROUP BY ticket_id 
                HAVING event_type IN ('assigned', 'resumed')
            )
        `);

        for (const ticket of activeTickets) {
            await trackSLAEvent(ticket.ticket_id, 'paused');
            console.log(`Auto-paused ticket ${ticket.ticket_id} due to shift change`);
        }
    } catch (error) {
        console.error('Error handling shift change:', error);
    }
}

module.exports = {
    trackSLAEvent,
    calculateSLAMinutes,
    getSLAStatus,
    isTimerActive,
    handleShiftChange,
    getCurrentShift,
    isInShift
};
