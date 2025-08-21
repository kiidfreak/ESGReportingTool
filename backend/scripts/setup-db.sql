-- Create database and user for ESG development
CREATE DATABASE esg_dev;
CREATE USER esg_user WITH PASSWORD 'esg_password';
GRANT ALL PRIVILEGES ON DATABASE esg_dev TO esg_user;
ALTER USER esg_user CREATEDB;
