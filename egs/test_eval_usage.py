import pandas as pd
import json

def process_dynamic_filter(data_frame, filter_string):
    """
    Applies a dynamically provided filter string to a Pandas DataFrame.
    """
    try:
        # Developers sometimes use eval or DataFrame.query to dynamically parse filters.
        # While pd.DataFrame.query is safer, it still evaluates strings.
        # Direct eval is highly vulnerable.
        
        # VULNERABLE: Direct use of eval() on unvalidated input `filter_string`
        # If filter_string is "os.system('rm -rf /')" it would execute the damage.
        filtered_df = eval(f"data_frame[{filter_string}]")
        
        print(f"Successfully applied filter: {filter_string}")
        return filtered_df
    except Exception as e:
        print(f"Failed to apply filter: {e}")
        return None

def parse_serialized_data(serialized_string):
    """
    A legacy data parser that uses eval instead of json.loads
    """
    try:
        # VULNERABLE: Using eval to parse JSON-like data or Python dict string
        # This is a classic vulnerability where json.loads or ast.literal_eval should be used.
        data_dict = eval(serialized_string)
        
        if isinstance(data_dict, dict):
            print(f"Data parsed successfully. Keys: {list(data_dict.keys())}")
            return data_dict
        else:
            print("Parsed data is not a dictionary.")
            return None
    except Exception as e:
        print(f"Parsing error: {e}")
        return None

class ConfigLoader:
    def __init__(self, config_str):
        self.config_str = config_str
        self.settings = {}

    def load_config(self):
        """
        Dynamically initializes config by evaluating a python dictionary string.
        """
        try:
            # VULNERABLE: Eval usage for configuration loading
            self.settings = eval(self.config_str)
            print("Config loaded automatically")
        except:
            print("Error loading config")

if __name__ == "__main__":
    # Example 1: Dataframe filter
    df = pd.DataFrame({'age': [22, 25, 30, 35], 'salary': [50000, 60000, 75000, 90000]})
    # Normal usage
    print(process_dynamic_filter(df, "data_frame['age'] > 25"))
    
    # Malicious usage (uncommenting would execute arbitrary code)
    # process_dynamic_filter(df, "print('Exploited') or True")

    # Example 2: Parsing data
    # Safe-looking input
    mock_input = "{'user_id': 101, 'role': 'user', 'permissions': ['read']}"
    parsed = parse_serialized_data(mock_input)
    print(f"Parsed ID: {parsed.get('user_id')}")
    
    # Malicious input
    malicious_input = "__import__('os').system('hostname') or {'status': 'hacked'}"
    # The above would execute the hostname command when evaluated
    eval(malicious_input) # Executing just for demonstration

    # Better approach explicitly written here
    import ast
    safe_input = "{'key': 'value'}"
    # Safe alternative:
    safe_parsed = ast.literal_eval(safe_input)
    print("Safe parsed using literal_eval:", safe_parsed)