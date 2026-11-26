"""Train a lightweight category and TF-IDF model from the local product catalogs."""
import csv
import json
import math
import re
import unicodedata
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STOP = set("the and for with that this from your have are was were into about is it to of in on a an or as by be its their how what why guide tips best using use perawatan produk dan yang untuk dari dengan pada adalah ini itu cara panduan product products cosmetics cosmetic ingredients ingredient".split())
SINGULARS = {"nails": "nail", "hands": "hand", "feet": "foot", "heels": "heel", "lips": "lip", "toes": "toe"}
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
SUBCATEGORY_TO_AD_CATEGORY = {
    "cleanser": "Wajah — cleanser", "face wash": "Wajah — cleanser", "toner": "Wajah — toner",
    "serum": "Wajah — serum", "face oil": "Wajah — serum", "eye treatment": "Wajah — serum",
    "essence": "Wajah — serum", "moisturizer": "Wajah — moisturizer", "cream": "Wajah — moisturizer",
    "sunscreen": "Wajah — sunscreen", "mask": "Wajah — masker", "eyeshadow": "Wajah — makeup mata",
    "mascara": "Wajah — makeup mata", "eyeliner": "Wajah — makeup mata", "eyebrow": "Wajah — makeup mata",
    "eye primer": "Wajah — makeup mata", "foundation": "Wajah — makeup", "concealer": "Wajah — makeup",
    "blush": "Wajah — makeup", "primer": "Wajah — makeup", "highlighter": "Wajah — makeup", "powder": "Wajah — makeup",
    "lipbalm": "Bibir — lip care", "lipstick": "Bibir — makeup", "lipliner": "Bibir — makeup",
    "lipgloss": "Bibir — makeup", "lipstain": "Bibir — makeup", "bodywash": "Tubuh — body wash",
    "soap": "Tubuh — body wash", "perfume": "Tubuh — parfum", "shampoo": "Rambut — sampo",
    "dry shampoo": "Rambut — sampo", "conditioner": "Rambut — conditioner", "hairmask": "Rambut — hair mask",
    "hairstyling": "Rambut — styling",
}


def tokens(text):
    normalized = unicodedata.normalize("NFKD", str(text).lower())
    normalized = "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")
    words = re.findall(r"[^\W_]+", normalized, flags=re.UNICODE)
    out = []
    for word in words:
        word = word.translate(str.maketrans("", "", "\u0300\u0301\u0302\u0303\u0308"))
        if len(word) >= 2 and word not in STOP and not word.isdigit():
            out.append(SINGULARS.get(word, word))
    return out


def xlsx_rows(path):
    with zipfile.ZipFile(path) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
            strings = ["".join(t.text or "" for t in si.findall(".//m:t", NS)) for si in root.findall("m:si", NS)]
        sheet = ET.fromstring(archive.read("xl/worksheets/sheet1.xml"))
        rows = []
        for row in sheet.findall("m:sheetData/m:row", NS):
            values = []
            for cell in row.findall("m:c", NS):
                value = cell.find("m:v", NS)
                raw = value.text if value is not None else ""
                values.append(strings[int(raw)] if cell.attrib.get("t") == "s" and raw else raw)
            rows.append(values)
        return rows


def broad_category(category, subcategory="", text=""):
    category, subcategory = category.lower(), subcategory.lower()
    combined = f"{category} {subcategory} {text.lower()}"
    if any(term in combined for term in ("hair", "shampoo", "conditioner", "sampo", "rambut")):
        return "hair"
    if any(term in combined for term in ("lip", "lips", "bibir")):
        return "lip"
    if any(term in combined for term in ("body", "bath", "perfume", "soap", "deodorant", "tubuh", "mandi")):
        return "body"
    if category in ("face", "eyes", "skincare") or any(term in combined for term in ("face", "eye", "serum", "moistur", "cleanser", "toner", "mask", "sunscreen", "skin")):
        return "face"
    return "other"


def app_category(category, subcategory="", product_type="", name=""):
    cat = (category or "").lower().strip()
    sub = (subcategory or "").lower().strip()
    ptype = (product_type or "").lower().strip()
    name_lower = (name or "").lower()
    combined = f"{sub} {ptype} {name_lower}"
    if (cat == "body" or "body" in combined) and any(term in combined for term in ("scrub", "exfoliat", "polish")):
        return "Tubuh — body scrub"
    if "lip" in combined and "body" not in combined:
        return "Bibir — lip care" if any(term in combined for term in ("balm", "mask", "care")) else "Bibir — makeup"
    if cat == "body" and "sunscreen" in combined:
        return "Tubuh — body lotion"
    if cat in ("face", "skincare") and any(term in combined for term in ("serum", "oil", "essence", "eye treatment")):
        return "Wajah — serum"
    if cat == "body" and "oil" in combined:
        return "Tubuh — body lotion"
    if sub in SUBCATEGORY_TO_AD_CATEGORY:
        return SUBCATEGORY_TO_AD_CATEGORY[sub]
    if cat == "lips" or "lip" in name_lower:
        return "Bibir — lip care" if any(k in name_lower + " " + ptype for k in ("balm", "mask", "care")) else "Bibir — makeup"
    if cat in ("eyes", "face"):
        return "Wajah — makeup mata" if cat == "eyes" else "Wajah — makeup"
    if cat == "hair":
        return "Rambut — hair mask" if "mask" in sub + ptype + name_lower else "Rambut — sampo" if "shampoo" in sub + ptype + name_lower else "Rambut — conditioner"
    if cat == "body":
        combined = f"{sub} {ptype} {name_lower}"
        if "perfume" in combined or "parfum" in combined or "fragrance" in combined:
            return "Tubuh — parfum"
        if "wash" in combined or "soap" in combined or "sabun" in combined:
            return "Tubuh — body wash"
        if "scrub" in combined or "exfol" in combined:
            return "Tubuh — body scrub"
        if "butter" in combined:
            return "Tubuh — body butter"
        return "Tubuh — body lotion"
    if ptype.startswith("body ") or "body wash" in ptype:
        return "Tubuh — body wash"
    if ptype.startswith("bath "):
        return "Mandi — produk mandi"
    if ptype in ("mask", "peel", "exfoliator", "cleanser", "serum", "moisturiser", "toner", "balm", "oil", "mist", "eye care"):
        return "Wajah — masker" if ptype == "mask" else "Wajah — cleanser" if ptype == "cleanser" else "Wajah — toner" if ptype == "toner" else "Wajah — serum" if ptype in ("serum", "oil", "mist", "eye care") else "Wajah — moisturizer"
    return ""


def load_products():
    products = []
    rows = xlsx_rows(ROOT / "archive" / "ecommerce_cosmetic_dataset.xlsx")
    if not rows:
        raise ValueError("XLSX tidak berisi baris")
    header = [value.strip().lower() for value in rows[0]]
    for row in rows[1:]:
        item = dict(zip(header, row))
        name = item.get("product_name", "").strip()
        if not name:
            continue
        category = broad_category(item.get("category", ""), item.get("subcategory", ""), name)
        text = " ".join(str(item.get(k, "")) for k in ("product_name", "category", "subcategory", "brand", "ingredients", "form", "type", "color"))
        ad_category = app_category(item.get("category", ""), item.get("subcategory", ""), name=name)
        if ad_category:
            price = f"₹{item.get('price', '').strip()}" if item.get("price", "").strip() else ""
            details = [f"Merek: {item.get('brand', '').strip()}" if item.get("brand", "").strip() else "", f"Harga: {price}" if price else "", f"Rating: {item.get('rating', '').strip()}/5" if item.get("rating", "").strip() else ""]
            description = " · ".join(detail for detail in details if detail) or f"Produk {item.get('subcategory', category)} dari katalog kosmetik."
            products.append({"title": name[:180], "description": description, "category": ad_category, "url": item.get("title_href", "").strip(), "keywords": text, "source": "ecommerce_cosmetic_dataset.xlsx"})
            products[-1]["model_text"] = text
            products[-1]["model_category"] = category

    with (ROOT / "archive" / "skincare_products_clean.csv").open(encoding="utf-8-sig", newline="") as handle:
        for item in csv.DictReader(handle):
            name = item.get("product_name", "").strip()
            if not name:
                continue
            ptype = item.get("product_type", "")
            category = broad_category("", ptype, name)
            text = " ".join(str(item.get(k, "")) for k in ("product_name", "product_type", "clean_ingreds"))
            ad_category = app_category("", "", ptype, name)
            if ad_category:
                products.append({"title": name[:180], "description": f"Jenis produk: {ptype}. Bahan: {item.get('clean_ingreds', '')[:420]}", "category": ad_category, "url": item.get("product_url", "").strip(), "keywords": text, "source": "skincare_products_clean.csv", "model_text": text, "model_category": category})
    return products


def train():
    products = load_products()
    docs = [tokens(product["model_text"]) for product in products]
    df = Counter(term for doc in docs for term in set(doc))
    total = len(docs)
    idf = {term: math.log((total + 1) / (count + 1)) + 1 for term, count in df.items()}
    grouped = defaultdict(Counter)
    for product, doc in zip(products, docs):
        category = product["model_category"]
        counts = Counter(doc)
        norm = math.sqrt(sum(((1 + math.log(n)) * idf[t]) ** 2 for t, n in counts.items())) or 1
        for term, count in counts.items():
            grouped[category][term] += ((1 + math.log(count)) * idf[term]) / norm
    profiles = {}
    for category, sums in grouped.items():
        mean = {term: value / total for term, value in sums.items()}
        norm = math.sqrt(sum(value * value for value in mean.values())) or 1
        profiles[category] = {term: round(value / norm, 8) for term, value in mean.items()}
    model = {
        "version": 2,
        "trained_from": ["archive/ecommerce_cosmetic_dataset.xlsx", "archive/skincare_products_clean.csv"],
        "product_count": len(products),
        "category_counts": dict(Counter(product["model_category"] for product in products)),
        "advertisement_category_counts": dict(Counter(product["category"] for product in products)),
        "idf": {term: round(value, 8) for term, value in idf.items()},
        "oov_idf": round(math.log(total + 1) + 1, 8),
        "profiles": profiles,
        "products": [{k: v for k, v in product.items() if k not in ("model_text", "model_category")} | {"id": f"dataset-{index + 1}"} for index, product in enumerate(products)],
    }
    out = ROOT / "src" / "data" / "trained-catalog-model.json"
    out.write_text(json.dumps(model, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps({"output": str(out), "products": len(products), "categories": model["category_counts"], "advertisement_categories": model["advertisement_category_counts"], "vocabulary": len(idf)}, ensure_ascii=False))


if __name__ == "__main__":
    train()
