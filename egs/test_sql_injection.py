import sqlite3
import hashlib

def init_db():
    """Initializes a mock in-memory SQLite database."""
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)''')
    cursor.execute('''CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL, hidden INTEGER)''')
    
    # Insert some dummy data
    cursor.execute("INSERT INTO users (username, password, role) VALUES ('admin', 'adminpass', 'superuser')")
    cursor.execute("INSERT INTO users (username, password, role) VALUES ('john', 'password123', 'user')")
    cursor.execute("INSERT INTO products (name, price, hidden) VALUES ('Laptop', 999.99, 0)")
    cursor.execute("INSERT INTO products (name, price, hidden) VALUES ('Secret Prototype', 9999.99, 1)")
    conn.commit()
    return conn

class DatabaseApp:
    def __init__(self):
        self.conn = init_db()

    def insecure_login(self, username, password):
        """
        VULNERABLE: Performs string concatenation for SQL query!
        An attacker can craft a username like "admin' --" to bypass the password check.
        """
        cursor = self.conn.cursor()
        print(f"\nAttempting insecure login for user: {username}")
        
        # STRING CONCATENATION - classic SQL Injection vulnerability
        query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
        print(f"[DEBUG] Executing Query: {query}")
        
        try:
            cursor.execute(query)
            user = cursor.fetchone()
            if user:
                print(f"✅ Login SUCCESS! Welcome, {user[1]} (Role: {user[3]})")
                return True
            else:
                print("❌ Login FAILED! Invalid credentials.")
                return False
        except Exception as e:
            print(f"Database error: {e}")
            return False

    def secure_login(self, username, password):
        """
        SECURE: Uses Parameterized Queries (Prepared Statements).
        The database engine treats the parameters safely, preventing injection.
        """
        cursor = self.conn.cursor()
        print(f"\nAttempting secure login for user: {username}")
        
        # PARAMETERIZED QUERY
        query = "SELECT * FROM users WHERE username = ? AND password = ?"
        print(f"[DEBUG] Executing Query: {query} with Params: ('{username}', '***')")
        
        try:
            # Pass the tuple of variables to execute()
            cursor.execute(query, (username, password))
            user = cursor.fetchone()
            if user:
                print(f"✅ Login SUCCESS! Welcome, {user[1]} (Role: {user[3]})")
                return True
            else:
                print("❌ Login FAILED! Invalid credentials.")
                return False
        except Exception as e:
            print(f"Database error: {e}")
            return False
            
    def insecure_search(self, user_input):
        """
        VULNERABLE: Search functionality concatenated string.
        An attacker might provide input like "Laptop' OR 1=1 --" to view hidden products.
        """
        cursor = self.conn.cursor()
        query = f"SELECT name, price FROM products WHERE name LIKE '%{user_input}%' AND hidden = 0"
        
        print(f"\n[DEBUG] Search Query: {query}")
        try:
            cursor.execute(query)
            results = cursor.fetchall()
            print(f"Search Results for '{user_input}': {results}")
        except Exception as e:
            print(f"Search error: {e}")

if __name__ == "__main__":
    app = DatabaseApp()
    
    # 1. Normal Usage
    app.insecure_login('john', 'password123')
    
    # 2. Exploiting the Insecure Login (Authentication Bypass)
    # The payload: admin' --
    # Formed query: SELECT * FROM users WHERE username = 'admin' --' AND password = '...'
    # The '--' comments out the password check!
    app.insecure_login("admin' --", "anything")
    
    # 3. Trying the same exploit on the Secure Login
    app.secure_login("admin' --", "anything")
    
    # 4. Exploiting the Search (Data Exfiltration of hidden entries)
    # The payload: %' OR 1=1 --
    # Formed query: SELECT name, price FROM products WHERE name LIKE '%%' OR 1=1 --%' AND hidden=0
    app.insecure_search("%' OR 1=1 --")