import csv, json, sys

NOTES = {
 "DAIRY": "Milk products (ghee, butter, paneer, milk powder, milk sweets) are not allowed in private parcels from outside the EU. Customs keeps them.",
 "MEAT": "Meat and anything made with meat are not allowed in private parcels from outside the EU.",
 "EGG": "Eggs and products with a lot of egg are animal products. Usually not allowed from outside the EU.",
 "FISH": "Fish: only small amounts for personal use, well packed and labelled. Customs may still check it.",
 "HONEY": "Honey is allowed only in small amounts for personal use (about 2 kg).",
 "PLANT": "Fresh fruit, vegetables, plants and leaves need a plant health certificate. Not possible for a normal private parcel.",
 "SEED": "Seeds for planting need a plant health certificate. Not possible for a normal private parcel.",
 "SOIL": "Soil and sand are not allowed (plant health rules).",
 "VEGLABEL": "Check the label: if it contains meat or a lot of milk/cheese/paneer, it is not allowed.",
 "MILKPOWDER": "Contains milk powder. Small sealed packs are often fine, but customs may stop it. Check the label.",
 "SWEETCHECK": "Check the ingredients: sweets made with milk, khoa or ghee are not allowed.",
 "POPPY": "Poppy seeds are fine in small kitchen amounts. Large amounts may be checked.",
 "SUPARI": "Some paan masala / supari products contain tobacco. Those count as tobacco.",
 "COFFEE": "Germany charges coffee tax (Kaffeesteuer) on coffee in parcels from outside the EU, even for gifts.",
 "ALC": "Alcohol: only small amounts are tax-free (e.g. 1 litre spirits or 4 litres wine). Many postal services do not accept alcohol.",
 "TOB": "Tobacco: only small amounts are tax-free (e.g. 50 cigarettes). Many postal services do not accept tobacco.",
 "MED": "Medicines by post from outside the EU are restricted. Customs may stop them, especially prescription medicine.",
 "AYUR": "Ayurvedic and herbal medicines are often stopped by customs because some contain banned ingredients.",
 "SUPP": "Supplements may be checked. Some ingredients allowed in India are not allowed in the EU.",
 "GOLD": "Declare the real value. High value means import VAT (and maybe duty) for the receiver.",
 "BATT": "Has a lithium battery. Most postal services accept it only inside the device, not loose.",
 "POWERBANK": "Power banks (loose lithium batteries) are usually not accepted by the post.",
 "DRONE": "Drones have a battery and need registration to fly in the EU. Check before sending.",
 "ECIG": "E-cigarettes and liquids with nicotine are taxed in Germany and often refused by the post.",
 "PERF": "Perfume contains alcohol (flammable). Many postal services accept only small bottles or none.",
 "AEROSOL": "Spray cans are dangerous goods for the post. Usually not accepted by air.",
 "FLAM": "Flammable item. The post may refuse it. Small amounts only.",
 "FLAMBAN": "Lighters and matches are dangerous goods. Not accepted by the post.",
 "CHEM": "Insect repellents contain chemicals. The post may refuse liquids and refills.",
 "FAKE": "Fake branded goods are seized and destroyed by customs, even as a gift.",
 "KNIFE": "Normal pocket knives are fine. Flick knives, butterfly knives and similar are banned in Germany.",
 "TOYGUN": "Toy guns that look real can be treated as weapons. Check before sending.",
 "CITES": "Products from protected animals or plants (ivory, coral, some woods, shahtoosh) need special papers or are banned.",
 "ANTIQUE": "Antiques over 100 years old cannot be exported from India without permission.",
 "ART": "Declare the real value. Old or valuable art may need export papers.",
 "INFANT": "Baby formula is allowed up to about 2 kg if sealed and not needing a fridge.",
 "PETFOOD": "Pet food with meat or milk is not allowed from outside the EU.",
 "CASH": "Do not send cash in a parcel. It is not insured and must be declared.",
 "WEAPON": "Weapons, ammunition, sprays and real-looking replicas are banned.",
 "FIRE": "Fireworks are explosives (dangerous goods). Banned in parcels.",
 "DRUG": "Drugs are illegal. Banned.",
 "DOCS": "Documents have no commercial value. Write 'Documents' on the form.",
 "ID": "Original passports / ID cards should be sent by tracked courier only.",
}
VAT7_GROUPS = {"Food", "Spices", "Sweets & snacks", "Books & paper"}

hs = {r["hscode"]: r for r in csv.DictReader(open(sys.argv[1]))}

items, bad = [], []
for line in open(sys.argv[2], encoding="utf-8"):
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    p = [x.strip() for x in line.split("|")]
    name, words, code, price, kg, rule, note, group = p
    if code not in hs:
        bad.append((name, code)); continue
    if note and note not in NOTES:
        bad.append((name, "note " + note)); continue
    vat = 7 if group in VAT7_GROUPS and rule != "banned" else 19
    if code.startswith("2202") or code.startswith("2203") or code.startswith("2204") or code.startswith("2208") or code.startswith("2009") or code.startswith("2201"):
        vat = 19
    if code.startswith("0901") or code.startswith("0902") or code.startswith("2101"):
        vat = 7
    items.append([name, words, code, float(price), float(kg), rule, note, group, vat])

if bad:
    print("BAD:", bad); sys.exit(1)

# official 6-digit list
official = [[r["hscode"], r["description"]] for r in hs.values() if r["level"] == "6"]
headings = {r["hscode"]: r["description"] for r in hs.values() if r["level"] in ("2", "4")}

js = "// Generated by make_data.py\n"
js += "// Everyday items: typical values in INR are our own estimates for the demo.\n"
js += "const NOTES = " + json.dumps(NOTES, ensure_ascii=False) + ";\n"
js += "// [name, search words, HS code, typical value INR, kg, rule, note, group, VAT %]\n"
js += "const ITEMS = " + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(sys.argv[3], "w", encoding="utf-8").write(js)

js2 = "// Harmonized System 2022, 6-digit codes with official descriptions.\n"
js2 += "// Source: github.com/datasets/harmonized-system (from UN Comtrade).\n"
js2 += "const HS_CODES = " + json.dumps(official, ensure_ascii=False, separators=(",", ":")) + ";\n"
js2 += "const HS_HEADINGS = " + json.dumps(headings, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(sys.argv[4], "w", encoding="utf-8").write(js2)
print(len(items), "items;", len(official), "official codes")
from collections import Counter
print(Counter(i[7] for i in items))
