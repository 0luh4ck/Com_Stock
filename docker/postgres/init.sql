CREATE DATABASE stock_test;

\connect stock
CREATE EXTENSION IF NOT EXISTS pg_trgm;

\connect stock_test
CREATE EXTENSION IF NOT EXISTS pg_trgm;
