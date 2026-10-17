-- V15: Allow phone to be nullable for Google OAuth Single Sign-On users
ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;
