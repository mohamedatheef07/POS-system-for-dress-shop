-- SEED DATA FOR NEW MALLIKAS POS SYSTEM
USE new_mallikas_pos;

-- 1. Seed Users (passwords are 'ashraf123' and 'arham123' respectively, hashed using bcrypt)
INSERT INTO users (id, username, password, name, email, phone, role, status) VALUES
(1, 'ashraf', '$2a$10$JKquQ1xJyRNyDarvGFZP7uPKcWOGNcqyPYJyNTJXMzLwSKadwjmdO', 'Mohamed Ashraf', 'mohamedatheef823@gmail.com', '0786121250', 'admin', 'active'),
(2, 'arham', '$2a$10$l9cpKasyjV1Y9QOYqP5nEO16rEdkRSqQwkZqhh2nx/EsnCDWpV1i6', 'Mohamed arham', 'mohamedatheef823@gmail.com', '0786121250', 'cashier', 'active')
ON DUPLICATE KEY UPDATE id=id;

-- 2. Seed Categories
INSERT INTO categories (id, name, description) VALUES
(1, 'Gents Wear', 'Mens Shirts, Trousers, T-shirts and Denim'),
(2, 'Ladies Wear', 'Dresses, Frocks, Skirts, Tops and Sarees'),
(3, 'Kids Wear', 'Clothing items for children of all ages'),
(4, 'Accessories', 'Belts, Wallets, Bags, and Jewelry'),
(5, 'Footwear', 'Shoes, Sandals, and Socks')
ON DUPLICATE KEY UPDATE id=id;

-- 3. Seed Products
INSERT INTO products (id, barcode, name, category_id, brand, size, color, price, quantity, image_url, description) VALUES
(1, '8801234567890', 'Gents Linen Long Sleeve Shirt', 1, 'Emerald', 'L', 'Sky Blue', 4200.00, 25, '', 'Premium quality linen shirt for casual and semi-formal wear.'),
(2, '8801234567891', 'Gents Slim Fit Office Trouser', 1, 'Signature', '32', 'Black', 4800.00, 15, '', 'Tailored fit formal trouser made with high durability fabric.'),
(3, '8801234567892', 'Ladies Floral Summer Dress', 2, 'LuvEsence', 'M', 'Floral Red', 3800.00, 8, '', 'Lightweight, breathable floral dress, perfect for Sri Lankan summers.'),
(4, '8801234567893', 'Ladies Crop Top Cotton', 2, 'GFlock', 'S', 'White', 2400.00, 30, '', 'Minimalistic white crop top made with 100% organic cotton.'),
(5, '8801234567894', 'Kids Denim Dungaree', 3, 'Velona', '4-5 Yrs', 'Blue Denim', 3200.00, 12, '', 'Sturdy denim dungaree set with a colorful inner cotton t-shirt.'),
(6, '8801234567895', 'Gents Leather Belt', 4, 'PG Martin', 'Regular', 'Brown Leather', 2900.00, 5, '', 'Genuine cowhide leather belt with chrome buckle.'),
(7, '8801234567896', 'Ladies Evening Handbag', 4, 'Leather Collection', 'Medium', 'Beige', 6500.00, 3, '', 'Elegant beige evening handbag with golden chain strap. Low stock warning!'),
(8, '8801234567897', 'Gents Casual Loafers', 5, 'DSI Ranpa', '8', 'Navy Blue', 5500.00, 10, '', 'Comfortable slip-on canvas shoes.')
ON DUPLICATE KEY UPDATE id=id;

-- 4. Seed Customers
INSERT INTO customers (id, name, phone, email, loyalty_points) VALUES
(1, 'Kamal Silva', '0714567890', 'kamal@gmail.com', 120),
(2, 'Priyanthi Fernando', '0771234567', 'priyanthi@yahoo.com', 45),
(3, 'Anura Ratnayake', '0769876543', 'anura@outlook.com', 310)
ON DUPLICATE KEY UPDATE id=id;

-- 5. Seed Settings
INSERT INTO settings (`key`, `value`) VALUES
('shop_name', 'NEW MALLIKAS'),
('shop_address', 'Main Street, Manana, Kalawana, Ratnapura, Sri Lanka'),
('shop_phone', '+94 45 225 5588'),
('tax_percentage', '8.00'),
('currency', 'Rs.'),
('receipt_footer', 'Thank you for shopping with NEW MALLIKAS! Come again.')
ON DUPLICATE KEY UPDATE `key`=`key`;
