
import json
import requests
import feedparser

from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "scripts/sources.json"
DATABASE = ROOT / "data/fights.json"

HEADERS = {
    "User-Agent": "CombatReplayBot/1.0"
}

KEYWORDS = [
    "full fight",
    "full replay",
    "full bout",
    "fight replay"
]

def extract_title(entry):
    return entry.get("title", "").strip()

def is_fight(title):
    title = title.lower()
    return any(word in title for word in KEYWORDS)

def extract_video_url(url):
    try:
        response = requests.get(
            url,
            headers=HEADERS,
            timeout=20
        )
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "lxml")

        for iframe in soup.find_all("iframe"):
            video = iframe.get("src", "")
            if video.startswith("https://"):
                return video

        for video in soup.find_all("video"):
            source = video.find("source")
            if source and source.get("src"):
                return source["src"]

    except requests.RequestException as error:
        print("Page error:", error)

    return ""

def main():
    config = json.loads(CONFIG.read_text())
    existing = json.loads(DATABASE.read_text())

    known = {fight["url"] for fight in existing}
    discovered = []

    for source in config["sources"]:

        if source["type"] != "rss":
            continue

        feed = feedparser.parse(source["url"])

        for entry in feed.entries:

            title = extract_title(entry)
            url = entry.get("link", "")

            if not url or url in known:
                continue

            if not is_fight(title):
                continue

            video_url = extract_video_url(url)

            discovered.append({
                "title": title,
                "category": source["category"],
                "promotion": source["name"],
                "event": "",
                "date": entry.get("published", ""),
                "thumbnail": "",
                "videoId": "",
                "videoUrl": video_url,
                "url": url
            })

            known.add(url)

    combined = discovered + existing

    DATABASE.write_text(
        json.dumps(
            combined,
            indent=2,
            ensure_ascii=False
        )
    )

    print("New listings:", len(discovered))

if __name__ == "__main__":
    main()
