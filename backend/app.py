
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import random
import os

app = Flask(__name__)
CORS(app)

DB_NAME = os.path.join(os.path.dirname(__file__), "news.db")


def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS news (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            image TEXT,
            author TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()

    count = conn.execute("SELECT COUNT(*) FROM news").fetchone()[0]

    if count == 0:
        categories = [
            "Technology", "Business", "Sports",
            "Politics", "Entertainment", "Health"
        ]

        titles = [
            "Latest Update on",
            "Breaking News about",
            "New Developments in",
            "Major Announcement for",
            "Special Report on",
            "Today's News from",
            "Important Update regarding",
            "Experts Discuss"
        ]

        topics = [
            "Artificial Intelligence",
            "Indian Economy",
            "Cricket Championship",
            "Global Climate Change",
            "Space Research",
            "Education System",
            "Healthcare Innovation",
            "Digital Technology",
            "Stock Market",
            "International Relations",
            "New Government Policy",
            "Film Industry",
            "Cyber Security",
            "Electric Vehicles",
            "Startup Companies",
            "Science Research"
        ]

        authors = [
            "Daily News Desk",
            "News Reporter",
            "Editorial Team",
            "Staff Writer"
        ]

        records = []

        for i in range(10000):
            category = random.choice(categories)
            title = f"{random.choice(titles)} {random.choice(topics)} - Report {i + 1}"

            description = (
                f"This is dummy news article number {i + 1}. "
                f"It covers the latest information and updates about "
                f"{category.lower()}. Stay tuned to Daily News for more updates."
            )

            records.append((
                title,
                description,
                category,
                "",
                random.choice(authors)
            ))

        conn.executemany("""
            INSERT INTO news (title, description, category, image, author)
            VALUES (?, ?, ?, ?, ?)
        """, records)

        conn.commit()
        print("10,000 dummy news records inserted successfully!")

    conn.close()



@app.route("/")
def home():
    conn = get_db()
    count = conn.execute("SELECT COUNT(*) FROM news").fetchone()[0]
    conn.close()

    return jsonify({
        "message": "Daily News API is running!",
        "total_news": count
    })



@app.route("/api/news", methods=["GET"])
def get_news():
    conn = get_db()

    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()

    page = max(request.args.get("page", 1, type=int), 1)
    limit = min(max(request.args.get("limit", 12, type=int), 1), 100)
    offset = (page - 1) * limit

    query = "SELECT * FROM news WHERE 1=1"
    params = []

    if search:
        query += " AND (title LIKE ? OR description LIKE ? OR category LIKE ?)"
        keyword = f"%{search}%"
        params.extend([keyword, keyword, keyword])

    if category and category.lower() != "all":
        query += " AND category = ?"
        params.append(category)

    count_query = query.replace("SELECT *", "SELECT COUNT(*)")
    total = conn.execute(count_query, params).fetchone()[0]

    query += " ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    rows = conn.execute(query, params).fetchall()
    conn.close()

    return jsonify({
        "news": [dict(row) for row in rows],
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit
    })



@app.route("/api/news/<int:news_id>", methods=["GET"])
def get_single_news(news_id):
    conn = get_db()

    row = conn.execute(
        "SELECT * FROM news WHERE id = ?",
        (news_id,)
    ).fetchone()

    conn.close()

    if row is None:
        return jsonify({"error": "News not found"}), 404

    return jsonify(dict(row))



@app.route("/api/news", methods=["POST"])
def add_news():
    data = request.get_json(silent=True) or {}

    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    category = data.get("category", "").strip()

    if not title or not description or not category:
        return jsonify({
            "error": "Title, description and category are required"
        }), 400

    conn = get_db()

    cursor = conn.execute("""
        INSERT INTO news (title, description, category, image, author)
        VALUES (?, ?, ?, ?, ?)
    """, (
        title,
        description,
        category,
        data.get("image", ""),
        data.get("author", "Admin")
    ))

    conn.commit()
    news_id = cursor.lastrowid

    row = conn.execute(
        "SELECT * FROM news WHERE id = ?",
        (news_id,)
    ).fetchone()

    conn.close()

    return jsonify({
        "message": "News added successfully",
        "news": dict(row)
    }), 201



@app.route("/api/news/<int:news_id>", methods=["PUT"])
def update_news(news_id):
    data = request.get_json(silent=True) or {}
    conn = get_db()

    existing = conn.execute(
        "SELECT * FROM news WHERE id = ?",
        (news_id,)
    ).fetchone()

    if existing is None:
        conn.close()
        return jsonify({"error": "News not found"}), 404

    title = data.get("title", existing["title"])
    description = data.get("description", existing["description"])
    category = data.get("category", existing["category"])
    image = data.get("image", existing["image"])
    author = data.get("author", existing["author"])

    conn.execute("""
        UPDATE news
        SET title = ?, description = ?, category = ?,
            image = ?, author = ?
        WHERE id = ?
    """, (title, description, category, image, author, news_id))

    conn.commit()

    updated = conn.execute(
        "SELECT * FROM news WHERE id = ?",
        (news_id,)
    ).fetchone()

    conn.close()

    return jsonify({
        "message": "News updated successfully",
        "news": dict(updated)
    })



@app.route("/api/news/<int:news_id>", methods=["DELETE"])
def delete_news(news_id):
    conn = get_db()

    existing = conn.execute(
        "SELECT id FROM news WHERE id = ?",
        (news_id,)
    ).fetchone()

    if existing is None:
        conn.close()
        return jsonify({"error": "News not found"}), 404

    conn.execute("DELETE FROM news WHERE id = ?", (news_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "News deleted successfully"})



if __name__ == "__main__":
    init_db()
    app.run(debug=True)
