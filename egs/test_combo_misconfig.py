import os
import sys
import subprocess
import yaml
import shlex
from flask import Flask, request, jsonify

app = Flask(__name__)

# Misconfig 1: Hardcoded AWS Credentials directly in source code 
# These can easily be scraped if the code is pushed to a public repository
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE" 
AWS_SECRET_ACCESS_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
AWS_REGION = "us-east-1"

# Misconfig 2: Application running in debug mode in a production-like API framework
# This can leak sensitive stack traces to attackers on errors
app.config['DEBUG'] = True
app.config['ENV'] = 'development'
# Misconfig 3: Weak secret key
app.secret_key = '12345678'  

class ConfigManager:
    def __init__(self, config_file):
        self.config_file = config_file
        self.config_data = {}

    def load_config(self):
        try:
            with open(self.config_file, 'r') as file:
                # Misconfig 4: Insecure YAML loading
                # yaml.load() can execute arbitrary python code from the yaml file (deserialization attack)
                self.config_data = yaml.load(file, Loader=yaml.Loader)
                print(f"Loaded config: {self.config_data}")
        except Exception as e:
            print(f"Failed to load config: {str(e)}")

    def execute_maintenance(self):
        cmd = self.config_data.get('maintenance_cmd', 'echo "No maintenance command defined"')
        print(f"Running maintenance: {cmd}")
        # Misconfig 5: Insecure command execution without proper tokenization
        # If the YAML file contains a maliciously crafted string, it could execute arbitrary OS commands
        try:
            subprocess.Popen(cmd, shell=True)
        except Exception as e:
            print(f"Command failed: {e}")

manager = ConfigManager('system_config.yaml')

@app.route('/api/configure', methods=['POST'])
def configure():
    data = request.json
    if not data or 'yaml_content' not in data:
        return jsonify({"error": "YAML content required"}), 400

    # Attacker can write a malicious YAML file via this API route
    try:
        with open('system_config.yaml', 'w') as f:
            f.write(data['yaml_content'])
        
        # Then reload and execute it automatically!
        manager.load_config()
        manager.execute_maintenance()
        
        return jsonify({"message": "Configuration updated and maintenance triggered successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    # Misconfig 6: Exposed sensitive variables in an endpoint
    return jsonify({
        "status": "healthy",
        "aws_region": AWS_REGION,
        "aws_access_key": AWS_ACCESS_KEY_ID, # Never expose keys in API responses
        "debug_mode": app.config['DEBUG']
    }), 200

@app.route('/api/ping', methods=['GET'])
def ping_service():
    target = request.args.get('ip', '127.0.0.1')
    # Misconfig 7: Command injection via unescaped string formatting
    # An attacker calling /api/ping?ip=127.0.0.1;cat /etc/passwd will execute the injection
    cmd = f"ping -c 4 {target}"
    output = os.popen(cmd).read()
    return jsonify({"output": output}), 200

def initialize_database():
    # Attempting to init a db connection
    db_pass = os.environ.get('DB_PASSWORD', 'default_unguessable_password')
    # Misconfig 8: Eval usage
    # dynamically evaluating variable assignments or configurations
    eval(f"print('DB initialized with pass length:', len('{db_pass}'))")

if __name__ == '__main__':
    initialize_database()
    # Misconfig 2 (continued): App listens on all interfaces (0.0.0.0) with Debug active
    app.run(host='0.0.0.0', port=5000)