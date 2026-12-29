import type { CompetitionStudent } from './aiArtCompetitionWinners';

export interface EidAlBestSchool {
  school: string;
  emirate: string;
  submitted: number;
}

export const EID_AL_BEST_SCHOOLS: readonly EidAlBestSchool[] = [
  { school: "GEMS Legacy School", emirate: "Dubai", submitted: 24 },
  { school: "Amity Private School, Sharjah", emirate: "Sharjah", submitted: 19 },
  { school: "Dunes International School", emirate: "Abu Dhabi", submitted: 17 },
  { school: "The Indian International School, DSO", emirate: "Dubai", submitted: 16 },
  { school: "The Bloomington Academy", emirate: "Ajman", submitted: 11 },
] as const;

export interface EidAlNoEmailWinner {
  name: string;
  medal: string;
  certificateType: CompetitionStudent['certificateType'];
  emirate: string;
  grade?: string;
}

export const EID_AL_NO_EMAIL_WINNERS_BY_SCHOOL: Record<string, readonly EidAlNoEmailWinner[]> = {
  "Diyar Private Academy": [
    {
      name: "Manal Ahmad",
      medal: "National Trophy Winner",
      certificateType: "trophy",
      emirate: "Fujairah",
    },
  ],
  "The WellSpring Private School": [
    {
      name: "Binish Masood",
      medal: "Gold Medal Winner",
      certificateType: "gold-medal",
      emirate: "Ras al Khaimah",
    },
  ],
};

export const EID_AL_COMPETITION_GROUPS: Record<string, readonly CompetitionStudent[]> = {
  "trophy": [
    {
      "rank": 1,
      "name": "Nishat Mohammed",
      "email": "peerinfoo@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "trophy"
    },
    {
      "rank": 2,
      "name": "Rachel Coelho",
      "email": "ollyc@rediffmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 6",
      "certificateType": "trophy"
    },
    {
      "rank": 3,
      "name": "Sai Sahasra Balamurugan",
      "email": "balauae2024@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "trophy"
    },
    {
      "rank": 5,
      "name": "Manal Ahmad",
      "email": "",
      "school": "Diyar Private Academy",
      "grade": "",
      "certificateType": "trophy"
    }
  ],
  "gold": [
    {
      "rank": 1,
      "name": "Anannya Arumugam Neelavathy",
      "email": "info.six84@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 5",
      "certificateType": "gold-medal"
    },
    {
      "rank": 2,
      "name": "Jamie Alex Alvares",
      "email": "yolandapdsouza@outlook.com",
      "school": "Dubai Gem Private School",
      "grade": "Grade 7",
      "certificateType": "gold-medal"
    },
    {
      "rank": 3,
      "name": "Mannat Mehta",
      "email": "ashu278@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "gold-medal"
    },
    {
      "rank": 5,
      "name": "Binish Masood",
      "email": "",
      "school": "The WellSpring Private School",
      "grade": "",
      "certificateType": "gold-medal"
    }
  ],
  "silver": [
    {
      "rank": 1,
      "name": "Saanvi Dilip",
      "email": "parvadavardini.85@gmail.com",
      "school": "Dubai Gem Private School",
      "grade": "Grade 8",
      "certificateType": "silver-medal"
    },
    {
      "rank": 2,
      "name": "Charvikdev Thasma Ramkumar",
      "email": "ramstarfriends@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "silver-medal"
    },
    {
      "rank": 3,
      "name": "Utkarsh Srikumaran",
      "email": "drisvas@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "silver-medal"
    },
    {
      "rank": 4,
      "name": "Bethlehem William",
      "email": "sara.baby56@yahoo.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 10",
      "certificateType": "silver-medal"
    }
  ],
  "bronze": [
    {
      "rank": 1,
      "name": "Archisman Roy",
      "email": "subhasish0707@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "bronze-medal"
    },
    {
      "rank": 2,
      "name": "Devika Kannan Rameshan",
      "email": "psheelaramesh@hotmail.com",
      "school": "GEMS Our Own Indian School",
      "grade": "Grade 6",
      "certificateType": "bronze-medal"
    },
    {
      "rank": 3,
      "name": "Fathima Jansheer P",
      "email": "sherhanajansheer@gmail.com",
      "school": "Woodlem Park School",
      "grade": "Grade 4",
      "certificateType": "bronze-medal"
    },
    {
      "rank": 4,
      "name": "Haya Shanavas Khan",
      "email": "k.shanavas@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 12",
      "certificateType": "bronze-medal"
    },
    {
      "rank": 5,
      "name": "Vedhika Sam",
      "email": "sam.vaigasam@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Grade 1",
      "certificateType": "bronze-medal"
    }
  ],
  "participation": [
    {
      "rank": 1,
      "name": "Aadhya Gavini",
      "email": "venkatesh27gavini@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Aashita Phadtare",
      "email": "phadtare1093@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 7",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Aiza Maryam",
      "email": "sahdazubinsrz@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Amaan Khan Pathan",
      "email": "munir.banu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Ananya Savaran",
      "email": "amitpandey72@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Ashnoor Chadha",
      "email": "manpreetchadha11@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Diya M Rathesh",
      "email": "diyarathesh15@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Gautham Nidhin",
      "email": "meenar12@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Hishan Noufal",
      "email": "shainy.abdu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Ishana Lenin",
      "email": "radhika.t.babu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 11,
      "name": "Ishika Lenin",
      "email": "radhika.t.babu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 12,
      "name": "Johns Scaria",
      "email": "priya.scaria2012@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 13,
      "name": "Muhammad Fazim",
      "email": "fazil_rasheed14@yahoo.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 14,
      "name": "Myra Prashan Navdur",
      "email": "soniyab52@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 15,
      "name": "Pooja Shree Mathivanan",
      "email": "mathivananrangasamy@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 16,
      "name": "Sarveshwar Jagadeesan",
      "email": "victorjagan@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 17,
      "name": "Skandraj Singh Chauhan",
      "email": "chauhansingh964@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 18,
      "name": "Sreeparvathy Vikas",
      "email": "vikasmp1@hotmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 19,
      "name": "Aadhya Sinha",
      "email": "vkvineet.binu@gmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 20,
      "name": "Anabia Lari",
      "email": "asadlari@rediffmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 21,
      "name": "Maryam Sara Ben",
      "email": "jean.s.t@hotmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 22,
      "name": "Paari Tamilarasan",
      "email": "ktamilbtech@gmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 23,
      "name": "Ananya Vashishth",
      "email": "devpreet2223@gmail.com",
      "school": "Bright Riders School",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 24,
      "name": "Thanmayi Vishnu",
      "email": "nikhilavijayan93@gmail.com",
      "school": "Bright Riders School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 25,
      "name": "Eva Quadros",
      "email": "anitha.dorethy@gmail.com",
      "school": "Delhi Private School",
      "grade": "Grade 5",
      "certificateType": "participation"
    },
    {
      "rank": 26,
      "name": "Eilin Aysha",
      "email": "shahlariyaskvk@gmail.com",
      "school": "Dewvale School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 27,
      "name": "Aaditri Mishra",
      "email": "vidyanand001@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 28,
      "name": "Bhuvanyu Shinde Ramachandra Rao",
      "email": "ramachandra.rao.rr@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 29,
      "name": "Dhakshaya Arun",
      "email": "buvanbala@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 30,
      "name": "Dhruval Dhanesh",
      "email": "dhanesh.ame@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 31,
      "name": "Dishtii Sushil Jadhav",
      "email": "poojasamale13@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 32,
      "name": "Joshua Jebin",
      "email": "jebinjames87@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 33,
      "name": "Kaarunya Pillaipakkam",
      "email": "praveenxd@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 34,
      "name": "Kaavya Soni",
      "email": "puspendrasoni@yahoo.com",
      "school": "Dunes International School",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 35,
      "name": "Kartikey Vaishnav",
      "email": "hideepti12@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 36,
      "name": "Lavisha Dhingra",
      "email": "gavi_g8@yahoo.in",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 37,
      "name": "Maanya Singh",
      "email": "shivanichaudhary0216@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 38,
      "name": "Mayank Pawankumar Borale",
      "email": "pawankumarb000@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 39,
      "name": "Pavika",
      "email": "yogesh0558@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 40,
      "name": "Rithika Ramanatha Kini",
      "email": "akshatharamnath99@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 41,
      "name": "Vrinda Deepak",
      "email": "deepakprakash07@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 42,
      "name": "Yashwanth Bavireddy",
      "email": "bhavireddyyesubabu@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 43,
      "name": "Aaira Wasim Sana Khan",
      "email": "advsanahkhan@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 44,
      "name": "Aarav Upadhyay",
      "email": "jymishra1989@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 45,
      "name": "Aden Dom Gabriel",
      "email": "jesiyaa@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 46,
      "name": "Adhithi Vinoth",
      "email": "janani.v.janani@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 47,
      "name": "Aizaah Anjum",
      "email": "aafreen90.aaf@outlook.com",
      "school": "GEMS Legacy School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 48,
      "name": "Ameya Ligesh",
      "email": "ligeshmg@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 49,
      "name": "Diya Arun",
      "email": "arunskbhaskara@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 50,
      "name": "Elham Binth Farhan",
      "email": "labeeba108@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 51,
      "name": "Haiyael Jerin Machingal",
      "email": "evlinmariya85@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 52,
      "name": "Karthik Ram Kumar",
      "email": "sramkumar_78@yahoo.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 53,
      "name": "Krithivedha Thasma Ramkumar",
      "email": "ramstarfriends@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 54,
      "name": "Mihir Vaswani",
      "email": "sureshvaswani85@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "participation"
    },
    {
      "rank": 55,
      "name": "Naithan Thomas",
      "email": "tresatp20@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 56,
      "name": "Noya Hashik",
      "email": "sinijakm@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 57,
      "name": "Ravleen Kaur Rooprai",
      "email": "inderjeet.kaur9092@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 58,
      "name": "Raya Hashik",
      "email": "sinijakm@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 59,
      "name": "Riyan Amar",
      "email": "amarmg88@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 60,
      "name": "Shauryaa Kedar Kulkarni",
      "email": "snehalkulkarni092@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 61,
      "name": "Siddharth Karthik",
      "email": "kgeethacivil92@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 62,
      "name": "Simona Jonalyn Samuel Sanjeev",
      "email": "annasusanjoe@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 63,
      "name": "Vedika Girish",
      "email": "nimisha.agnihotri@icloud.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 64,
      "name": "Hansika Rajkumar",
      "email": "kgeethacivil92@gmail.com",
      "school": "GEMS Millennium School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 65,
      "name": "Estefania Rodriguez Sidorovich",
      "email": "osidorovich@gmail.com",
      "school": "Hartland International School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 66,
      "name": "Inaya Khalid",
      "email": "ammar.sheix@gmail.com",
      "school": "Safa Community School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 67,
      "name": "Eleanor Hilda Birve",
      "email": "godwin.birve@gmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 68,
      "name": "Saadhvik Rian Redla",
      "email": "gvrkalyanich@gmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 69,
      "name": "Julian Francisco Valdez Estigoy",
      "email": "grace_valdez12@yahoo.com",
      "school": "St. Mary's Catholic High School, Oud Metha",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 70,
      "name": "Daksha Aneesh",
      "email": "anee898@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 71,
      "name": "Medhasvi Jithin",
      "email": "gopikasumarajan@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 73,
      "name": "Jewel Mariam Shinto",
      "email": "shintoeipe@yahoo.co.in",
      "school": "Sunrise English Private School, Mussafah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 74,
      "name": "Anabia Tahir",
      "email": "trawp@hotmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 75,
      "name": "Eshaal Ejaz",
      "email": "masawaraejaz@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 76,
      "name": "Eslam Alfatih Yousif",
      "email": "rfeef11513@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 77,
      "name": "Ezzah Aqeel",
      "email": "aqeel.rajaa@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 78,
      "name": "Fathima Arwa",
      "email": "rizlanrazeen@yahoo.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 79,
      "name": "Hamza Mubashir",
      "email": "nuzhatnuzee@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 80,
      "name": "Ibrahim Farhan",
      "email": "mariumt9@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 81,
      "name": "Leandro Ante Boniface",
      "email": "boniface87@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 82,
      "name": "Mishary Ahmed Mohamed Aslam",
      "email": "misharyzaini2023@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 83,
      "name": "Skylar Mary Princeley",
      "email": "roger@princeley.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 84,
      "name": "Aayat Metkar",
      "email": "tabish.metkar@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 85,
      "name": "Devnarayan Abhilash",
      "email": "rathnavsrathna@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 86,
      "name": "Hannah Rose Albin",
      "email": "nancynelson18@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 87,
      "name": "Hriyan Venkatesh Vallinayagam",
      "email": "indumati_alwar@yahoo.co.in",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 88,
      "name": "Ishita A Pillai",
      "email": "anilarunima7@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 89,
      "name": "Riaan Dsouza",
      "email": "denzitacutinha@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 90,
      "name": "Saanvi Kumari",
      "email": "kksantosh22@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 91,
      "name": "Sandra Mary Salil",
      "email": "nanusalil@yahoo.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 92,
      "name": "Sashwat Pathiyara",
      "email": "casharmilap@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 93,
      "name": "Shresht Sujith Menon",
      "email": "ashamenon2006@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 94,
      "name": "Vaamika Sri Ananya Kumar",
      "email": "kundumchaitanya@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 95,
      "name": "Vihaan Robin Cheriyan",
      "email": "jojysara@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 96,
      "name": "Zaryan Essack",
      "email": "shanima.kabeer@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 97,
      "name": "Zuri Andrea Francine Adolfo",
      "email": "ronalin.adolfo@yahoo.com",
      "school": "Universal American School",
      "grade": "Grade 4",
      "certificateType": "participation"
    }
  ],
  "GEMS Legacy School Trophy": [
    {
      "rank": 1,
      "name": "Nishat Mohammed",
      "email": "peerinfoo@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "trophy"
    }
  ],
  "St. Mary's Catholic High School Trophy": [
    {
      "rank": 1,
      "name": "Rachel Coelho",
      "email": "ollyc@rediffmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 6",
      "certificateType": "trophy"
    }
  ],
  "The Bloomington Academy Silver Medal": [
    {
      "rank": 1,
      "name": "Bethlehem William",
      "email": "sara.baby56@yahoo.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 10",
      "certificateType": "silver-medal"
    }
  ],
  "The Indian International School, DSO Trophy": [
    {
      "rank": 1,
      "name": "Sai Sahasra Balamurugan",
      "email": "balauae2024@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "trophy"
    }
  ],
  "Amity Private School, Sharjah Gold Medal": [
    {
      "rank": 1,
      "name": "Anannya Arumugam Neelavathy",
      "email": "info.six84@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 5",
      "certificateType": "gold-medal"
    }
  ],
  "Dubai Gem Private School Gold Medal": [
    {
      "rank": 1,
      "name": "Jamie Alex Alvares",
      "email": "yolandapdsouza@outlook.com",
      "school": "Dubai Gem Private School",
      "grade": "Grade 7",
      "certificateType": "gold-medal"
    }
  ],
  "The Indian International School, DSO Gold Medal": [
    {
      "rank": 1,
      "name": "Mannat Mehta",
      "email": "ashu278@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "gold-medal"
    }
  ],
  "The Indian International School, DSO Bronze Medal": [
    {
      "rank": 1,
      "name": "Haya Shanavas Khan",
      "email": "k.shanavas@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 12",
      "certificateType": "bronze-medal"
    }
  ],
  "Dubai Gem Private School Silver Medal": [
    {
      "rank": 1,
      "name": "Saanvi Dilip",
      "email": "parvadavardini.85@gmail.com",
      "school": "Dubai Gem Private School",
      "grade": "Grade 8",
      "certificateType": "silver-medal"
    }
  ],
  "GEMS Legacy School Silver Medal": [
    {
      "rank": 1,
      "name": "Charvikdev Thasma Ramkumar",
      "email": "ramstarfriends@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "silver-medal"
    },
    {
      "rank": 2,
      "name": "Utkarsh Srikumaran",
      "email": "drisvas@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "silver-medal"
    }
  ],
  "Dunes International School Bronze Medal": [
    {
      "rank": 1,
      "name": "Archisman Roy",
      "email": "subhasish0707@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "bronze-medal"
    }
  ],
  "GEMS Our Own Indian School Bronze Medal": [
    {
      "rank": 1,
      "name": "Devika Kannan Rameshan",
      "email": "psheelaramesh@hotmail.com",
      "school": "GEMS Our Own Indian School",
      "grade": "Grade 6",
      "certificateType": "bronze-medal"
    }
  ],
  "Woodlem Park School Bronze Medal": [
    {
      "rank": 1,
      "name": "Fathima Jansheer P",
      "email": "sherhanajansheer@gmail.com",
      "school": "Woodlem Park School",
      "grade": "Grade 4",
      "certificateType": "bronze-medal"
    }
  ],
  "Amity Private School, Sharjah Participation": [
    {
      "rank": 1,
      "name": "Aadhya Gavini",
      "email": "venkatesh27gavini@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Aashita Phadtare",
      "email": "phadtare1093@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 7",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Aiza Maryam",
      "email": "sahdazubinsrz@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Amaan Khan Pathan",
      "email": "munir.banu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Ananya Savaran",
      "email": "amitpandey72@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Ashnoor Chadha",
      "email": "manpreetchadha11@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Diya M Rathesh",
      "email": "diyarathesh15@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Gautham Nidhin",
      "email": "meenar12@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Hishan Noufal",
      "email": "shainy.abdu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Ishana Lenin",
      "email": "radhika.t.babu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 11,
      "name": "Ishika Lenin",
      "email": "radhika.t.babu@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 12,
      "name": "Johns Scaria",
      "email": "priya.scaria2012@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 13,
      "name": "Muhammad Fazim",
      "email": "fazil_rasheed14@yahoo.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 14,
      "name": "Myra Prashan Navdur",
      "email": "soniyab52@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 15,
      "name": "Pooja Shree Mathivanan",
      "email": "mathivananrangasamy@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 16,
      "name": "Sarveshwar Jagadeesan",
      "email": "victorjagan@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 17,
      "name": "Skandraj Singh Chauhan",
      "email": "chauhansingh964@gmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 18,
      "name": "Sreeparvathy Vikas",
      "email": "vikasmp1@hotmail.com",
      "school": "Amity Private School, Sharjah",
      "grade": "Grade 1",
      "certificateType": "participation"
    }
  ],
  "Amity School Dubai Participation": [
    {
      "rank": 1,
      "name": "Aadhya Sinha",
      "email": "vkvineet.binu@gmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Anabia Lari",
      "email": "asadlari@rediffmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Maryam Sara Ben",
      "email": "jean.s.t@hotmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Paari Tamilarasan",
      "email": "ktamilbtech@gmail.com",
      "school": "Amity School Dubai",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "Bright Riders School Participation": [
    {
      "rank": 1,
      "name": "Ananya Vashishth",
      "email": "devpreet2223@gmail.com",
      "school": "Bright Riders School",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Thanmayi Vishnu",
      "email": "nikhilavijayan93@gmail.com",
      "school": "Bright Riders School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    }
  ],
  "Delhi Private School Participation": [
    {
      "rank": 1,
      "name": "Eva Quadros",
      "email": "anitha.dorethy@gmail.com",
      "school": "Delhi Private School",
      "grade": "Grade 5",
      "certificateType": "participation"
    }
  ],
  "Dewvale School Participation": [
    {
      "rank": 1,
      "name": "Eilin Aysha",
      "email": "shahlariyaskvk@gmail.com",
      "school": "Dewvale School",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "Dunes International School Participation": [
    {
      "rank": 1,
      "name": "Aaditri Mishra",
      "email": "vidyanand001@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Bhuvanyu Shinde Ramachandra Rao",
      "email": "ramachandra.rao.rr@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Dhakshaya Arun",
      "email": "buvanbala@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Dhruval Dhanesh",
      "email": "dhanesh.ame@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Dishtii Sushil Jadhav",
      "email": "poojasamale13@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Joshua Jebin",
      "email": "jebinjames87@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Kaarunya Pillaipakkam",
      "email": "praveenxd@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Kaavya Soni",
      "email": "puspendrasoni@yahoo.com",
      "school": "Dunes International School",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Kartikey Vaishnav",
      "email": "hideepti12@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Lavisha Dhingra",
      "email": "gavi_g8@yahoo.in",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 11,
      "name": "Maanya Singh",
      "email": "shivanichaudhary0216@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 12,
      "name": "Mayank Pawankumar Borale",
      "email": "pawankumarb000@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 13,
      "name": "Pavika",
      "email": "yogesh0558@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 14,
      "name": "Rithika Ramanatha Kini",
      "email": "akshatharamnath99@gmail.com",
      "school": "Dunes International School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 15,
      "name": "Vrinda Deepak",
      "email": "deepakprakash07@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 16,
      "name": "Yashwanth Bavireddy",
      "email": "bhavireddyyesubabu@gmail.com",
      "school": "Dunes International School",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "GEMS Legacy School Participation": [
    {
      "rank": 1,
      "name": "Aaira Wasim Sana Khan",
      "email": "advsanahkhan@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Aarav Upadhyay",
      "email": "jymishra1989@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Aden Dom Gabriel",
      "email": "jesiyaa@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Adhithi Vinoth",
      "email": "janani.v.janani@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Aizaah Anjum",
      "email": "aafreen90.aaf@outlook.com",
      "school": "GEMS Legacy School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Ameya Ligesh",
      "email": "ligeshmg@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Diya Arun",
      "email": "arunskbhaskara@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Elham Binth Farhan",
      "email": "labeeba108@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Haiyael Jerin Machingal",
      "email": "evlinmariya85@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Karthik Ram Kumar",
      "email": "sramkumar_78@yahoo.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 11,
      "name": "Krithivedha Thasma Ramkumar",
      "email": "ramstarfriends@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 12,
      "name": "Mihir Vaswani",
      "email": "sureshvaswani85@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 5",
      "certificateType": "participation"
    },
    {
      "rank": 13,
      "name": "Naithan Thomas",
      "email": "tresatp20@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 14,
      "name": "Noya Hashik",
      "email": "sinijakm@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 15,
      "name": "Ravleen Kaur Rooprai",
      "email": "inderjeet.kaur9092@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 16,
      "name": "Raya Hashik",
      "email": "sinijakm@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 17,
      "name": "Riyan Amar",
      "email": "amarmg88@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 18,
      "name": "Shauryaa Kedar Kulkarni",
      "email": "snehalkulkarni092@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 19,
      "name": "Siddharth Karthik",
      "email": "kgeethacivil92@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 20,
      "name": "Simona Jonalyn Samuel Sanjeev",
      "email": "annasusanjoe@gmail.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 21,
      "name": "Vedika Girish",
      "email": "nimisha.agnihotri@icloud.com",
      "school": "GEMS Legacy School",
      "grade": "Grade 1",
      "certificateType": "participation"
    }
  ],
  "GEMS Millennium School Participation": [
    {
      "rank": 1,
      "name": "Hansika Rajkumar",
      "email": "kgeethacivil92@gmail.com",
      "school": "GEMS Millennium School",
      "grade": "Grade 6",
      "certificateType": "participation"
    }
  ],
  "Hartland International School Participation": [
    {
      "rank": 1,
      "name": "Estefania Rodriguez Sidorovich",
      "email": "osidorovich@gmail.com",
      "school": "Hartland International School",
      "grade": "Grade 6",
      "certificateType": "participation"
    }
  ],
  "Safa Community School Participation": [
    {
      "rank": 1,
      "name": "Inaya Khalid",
      "email": "ammar.sheix@gmail.com",
      "school": "Safa Community School",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "St. Mary's Catholic High School Participation": [
    {
      "rank": 1,
      "name": "Eleanor Hilda Birve",
      "email": "godwin.birve@gmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 6",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Saadhvik Rian Redla",
      "email": "gvrkalyanich@gmail.com",
      "school": "St. Mary's Catholic High School",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "St. Mary's Catholic High School, Oud Metha Participation": [
    {
      "rank": 1,
      "name": "Julian Francisco Valdez Estigoy",
      "email": "grace_valdez12@yahoo.com",
      "school": "St. Mary's Catholic High School, Oud Metha",
      "grade": "Grade 1",
      "certificateType": "participation"
    }
  ],
  "Sunrise English Private School Participation": [
    {
      "rank": 1,
      "name": "Daksha Aneesh",
      "email": "anee898@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Medhasvi Jithin",
      "email": "gopikasumarajan@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Kindergarten",
      "certificateType": "participation"
    }
  ],
  "Sunrise English Private School Bronze Medal": [
    {
      "rank": 1,
      "name": "Vedhika Sam",
      "email": "sam.vaigasam@gmail.com",
      "school": "Sunrise English Private School",
      "grade": "Grade 1",
      "certificateType": "bronze-medal"
    }
  ],
  "Sunrise English Private School, Mussafah Participation": [
    {
      "rank": 1,
      "name": "Jewel Mariam Shinto",
      "email": "shintoeipe@yahoo.co.in",
      "school": "Sunrise English Private School, Mussafah",
      "grade": "Grade 1",
      "certificateType": "participation"
    }
  ],
  "The Bloomington Academy Participation": [
    {
      "rank": 1,
      "name": "Anabia Tahir",
      "email": "trawp@hotmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Eshaal Ejaz",
      "email": "masawaraejaz@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Eslam Alfatih Yousif",
      "email": "rfeef11513@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Ezzah Aqeel",
      "email": "aqeel.rajaa@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Fathima Arwa",
      "email": "rizlanrazeen@yahoo.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Hamza Mubashir",
      "email": "nuzhatnuzee@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Ibrahim Farhan",
      "email": "mariumt9@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 4",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Leandro Ante Boniface",
      "email": "boniface87@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Mishary Ahmed Mohamed Aslam",
      "email": "misharyzaini2023@gmail.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Skylar Mary Princeley",
      "email": "roger@princeley.com",
      "school": "The Bloomington Academy",
      "grade": "Grade 6",
      "certificateType": "participation"
    }
  ],
  "The Indian International School, DSO Participation": [
    {
      "rank": 1,
      "name": "Aayat Metkar",
      "email": "tabish.metkar@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 2,
      "name": "Devnarayan Abhilash",
      "email": "rathnavsrathna@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 3",
      "certificateType": "participation"
    },
    {
      "rank": 3,
      "name": "Hannah Rose Albin",
      "email": "nancynelson18@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 4,
      "name": "Hriyan Venkatesh Vallinayagam",
      "email": "indumati_alwar@yahoo.co.in",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 5,
      "name": "Ishita A Pillai",
      "email": "anilarunima7@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 6,
      "name": "Riaan Dsouza",
      "email": "denzitacutinha@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 7,
      "name": "Saanvi Kumari",
      "email": "kksantosh22@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 8,
      "name": "Sandra Mary Salil",
      "email": "nanusalil@yahoo.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    },
    {
      "rank": 9,
      "name": "Sashwat Pathiyara",
      "email": "casharmilap@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 10,
      "name": "Shresht Sujith Menon",
      "email": "ashamenon2006@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 11,
      "name": "Vaamika Sri Ananya Kumar",
      "email": "kundumchaitanya@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 1",
      "certificateType": "participation"
    },
    {
      "rank": 12,
      "name": "Vihaan Robin Cheriyan",
      "email": "jojysara@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Kindergarten",
      "certificateType": "participation"
    },
    {
      "rank": 13,
      "name": "Zaryan Essack",
      "email": "shanima.kabeer@gmail.com",
      "school": "The Indian International School, DSO",
      "grade": "Grade 2",
      "certificateType": "participation"
    }
  ],
  "Universal American School Participation": [
    {
      "rank": 1,
      "name": "Zuri Andrea Francine Adolfo",
      "email": "ronalin.adolfo@yahoo.com",
      "school": "Universal American School",
      "grade": "Grade 4",
      "certificateType": "participation"
    }
  ]
} as const;
