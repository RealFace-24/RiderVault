SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nume VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    parola_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categorii (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(50) NOT NULL UNIQUE,
    nume VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS echipamente (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    categorie_id INT UNSIGNED NULL,
    denumire VARCHAR(100) NOT NULL,
    in_stoc BOOLEAN NOT NULL DEFAULT FALSE,
    stil ENUM('urban', 'touring', 'sport') NOT NULL DEFAULT 'touring',
    cantitate INT UNSIGNED NOT NULL DEFAULT 0,
    pret DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_echipamente_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_echipamente_categorie FOREIGN KEY (categorie_id) REFERENCES categorii(id) ON DELETE SET NULL,
    INDEX idx_echipamente_user (user_id),
    INDEX idx_echipamente_categorie (categorie_id)
) ENGINE=InnoDB;

-- Both demo accounts use the password "parola123". Only its bcrypt hash is stored.
INSERT INTO users (id, nume, email, parola_hash) VALUES
    (1, 'Ana Demo', 'ana@ridervault.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
    (2, 'Bogdan Demo', 'bogdan@ridervault.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC')
ON DUPLICATE KEY UPDATE
    nume = VALUES(nume),
    email = VALUES(email),
    parola_hash = VALUES(parola_hash);

INSERT INTO categorii (slug, nume) VALUES
    ('helmets', 'Helmets'),
    ('jackets', 'Jackets'),
    ('gloves', 'Gloves'),
    ('boots', 'Boots'),
    ('protection', 'Protection')
ON DUPLICATE KEY UPDATE nume = VALUES(nume);

INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 4, 1, id, 'TCX X-Blend Boots', FALSE, 'urban', 2, 289.99 FROM categorii WHERE slug = 'boots'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 5, 1, id, 'HJC Helmet', FALSE, 'urban', 5, 549.99 FROM categorii WHERE slug = 'helmets'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 6, 1, id, 'Shoei NXR2 Full-Face Helmet', TRUE, 'sport', 4, 1299.99 FROM categorii WHERE slug = 'helmets'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 7, 1, id, 'Revit Sand 4 H2O Touring Jacket', TRUE, 'touring', 3, 1199.99 FROM categorii WHERE slug = 'jackets'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 8, 1, id, 'Alpinestars SMX-1 Air v2 Gloves', TRUE, 'sport', 8, 399.99 FROM categorii WHERE slug = 'gloves'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 9, 2, id, 'Forma Adventure Low Motorcycle Boots', FALSE, 'touring', 0, 799.99 FROM categorii WHERE slug = 'boots'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 10, 2, id, 'Five Stunt Evo Urban Gloves', TRUE, 'urban', 6, 249.99 FROM categorii WHERE slug = 'gloves'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
INSERT INTO echipamente (id, user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret)
SELECT 11, 2, id, 'Dainese Wave D1 Back Protector', TRUE, 'touring', 2, 479.99 FROM categorii WHERE slug = 'protection'
ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), categorie_id = VALUES(categorie_id), denumire = VALUES(denumire), in_stoc = VALUES(in_stoc), stil = VALUES(stil), cantitate = VALUES(cantitate), pret = VALUES(pret);
