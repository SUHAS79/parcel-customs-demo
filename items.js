// Demo item database (India -> Germany). Prices are typical retail prices in INR per unit (estimates for the demo).
// rule: "ok" | "limit" | "banned" | "check"
const ITEMS = [
  // Food
  { name: "Instant noodles (e.g. Maggi), 1 pack", code: "1902.30", cat: "Food", price: 15, weight: 0.07, rule: "ok" },
  { name: "Instant chapati / ready rotis, 1 pack", code: "1905.90", cat: "Food", price: 90, weight: 0.4, rule: "ok" },
  { name: "Instant upma / poha mix, 1 pack", code: "2106.90", cat: "Food", price: 80, weight: 0.2, rule: "ok" },
  { name: "Ready-to-eat veg curry (e.g. dal makhani), 1 pack", code: "2106.90", cat: "Food", price: 120, weight: 0.3, rule: "check", note: "Vegetarian only. Check the label: products with meat or a lot of milk are not allowed." },
  { name: "Biscuits, 1 pack", code: "1905.31", cat: "Food", price: 40, weight: 0.2, rule: "ok" },
  { name: "Namkeen / mixture (snack), 1 pack", code: "2106.90", cat: "Food", price: 60, weight: 0.2, rule: "ok" },
  { name: "Chocolate, 1 bar", code: "1806.32", cat: "Food", price: 100, weight: 0.1, rule: "ok" },
  { name: "Indian sweets without milk (e.g. chikki, jalebi), 1 box", code: "1704.90", cat: "Food", price: 250, weight: 0.5, rule: "ok" },
  { name: "Milk sweets (e.g. peda, barfi, Mysore pak), 1 box", code: "0404.90", cat: "Food", price: 300, weight: 0.5, rule: "banned", note: "Milk products (incl. sweets made with milk or ghee) are generally not allowed in private parcels into the EU." },
  { name: "Ghee, 1 jar", code: "0405.90", cat: "Food", price: 600, weight: 1.0, rule: "banned", note: "Ghee is a milk product. Milk products are generally not allowed in private parcels into the EU." },
  { name: "Paneer / cheese", code: "0406.10", cat: "Food", price: 200, weight: 0.5, rule: "banned", note: "Milk products are generally not allowed in private parcels into the EU." },
  { name: "Mango pickle, 1 jar", code: "2001.90", cat: "Food", price: 150, weight: 0.5, rule: "ok" },
  { name: "Turmeric powder, 1 pack", code: "0910.30", cat: "Spices", price: 60, weight: 0.2, rule: "ok" },
  { name: "Chilli powder, 1 pack", code: "0904.22", cat: "Spices", price: 70, weight: 0.2, rule: "ok" },
  { name: "Garam masala / mixed spices, 1 pack", code: "0910.91", cat: "Spices", price: 90, weight: 0.1, rule: "ok" },
  { name: "Cumin seeds, 1 pack", code: "0909.31", cat: "Spices", price: 80, weight: 0.2, rule: "ok" },
  { name: "Cardamom, 1 pack", code: "0908.31", cat: "Spices", price: 300, weight: 0.1, rule: "ok" },
  { name: "Sambar powder, 1 pack", code: "0910.91", cat: "Spices", price: 70, weight: 0.2, rule: "ok" },
  { name: "Black tea (e.g. Assam), 1 pack", code: "0902.30", cat: "Food", price: 250, weight: 0.5, rule: "ok" },
  { name: "Filter coffee powder, 1 pack", code: "0901.21", cat: "Food", price: 200, weight: 0.5, rule: "ok" },
  { name: "Basmati rice, 1 kg", code: "1006.30", cat: "Food", price: 150, weight: 1.0, rule: "ok" },
  { name: "Toor dal, 1 kg", code: "0713.60", cat: "Food", price: 160, weight: 1.0, rule: "ok" },
  { name: "Cashew nuts, 1 pack", code: "0801.32", cat: "Food", price: 450, weight: 0.5, rule: "ok" },
  { name: "Almonds, 1 pack", code: "0802.12", cat: "Food", price: 400, weight: 0.5, rule: "ok" },
  { name: "Honey, 1 jar", code: "0409.00", cat: "Food", price: 250, weight: 0.5, rule: "limit", note: "Honey is allowed only in small amounts for personal use (about 2 kg)." },
  { name: "Fresh mangoes", code: "0804.50", cat: "Food", price: 100, weight: 0.3, rule: "banned", note: "Fresh fruit and vegetables need a plant health certificate. Not possible for a private parcel." },
  { name: "Fresh curry leaves", code: "1211.90", cat: "Food", price: 20, weight: 0.05, rule: "banned", note: "Fresh plants and leaves need a plant health certificate. Not possible for a private parcel." },
  // Clothes & home
  { name: "Cotton kurta (men)", code: "6205.20", cat: "Clothes", price: 800, weight: 0.3, rule: "ok" },
  { name: "Saree (cotton)", code: "6211.42", cat: "Clothes", price: 1500, weight: 0.6, rule: "ok" },
  { name: "Saree (silk)", code: "6211.49", cat: "Clothes", price: 5000, weight: 0.7, rule: "ok" },
  { name: "T-shirt (cotton)", code: "6109.10", cat: "Clothes", price: 400, weight: 0.2, rule: "ok" },
  { name: "Jeans", code: "6203.42", cat: "Clothes", price: 1200, weight: 0.6, rule: "ok" },
  { name: "Pillow", code: "9404.90", cat: "Home", price: 500, weight: 0.8, rule: "ok" },
  { name: "Blanket", code: "6301.40", cat: "Home", price: 900, weight: 1.5, rule: "ok" },
  { name: "Steel utensils / plates", code: "7323.93", cat: "Home", price: 400, weight: 0.5, rule: "ok" },
  { name: "Pressure cooker", code: "7615.10", cat: "Home", price: 1800, weight: 2.5, rule: "ok" },
  { name: "Incense sticks (agarbatti), 1 pack", code: "3307.41", cat: "Home", price: 60, weight: 0.1, rule: "ok" },
  // Personal care & other
  { name: "Coconut hair oil, 1 bottle", code: "3305.90", cat: "Personal care", price: 120, weight: 0.3, rule: "ok" },
  { name: "Soap, 1 bar", code: "3401.11", cat: "Personal care", price: 40, weight: 0.1, rule: "ok" },
  { name: "Ayurvedic / other medicine", code: "3004.90", cat: "Medicine", price: 200, weight: 0.2, rule: "banned", note: "Private import of medicines by post is generally not allowed in Germany. Ask a pharmacy in Germany instead." },
  { name: "Books", code: "4901.99", cat: "Other", price: 300, weight: 0.4, rule: "ok" },
  { name: "Toys", code: "9503.00", cat: "Other", price: 500, weight: 0.3, rule: "ok" },
  { name: "Imitation jewellery", code: "7117.19", cat: "Other", price: 500, weight: 0.1, rule: "ok" },
  { name: "Gold jewellery", code: "7113.19", cat: "Other", price: 60000, weight: 0.02, rule: "check", note: "Allowed, but high value: import tax will be due and customs may ask for proof of value." },
  { name: "Earphones", code: "8518.30", cat: "Electronics", price: 1500, weight: 0.1, rule: "ok" },
  { name: "Seeds for planting", code: "1209.91", cat: "Other", price: 100, weight: 0.05, rule: "banned", note: "Seeds for planting need a plant health certificate." }
];

// Categories for "add your own item" (official HS chapter-level code for the group)
const CATEGORIES = [
  { cat: "Snacks / ready food (no meat, no milk)", code: "2106.90", rule: "check", weight: 0.3 },
  { cat: "Sweets without milk", code: "1704.90", rule: "check", weight: 0.5 },
  { cat: "Spices", code: "0910.99", rule: "check", weight: 0.2 },
  { cat: "Clothes", code: "Chapter 61/62", rule: "check", weight: 0.4 },
  { cat: "Household items", code: "Chapter 73/94", rule: "check", weight: 0.5 },
  { cat: "Books / paper", code: "4901.99", rule: "check", weight: 0.4 },
  { cat: "Other", code: "to be checked", rule: "check", weight: 0.3 }
];

// Demo exchange rates (fixed, for the prototype only)
const RATES_TO_EUR = { EUR: 1, INR: 1 / 100, USD: 1 / 1.15, TND: 1 / 3.4 };
const SYMBOL = { EUR: "€", INR: "₹", USD: "$", TND: "TND " };
