CREATE TABLE users
(
    user_id INT NOT NULL AUTO_INCREMENT,
    user_name VARCHAR(25) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone varchar(20) NOT NULL,
    is_email_verified BOOLEAN default 'FALSE',
    refresh_token varchar(255),
    forget_password_token varchar(255),
     forget_password_token_expiry date,
     email_verification_token varchar(255),
     email_verification_token_expiry date,
    PRIMARY KEY (user_id),
    role ENUM('admin','customer','artist') default 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESAMP
)
CREATE TABLE concerts(
    concert_id INT NOT NULL AUTO_INCREMENT,
    concert_title varchar(50),
    concert_description varchar(255),genre varchar(50),
    location varchar(50),
    concert_date date,
    concert_time TIME,
    artist_id INT NOT NULL,
    PRIMARY KEY (concert_id),
    FOREIGN KEY (artist_id) REFERENCES users(user_id),
    total_tickets int not null,
    available_tickets int not null available_tickets >= 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    
)
CREATE TABLE tickets
(
    ticket_id int not null AUTO_INCREMENT,
    ticket_price int not null,concert_id INT NOT NULL,
    user_id INT,
    PRIMARY KEY (ticket_id),
    FOREIGN KEY (concert_id) REFERENCES concerts(concert_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    ticket_status enum('available','reserved','sold')default 'available',atus 
    ticket_date date,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
CREATE TABLE bookings
(
    booking_id int not null AUTO_INCREMENT,ticket_id int not null,
    user_id int not null,
    PRIMARY KEY (booking_id),
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    booking_date date,
    booking_status ENUM('pending','confirmed','cancelled') default 'pending'
    payment_status ENUM('unpaid','partially paid','paid') default 'unpaid'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    booking_code VARCHAR(30) NOT NULL UNIQUE
)

