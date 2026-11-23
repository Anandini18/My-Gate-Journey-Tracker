---
trigger: always_on
description: Rules for crawling courses without limits and performing mandatory double-check validation.
---

# Course Crawling & Extraction Integrity Rules

## 1. Zero Limit Crawler Rule
- Crawlers must never restrict, throttle, or cap the number of items or pages crawled.
- For APIs with paginated endpoints (such as ClassX / Appx `/get/folder_contentsv3`), continue paging with `start += items.length` until an empty array (`[]`) or a page with fewer items than the batch size (< 20) is returned.
- Never exit early based on a `total` field if `total` reflects current batch size.

## 2. Mandatory Double-Check Protocol
- Perform an automated post-extraction check on all crawled data:
  1. Sequence Continuity: Check for gaps in numbered lecture titles (e.g., `lecture 1` through `lecture N`).
  2. Zero-Video Folder Check: Re-verify any folder returning 0 videos to rule out pagination occlusion caused by files/PDFs.
  3. UI Badge Cross-Validation: Ensure video counts per module match the platform's UI folder badges.
