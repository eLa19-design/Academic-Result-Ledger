# 🎓 Academic Result Ledger – Student Result Management System

A modern, offline-first **Student Result Management System** designed to simplify academic record management. Built with HTML, CSS, and Vanilla JavaScript, this application allows schools and educational institutions to manage student profiles, subjects, marks, grades, and academic results — all stored locally in the browser.

🔗 **Live Demo:** https://ela19-design.github.io/Academic-Result-Ledger/

---

## ✨ Features

### 📊 Dashboard
- Overview of student academic records.
- Grade distribution summary.
- Recent activity tracking.
- Quick access to student results.

### 👨‍🎓 Student Management
- Add and manage student profiles.
- Store personal and academic information.
- Search students by name or ID.
- Filter student records.

### 📝 Result Management
- Add and update subject-wise marks.
- Automatically calculate total marks and percentages.
- Automatic grade calculation.
- Pass/Fail status evaluation.
- View individual student results.

### 📚 Subject Management
- Add and manage academic subjects.
- Assign subjects to specific classes.
- Configure full marks and pass marks.
- Maintain a subject directory.

### 🏫 Class Management
- Create and manage classes.
- Configure multiple sections.
- Assign class teachers.

### ⚙️ School Settings
- Customize school information.
- Set academic session.
- Add school address and principal information.
- Configure marksheet details.

### 💾 Data Management
- Offline data storage using Browser LocalStorage.
- Export all records as JSON.
- Import previously backed-up JSON data.
- Reset demo data.
- Clear all stored records.

---

## 🎯 Grading System

The application automatically calculates grades based on the following grading scale:

| Marks Range | Grade | Result |
|:---:|:---:|:---:|
| 80–100 | A+ | Pass |
| 70–79 | A | Pass |
| 60–69 | A- | Pass |
| 50–59 | B | Pass |
| 40–49 | C | Pass |
| 33–39 | D | Pass |
| 0–32 | F | Fail |

**Note:** A student must achieve at least 33 marks in every recorded subject to receive an overall Pass status.

---

## 🛠️ Technologies Used

- **HTML5** – Application structure.
- **CSS3** – Styling and responsive layout.
- **JavaScript (Vanilla JS)** – Application logic and functionality.
- **LocalStorage** – Offline data persistence.
- **JSON** – Data backup and restoration.
- **Git & GitHub** – Version control and deployment.
- **GitHub Pages** – Live website hosting.

---

## 🚀 Getting Started

You can run this project locally by following these steps.

**1. Clone the repository**

```bash
git clone https://github.com/eLa19-design/Academic-Result-Ledger.git
```

**2. Navigate to the project folder**

```bash
cd Academic-Result-Ledger
```

**3. Open the application**

Open `index.html` in your browser or use the VS Code Live Server extension.

No backend server or database installation is required.

---

## 💻 Application Preview

🔗 [Visit Academic Result Ledger](https://ela19-design.github.io/Academic-Result-Ledger/)

---

## 📂 Project Structure

```text
Academic-Result-Ledger/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## 🔒 Data Storage & Privacy

- All application records are stored locally in the browser using LocalStorage.
- No external database is required.
- Data remains available in the same browser on the same device.
- Clearing browser data may permanently remove saved records.
- Use the JSON export feature regularly to keep a backup.

**Important:** This project is intended for educational and demonstration purposes. It is not a cloud-based or multi-user school management platform.

---

## 🎓 Project Purpose

Academic Result Ledger was developed as a practical web development project to demonstrate how HTML, CSS, and JavaScript can be used to build a functional academic management application.

The project focuses on simplifying student record management, automating result calculations, and providing an organized way to maintain academic information.

---

## 👩‍💻 Developer

**Rodela**

Beginner Web Developer | Learning and Building with HTML, CSS & JavaScript.

- **GitHub:** https://github.com/eLa19-design
- **Live Project:** https://ela19-design.github.io/Academic-Result-Ledger/

---

⭐ If you find this project useful, consider giving it a star on GitHub!

**Made with ❤️ by Rodela**
