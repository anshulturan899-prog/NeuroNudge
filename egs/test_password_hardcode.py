import mysql.connector
import os
import smtplib

class DatabaseManager:
    def __init__(self):
        # VULNERABILITY: Password Hardcoding
        # The database credentials are baked directly into the code.
        # Hardcoding credentials makes rotation difficult and exposes them
        # to anyone who can view the repository.
        self.host = "production-db.internal.cloud"
        self.user = "root"
        self.password = "MySuperSecretAdminPass!@#"
        self.database = "customer_data"

    def connect(self):
        try:
            print(f"Connecting to {self.host} with user {self.user}...")
            # Simulated connection
            # self.conn = mysql.connector.connect(
            #     host=self.host,
            #     user=self.user,
            #     password=self.password,
            #     database=self.database
            # )
            print("Connected successfully.")
            return True
        except Exception as e:
            print(f"Connection failed: {e}")
            return False

class EmailService:
    def __init__(self):
        # VULNERABILITY: Email credentials hardcoded
        self.smtp_server = "smtp.mailgun.org"
        self.smtp_user = "postmaster@mycompany.com"
        self.smtp_pass = "e1234567890abcdef0987654321"

    def send_alert(self, destination, message):
        print(f"Sending email via {self.smtp_server} as {self.smtp_user}")
        # Simulated send
        # server = smtplib.SMTP(self.smtp_server, 587)
        # server.login(self.smtp_user, self.smtp_pass)
        # server.sendmail(self.smtp_user, destination, message)
        print("Alert email sent.")

# The Secure Way
class SecureDatabaseManager:
    def __init__(self):
        # SECURE: Read from Environment Variables
        # Passwords should be injected at runtime via environment, secrets manager, or vault.
        self.host = os.environ.get("DB_HOST", "localhost")
        self.user = os.environ.get("DB_USER")
        self.password = os.environ.get("DB_PASSWORD")
        self.database = os.environ.get("DB_NAME")

    def connect(self):
        if not self.password:
            print("Cannot connect: DB_PASSWORD not found in environment.")
            return False
            
        print(f"Connecting to {self.host} securely...")
        # self.conn = mysql.connector.connect(...)
        return True

if __name__ == "__main__":
    print("--- Testing Insecure Manager ---")
    manager = DatabaseManager()
    manager.connect()
    
    email_service = EmailService()
    email_service.send_alert("admin@mycompany.com", "System booted")

    print("\n--- Testing Secure Manager (will fail if env vars absent) ---")
    secure_manager = SecureDatabaseManager()
    secure_manager.connect()