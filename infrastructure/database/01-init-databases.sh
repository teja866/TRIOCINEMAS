#!/bin/sh
set -e

# Create all databases required by the microservices suite
for db in cinepass_user_db cinepass_movie_db cinepass_theater_db cinepass_booking_db triocinemas; do
  echo "Checking database: $db"
  psql -U "$POSTGRES_USER" -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$db'" | grep -q 1 || \
  psql -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE $db"
done

echo "Databases initialized successfully."
