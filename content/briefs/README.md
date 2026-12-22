# Daily Briefs

One file per day, named `YYYY-MM-DD.md`. Each commit to this folder deploys the site automatically.

```
---
title: Headline of the brief
date: 2026-12-22
summary: One or two sentences shown in the list and in search results.
youtube: (optional) the 11-character YouTube video ID; the video then plays on the page
rumble: (optional) the Rumble embed ID, such as v7i5eta; used when there is no youtube or video line
video: (optional) a copy hosted on this site, such as /brief-videos/2026-12-22.mp4, with a .jpg of the same name as its poster
---
Opening paragraph.

## A section heading

Paragraph with a [link](https://example.org) and **bold** text.

- A bullet point

## Sources

- [Publisher: article title](https://example.org/article)
```

If `public/brief-videos/YYYY-MM-DD.jpg` exists, shared links to that day's brief show it as their picture.
