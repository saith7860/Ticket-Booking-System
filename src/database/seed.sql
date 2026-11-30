-- Sample seed data for the Ticket Booking System (MySQL)
-- Matches the schema in database/schema.sql and database name in config/db.js

USE ticket_booking_system;

START TRANSACTION;

-- 1. Users (1 admin, 1 artist, 3 customers)
-- Note: Replace password values with real bcrypt hashes if your auth service verifies hashed passwords.
INSERT INTO users (user_id, user_name, email, password, phone, role) VALUES
(1, 'Platform Admin', 'admin@concertplatform.com', '$2b$10$examplehashadmin000000000000000000000000000000000000', '+15550100001', 'admin'),
(2, 'Aurora Pulse', 'artist@aurorapulse.com', '$2b$10$examplehashartist00000000000000000000000000000000000', '+15550100002', 'artist'),
(3, 'Alice Johnson', 'alice@example.com', '$2b$10$examplehashalice000000000000000000000000000000000000', '+15550100003', 'customer'),
(4, 'Bob Smith', 'bob@example.com', '$2b$10$examplehashbob00000000000000000000000000000000000000', '+15550100004', 'customer'),
(5, 'Charlie Davis', 'charlie@example.com', '$2b$10$examplehashcharlie0000000000000000000000000000000000', '+15550100005', 'customer');

-- 2. Concert (Initially 1 concert with 500 total tickets; 498 available after 1 sold + 1 reserved)
INSERT INTO concerts (
    concert_id,
    concert_title,
    concert_description,
    location,
    concert_date,
    concert_time,
    artist_id,
    total_tickets,
    available_tickets
) VALUES (
    1,
    'Aurora Pulse Live in Concert',
    'Opening night electronic & indie live concert with 500 general admission tickets.',
    'Electronic / Indie',
    'Grand Civic Arena, Downtown',
    '2026-12-20',
    '20:00:00',
    2,
    500,
    498
);

-- 3. Tickets (500 tickets total for concert_id = 1)
-- Sample explicit tickets covering all 3 statuses: sold, reserved, available
INSERT INTO tickets (ticket_id, ticket_price, concert_id, user_id, ticket_status, ticket_date) VALUES
(1, 150, 1, 3, 'sold', '2026-12-20'),
(2, 150, 1, 4, 'reserved', '2026-12-20'),
(3, 150, 1, NULL, 'available', '2026-12-20');

-- Remaining 497 available tickets (ticket_id 4 through 500)
INSERT INTO tickets (ticket_price, concert_id, user_id, ticket_status, ticket_date)
SELECT
    150 AS ticket_price,
    1 AS concert_id,
    NULL AS user_id,
    'available' AS ticket_status,
    '2026-12-20' AS ticket_date
FROM (
    SELECT (a.n + b.n * 10 + c.n * 100 + 1) AS seq
    FROM (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b
    CROSS JOIN (SELECT 0 n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) c
) nums
WHERE nums.seq BETWEEN 4 AND 500
ORDER BY nums.seq;

-- 4. Bookings (covering confirmed/paid, pending/unpaid, and cancelled/unpaid states)
INSERT INTO bookings (
    booking_id,
    ticket_id,
    user_id,
    booking_date,
    booking_status,
    payment_status,
    booking_code
) VALUES
(1, 1, 3, '2026-11-29', 'confirmed', 'paid', 'BK-2026-0001'),
(2, 2, 4, '2026-11-29', 'pending', 'unpaid', 'BK-2026-0002'),
(3, 3, 5, '2026-11-28', 'cancelled', 'unpaid', 'BK-2026-0003');

COMMIT;
