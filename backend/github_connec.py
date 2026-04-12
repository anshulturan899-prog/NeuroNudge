import requests
import os

# 🔐 Token (set using: set GITHUB_TOKEN=your_token)
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")

HEADERS = {}
if GITHUB_TOKEN:
    HEADERS["Authorization"] = f"token {GITHUB_TOKEN}"

# 🎯 Priority categories
HIGH_PRIORITY = (".c", ".cpp")
MEDIUM_PRIORITY = (".xml", ".json", ".env")
LOW_PRIORITY = (".py", ".java", ".js")


def extract_repo_info(url):
    try:
        url = url.strip()

        if url.endswith(".git"):
            url = url[:-4]

        if url.endswith("/"):
            url = url[:-1]

        parts = url.split("/")
        return parts[-2], parts[-1]
    except:
        return None, None


def collect_files(owner, repo, path="", files=None):
    if files is None:
        files = []

    # 🔥 limit for performance
    if len(files) > 300:
        return files

    url = f"https://api.github.com/repos/{owner}/{repo}/contents/{path}"

    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
    except:
        print("❌ Network error")
        return files

    if response.status_code == 403:
        print("❌ Rate limit exceeded")
        return files

    if response.status_code != 200:
        return files

    data = response.json()

    if isinstance(data, dict):
        data = [data]

    for item in data:
        if item.get("type") == "file":
            files.append(item)

        elif item.get("type") == "dir":
            collect_files(owner, repo, item["path"], files)

    return files


def priority_filter(files, FAST_MODE):
    MAX_FILES = 50 if FAST_MODE else 200

    high, medium, low = [], [], []

    for f in files:
        name = f["name"].lower()

        if name.endswith(HIGH_PRIORITY):
            high.append(f)
        elif name.endswith(MEDIUM_PRIORITY):
            medium.append(f)
        elif name.endswith(LOW_PRIORITY):
            low.append(f)

    ordered = high + medium + low

    return ordered[:MAX_FILES]


def detect_file_type(filename):
    name = filename.lower()

    if name.endswith(HIGH_PRIORITY):
        return "code"
    elif name.endswith(MEDIUM_PRIORITY):
        return "config"
    else:
        return "other"


def fetch_file_content(files, FAST_MODE):
    results = []

    for item in files:
        try:
            response = requests.get(item["download_url"], headers=HEADERS, timeout=10)

            if response.status_code != 200:
                continue

            content = response.text

            # ⚡ Quick mode
            if FAST_MODE:
                content = content[:1000]

            # 🔥 skip useless content
            if not content or len(content.strip()) < 20:
                continue

            file_type = detect_file_type(item["path"])

            results.append({
                "path": item["path"],
                "content": content,
                "type": file_type
            })

        except:
            pass

    return results


# 🔥 MAIN TEST RUN
if __name__ == "__main__":
    print("🚀 GitHub Fetcher Test\n")

    repo_url = input("Enter GitHub repo URL: ")

    owner, repo = extract_repo_info(repo_url)

    if not owner:
        print("❌ Invalid URL")
        exit()

    mode = input("Choose mode (1 = Quick, 2 = Deep): ")
    FAST_MODE = True if mode == "1" else False

    print("\n📡 Collecting files...")
    all_files = collect_files(owner, repo)

    print(f"Total files found: {len(all_files)}")

    print("\n🎯 Applying priority filtering...")
    selected = priority_filter(all_files, FAST_MODE)

    print(f"Selected files: {len(selected)}")

    print("\n📥 Fetching content...\n")
    data = fetch_file_content(selected, FAST_MODE)

    print("\n====================")
    print("RESULT SUMMARY")
    print("====================")

    print(f"Total usable files: {len(data)}")

    code_files = [f for f in data if f["type"] == "code"]
    config_files = [f for f in data if f["type"] == "config"]

    print(f"Code files: {len(code_files)}")
    print(f"Config files: {len(config_files)}")

    # 🔥 show sample output
    if data:
        print("\nSample File:")
        print("Path:", data[0]["path"])
        print("Type:", data[0]["type"])
        print("Preview:\n", data[0]["content"][:200])