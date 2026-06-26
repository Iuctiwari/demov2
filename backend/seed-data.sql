-- Seed data for polyester_cms database
-- Run this if API is not responding properly

USE polyester_cms;

-- Ensure header_settings has at least one record
INSERT INTO header_settings (logo_url, logo_alt, is_sticky, bg_color, text_color, cta_text, cta_url, phone_number, show_phone)
VALUES (NULL, 'Polyester Company Logo', 1, '#1e3a8a', '#ffffff', 'Get a Quote', '/contact', '+91 9860067776', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Ensure footer_settings has at least one record
INSERT INTO footer_settings (footer_logo, about_text, copyright_text, bg_color, text_color, show_social)
VALUES (NULL, 'We are a leading polyester manufacturing company providing quality products and services.', '© 2025 Polyester Company. All Rights Reserved.', '#0f172a', '#ffffff', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Ensure menus exist
INSERT INTO menus (name, location, is_active) VALUES
('Main Navigation', 'header', 1),
('Footer Navigation', 'footer', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Get the header menu ID
SET @header_menu_id = (SELECT id FROM menus WHERE location = 'header' LIMIT 1);

-- Ensure default menu items exist for header menu
INSERT INTO menu_items (menu_id, parent_id, label, url, target, sort_order, is_active) VALUES
(@header_menu_id, NULL, 'Home', '/', '_self', 1, 1),
(@header_menu_id, NULL, 'About', '/about', '_self', 2, 1),
(@header_menu_id, NULL, 'Products', '/products', '_self', 3, 1),
(@header_menu_id, NULL, 'Services', '/services', '_self', 4, 1),
(@header_menu_id, NULL, 'Portfolio', '/portfolio', '_self', 5, 1),
(@header_menu_id, NULL, 'Blog', '/blog', '_self', 6, 1),
(@header_menu_id, NULL, 'Contact', '/contact', '_self', 7, 1)
ON DUPLICATE KEY UPDATE id=id;

-- Ensure site_settings has all required social media keys
INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES
('facebook_url', '', 'social'),
('instagram_url', '', 'social'),
('linkedin_url', '', 'social'),
('twitter_url', '', 'social'),
('youtube_url', '', 'social'),
('site_email', 'info@polyester.com', 'general'),
('site_phone', '+91 9860067776', 'general'),
('site_title', 'Polyester Company', 'general'),
('site_tagline', 'Quality Polyester Products', 'general'),
('logo_url', '/uploads/logo.png', 'general'),
('favicon_url', '/uploads/favicon.ico', 'general'),
('primary_color', '#1e40af', 'design'),
('secondary_color', '#3b82f6', 'design'),
('footer_text', '© 2025 Polyester Company. All rights reserved.', 'general')
ON DUPLICATE KEY UPDATE id=id;

SELECT 'Database seed completed successfully!' AS status;
