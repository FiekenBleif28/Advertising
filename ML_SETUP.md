# Contextual ad matching

The app uses a small Node.js API alongside the existing React/Vite frontend. No new npm dependency or external ML service is required. Its trained TF-IDF model and category profiles are built from `archive/ecommerce_cosmetic_dataset.xlsx` and `archive/skincare_products_clean.csv`. The API uses those learned product-language weights to classify page topics and rank categorized ads. The displayed fit score combines category fit with text similarity; it is not a click probability. The UI bands remain 0–30% low, 31–59% fit, and 60–100% very fit. It does not use cookies, browsing history, or personal data.

## Train the local product-catalog model

With Python 3 installed, run:

```powershell
python scripts/train-catalog-model.py
```

The script reads both local catalogs and writes `src/data/trained-catalog-model.json`. It includes category profiles plus usable product candidates (current catalog: 13,725 candidates from 13,753 rows). These candidates are added to recommendation ranking; the manual ad management page remains for ads you create yourself. Restart the API after retraining. `GET http://localhost:8000/api/model` reports the loaded model's row counts and vocabulary size. Product categories are used as topic labels; ratings are not treated as article-ad relevance labels, and no click or impression data is present in these catalogs.

## Run locally

Use two PowerShell terminals:

```powershell
cd "C:\Users\Fiekenn\System Advertising"
npm.cmd run api
```

```powershell
cd "C:\Users\Fiekenn\System Advertising"
npm.cmd run dev
```

Open the Vite URL shown in the second terminal (normally `http://localhost:5173`). The page URL entered into the app must be HTTPS and publicly reachable. The local frontend-to-API connection uses HTTP on localhost for development.

The API returns three recommendations when the catalog has candidates, filling a short category with the closest related products. Page fetching has no application-level timeout; requests wait until the website responds or the connection fails. `PORT` changes the API port; update `VITE_API_BASE_URL` in `.env` to match it. Adding or editing an ad clears cached ad vectors and URL results.

## Evaluate

```powershell
npm.cmd run evaluate
```

The script compares the legacy keyword-ranking baseline with TF-IDF using 24 labeled synthetic URL/content examples. Precision@3 and local ranking latency are reported. This offline evaluation does not fetch those URLs, so latency excludes page download and network time.

The API rejects non-HTTPS URLs, credentials in URLs, private or local DNS results, non-HTTPS redirects, non-HTML responses, and pages larger than 1 MB. If DNS returns both private and public addresses, the API pins the request to a validated public address. HTTPS redirects are followed only after validating the destination again. There is no application-level page-fetch timeout, so an unresponsive site can leave a request waiting until the connection ends. URL results are cached in memory for 10 minutes, with separate entries for each product scope.
