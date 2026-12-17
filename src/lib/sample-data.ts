// © Kalash Gite. All rights reserved.
// Fictional demo content for "Sample Institute of Technology (SIT)".

export type SampleDoc = { title: string; category: string; pages: string[] };

export const SAMPLE_DOCS: SampleDoc[] = [
  {
    title: "Academic Calendar 2025-26 (Notice)",
    category: "Notice",
    pages: [
      `NOTICE: ACADEMIC CALENDAR 2025-26 - SAMPLE INSTITUTE OF TECHNOLOGY

All students are hereby informed about the academic calendar for the academic year 2025-26.

Odd semester: Classes for the odd semester (Semester 1, 3, 5 and 7) commence on 4 August 2025. The semester runs until 29 November 2025.

First internal assessment (Mid-Term 1) will be held from 15 September to 20 September 2025. Second internal assessment (Mid-Term 2) will be held from 27 October to 1 November 2025.

Diwali vacation: The institute will remain closed from 18 October to 24 October 2025 for Diwali. Classes resume on 25 October 2025.`,
      `End semester examinations for the odd semester will be conducted from 8 December to 24 December 2025. Practical and viva examinations will be conducted from 1 December to 6 December 2025.

Even semester: Classes for the even semester (Semester 2, 4, 6 and 8) commence on 12 January 2026. Mid-term tests are scheduled in the second week of March 2026 and the last week of April 2026.

Last date for fee payment for the even semester is 5 January 2026. A late fine of Rs. 100 per day will be charged after the due date, up to a maximum of Rs. 2,000.

Annual Day and the technical fest "TechNova" will be held on 20-22 February 2026. Students interested in volunteering should register with the Student Council before 31 January 2026.

For any queries, contact the Academic Section, Room 105, Administrative Block, between 10:00 AM and 4:00 PM on working days.`,
    ],
  },
  {
    title: "B.Tech Computer Science - Semester 5 Syllabus",
    category: "Syllabus",
    pages: [
      `B.TECH COMPUTER SCIENCE & ENGINEERING - SEMESTER 5 SYLLABUS (2023 SCHEME)

Total credits: 22. Courses: Database Management Systems (CS501), Operating Systems (CS502), Computer Networks (CS503), Machine Learning (CS504), Professional Elective I (CS505), DBMS Lab (CS506), and Machine Learning Lab (CS507).

CS501 - DATABASE MANAGEMENT SYSTEMS (4 credits, 3 lecture hours + 1 tutorial per week)

Unit 1: Introduction to databases, data models, ER model, relational model, relational algebra and calculus.
Unit 2: SQL - DDL, DML, joins, subqueries, views, triggers, stored procedures and indexing.
Unit 3: Normalization - functional dependencies, 1NF, 2NF, 3NF, BCNF and multivalued dependencies.
Unit 4: Transaction management - ACID properties, serializability, concurrency control, locking protocols, and deadlock handling.
Unit 5: Recovery systems, NoSQL databases, introduction to MongoDB and distributed databases.

Textbook: Silberschatz, Korth and Sudarshan, Database System Concepts, McGraw Hill.`,
      `CS504 - MACHINE LEARNING (4 credits, 3 lecture hours + 1 tutorial per week)

Prerequisites: Linear algebra, probability and statistics, and Python programming.

Unit 1: Introduction to machine learning, types of learning (supervised, unsupervised, reinforcement), bias-variance tradeoff.
Unit 2: Regression - linear regression, logistic regression, regularization (L1, L2), and gradient descent.
Unit 3: Classification - decision trees, k-nearest neighbours, naive Bayes, support vector machines, and ensemble methods (random forest, boosting).
Unit 4: Unsupervised learning - k-means, hierarchical clustering, PCA, and anomaly detection.
Unit 5: Neural networks - perceptron, backpropagation, introduction to CNNs and an overview of transformers and large language models.

Textbook: Tom Mitchell, Machine Learning; Aurelien Geron, Hands-On Machine Learning with Scikit-Learn and TensorFlow.

Evaluation scheme: Internal assessment 40 marks (two mid-terms of 15 marks each and 10 marks for assignments), end semester examination 60 marks.`,
      `CS503 - COMPUTER NETWORKS (3 credits)

Unit 1: Network models - OSI and TCP/IP, physical layer and transmission media.
Unit 2: Data link layer - framing, error detection, flow control, MAC protocols, Ethernet and Wi-Fi.
Unit 3: Network layer - IPv4, IPv6, subnetting, routing algorithms (distance vector, link state), and OSPF and BGP.
Unit 4: Transport layer - UDP, TCP, congestion control.
Unit 5: Application layer - DNS, HTTP, SMTP, FTP and basics of network security.

CS502 - OPERATING SYSTEMS (3 credits)

Unit 1: OS overview, system calls, processes and threads. Unit 2: CPU scheduling and synchronization. Unit 3: Deadlocks. Unit 4: Memory management and virtual memory. Unit 5: File systems, I/O systems and disk scheduling.

Professional Elective I options: Cloud Computing, Data Mining, Cyber Security, or Internet of Things. Students must choose one elective by the end of the first week of the semester.`,
    ],
  },
  {
    title: "Examination Rules & Regulations (Notice)",
    category: "Notice",
    pages: [
      `NOTICE: EXAMINATION RULES AND REGULATIONS

Attendance eligibility: A student must have a minimum of 75% attendance in each course to be eligible to appear in the end semester examination. Students with attendance between 65% and 75% may apply for condonation with a valid medical certificate and a fee of Rs. 500 per course. Students below 65% will be detained and must repeat the course.

Admit cards: Admit cards are available on the student portal 7 days before the examination begins. Students must carry the admit card and the college ID card to the examination hall. Entry is not permitted after 30 minutes of the commencement of the examination.

Grading: The institute follows a 10-point CGPA system. Grades: O (10 points, 90% and above), A+ (9), A (8), B+ (7), B (6), C (5), P (4, pass - minimum 40%), and F (fail). A student must score at least 40% in the end semester examination and 40% overall to pass a course.`,
      `Use of unfair means: Mobile phones, smart watches and any electronic devices are strictly prohibited in the examination hall. Students found using unfair means will be reported to the Unfair Means Committee. Penalties range from cancellation of the paper to rustication for one academic year.

Revaluation and re-totalling: Students may apply for revaluation of the end semester answer scripts within 7 days of the declaration of results. The revaluation fee is Rs. 1,000 per course. Re-totalling costs Rs. 300 per course. Photocopy of answer script can be obtained for Rs. 500.

Backlog / supplementary exams: Supplementary examinations are held in the month of July every year. A student can have a maximum of 4 active backlogs to be promoted to the next year. Backlog examination fee is Rs. 800 per course.

Results are typically declared within 30 days of the last examination date on the student portal.`,
    ],
  },
  {
    title: "Admissions, Fees & Scholarships FAQ",
    category: "FAQ",
    pages: [
      `FREQUENTLY ASKED QUESTIONS - ADMISSIONS, FEES AND SCHOLARSHIPS

Q: What is the eligibility for B.Tech admission?
A: Candidates must have passed 10+2 with Physics, Mathematics and one of Chemistry, Computer Science or Biology with at least 50% marks (45% for reserved categories). Admission is based on the state engineering entrance exam (MHT-CET) or JEE Main score through the centralized admission process.

Q: What is the annual tuition fee for B.Tech?
A: The annual tuition fee is Rs. 1,25,000 for B.Tech programs. A one-time admission fee of Rs. 10,000 and a caution deposit of Rs. 15,000 (refundable) are charged in the first year. Fees can be paid online through the student portal, by demand draft, or in two instalments (before 15 July and before 5 January).

Q: What documents are required at the time of admission?
A: Original and photocopies of the 10th and 12th mark sheets, leaving certificate, entrance exam score card, domicile certificate, caste certificate and validity (if applicable), Aadhaar card, 6 passport-size photographs and migration certificate (for non-state board students).`,
      `Q: What scholarships are available?
A: The institute offers a Merit Scholarship of 25% tuition fee waiver for students with a CGPA of 9.0 or higher, and a 50% waiver for university rank holders. Government scholarships such as the Post Matric Scholarship, EBC fee concession and the Minority Scholarship are available through the Mahadbt portal. The last date to apply for the Merit Scholarship is 31 August every year.

Q: Is there an education loan facility?
A: Yes. The institute has tie-ups with State Bank of India and Bank of Baroda. Students should contact the Accounts Office with their admission letter and fee structure. The bonafide certificate is issued within 3 working days.

Q: How can I get a bonafide certificate or a transcript?
A: Apply through the student portal under "Certificates". A bonafide certificate takes 3 working days, and a transcript takes 10 working days. The fee for a transcript is Rs. 200 per copy.

Q: What is the refund policy if I withdraw admission?
A: If a student withdraws before the commencement of classes, the full fee except Rs. 5,000 as processing charges is refunded. After classes begin, only the caution deposit is refunded.`,
    ],
  },
  {
    title: "Campus Facilities FAQ - Hostel, Library, Placements",
    category: "FAQ",
    pages: [
      `FREQUENTLY ASKED QUESTIONS - CAMPUS FACILITIES

Q: What are the library timings?
A: The central library is open from 8:00 AM to 8:00 PM, Monday to Saturday. During examination periods, the reading room remains open until 11:00 PM. Students can borrow up to 4 books for 14 days. A late fine of Rs. 2 per day per book is charged. The library also provides access to IEEE, Springer and NPTEL digital resources via the college Wi-Fi.

Q: What are the hostel facilities and fees?
A: Separate hostels are available for boys and girls with Wi-Fi, a mess, a laundry facility and 24x7 security. The hostel fee is Rs. 70,000 per year, including mess charges. Hostel allotment is based on merit and distance from home. Applications must be submitted through the student portal before 20 July. Hostel gate closing time is 10:00 PM for all residents.

Q: Is there transport facility?
A: Yes, college buses operate on 12 routes covering the city and nearby towns. The annual bus fee is Rs. 18,000. Students must register at the Transport Office with a passport photograph.`,
      `Q: How does the placement cell work?
A: The Training and Placement Cell conducts pre-placement training from the 5th semester onwards, which includes aptitude, coding and communication skills. Eligibility for campus placements is a minimum CGPA of 6.0 and no active backlogs. Last year, 412 students were placed. The highest package was Rs. 32 LPA and the average package was Rs. 6.4 LPA. Top recruiters include TCS, Infosys, Capgemini, Accenture, Persistent Systems and Zensar.

Q: What clubs and activities can students join?
A: Students can join the Coding Club, Robotics Club, Cultural Committee, NSS, Entrepreneurship Cell, and the Sports Committee. Membership drives take place in the first two weeks of every odd semester.

Q: Whom do I contact for grievances or ragging complaints?
A: Students can report grievances to the Grievance Redressal Cell (grievance@sit-demo.edu) or call the anti-ragging helpline 1800-180-5522. All complaints are handled confidentially.

Q: What is the college dress code?
A: Students must wear the college ID card at all times on campus. Formal or smart casual attire is required; students should wear the college uniform on Mondays and during labs.`,
    ],
  },
];
