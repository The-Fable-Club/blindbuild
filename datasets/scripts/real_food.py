"""REAL nutrition data.
1) Indian Food Composition Tables 2017 (ICMR-National Institute of Nutrition), machine-readable copy from the
   ifct2017 project (npm @ifct2017/compositions, MIT): 528 raw foods with names in Indian languages.
2) Indian Nutrient Databank (INDB, Anuvaad Solutions) dishes, via Kaggle batthulavinay/indian-food-nutrition (CC BY-SA 4.0)."""
import os, re, sys
import pandas as pd
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
d = pd.read_csv(f"{src}/npm/package/index.csv")
def lang(s, key):
    for part in str(s).rstrip(".").split(";"):
        part = part.strip()
        m = re.match(r"^((?:[A-Z][a-z]*\.,?\s*)+)\s*(.*)$", part)
        if m and key in re.findall(r"[A-Z][a-z]*\.", m.group(1)): return m.group(2).strip()
    return ""
F = pd.DataFrame({
    "food_code": d["Food Code; code"], "food": d["Food Name; name"], "scientific_name": d["Scientific Name; scie"].fillna(""),
    "name_tamil": d["Local Name; lang"].map(lambda s: lang(s, "Tam.")), "name_hindi": d["Local Name; lang"].map(lambda s: lang(s, "H.")),
    "food_group": d["Food Group; grup"], "vegetarian": d["Tags; tags"].fillna("").str.split().map(lambda t: "vegetarian" in t), "regions_sampled": d["No. of Regions; regn"],
    "energy_kcal": (d["Energy; enerc"] / 4.184).round(1), "water_g": d["Moisture; water"], "protein_g": d["Protein; protcnt"],
    "fat_g": d["Total Fat; fatce"], "saturated_fat_g": d["Saturated Fatty acids; fasat"].round(3), "carbs_g": d["Carbohydrate; choavldf"],
    "fibre_g": d["Dietary Fiber; fibtg"], "free_sugars_g": d["Free Sugars; fsugar"], "starch_g": d["Starch; starch"],
    "calcium_mg": (d["Calcium (Ca); ca"] * 1000).round(2), "iron_mg": (d["Iron (Fe); fe"] * 1000).round(2),
    "sodium_mg": (d["Sodium (Na); na"] * 1000).round(2), "potassium_mg": (d["Potassium (K); k"] * 1000).round(1),
    "vitamin_c_mg": (d["Ascorbic acids (C); vitc"] * 1000).round(2), "folate_ug": (d["Folates (B9); folsum"] * 1e6).round(1),
    "all_local_names": d["Local Name; lang"].fillna(""),
})
F.to_csv(f"{out}/raw_foods_ifct2017.csv", index=False)
I = pd.read_csv(f"{src}/Indian_Food_Nutrition_Processed.csv")
I.columns = ["dish", "energy_kcal", "carbs_g", "protein_g", "fat_g", "free_sugars_g", "fibre_g", "sodium_mg", "calcium_mg", "iron_mg", "vitamin_c_mg", "folate_ug"]
I.insert(0, "dish_id", [f"D{i:04d}" for i in range(1, len(I) + 1)])
I.to_csv(f"{out}/dishes_indb.csv", index=False)
print(len(F), "raw foods,", (F.name_tamil != "").sum(), "with Tamil names;", len(I), "dishes")
