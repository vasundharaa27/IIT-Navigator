// [number, name, category, pattern used to match OpenStreetMap names]. No coordinates are hard-coded.
const PLACES=[
[1,"Main Building & Library","Academic Zone","main building|central library"],
[2,"Ramanujan Complex","Academic Zone","ramanujan"],
[3,"Nalanda Classroom Complex","Academic Zone","nalanda"],
[4,"Tikka","Eateries","\\btikka\\b"],
[5,"Veggies, Heritage, CCD","Eateries","veggies|cafe coffee day|\\bccd\\b"],
[6,"Panloop","Eateries","pan ?loop"],
[7,"Super Duper","Eateries","super ?duper"],
[8,"Sahara, Dreamland","Eateries","sahara|dreamland"],
[9,"Staff Canteen","Eateries","staff canteen"],
[10,"Police Chowki","Support Facilities","police"],
[11,"Hall Management Centre (HMC)","Support Facilities","hall management|\\bhmc\\b"],
[12,"State Bank of India & Post Office","Support Facilities","state bank|\\bsbi\\b|post office"],
[13,"Counselling Centre","Support Facilities","counsell?ing"],
[14,"B. C. Roy Hospital","Support Facilities","b\\.? ?c\\.? ?roy.*hospital"],
[15,"Tech Market","Support Facilities","tech(nology)? market"],
[16,"Technology Guest House","Guest Houses","technology guest"],
[17,"Visveswaraya Guest House","Guest Houses","visves"],
[18,"Museum","Recreation Facilities","museum"],
[19,"Tata Steel Sports Complex","Recreation Facilities","tata (steel )?sports"],
[20,"Jnan Ghosh Stadium","Recreation Facilities","ghosh stadium"],
[21,"Technology Gymkhana & Swimming Pool","Recreation Facilities","gymkhana|swimming pool"]
].map(([id,name,cat,re])=>({id,name,cat,re:new RegExp(re,"i")}));
