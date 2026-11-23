# Project Rulebook: Course Crawling & Extraction Integrity

## Rule 1: Exhaustive Crawler Execution (No Limits)
* **Zero Artificial Limits**: The crawler must paginate exhaustively across all courses, folders, subfolders, and items.
* **Pagination Exit Condition**: Only terminate pagination when a request returns an empty list (`items.length === 0`) or fewer items than the batch size (`items.length < 20`). Never terminate based on `allItems.length >= json.total` when `total` is a page-level counter.
* **Mixed-Media Awareness**: Always traverse through all preceding documents (PDFs, study material) to ensure video files located on later pages are never missed.

## Rule 2: Mandatory Double-Check & Sequence Verification
After every crawl and before building spreadsheets, datasets, or web interfaces:
1. **Check Lecture Sequence**: Verify that lecture numbers form an unbroken sequence (e.g., `lecture 1` through `lecture N`) within each module or course.
2. **Audit Every Folder**: Check that no folder is unexpectedly empty (0 lectures). If a folder has 0 lectures, run a deep probe with pagination offsets to confirm.
3. **Cross-Check with UI Badges**: Verify that extracted video counts match the video badges displayed on the portal (e.g., Discrete Maths: Logic = 9, Combinatorics = 12, Set Theory = 21, Graph Theory = 7, Syllabus = 1).
4. **Validation Log**: Provide a clear verification summary confirming all counts match before declaring the extraction complete.
