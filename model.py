import os
import re
import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "2017-10-01-juliet-test-suite-for-c-cplusplus-v1-3")
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "ml_model.pkl")


def extract_functions(code):
    pattern = r"(void\s+(good|bad).*?\{.*?\})"
    matches = re.findall(pattern, code, re.DOTALL)
    return [(m[0], 1 if "bad" in m[1] else 0) for m in matches]


def build_dataset(path):
    data = []
    for root, _, files in os.walk(path):
        for file in files:
            if file.endswith((".c", ".cpp")):
                fp = os.path.join(root, file)
                try:
                    code = open(fp, "r", errors="ignore").read()
                except:
                    continue

                cwe = root.split(os.sep)[-1]

                for func, label in extract_functions(code):
                    data.append({
                        "code": func,
                        "label": label,
                        "cwe": cwe
                    })
    return pd.DataFrame(data)


# 🔥 FIX 1: Improved Feature Extraction
def extract_features(code):
    return {
        "length": len(code),
        "lines": code.count("\n"),
        "strcpy": int("strcpy" in code),
        "system": int("system(" in code),
        "malloc": int("malloc" in code),
        "free": int("free" in code),
        "sql": int("SELECT" in code.upper()),
        "exec": int("exec" in code),

        # 🔥 NEW FEATURES ADDED
        "eval": int("eval(" in code),
        "popen": int("popen" in code),
        "import_os": int("import os" in code),
        "input": int("input(" in code),
    }


# Load model
if os.path.exists(MODEL_SAVE_PATH):
    print("Loading pre-trained AI models from local storage...")
    with open(MODEL_SAVE_PATH, "rb") as f:
        model_binary, model_cwe = pickle.load(f)
else:
    print("ML models not found! Using fallback models.")
    class DummyModel:
        def predict_proba(self, f): return [[0, 0]]
        def predict(self, f): return ["ML_TRAINING_IN_PROGRESS"]
    model_binary = DummyModel()
    model_cwe = DummyModel()


def train_and_save():
    print("Building dataset from Juliet Test Suite...")
    df = build_dataset(DATASET_PATH)

    if len(df) == 0:
        raise ValueError("Dataset not found or empty!")

    X = pd.DataFrame([extract_features(c) for c in df["code"]])
    y_binary = df["label"]
    y_cwe = df["cwe"]

    X_train, X_test, yb_train, yb_test = train_test_split(X, y_binary, test_size=0.2)
    mb = RandomForestClassifier(n_estimators=100)
    mb.fit(X_train, yb_train)

    X_train, X_test, yc_train, yc_test = train_test_split(X, y_cwe, test_size=0.2)
    mc = RandomForestClassifier(n_estimators=100)
    mc.fit(X_train, yc_train)

    with open(MODEL_SAVE_PATH, "wb") as f:
        pickle.dump((mb, mc), f)

    print("Models trained and saved!")


# 🔥 FIX 2: Add filename-based filtering
def security_score(code, filename=None):

    # 🚫 Skip ML for non C/C++
    if filename and not filename.endswith((".c", ".cpp")):
        return 50, "ML_SKIPPED"

    f = pd.DataFrame([extract_features(code)])

    vuln_prob = model_binary.predict_proba(f)[0][1]
    cwe_pred = model_cwe.predict(f)[0]

    base_score = (1 - vuln_prob) * 100

    severity_weight = {
        "CWE78_OS_Command_Injection": 35,
        "CWE89_SQL_Injection": 30,
        "CWE121_Stack_Based_Buffer_Overflow": 30,
        "CWE259_Hard_Coded_Password": 25,
    }

    penalty = severity_weight.get(cwe_pred, 10)

    final_score = base_score - penalty

    return max(round(final_score, 2), 0), cwe_pred


if __name__ == "__main__":
    if not os.path.exists(MODEL_SAVE_PATH):
        train_and_save()

    try:
        sample_code = "int main() { char buf[10]; strcpy(buf, 'overflow'); return 0; }"
        score, predicted_cwe = security_score(sample_code, "test.c")
        print("Score:", score)
        print("Predicted CWE:", predicted_cwe)
    except Exception as e:
        print("Test failed:", e)