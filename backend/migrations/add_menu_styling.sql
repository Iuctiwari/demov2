-- Migration: Add font, color, and animation columns to menu_items table
-- Run this in your MySQL database

USE polyester_cms;

ALTER TABLE menu_items 
ADD COLUMN font_family VARCHAR(50) DEFAULT NULL AFTER icon_class,
ADD COLUMN text_color VARCHAR(20) DEFAULT NULL AFTER font_family,
ADD COLUMN hover_color VARCHAR(20) DEFAULT NULL AFTER text_color,
ADD COLUMN animation VARCHAR(30) DEFAULT 'none' AFTER hover_color;
