#!/bin/bash
# create_products_db.sh
# This script creates a SQLite database with a 'products' table and populates it with 100 example items.

DB_FILE="products.db"

echo "Creating $DB_FILE and products table..."
sqlite3 "$DB_FILE" <<EOF
DROP TABLE IF EXISTS products;
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    price REAL
);
EOF

echo "Inserting 100 example products..."

for i in {1..100}
do
    NAME="Product $i"
    DESC="Description for product $i"
    CATEGORY="Category $(( (i-1)/20 + 1 ))"
    PRICE=$(awk "BEGIN {printf \"%.2f\", 10 + ($i * 1.23) % 100}")
    sqlite3 "$DB_FILE" "INSERT INTO products (name, description, category, price) VALUES ('$NAME', '$DESC', '$CATEGORY', $PRICE);"
done

echo "Done. Database '$DB_FILE' created with 100 products."
