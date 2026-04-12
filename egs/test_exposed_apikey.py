import os
import requests
import json

class PaymentGatewayClient:
    """
    Client for interacting with a 3rd-party payment gateway API.
    """
    
    # VULNERABILITY: Hardcoded API Key
    # Exposing an API key in the source code. If this code is pushed to github,
    # attackers can scrape it and use it to charge accounts or drain funds.
    STRIPE_SECRET_KEY = "sk-REDACTED-EXAMPLE-KEY-DO-NOT-USE"  # noqa: test file only
    
    # Another exposed sensitive token for a different service
    SENDGRID_API_TOKEN = "SG.xxxxxxx.yyyyyyyyyyyyyyyyyyyyyyy"

    def __init__(self):
        self.api_url = "https://api.stripe.com/v1"
        self.headers = {
            "Authorization": f"Bearer {self.STRIPE_SECRET_KEY}",
            "Content-Type": "application/x-www-form-urlencoded"
        }

    def create_charge(self, amount, currency, source, description):
        """Create a charge on the payment gateway."""
        endpoint = f"{self.api_url}/charges"
        data = {
            "amount": amount,
            "currency": currency,
            "source": source,
            "description": description
        }
        
        try:
            print(f"Initiating charge for {amount} {currency}...")
            # Uncomment the below to actually make the request
            # response = requests.post(endpoint, headers=self.headers, data=data)
            # response.raise_for_status()
            # return response.json()
            
            # Simulating response for demonstration
            return {
                "id": "ch_mock123",
                "object": "charge",
                "amount": amount,
                "status": "succeeded"
            }
        except requests.exceptions.RequestException as e:
            print(f"Charge failed: {e}")
            return None

    def send_receipt_email(self, user_email, charge_id):
        """Send a receipt using SendGrid API."""
        # Using the hardcoded SendGrid key
        headers = {
            "Authorization": f"Bearer {self.SENDGRID_API_TOKEN}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "personalizations": [{"to": [{"email": user_email}]}],
            "from": {"email": "billing@example.com"},
            "subject": "Payment Receipt",
            "content": [{"type": "text/plain", "value": f"Your charge {charge_id} was successful."}]
        }
        
        print(f"Sending email receipt to {user_email}...")
        # requests.post("https://api.sendgrid.com/v3/mail/send", headers=headers, json=payload)

class SecurePaymentGatewayClient:
    """
    Secure version using environment variables.
    """
    def __init__(self):
        # SECURE: Read from environment variables, which are injected at runtime
        self.secret_key = os.environ.get("STRIPE_SECRET_KEY")
        if not self.secret_key:
            raise ValueError("STRIPE_SECRET_KEY environment variable not set")
            
        self.api_url = "https://api.stripe.com/v1"
        self.headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        print("Secure client initialized.")

if __name__ == "__main__":
    # The insecure client
    print("--- Using INSECURE client (Hardcoded keys) ---")
    insecure_client = PaymentGatewayClient()
    result = insecure_client.create_charge(1500, "usd", "tok_visa", "Standard Plan")
    print(f"Charge result: {result}")
    insecure_client.send_receipt_email("customer@example.com", result.get("id", "none"))
    
    print("\n--- Using SECURE client (Env vars) ---")
    try:
        # This will fail unless you set the ENV var first!
        secure_client = SecurePaymentGatewayClient()
    except ValueError as e:
        print(f"Could not initialize secure client: {e}")
        print("Set the variable first: export STRIPE_SECRET_KEY='your_key'")