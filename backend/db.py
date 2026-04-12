import json
import os
from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://pppeijsdjfwvueurkiaa.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_nC3pB5CenS9ytYQBXRgSjA_3h1IBE_o")

try:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
except Exception as e:
    print(f"Failed to initialize Supabase client: {e}")
    supabase = None

def save_project(project):
    if not supabase:
        print("WARNING: Supabase not configured. Using fallback local JSON save.")
        _fallback_save(project)
        return

    try:
        data, count = supabase.table("projects").insert(project).execute()
        print(f"Project saved to Supabase successfully: {project['name']}")
    except Exception as e:
        print(f"Failed to save project to Supabase: {e}")
        _fallback_save(project)

def _fallback_save(project):
    DATA_FILE = "data.json"
    if not os.path.exists(DATA_FILE):
        data = {"users": [], "projects": [], "reports": []}
    else:
        with open(DATA_FILE, "r") as f:
            data = json.load(f)

    data["projects"].append(project)

    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)