from flask import Flask, request, jsonify, make_response
from flask_cors import CORS
import pyjwt

app = Flask(__name__)

# Misconfig 1: Global overly permissive CORS
# Using CORS(app) applies wildcard origin access to all routes by default
# This allows any malicious site to interact with this API.
CORS(app) 

# In a more granular scenario, developers sometimes try to manually set headers
# but do it insecurely as shown below.
def add_cors_headers(response):
    """
    Misconfig 2: Dinamically echoing the Origin header
    Reflecting the Origin header back in the Access-Control-Allow-Origin response
    effectively disables CORS protection completely while allowing credentials.
    """
    origin = request.headers.get('Origin')
    if origin:
         # VULNERABLE: Trusting user-supplied origin and setting it as allowed
        response.headers['Access-Control-Allow-Origin'] = origin
        
        # VULNERABLE: Allowing credentials with dynamic origin reflection
        # This is a critical security risk allowing Cross-Origin resource sharing with auth cookies.
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With'
    return response

@app.route('/api/public-data', methods=['GET'])
def public_data():
    """A public route where CORS wildcard is somewhat acceptable, though specific is better."""
    return jsonify({"data": "Public news articles and announcements."})

@app.route('/api/user/profile', methods=['GET', 'OPTIONS'])
def user_profile():
    """
    A sensitive route that requires authentication.
    Because of the global CORS wildcard or the dynamic Origin reflection,
    an attacker can read this data if they trick an authenticated user into visiting a malicious site.
    """
    if request.method == 'OPTIONS':
        return add_cors_headers(make_response())
        
    # Simulate auth check via cookie or header
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        # In a real scenario with Access-Control-Allow-Credentials = true,
        # cookies might also authorize the user implicitly across domains (if not SameSite=Strict).
        return make_response(jsonify({"error": "Unauthorized"}), 401)
        
    # Return sensitive user data
    response = make_response(jsonify({
        "username": "user123",
        "email": "user123@example.com",
        "role": "admin",
        "balance": "$5,000.00"
    }))
    
    return add_cors_headers(response)

@app.route('/api/admin/settings', methods=['POST', 'OPTIONS'])
def admin_settings():
    if request.method == 'OPTIONS':
        return add_cors_headers(make_response())
        
    # Process setting changes
    data = request.json
    print(f"Applying settings: {data}")
    
    response = make_response(jsonify({"status": "Settings updated"}))
    return add_cors_headers(response)

# Example of another common CORS misconfiguration: configuring it dynamically but poorly
cors = CORS(app, resources={
    r"/api/v2/*": {
        # Using a regex that is too broad or improperly anchored
        # E.g. allowing *.example.com could also allow malicious-example.com if regex is missing anchors
        "origins": ["*.example.com", "http://localhost:*", "*"] # The final "*" defeats the purpose
    }
})

@app.route('/api/v2/stats', methods=['GET'])
def v2_stats():
    return jsonify({"active_users": 10542})

if __name__ == '__main__':
    # Start the server
    print("WARNING: Server starting with overly permissive CORS configurations.")
    app.run(host='0.0.0.0', port=8080)