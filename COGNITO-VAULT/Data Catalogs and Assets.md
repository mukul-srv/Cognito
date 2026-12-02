---
title: Data Catalogs and Assets
tags: [cognito, data, assets]
---

# Data Catalogs and Assets

## Backend CSV files

| File | Role verified in source | Notes |
|---|---|---|
| `backend/ai.csv` | Live video recommender catalog | `recommender_api.py` loads it; requires `Topic` and `Subtopic` columns and ranks subtopic strings with TF-IDF |
| `backend/data.csv` | Bundled CSV data file | No current runtime reference was found in the inspected source |
| `backend/dataset_2.csv` | Bundled dataset | No current runtime reference was found in the inspected source |
| `backend/dataset_3.csv` | Bundled dataset | No current runtime reference was found in the inspected source |

The CSV files are committed source data, not learner-uploaded results. The analyzer accepts user-supplied CSVs independently. No exact catalog subject inventory is reproduced here because contents may be large and the file itself is the current source.

## Screenshots and graphics

- `cognito_banner.png`: repository banner.
- `docs/screenshots/landing.png`, `dashboard.png`, `study-workspace.png`: README screenshots.
- `frontend/public/favicon.svg`: browser favicon.
- `.maverloom/**`: numerous design, responsive, and reduced-motion screenshots/reports; see [[History and Evidence]].

## Runtime data versus project data

Project CSV catalogs and screenshots are committed. A learner's CSV upload is transient and is not stored among these files. Saved outputs go to browser localStorage. Video thumbnails and URLs refer to YouTube-hosted content. Chat attachments may refer to Cloudinary URLs.
