"""Curated nutrition table: values per 100 g (cooked/as eaten), approximated from standard food composition tables (IFCT 2017 / USDA)."""
import os, sys, io
import pandas as pd
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
DATA = """food|name_tamil|category|diet|serving|serving_g|kcal|protein_g|carbs_g|sugar_g|fiber_g|fat_g|sat_fat_g|sodium_mg|glycemic_index|approx_cost_rs_per_serving
Idli|இட்லி|Breakfast|Veg|2 idlis|80|130|4.0|27|0.5|1.2|0.5|0.1|300|69|20
Plain dosa|தோசை|Breakfast|Veg|1 dosa|85|168|4.0|28|0.6|1.3|4.5|0.6|330|66|30
Masala dosa|மசாலா தோசை|Breakfast|Veg|1 dosa|180|165|3.5|25|1.5|2.0|5.8|1.0|350|67|70
Rava dosa|ரவா தோசை|Breakfast|Veg|1 dosa|100|190|3.8|27|0.8|1.0|7.5|1.2|320|70|50
Pesarattu (green gram dosa)|பெசரட்டு|Breakfast|Veg|1 dosa|90|150|7.5|20|0.9|3.5|4.0|0.6|280|52|35
Ragi dosa|ராகி தோசை|Breakfast|Veg|1 dosa|90|150|3.5|26|0.6|3.0|3.5|0.5|290|60|30
Uttapam|ஊத்தப்பம்|Breakfast|Veg|1 uttapam|150|160|4.2|26|1.5|1.8|4.5|0.7|320|65|45
Ven pongal|வெண் பொங்கல்|Breakfast|Veg|1 bowl|200|145|4.0|20|0.3|1.2|5.5|2.5|310|65|40
Rava upma|உப்புமா|Breakfast|Veg|1 bowl|200|135|3.2|20|1.0|1.5|4.8|0.7|330|68|30
Medu vada|மெது வடை|Breakfast|Veg|2 vadas|90|290|9.0|28|0.6|4.0|16|2.0|400|60|30
Poori|பூரி|Breakfast|Veg|2 pooris|60|340|6.5|43|0.8|2.5|16|2.5|300|70|30
Idiyappam|இடியாப்பம்|Breakfast|Veg|3 idiyappams|120|140|2.5|31|0.2|0.8|0.3|0.1|10|73|30
Appam|ஆப்பம்|Breakfast|Veg|2 appams|120|150|2.6|30|1.5|0.9|2.0|1.5|200|70|30
Oats porridge (with water)|ஓட்ஸ் கஞ்சி|Breakfast|Veg|1 bowl|240|70|2.5|12|0.3|1.7|1.4|0.3|50|55|20
Cornflakes with milk|கார்ன்ஃப்ளேக்ஸ்|Breakfast|Veg|1 bowl|200|115|4.0|20|9.0|0.6|2.2|1.3|160|80|35
Chapati (no oil)|சப்பாத்தி|Bread|Veg|2 chapatis|80|265|8.0|48|1.0|6.0|4.0|0.7|300|52|20
Parotta|பரோட்டா|Bread|Veg|1 parotta|90|330|6.5|45|1.5|1.8|14|5.0|450|75|25
White bread|வெள்ளை ரொட்டி|Bread|Veg|2 slices|50|265|8.8|49|5.0|2.4|3.3|0.7|490|75|8
Whole wheat bread|கோதுமை ரொட்டி|Bread|Veg|2 slices|56|250|12|42|5.6|6.0|3.5|0.7|450|69|10
Steamed white rice|சாதம்|Rice|Veg|1 cup cooked|160|130|2.7|28|0.1|0.4|0.3|0.1|1|73|15
Brown rice (cooked)|கைக்குத்தல் அரிசி சாதம்|Rice|Veg|1 cup cooked|160|112|2.3|24|0.4|1.8|0.8|0.2|5|60|20
Lemon rice|எலுமிச்சை சாதம்|Rice|Veg|1 plate|200|165|2.8|28|0.3|1.0|4.8|0.7|300|72|40
Curd rice|தயிர் சாதம்|Rice|Veg|1 bowl|200|120|3.5|20|2.5|0.4|2.8|1.6|250|60|35
Sambar rice|சாம்பார் சாதம்|Rice|Veg|1 plate|250|120|3.8|20|1.2|2.2|2.8|0.6|320|65|45
Tamarind rice (puliyodarai)|புளியோதரை|Rice|Veg|1 plate|200|175|3.0|29|2.0|1.5|5.5|0.8|380|70|40
Veg biryani|வெஜ் பிரியாணி|Rice|Veg|1 plate|250|160|3.5|25|1.5|1.8|5.0|1.5|420|65|90
Chicken biryani|சிக்கன் பிரியாணி|Rice|Non-veg|1 plate|300|175|8.5|21|1.0|1.0|6.5|2.0|450|60|160
Mutton biryani|மட்டன் பிரியாணி|Rice|Non-veg|1 plate|300|200|9.5|20|1.0|1.0|9.0|3.5|460|60|250
Veg fried rice|ஃப்ரைடு ரைஸ்|Rice|Veg|1 plate|250|165|3.5|28|1.5|1.2|4.5|0.8|500|70|100
Ragi kali (finger millet ball)|ராகி களி|Millet|Veg|1 ball|200|110|2.5|23|0.3|2.6|0.6|0.1|5|67|20
Kambu koozh (pearl millet porridge)|கம்பங்கூழ்|Millet|Veg|1 glass|250|60|1.8|11|1.0|1.5|0.8|0.3|150|55|15
Foxtail millet rice (thinai)|தினை சாதம்|Millet|Veg|1 cup cooked|160|120|3.5|23|0.3|2.0|1.2|0.2|3|50|25
Sambar|சாம்பார்|Curry|Veg|1 bowl|150|65|3.2|9|2.0|2.5|1.8|0.3|350|45|15
Rasam|ரசம்|Curry|Veg|1 bowl|150|30|1.0|5|1.5|0.6|0.8|0.1|380|40|10
Dal tadka|பருப்பு|Curry|Veg|1 bowl|150|110|6.0|14|1.0|3.5|3.5|1.5|300|30|25
Rajma curry|ராஜ்மா|Curry|Veg|1 bowl|150|120|6.0|16|1.5|5.5|3.5|0.6|320|29|35
Chana masala|சன்னா மசாலா|Curry|Veg|1 bowl|150|140|6.5|18|2.5|5.5|5.0|0.8|380|28|35
Palak paneer|பாலக் பனீர்|Curry|Veg|1 bowl|150|150|7.0|6|2.0|2.0|11|5.5|380||70
Paneer butter masala|பனீர் பட்டர் மசாலா|Curry|Veg|1 bowl|150|230|8.0|9|4.5|1.5|18|9.0|450||110
Vegetable kurma|வெஜ் குருமா|Curry|Veg|1 bowl|150|120|2.5|9|3.0|2.5|8.5|5.5|380||35
Coconut chutney|தேங்காய் சட்னி|Side|Veg|2 tbsp|40|200|2.5|8|2.5|4.5|18|15|250||5
Tomato chutney|தக்காளி சட்னி|Side|Veg|2 tbsp|40|110|1.5|9|5.0|2.0|7.5|1.0|400||5
Mixed vegetable poriyal|பொரியல்|Side|Veg|1 bowl|100|90|2.5|9|3.0|3.5|5.0|2.5|250||20
Beans poriyal|பீன்ஸ் பொரியல்|Side|Veg|1 bowl|100|80|2.0|8|2.0|3.4|4.5|2.5|200||15
Ladies finger poriyal|வெண்டைக்காய் பொரியல்|Side|Veg|1 bowl|100|85|2.0|8|1.5|3.2|5.0|0.8|200||15
Bitter gourd poriyal|பாகற்காய் பொரியல்|Side|Veg|1 bowl|100|60|1.5|6|1.5|2.8|3.5|0.5|180||12
Potato fry|உருளைக்கிழங்கு வறுவல்|Side|Veg|1 bowl|100|150|2.0|18|0.8|2.0|8.0|1.0|250|80|15
Avial|அவியல்|Side|Veg|1 bowl|150|110|2.5|8|3.0|3.0|8.0|6.0|220||30
Kootu|கூட்டு|Side|Veg|1 bowl|150|95|4.0|10|2.0|3.5|4.5|2.5|260||20
Keerai masiyal (spinach)|கீரை மசியல்|Side|Veg|1 bowl|100|55|3.0|5|0.5|2.5|2.8|1.0|180||15
Green salad|பச்சை காய்கறி சாலட்|Side|Veg|1 bowl|150|20|1.0|4|2.0|1.6|0.2|0.0|10|15|20
Chicken curry|சிக்கன் குழம்பு|Curry|Non-veg|1 bowl|150|165|14|5|1.5|1.0|10|2.5|420||80
Chettinad chicken|செட்டிநாடு சிக்கன்|Curry|Non-veg|1 bowl|150|190|15|5|1.5|1.2|12|3.0|450||100
Fish curry|மீன் குழம்பு|Curry|Non-veg|1 bowl|150|120|12|4|1.5|1.0|6.5|1.5|430||80
Fish fry|மீன் வறுவல்|Side|Non-veg|2 pieces|100|220|20|6|0.3|0.4|13|2.5|450||90
Egg curry|முட்டை குழம்பு|Curry|Egg|1 bowl (2 eggs)|200|130|7.5|5|2.0|1.0|9.0|2.5|380||40
Mutton curry|மட்டன் குழம்பு|Curry|Non-veg|1 bowl|150|200|15|4|1.0|0.8|14|5.0|430||180
Prawn masala|இறால் மசாலா|Curry|Non-veg|1 bowl|150|140|15|5|1.5|1.0|7.0|1.5|500||150
Boiled egg|அவித்த முட்டை|Protein|Egg|1 egg|50|155|13|1.1|1.1|0.0|11|3.3|124|0|7
Omelette (2 eggs)|ஆம்லெட்|Protein|Egg|1 omelette|120|180|11.5|2|1.0|0.3|14|4.0|360|0|20
Grilled chicken breast|கிரில் சிக்கன்|Protein|Non-veg|1 piece|120|165|31|0|0.0|0.0|3.6|1.0|74|0|70
Paneer|பனீர்|Protein|Veg|50 g|50|265|18|3.5|2.6|0.0|20|13|20|27|25
Tofu|டோஃபு|Protein|Veg|100 g|100|76|8|1.9|0.6|0.3|4.8|0.7|7|15|40
Soya chunks (dry)|சோயா சங்க்ஸ்|Protein|Veg|30 g dry|30|345|52|33|3.0|13|0.5|0.1|5|25|8
Sprouted green gram|முளைகட்டிய பச்சைப்பயறு|Protein|Veg|1 cup|100|30|3.0|6|4.0|1.8|0.2|0.0|6|25|10
Chickpea sundal|கொண்டைக்கடலை சுண்டல்|Snack|Veg|1 cup|100|150|8.0|22|3.0|7.0|4.0|0.6|200|28|20
Roasted peanuts|வறுத்த நிலக்கடலை|Snack|Veg|small handful|30|585|24|21|4.0|8.0|50|7.0|6|14|5
Almonds|பாதாம்|Snack|Veg|10 almonds|14|580|21|22|4.4|12.5|50|3.8|1|0|15
Whey protein powder|வே புரோட்டீன்|Protein|Veg|1 scoop|30|390|78|8|5.0|1.0|6.0|3.0|300||60
Toned milk|பால்|Dairy|Veg|1 glass|200|58|3.1|4.7|4.7|0.0|3.0|1.9|45|31|12
Curd (plain)|தயிர்|Dairy|Veg|1 bowl|100|60|3.1|4.7|4.7|0.0|3.1|2.0|45|28|10
Buttermilk (mor)|மோர்|Beverage|Veg|1 glass|200|20|1.5|2.3|2.3|0.0|0.6|0.4|200|30|10
Filter coffee with sugar|ஃபில்டர் காபி|Beverage|Veg|1 cup|150|55|2.0|7.5|7.0|0.0|1.8|1.1|30||20
Tea with milk and sugar|டீ|Beverage|Veg|1 cup|150|45|1.5|7|6.5|0.0|1.5|1.0|25||15
Mango lassi|மாம்பழ லஸ்ஸி|Beverage|Veg|1 glass|250|100|2.5|17|16|0.3|2.5|1.6|40||60
Tender coconut water|இளநீர்|Beverage|Veg|1 coconut|250|19|0.7|3.7|2.6|1.1|0.2|0.2|105|54|50
Sugarcane juice|கரும்பு சாறு|Beverage|Veg|1 glass|250|60|0.2|15|14|0.0|0.1|0.0|10|43|30
Cola (soft drink)|குளிர்பானம்|Beverage|Veg|1 can|330|42|0.0|10.6|10.6|0.0|0.0|0.0|4|63|40
Fresh lime soda (sweet)|லெமன் சோடா|Beverage|Veg|1 glass|250|40|0.0|10|10|0.0|0.0|0.0|150||30
Ghee|நெய்|Fat|Veg|1 tsp|5|900|0.0|0|0.0|0.0|100|62|0|0|8
Butter|வெண்ணெய்|Fat|Veg|1 tsp|5|717|0.9|0.1|0.1|0.0|81|51|11|0|5
Coconut oil|தேங்காய் எண்ணெய்|Fat|Veg|1 tsp|5|884|0.0|0|0.0|0.0|100|87|0|0|3
Groundnut oil|கடலை எண்ணெய்|Fat|Veg|1 tsp|5|884|0.0|0|0.0|0.0|100|17|0|0|2
Banana|வாழைப்பழம்|Fruit|Veg|1 medium|100|89|1.1|23|12|2.6|0.3|0.1|1|51|6
Mango|மாம்பழம்|Fruit|Veg|1 cup slices|165|60|0.8|15|13.7|1.6|0.4|0.1|1|51|30
Papaya|பப்பாளி|Fruit|Veg|1 cup|145|43|0.5|11|7.8|1.7|0.3|0.1|8|60|15
Guava|கொய்யா|Fruit|Veg|1 fruit|100|68|2.6|14|8.9|5.4|1.0|0.3|2|24|10
Apple|ஆப்பிள்|Fruit|Veg|1 medium|180|52|0.3|14|10.4|2.4|0.2|0.0|1|36|30
Orange|ஆரஞ்சு|Fruit|Veg|1 fruit|130|47|0.9|12|9.4|2.4|0.1|0.0|0|43|15
Watermelon|தர்பூசணி|Fruit|Veg|1 cup|150|30|0.6|7.6|6.2|0.4|0.2|0.0|1|72|10
Pomegranate|மாதுளை|Fruit|Veg|half cup seeds|90|83|1.7|19|13.7|4.0|1.2|0.1|3|35|25
Jackfruit|பலாப்பழம்|Fruit|Veg|1 cup|150|95|1.7|23|19|1.5|0.6|0.2|2|50|25
Sapota (chikoo)|சப்போட்டா|Fruit|Veg|1 fruit|100|83|0.4|20|14.7|5.3|1.1|0.2|12|55|10
Grapes|திராட்சை|Fruit|Veg|1 cup|150|69|0.7|18|15.5|0.9|0.2|0.1|2|53|30
Dates|பேரீச்சம்பழம்|Fruit|Veg|3 dates|24|282|2.5|75|63|8.0|0.4|0.0|2|42|10
Cucumber|வெள்ளரிக்காய்|Vegetable|Veg|1 cup|120|15|0.7|3.6|1.7|0.5|0.1|0.0|2|15|8
Carrot|கேரட்|Vegetable|Veg|1 medium|60|41|0.9|10|4.7|2.8|0.2|0.0|69|35|5
Tomato|தக்காளி|Vegetable|Veg|1 medium|100|18|0.9|3.9|2.6|1.2|0.2|0.0|5|15|4
Samosa|சமோசா|Snack|Veg|1 samosa|70|300|5.0|32|2.0|2.5|17|3.5|420||20
Onion bajji|வெங்காய பஜ்ஜி|Snack|Veg|3 bajjis|75|310|5.5|30|3.0|3.0|19|2.5|450||25
Masala vada|மசால் வடை|Snack|Veg|2 vadas|70|330|11|30|1.5|7.0|18|2.2|420||20
Murukku|முறுக்கு|Snack|Veg|handful|30|520|8.0|55|1.0|3.5|30|4.0|650||10
Pani puri|பானி பூரி|Snack|Veg|6 puris|120|165|3.5|28|4.0|2.5|4.5|0.8|500||40
Bhel puri|பேல் பூரி|Snack|Veg|1 plate|120|190|4.5|32|5.0|3.0|5.0|0.8|550||40
Veg puff|வெஜ் பஃப்|Snack|Veg|1 puff|90|330|5.0|33|2.5|1.5|20|9.0|430||25
Marie biscuits|மேரி பிஸ்கட்|Snack|Veg|4 biscuits|28|440|7.0|76|22|2.0|11|5.0|380||5
Potato chips|உருளை சிப்ஸ்|Snack|Veg|small pack|30|540|6.5|53|0.5|4.5|35|11|560|56|10
Mysore pak|மைசூர் பாக்|Sweet|Veg|1 piece|40|540|5.0|50|42|1.5|36|22|20||25
Gulab jamun|குலாப் ஜாமுன்|Sweet|Veg|2 pieces|80|320|4.0|48|38|0.4|13|6.0|60||30
Jalebi|ஜிலேபி|Sweet|Veg|2 pieces|60|380|2.0|65|50|0.5|13|3.0|20||20
Semiya payasam|சேமியா பாயசம்|Sweet|Veg|1 bowl|150|160|4.0|25|18|0.5|5.0|3.0|60||30
Rava kesari|கேசரி|Sweet|Veg|1 bowl|100|300|3.0|45|28|0.8|12|7.0|60||20
Vanilla ice cream|ஐஸ் கிரீம்|Sweet|Veg|1 scoop|65|207|3.5|24|21|0.7|11|7.0|80|61|40
Dark chocolate (70%)|டார்க் சாக்லேட்|Sweet|Veg|2 squares|20|550|7.0|46|24|10|38|22|20|23|30
Veg burger|வெஜ் பர்கர்|Fast food|Veg|1 burger|150|245|6.0|35|6.0|3.0|9.0|2.0|520|66|90
Chicken burger|சிக்கன் பர்கர்|Fast food|Non-veg|1 burger|170|260|13|28|5.0|1.5|11|3.0|560|66|130
Margherita pizza|பீட்சா|Fast food|Veg|2 slices|140|265|11|33|3.6|2.3|10|4.5|600|60|150
French fries|ஃப்ரென்ச் ஃப்ரைஸ்|Fast food|Veg|medium|115|312|3.4|41|0.3|3.8|15|2.3|210|75|90
Chicken shawarma|சிக்கன் ஷவர்மா|Fast food|Non-veg|1 roll|250|210|12|20|2.0|1.5|9.0|2.5|550||120
Veg hakka noodles|ஹக்கா நூடுல்ஸ்|Fast food|Veg|1 plate|250|170|4.0|27|2.0|1.5|5.5|1.0|600||100
Instant noodles (cooked)|இன்ஸ்டன்ட் நூடுல்ஸ்|Fast food|Veg|1 packet|200|140|3.0|19|1.0|1.0|5.5|2.7|400||15
"""
df = pd.read_csv(io.StringIO(DATA), sep="|")
df["kcal_per_serving"] = (df.kcal * df.serving_g / 100).round().astype(int)
df["carbs_g_per_serving"] = (df.carbs_g * df.serving_g / 100).round(1)
df["protein_g_per_serving"] = (df.protein_g * df.serving_g / 100).round(1)
df = df.rename(columns={c: c + "_per_100g" for c in ["kcal", "protein_g", "carbs_g", "sugar_g", "fiber_g", "fat_g", "sat_fat_g", "sodium_mg"]})
df.insert(0, "food_id", [f"F{i + 1:03d}" for i in range(len(df))])
df.to_csv(f"{out}/foods.csv", index=False)
# check energy roughly matches macros (4/4/9)
calc = 4 * df.protein_g_per_100g + 4 * df.carbs_g_per_100g + 9 * df.fat_g_per_100g
bad = df[(abs(calc - df.kcal_per_100g) / df.kcal_per_100g) > 0.25]
print(len(df), "foods; energy mismatches:", bad[["food", "kcal_per_100g"]].assign(calc=calc[bad.index].round()).to_string() if len(bad) else 0)

# --- synthetic 60-day meal log for 3 people (with post-meal glucose for the person with diabetes) ---
import numpy as np
rng = np.random.default_rng(51)
F = df.set_index("food")
people = {"P1": ("Person with type 2 diabetes, 52, recently diagnosed, vegetarian", ["Idli", "Plain dosa", "Ven pongal", "Rava upma", "Oats porridge (with water)", "Pesarattu (green gram dosa)", "Ragi dosa"],
                 ["Sambar rice", "Curd rice", "Steamed white rice", "Brown rice (cooked)", "Chapati (no oil)", "Foxtail millet rice (thinai)", "Lemon rice"],
                 ["Filter coffee with sugar", "Marie biscuits", "Chickpea sundal", "Guava", "Banana", "Mysore pak", "Onion bajji", "Buttermilk (mor)"]),
          "P2": ("Gym beginner, 21, college student, eats non-veg, wants to build muscle", ["Omelette (2 eggs)", "Boiled egg", "Cornflakes with milk", "Masala dosa", "Poori", "Whey protein powder"],
                 ["Chicken biryani", "Steamed white rice", "Chapati (no oil)", "Veg fried rice", "Grilled chicken breast", "Chicken shawarma"],
                 ["Banana", "Roasted peanuts", "Cola (soft drink)", "Potato chips", "Veg puff", "Almonds", "Toned milk"]),
          "P3": ("Office worker, 38, eats out often, trying to lose weight", ["Masala dosa", "Poori", "Idli", "White bread", "Medu vada"],
                 ["Veg biryani", "Parotta", "Paneer butter masala", "Margherita pizza", "Veg hakka noodles", "Curd rice"],
                 ["Samosa", "Tea with milk and sugar", "Gulab jamun", "French fries", "Fresh lime soda (sweet)", "Apple"])}
sides = {"Steamed white rice": ["Sambar", "Rasam", "Beans poriyal", "Chicken curry", "Fish curry", "Keerai masiyal (spinach)"],
         "Brown rice (cooked)": ["Sambar", "Kootu", "Bitter gourd poriyal"], "Chapati (no oil)": ["Dal tadka", "Chana masala", "Palak paneer", "Egg curry"],
         "Foxtail millet rice (thinai)": ["Sambar", "Avial"], "Idli": ["Sambar", "Coconut chutney"], "Plain dosa": ["Sambar", "Tomato chutney"],
         "Parotta": ["Vegetable kurma", "Chicken curry"]}
log, gl = [], []
for pid, (desc, bk, ln, sn) in people.items():
    for d in pd.date_range("2025-09-01", periods=60):
        for meal, opts, hr in (("Breakfast", bk, 8), ("Lunch", ln, 13), ("Snack", sn, 17), ("Dinner", bk + ln, 20)):
            if meal == "Snack" and rng.random() < 0.3: continue
            if pid == "P1" and d > pd.Timestamp("2025-10-10") and meal != "Snack":  # learns to pick lower-GI options over time
                opts = [o for o in opts if (F.loc[o, "glycemic_index"] if not pd.isna(F.loc[o, "glycemic_index"]) else 60) < 68] or opts
            items = [opts[rng.integers(len(opts))]]
            if items[0] in sides: items.append(sides[items[0]][rng.integers(len(sides[items[0]]))])
            t = d + pd.Timedelta(hours=hr, minutes=int(rng.integers(-40, 45)))
            carbs = 0
            for it in items:
                qty = round(float(rng.choice([1, 1, 1, 1.5, 2] if meal != "Snack" else [1, 1, 2])), 1)
                log.append(dict(person_id=pid, datetime=t, meal=meal, food=it, servings=qty))
                carbs += F.loc[it, "carbs_g_per_serving"] * qty * ((F.loc[it, "glycemic_index"] if not pd.isna(F.loc[it, "glycemic_index"]) else 55) / 100)
            if pid == "P1" and meal != "Snack":
                walk = rng.random() < (0.25 if d < pd.Timestamp("2025-10-10") else 0.6)
                gl.append(dict(person_id=pid, datetime=t + pd.Timedelta(hours=2), reading="2h after " + meal.lower(),
                               glucose_mg_dl=int(round(110 + 1.6 * carbs - (18 if walk else 0) + rng.normal(0, 12))), walked_after_meal=walk))
        if pid == "P1": gl.append(dict(person_id=pid, datetime=d + pd.Timedelta(hours=6, minutes=45), reading="fasting",
                                       glucose_mg_dl=int(round(rng.normal(150 if d < pd.Timestamp("2025-10-15") else 128, 10))), walked_after_meal=None))
pd.DataFrame(log).to_csv(f"{out}/meal_log.csv", index=False)
pd.DataFrame(gl).sort_values("datetime").to_csv(f"{out}/glucose_log.csv", index=False)
pd.DataFrame([dict(person_id=k, description=v[0]) for k, v in people.items()]).to_csv(f"{out}/people.csv", index=False)
G = pd.DataFrame(gl); print("meal log", len(log), "glucose", len(G), G.groupby(G.datetime.dt.month).glucose_mg_dl.mean().round().to_dict())
