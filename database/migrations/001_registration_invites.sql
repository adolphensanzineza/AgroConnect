CREATE TABLE IF NOT EXISTS registration_invites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL,
    role ENUM('admin', 'farmer', 'officer') NOT NULL,
    created_by INT NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_registration_invites_email (email),
    INDEX idx_registration_invites_expires_at (expires_at),
    FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB;
