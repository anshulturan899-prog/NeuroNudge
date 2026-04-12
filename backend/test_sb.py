from supabase import create_client, Client

SUPABASE_URL = "https://pppeijsdjfwvueurkiaa.supabase.co"
SUPABASE_KEY = "sb_publishable_nC3pB5CenS9ytYQBXRgSjA_3h1IBE_o"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

try:
    print("Trying to fetch users table")
    result = supabase.table("users").select("*").execute()
    print("users:", result.data)
except Exception as e:
    print(f"Error reading users: {e}")

try:
    print("Trying to fetch profiles table")
    result = supabase.table("profiles").select("*").execute()
    print("profiles:", result.data)
except Exception as e:
    print(f"Error reading profiles: {e}")
