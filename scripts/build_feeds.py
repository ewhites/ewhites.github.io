"""Rebuild feed.xml (RSS) and sitemap.xml from the post list in blog.html.

Run it after adding or editing a post, from the site folder:
    python scripts/build_feeds.py

blog.html is the source of truth: only posts listed there go into the feed and sitemap,
so a draft in posts/ stays private until you add it to the list.
"""
import html
import re
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path

SITE = "https://ethan.guru"
ROOT = Path(__file__).resolve().parent.parent
PAGES = ["", "blog.html", "resume.html", "consulting.html", "consulting-request.html", "consulting-volunteer.html"]

LI_RE = re.compile(r"<li>(.*?)</li>", re.S)
DATE_RE = re.compile(r'<time datetime="(\d{4}-\d{2}-\d{2})"')
LINK_RE = re.compile(r'<h3><a href="([^"]+)">(.*?)</a></h3>', re.S)
TAG_RE = re.compile(r'<span class="tag"[^>]*>(.*?)</span>')
SUMMARY_RE = re.compile(r"<p>(.*?)</p>", re.S)


def text(fragment):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", fragment)).split())


def read_posts():
    blog = (ROOT / "blog.html").read_text(encoding="utf-8")
    listing = blog[blog.index('<ul class="post-list">'):]
    listing = listing[:listing.index("</ul>")]
    posts = []
    for li in LI_RE.findall(listing):
        date, link = DATE_RE.search(li), LINK_RE.search(li)
        if not (date and link):
            continue
        href = link.group(1)
        if not (ROOT / href).exists():
            raise SystemExit(f"blog.html links to {href}, but that file doesn't exist")
        summary, tag = SUMMARY_RE.search(li), TAG_RE.search(li)
        posts.append({
            "date": datetime.strptime(date.group(1), "%Y-%m-%d").replace(hour=12, tzinfo=timezone.utc),
            "url": f"{SITE}/{href}",
            "title": text(link.group(2)),
            "summary": text(summary.group(1)) if summary else "",
            "tag": text(tag.group(1)) if tag else "",
        })
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def esc(s):
    return html.escape(s, quote=True)


def build_feed(posts):
    items = []
    for p in posts:
        items.append(
            "    <item>\n"
            f"      <title>{esc(p['title'])}</title>\n"
            f"      <link>{p['url']}</link>\n"
            f"      <guid isPermaLink=\"true\">{p['url']}</guid>\n"
            f"      <pubDate>{format_datetime(p['date'])}</pubDate>\n"
            + (f"      <category>{esc(p['tag'])}</category>\n" if p["tag"] else "")
            + f"      <description>{esc(p['summary'])}</description>\n"
            "    </item>"
        )
    updated = format_datetime(posts[0]["date"] if posts else datetime.now(timezone.utc))
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        "  <channel>\n"
        "    <title>Ethan White</title>\n"
        f"    <link>{SITE}/blog.html</link>\n"
        f'    <atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n'
        "    <description>Physics, projects, and plain-language write-ups of new papers.</description>\n"
        "    <language>en-us</language>\n"
        f"    <lastBuildDate>{updated}</lastBuildDate>\n"
        + "\n".join(items) + ("\n" if items else "")
        + "  </channel>\n</rss>\n"
    )


def build_sitemap(posts):
    urls = [f"  <url><loc>{SITE}/{page}</loc></url>" for page in PAGES]
    urls += [f"  <url><loc>{p['url']}</loc><lastmod>{p['date']:%Y-%m-%d}</lastmod></url>" for p in posts]
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls) + "\n</urlset>\n"
    )


if __name__ == "__main__":
    posts = read_posts()
    (ROOT / "feed.xml").write_text(build_feed(posts), encoding="utf-8", newline="\n")
    (ROOT / "sitemap.xml").write_text(build_sitemap(posts), encoding="utf-8", newline="\n")
    print(f"Wrote feed.xml and sitemap.xml with {len(posts)} post(s).")
