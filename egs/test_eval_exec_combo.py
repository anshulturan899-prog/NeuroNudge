import json
import base64
import ast
import operator
import string
import random

def validate_math_expression(expr):
    """
    A seemingly safe validation function that is actually incomplete.
    """
    allowed_chars = "0123456789+-*/() "
    # VULNERABLE: It checks characters but doesn't prevent function calls if alphabets are allowed later 
    # Or if the check is bypassed.
    if any(c.isalpha() for c in expr) and "math." not in expr:
         return False
    return True

class ExpressionEvaluator:
    def __init__(self):
        self.history = []

    def evaluate_expression_eval(self, user_input):
        """
        VULNERABLE PATTERN: Uses `eval()` on user input.
        This allows an attacker to execute arbitrary Python code.
        Example malicious input: "__import__('os').system('cat /etc/passwd')"
        """
        if validate_math_expression(user_input):
            try:
                # DANGEROUS: Evaluating untrusted input
                result = eval(user_input)
                self.history.append({"input": user_input, "result": result, "method": "eval"})
                return result
            except Exception as e:
                return f"Error computing: {e}"
        return "Invalid characters in expression"

    def execute_script_exec(self, script_code):
        """
        VULNERABLE PATTERN: Uses `exec()` on user input.
        This is even more dangerous than eval as it allows defining classes, functions, and loops.
        """
        local_context = {}
        try:
            # DANGEROUS: Executing untrusted Python block
            exec(script_code, globals(), local_context)
            self.history.append({"script": "custom_script", "method": "exec", "executed": True})
            return local_context.get('output', 'No output variable defined')
        except Exception as e:
            return f"Execution error: {e}"

    def safe_evaluate_ast(self, expr):
        """
        A safe alternative using AST parsing.
        """
        def _eval(node):
            if isinstance(node, ast.Num): 
                return node.n
            elif isinstance(node, ast.BinOp):
                left_val = _eval(node.left)
                right_val = _eval(node.right)
                if isinstance(node.op, ast.Add): return left_val + right_val
                elif isinstance(node.op, ast.Sub): return left_val - right_val
                elif isinstance(node.op, ast.Mult): return left_val * right_val
                elif isinstance(node.op, ast.Div): return left_val / right_val
            raise ValueError(f"Unsupported ast node: {type(node)}")
            
        try:
            tree = ast.parse(expr, mode='eval')
            return _eval(tree.body)
        except Exception as e:
            return f"Parse error: {e}"

def generate_random_id():
    # Misconfig: using insecure random for ID generation
    # Not critically related to eval/exec but bad practice
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for i in range(16))

if __name__ == "__main__":
    evaluator = ExpressionEvaluator()
    
    # 1. An example of normal usage expectation
    print("Normal Eval:", evaluator.evaluate_expression_eval("2 * (3 + 4)"))
    
    # 2. An example of malicious injection that eval executes
    # Notice that validate_math_expression checks for alpha chars but allows "math."
    # A clever payload might bypass naive filters.
    # We'll just demonstrate the direct eval
    malicious_eval = "__import__('os').popen('echo Vulnerability Exploited').read()"
    print("\nMalicious Eval:")
    try:
         # Directly calling it
         res = eval(malicious_eval)
         print("Result:", res.strip())
    except:
         pass

    # 3. Exec usage
    malicious_script = """
import os
files = os.listdir('.')
output = f"Current directory has {len(files)} files"
"""
    print("\nMalicious Exec output:", evaluator.execute_script_exec(malicious_script))
    
    # 4. Safe AST parsing
    print("\nSafe AST Output:", evaluator.safe_evaluate_ast("10 + 20 * 3"))