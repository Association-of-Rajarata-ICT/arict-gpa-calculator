// The visible FAQ and the FAQPage structured data both come from this list,
// so what search engines read always matches what students see.
export const FAQ = [
  {
    q: "How is GPA calculated at the Faculty of Applied Sciences, Rajarata University?",
    a: "GPA is the sum of (grade point × credits) divided by the sum of credits, truncated (not rounded) to two decimals. Grade points are A+ and A 4.0, A- 3.7, B+ 3.3, B 3.0, B- 2.7, C+ 2.3, C 2.0, C- 1.7, D+ 1.3, D 1.0 and E 0.0, as in the Faculty of Applied Sciences Student Handbook 2022/23.",
  },
  {
    q: "What GPA do I need to reach the next class?",
    a: "Pick your department, enter your grades, and open the next-class planner below your semesters. Choose BSc (3 years) or BSc Honours (4 years). It shows the average your remaining courses need for First Class (3.70), Second Upper (3.30), Second Lower (3.00) and Pass (2.00), suggests a grade for each remaining course, and lets you change any of them to see your projected final GPA. It uses the GPA cut-offs only; classes also need minimum grades in the handbook.",
  },
  {
    q: "Does a grade below C or an E still count?",
    a: "In the GPA, yes: every graded course counts, and an E counts as 0.0 (the handbook's own worked example includes one). But credit is earned only with a grade of C or better. A grade below C is a referred result: you may re-sit, and the best grade you can get on a re-sit is C. Degree and class rules count credits with C or better, so the calculator shows Credits earned separately from GPA credits.",
  },
  {
    q: "Why does my class say \"so far\"?",
    a: "Your class is only final once every course has a grade. Until then the calculator shows the class your GPA gives right now, with the first semester that is not completed, for example Year 3 Semester I.",
  },
  {
    q: "How many credits is a course worth?",
    a: "The second digit of the course code is its credit value. ICT 1407 is a 4-credit course and ICT 1201 is a 2-credit course. Foundation (FDN) courses and IDC 1202 Career Development carry zero credits and are not counted in the GPA.",
  },
  {
    q: "What GPA do I need for First Class or Second Class?",
    a: "The minimum GPA is 3.70 for First Class, 3.30 for Second Class (Upper), 3.00 for Second Class (Lower) and 2.00 for a Pass. Classes also need minimum grades and credits within set years, so check the student handbook for the full rules.",
  },
  {
    q: "Which departments and degrees does the calculator cover?",
    a: "All five departments of the Faculty of Applied Sciences: Biological Sciences, Chemical Sciences, Computing (Information Technology), Health Promotion and Physical Sciences. Courses load with their credits, and you can add your own or move a course to the other semester.",
  },
  {
    q: "Is my data sent anywhere? Do I need to sign in?",
    a: "No sign-in is needed. Your grades are saved only in your own browser and never sent to a server.",
  },
  {
    q: "What if I clear my browser data or change my phone?",
    a: "Download the PDF report before that. It carries a copy of your grades, so choosing Restore from PDF on gpa.arict.lk brings every grade back on any device. Only the file downloaded from the site works; a printed or re-saved copy has no data.",
  },
  {
    q: "How is the best 65 credits GPA for Honours calculated?",
    a: "For the Department of Computing Honours call (BSc Honours in IT, or Applied Sciences with Computer Science as the main subject), the Honours page takes every graded GPA course from Year 1 Semester I to Year 3 Semester I and picks the combination that gives the highest GPA at 65 credits; if no combination adds up to exactly 65, it uses the smallest total above 65. FDN courses and IDC 1202 are not counted. Within those credits, D+ and D grades count toward the limit of 8 credits (IT) or 6 credits (Applied Sciences), and no E grade is allowed. It is unofficial: the Department of Computing makes the selection.",
  },
  {
    q: "Is this an official calculator?",
    a: "No. It is an unofficial tool made by ARICT, the student association for Information and Communication Technology at Rajarata University. Your official results are on the EIS.",
  },
  {
    q: "Do you store my grades or EIS login credentials?",
    a: "No. We do not store your grades or EIS credentials on any server or database. Your grades are saved strictly on your own device in your browser's local storage. When you use the EIS import feature, your login credentials are used in-memory solely to retrieve your results from the university portal and log out immediately—they are never saved, logged, or stored anywhere.",
  },
];
