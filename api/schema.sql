-- schema.sql
CREATE DATABASE IF NOT EXISTS campaign_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campaign_manager;

CREATE TABLE IF NOT EXISTS campaigns (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  campaignName VARCHAR(255) NOT NULL,
  companyName VARCHAR(255) NOT NULL,
  productName VARCHAR(255) NOT NULL,
  platform VARCHAR(255) NOT NULL,
  vendorSlug VARCHAR(255) NOT NULL,
  category VARCHAR(255) NOT NULL,
  tfn VARCHAR(255) NOT NULL,
  reshipment ENUM('yes','no') NULL,
  fulfillment TEXT NULL,
  websiteLinks TEXT NULL,
  emailWorkmail VARCHAR(255) NOT NULL,
  notes TEXT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_updated_at (updated_at),
  INDEX idx_campaign_name (campaignName),
  INDEX idx_company_name (companyName),
  INDEX idx_product_name (productName)
);
CREATE TABLE IF NOT EXISTS credentials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    website VARCHAR(255),
    notes TEXT,
    created_at DATETIME
);

CREATE TABLE IF NOT EXISTS credential_pairs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    credential_id INT,
    username VARCHAR(255),
    password VARCHAR(255),
    FOREIGN KEY (credential_id) REFERENCES credentials(id) ON DELETE CASCADE
);