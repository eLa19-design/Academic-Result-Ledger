/* =========================================================
   Student Result Management System — Vanilla JavaScript
   Pure ES6+ · Zero Dependencies · LocalStorage Persistence
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "srms_data_v1";

  const VIEW_META = {
    dashboard: {
      title: "Dashboard",
      breadcrumb: "Overview of students, grades, and published results",
      ctaLabel: "Add Student",
      ctaAction: () => openAddStudentView(),
    },
    students: {
      title: "Students",
      breadcrumb: "Browse, search, filter, and manage student profiles",
      ctaLabel: "Add Student",
      ctaAction: () => openAddStudentView(),
    },
    "add-student": {
      title: "Add Student",
      breadcrumb: "Create or update complete student records",
      ctaLabel: "Back to Students",
      ctaAction: () => navigateTo("students"),
    },
    results: {
      title: "Manage Results",
      breadcrumb: "Record subject-wise marks with automatic grade calculation",
      ctaLabel: "View Reports",
      ctaAction: () => navigateTo("reports"),
    },
    subjects: {
      title: "Subjects",
      breadcrumb: "Manage curriculum subjects, codes, and pass thresholds",
      ctaLabel: "Manage Results",
      ctaAction: () => navigateTo("results"),
    },
    classes: {
      title: "Classes",
      breadcrumb: "Organize classes, sections, and class teachers",
      ctaLabel: "View Students",
      ctaAction: () => navigateTo("students"),
    },
    reports: {
      title: "Reports",
      breadcrumb: "Preview and print official academic marksheets",
      ctaLabel: "Print Result",
      ctaAction: () => handlePrintReport(),
    },
    settings: {
      title: "Settings",
      breadcrumb: "Configure school details, backups, and demo data",
      ctaLabel: "Export JSON",
      ctaAction: () => exportDataAsJson(),
    },
  };

  const GRADE_ORDER = [
    { grade: "A+", range: "80–100", cls: "grade-aplus" },
    { grade: "A", range: "70–79", cls: "grade-a" },
    { grade: "A-", range: "60–69", cls: "grade-aminus" },
    { grade: "B", range: "50–59", cls: "grade-b" },
    { grade: "C", range: "40–49", cls: "grade-c" },
    { grade: "D", range: "33–39", cls: "grade-d" },
    { grade: "F", range: "0–32", cls: "grade-f" },
  ];

  // Runtime state
  let state = loadState();
  let currentView = "dashboard";
  let confirmCallback = null;
  let lastSelectedResultStudentId = "";
  let lastSelectedReportStudentId = "";

  // =========================================================
  // Demo Data Factory
  // =========================================================

  function createDemoData() {
    const todayIso = new Date().toISOString().slice(0, 10);
    const now = Date.now();

    const classes = [
      { id: "cls-10", name: "Grade 10", sections: ["A", "B"], teacher: "Prof. Elena Rostova" },
      { id: "cls-9", name: "Grade 9", sections: ["A", "B"], teacher: "Mr. Arthur Bennett" },
      { id: "cls-8", name: "Grade 8", sections: ["A", "B"], teacher: "Ms. Priya Nair" },
      { id: "cls-7", name: "Grade 7", sections: ["A"], teacher: "Mr. David Kim" },
    ];

    const subjects = [
      { id: "sub-math", code: "MATH-101", name: "Mathematics", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-eng", code: "ENG-102", name: "English Literature", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-phy", code: "PHY-103", name: "Physics", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-chem", code: "CHM-104", name: "Chemistry", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-bio", code: "BIO-105", name: "Biology", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-hist", code: "HIS-106", name: "World History", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
      { id: "sub-cs", code: "CSC-107", name: "Computer Science", classScope: "All Classes", fullMarks: 100, passMarks: 33 },
    ];

    const students = [
      {
        id: "STU-2026-001",
        fullName: "Nadia Rahman",
        fatherName: "Tariq Rahman",
        motherName: "Salma Rahman",
        className: "Grade 10",
        section: "A",
        rollNumber: 1,
        dob: "2010-03-14",
        gender: "Female",
        phone: "+1 555-0112",
        email: "nadia.rahman@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 12,
      },
      {
        id: "STU-2026-002",
        fullName: "Ethan Brooks",
        fatherName: "Samuel Brooks",
        motherName: "Claire Brooks",
        className: "Grade 10",
        section: "A",
        rollNumber: 2,
        dob: "2010-07-22",
        gender: "Male",
        phone: "+1 555-0119",
        email: "ethan.brooks@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 11,
      },
      {
        id: "STU-2026-003",
        fullName: "Hannah Lin",
        fatherName: "Marcus Lin",
        motherName: "Grace Lin",
        className: "Grade 10",
        section: "B",
        rollNumber: 1,
        dob: "2010-01-09",
        gender: "Female",
        phone: "+1 555-0124",
        email: "hannah.lin@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 10,
      },
      {
        id: "STU-2026-004",
        fullName: "Omar Farooq",
        fatherName: "Kamran Farooq",
        motherName: "Ayesha Farooq",
        className: "Grade 9",
        section: "A",
        rollNumber: 1,
        dob: "2011-05-18",
        gender: "Male",
        phone: "+1 555-0131",
        email: "omar.farooq@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 9,
      },
      {
        id: "STU-2026-005",
        fullName: "Sofia Alvarez",
        fatherName: "Diego Alvarez",
        motherName: "Lucia Alvarez",
        className: "Grade 9",
        section: "A",
        rollNumber: 2,
        dob: "2011-11-02",
        gender: "Female",
        phone: "+1 555-0138",
        email: "sofia.alvarez@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 8,
      },
      {
        id: "STU-2026-006",
        fullName: "Liam O'Connor",
        fatherName: "Patrick O'Connor",
        motherName: "Nora O'Connor",
        className: "Grade 9",
        section: "B",
        rollNumber: 1,
        dob: "2011-08-29",
        gender: "Male",
        phone: "+1 555-0143",
        email: "liam.oconnor@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 7,
      },
      {
        id: "STU-2026-007",
        fullName: "Amara Patel",
        fatherName: "Rajesh Patel",
        motherName: "Meera Patel",
        className: "Grade 8",
        section: "A",
        rollNumber: 1,
        dob: "2012-02-17",
        gender: "Female",
        phone: "+1 555-0149",
        email: "amara.patel@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 6,
      },
      {
        id: "STU-2026-008",
        fullName: "Daniel Carter",
        fatherName: "Robert Carter",
        motherName: "Linda Carter",
        className: "Grade 8",
        section: "B",
        rollNumber: 2,
        dob: "2012-09-04",
        gender: "Male",
        phone: "+1 555-0155",
        email: "daniel.carter@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 5,
      },
      {
        id: "STU-2026-009",
        fullName: "Zara Ahmed",
        fatherName: "Bilal Ahmed",
        motherName: "Hina Ahmed",
        className: "Grade 8",
        section: "A",
        rollNumber: 3,
        dob: "2012-06-11",
        gender: "Female",
        phone: "+1 555-0162",
        email: "zara.ahmed@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 4,
      },
      {
        id: "STU-2026-010",
        fullName: "Noah Takahashi",
        fatherName: "Kenji Takahashi",
        motherName: "Yuki Takahashi",
        className: "Grade 7",
        section: "A",
        rollNumber: 1,
        dob: "2013-04-25",
        gender: "Male",
        phone: "+1 555-0168",
        email: "noah.takahashi@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 3,
      },
      {
        id: "STU-2026-011",
        fullName: "Chloe Mensah",
        fatherName: "Kwame Mensah",
        motherName: "Abena Mensah",
        className: "Grade 7",
        section: "A",
        rollNumber: 2,
        dob: "2013-12-08",
        gender: "Female",
        phone: "+1 555-0174",
        email: "chloe.mensah@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 2,
      },
      {
        id: "STU-2026-012",
        fullName: "Lucas Meyer",
        fatherName: "Thomas Meyer",
        motherName: "Anna Meyer",
        className: "Grade 10",
        section: "B",
        rollNumber: 2,
        dob: "2010-10-19",
        gender: "Male",
        phone: "+1 555-0181",
        email: "lucas.meyer@sunbeam.edu",
        createdAt: now - 1000 * 60 * 60 * 24 * 1,
      },
    ];

    const results = {
      "STU-2026-001": {
        marks: { "sub-math": 92, "sub-eng": 88, "sub-phy": 85, "sub-chem": 90, "sub-bio": 87, "sub-hist": 84, "sub-cs": 95 },
        updatedAt: now - 1000 * 60 * 35,
      },
      "STU-2026-002": {
        marks: { "sub-math": 74, "sub-eng": 78, "sub-phy": 71, "sub-chem": 76, "sub-bio": 73, "sub-hist": 75, "sub-cs": 81 },
        updatedAt: now - 1000 * 60 * 90,
      },
      "STU-2026-003": {
        marks: { "sub-math": 86, "sub-eng": 82, "sub-phy": 89, "sub-chem": 84, "sub-bio": 80, "sub-hist": 88, "sub-cs": 91 },
        updatedAt: now - 1000 * 60 * 140,
      },
      "STU-2026-004": {
        marks: { "sub-math": 68, "sub-eng": 65, "sub-phy": 62, "sub-chem": 67, "sub-bio": 64, "sub-hist": 70, "sub-cs": 66 },
        updatedAt: now - 1000 * 60 * 240,
      },
      "STU-2026-005": {
        marks: { "sub-math": 55, "sub-eng": 58, "sub-phy": 51, "sub-chem": 54, "sub-bio": 59, "sub-hist": 52, "sub-cs": 56 },
        updatedAt: now - 1000 * 60 * 320,
      },
      "STU-2026-006": {
        // Demonstrates strict rule: high average (65.6%) yet fails Physics -> Overall Fail (F)
        marks: { "sub-math": 78, "sub-eng": 72, "sub-phy": 28, "sub-chem": 69, "sub-bio": 71, "sub-hist": 66, "sub-cs": 75 },
        updatedAt: now - 1000 * 60 * 410,
      },
      "STU-2026-007": {
        marks: { "sub-math": 46, "sub-eng": 49, "sub-phy": 42, "sub-chem": 45, "sub-bio": 44, "sub-hist": 48, "sub-cs": 43 },
        updatedAt: now - 1000 * 60 * 520,
      },
      "STU-2026-008": {
        marks: { "sub-math": 35, "sub-eng": 38, "sub-phy": 34, "sub-chem": 36, "sub-bio": 39, "sub-hist": 37, "sub-cs": 35 },
        updatedAt: now - 1000 * 60 * 650,
      },
      "STU-2026-009": {
        marks: { "sub-math": 24, "sub-eng": 40, "sub-phy": 29, "sub-chem": 31, "sub-bio": 38, "sub-hist": 35, "sub-cs": 30 },
        updatedAt: now - 1000 * 60 * 800,
      },
      "STU-2026-010": {
        marks: { "sub-math": 77, "sub-eng": 73, "sub-phy": 75, "sub-chem": 72, "sub-bio": 76, "sub-hist": 74, "sub-cs": 79 },
        updatedAt: now - 1000 * 60 * 960,
      },
      // STU-2026-011 and STU-2026-012 intentionally have no results yet
    };

    const settings = {
      schoolName: "Sunbeam Academy",
      motto: "Excellence in Learning and Character",
      address: "420 Maple Avenue, Brookside District",
      session: "2026",
      publicationDate: todayIso,
      principal: "Dr. Margaret Holloway",
    };

    const activity = [
      { text: "Published term marks for Nadia Rahman (STU-2026-001) — Grade A+.", timestamp: now - 1000 * 60 * 35 },
      { text: "Updated marks for Ethan Brooks (STU-2026-002) — Grade A.", timestamp: now - 1000 * 60 * 90 },
      { text: "Recorded result for Hannah Lin (STU-2026-003) — Grade A+.", timestamp: now - 1000 * 60 * 140 },
      { text: "Added new student Lucas Meyer (STU-2026-012) to Grade 10.", timestamp: now - 1000 * 60 * 60 * 24 },
      { text: "Loaded sample school records for Session 2026.", timestamp: now - 1000 * 60 * 60 * 36 },
    ];

    return { classes, subjects, students, results, settings, activity };
  }

  function createEmptyData() {
    return {
      classes: [],
      subjects: [],
      students: [],
      results: {},
      settings: {
        schoolName: "Sunbeam Academy",
        motto: "Excellence in Learning and Character",
        address: "",
        session: String(new Date().getFullYear()),
        publicationDate: new Date().toISOString().slice(0, 10),
        principal: "",
      },
      activity: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const demo = createDemoData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
        return demo;
      }
      const parsed = JSON.parse(raw);
      if (isValidDataShape(parsed)) {
        return parsed;
      }
    } catch (err) {
      console.error("Failed to read LocalStorage, initializing demo data:", err);
    }
    const demo = createDemoData();
    saveStateData(demo);
    return demo;
  }

  function isValidDataShape(data) {
    return (
      data &&
      typeof data === "object" &&
      Array.isArray(data.classes) &&
      Array.isArray(data.subjects) &&
      Array.isArray(data.students) &&
      data.results &&
      typeof data.results === "object" &&
      !Array.isArray(data.results) &&
      data.settings &&
      typeof data.settings === "object"
    );
  }

  function saveStateData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      showToast("Could not save data. LocalStorage may be full or restricted.", "error");
    }
  }

  function persist() {
    saveStateData(state);
  }

  function logActivity(text) {
    if (!Array.isArray(state.activity)) state.activity = [];
    state.activity.unshift({ text, timestamp: Date.now() });
    if (state.activity.length > 25) {
      state.activity = state.activity.slice(0, 25);
    }
    persist();
  }

  // =========================================================
  // Utilities & Grading Engine
  // =========================================================

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getGradeFromPercentage(pct) {
    const rounded = Math.round(pct * 100) / 100;
    if (rounded >= 80) return "A+";
    if (rounded >= 70) return "A";
    if (rounded >= 60) return "A-";
    if (rounded >= 50) return "B";
    if (rounded >= 40) return "C";
    if (rounded >= 33) return "D";
    return "F";
  }

  function calculateStudentResult(studentId) {
    const record = state.results[studentId];
    if (!record || !record.marks) return null;

    const subjectMap = new Map(state.subjects.map((s) => [s.id, s]));
    const entries = [];
    let totalObtained = 0;
    let totalFull = 0;
    let anyFailed = false;

    for (const [subjectId, rawMark] of Object.entries(record.marks)) {
      const subject = subjectMap.get(subjectId);
      if (!subject) continue;
      const obtained = Number(rawMark);
      if (Number.isNaN(obtained)) continue;

      const fullMarks = Number(subject.fullMarks) || 100;
      const passMarks = Number(subject.passMarks) || 33;
      const subjectPct = (obtained / fullMarks) * 100;
      const passed = obtained >= passMarks;
      if (!passed) anyFailed = true;

      totalObtained += obtained;
      totalFull += fullMarks;

      entries.push({
        subjectId: subject.id,
        code: subject.code,
        name: subject.name,
        fullMarks,
        passMarks,
        obtained,
        percentage: subjectPct,
        grade: passed ? getGradeFromPercentage(subjectPct) : "F",
        status: passed ? "Pass" : "Fail",
      });
    }

    if (entries.length === 0) return null;

    entries.sort((a, b) => a.code.localeCompare(b.code));
    const percentage = totalFull > 0 ? (totalObtained / totalFull) * 100 : 0;
    const status = anyFailed ? "Fail" : "Pass";
    const grade = anyFailed ? "F" : getGradeFromPercentage(percentage);

    return {
      studentId,
      entries,
      totalObtained,
      totalFull,
      percentage,
      grade,
      status,
      updatedAt: record.updatedAt || Date.now(),
      failedSubjectsCount: entries.filter((e) => e.status === "Fail").length,
    };
  }

  function formatRelativeTime(timestamp) {
    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 30) return `${diffDays}d ago`;
    return formatDate(new Date(timestamp).toISOString().slice(0, 10));
  }

  function formatDate(isoDate) {
    if (!isoDate) return "—";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(dt.getTime())) return isoDate;
    return dt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getSubjectsForStudent(student) {
    if (!student) return state.subjects.slice();
    return state.subjects.filter(
      (s) => !s.classScope || s.classScope === "All Classes" || s.classScope === student.className
    );
  }

  function getAllSectionsForClass(className) {
    if (!className) {
      const set = new Set();
      state.classes.forEach((c) => c.sections.forEach((sec) => set.add(sec)));
      state.students.forEach((st) => st.section && set.add(st.section));
      return Array.from(set).sort();
    }
    const cls = state.classes.find((c) => c.name === className);
    const set = new Set(cls ? cls.sections : []);
    state.students.filter((st) => st.className === className).forEach((st) => st.section && set.add(st.section));
    return Array.from(set).sort();
  }

  function generateNextStudentId() {
    const year = new Date().getFullYear();
    const prefix = `STU-${year}-`;
    let maxNum = 0;
    state.students.forEach((s) => {
      if (s.id.startsWith(prefix)) {
        const n = parseInt(s.id.slice(prefix.length), 10);
        if (!Number.isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
  }

  // =========================================================
  // Toast & Confirmation Modal
  // =========================================================

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");

    const textEl = document.createElement("span");
    textEl.className = "toast-message";
    textEl.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = "&times;";

    const dismiss = () => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => toast.remove(), 180);
    };

    closeBtn.addEventListener("click", dismiss);
    toast.appendChild(textEl);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.isConnected) dismiss();
    }, 3600);
  }

  function openConfirmModal({ title, message, confirmLabel = "Delete", isDanger = true, onConfirm }) {
    const modal = document.getElementById("confirmModal");
    document.getElementById("confirmModalTitle").textContent = title;
    document.getElementById("confirmModalMessage").textContent = message;
    const acceptBtn = document.getElementById("confirmAcceptBtn");
    acceptBtn.textContent = confirmLabel;
    acceptBtn.className = isDanger ? "btn btn-danger" : "btn btn-primary";
    confirmCallback = onConfirm;
    modal.classList.remove("hidden");
    acceptBtn.focus();
  }

  function closeConfirmModal() {
    document.getElementById("confirmModal").classList.add("hidden");
    confirmCallback = null;
  }

  // =========================================================
  // Navigation & Responsive Sidebar
  // =========================================================

  function openSidebarMobile() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
    document.getElementById("menuToggleBtn").setAttribute("aria-expanded", "true");
  }

  function closeSidebarMobile() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
    document.getElementById("menuToggleBtn").setAttribute("aria-expanded", "false");
  }

  function navigateTo(viewName) {
    if (!VIEW_META[viewName]) return;
    currentView = viewName;

    // Update sidebar active state
    document.querySelectorAll("#sidebarNav .nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    // Update active view panel
    document.querySelectorAll(".view").forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.viewPanel === viewName);
    });

    // Update topbar
    const meta = VIEW_META[viewName];
    document.getElementById("pageTitle").textContent =
      viewName === "add-student" && document.getElementById("editingStudentOriginalId").value
        ? "Edit Student"
        : meta.title;
    document.getElementById("pageBreadcrumb").textContent = meta.breadcrumb;
    const ctaBtn = document.getElementById("topbarPrimaryBtn");
    ctaBtn.textContent = meta.ctaLabel;

    closeSidebarMobile();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderCurrentView() {
    syncSchoolBrand();
    switch (currentView) {
      case "dashboard":
        renderDashboard();
        break;
      case "students":
        populateStudentFilters();
        renderStudentsTable();
        break;
      case "add-student":
        populateStudentFormDropdowns();
        break;
      case "results":
        populateResultsSelectors();
        renderResultEditor();
        renderAllResultsTable();
        break;
      case "subjects":
        populateSubjectClassDropdown();
        renderSubjectsTable();
        break;
      case "classes":
        renderClassesTable();
        break;
      case "reports":
        populateReportSelectors();
        renderMarksheet();
        break;
      case "settings":
        renderSettingsView();
        break;
    }
  }

  function syncSchoolBrand() {
    const name = state.settings.schoolName || "Sunbeam Academy";
    const session = state.settings.session || String(new Date().getFullYear());
    document.getElementById("sidebarSchoolShort").textContent = name;
    document.getElementById("sidebarSessionLabel").textContent = `Session ${session}`;
  }

  // =========================================================
  // 1. Dashboard View
  // =========================================================

  function renderDashboard() {
    const totalStudents = state.students.length;
    const totalClasses = state.classes.length;
    const totalSubjects = state.subjects.length;

    const evaluated = [];
    state.students.forEach((st) => {
      const calc = calculateStudentResult(st.id);
      if (calc) evaluated.push({ student: st, result: calc });
    });

    const passedCount = evaluated.filter((x) => x.result.status === "Pass").length;
    const failedCount = evaluated.filter((x) => x.result.status === "Fail").length;
    const avgPct =
      evaluated.length > 0
        ? evaluated.reduce((acc, x) => acc + x.result.percentage, 0) / evaluated.length
        : 0;
    const passRate = evaluated.length > 0 ? (passedCount / evaluated.length) * 100 : 0;

    // 6 Overview Cards
    const statsHtml = [
      {
        label: "Total Students",
        value: String(totalStudents),
        note: `${evaluated.length} with published marks`,
        iconClass: "",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      },
      {
        label: "Total Classes",
        value: String(totalClasses),
        note: "Active grade levels",
        iconClass: "",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
      },
      {
        label: "Total Subjects",
        value: String(totalSubjects),
        note: "Tracked in curriculum",
        iconClass: "",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
      },
      {
        label: "Average Results",
        value: evaluated.length > 0 ? `${avgPct.toFixed(1)}%` : "—",
        note: evaluated.length > 0 ? `Grade ${getGradeFromPercentage(avgPct)} overall mean` : "No marks recorded yet",
        iconClass: "",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
      },
      {
        label: "Passed Students",
        value: String(passedCount),
        note: evaluated.length > 0 ? `${passRate.toFixed(0)}% pass rate` : "Waiting for results",
        iconClass: "pass",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      },
      {
        label: "Failed Students",
        value: String(failedCount),
        note: failedCount === 1 ? "Needs improvement in 1+ subject" : "Failed one or more subjects",
        iconClass: "fail",
        svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      },
    ]
      .map(
        (card) => `
      <div class="stat-card">
        <div class="stat-top">
          <span class="stat-label">${escapeHtml(card.label)}</span>
          <span class="stat-icon ${card.iconClass}" aria-hidden="true">${card.svg}</span>
        </div>
        <div class="stat-value">${escapeHtml(card.value)}</div>
        <div class="stat-note">${escapeHtml(card.note)}</div>
      </div>`
      )
      .join("");

    document.getElementById("dashboardStats").innerHTML = statsHtml;

    // Grade Distribution Chart
    document.getElementById("evaluatedCountMeta").textContent = `${evaluated.length} evaluated`;
    const counts = Object.fromEntries(GRADE_ORDER.map((g) => [g.grade, 0]));
    evaluated.forEach(({ result }) => {
      if (counts[result.grade] !== undefined) counts[result.grade] += 1;
    });
    const maxCount = Math.max(1, ...Object.values(counts));

    const chartHtml = GRADE_ORDER.map((g) => {
      const count = counts[g.grade];
      const share = evaluated.length > 0 ? Math.round((count / evaluated.length) * 100) : 0;
      const scaleX = evaluated.length > 0 ? count / maxCount : 0;
      return `
        <div class="grade-bar-row">
          <div class="grade-bar-label">
            <span class="grade-bar-name">${escapeHtml(g.grade)}</span>
            <span class="grade-bar-range">${escapeHtml(g.range)}</span>
          </div>
          <div class="grade-bar-track" aria-label="Grade ${escapeHtml(g.grade)}: ${count} students">
            <div class="grade-bar-fill ${g.cls}" style="transform: scaleX(${scaleX.toFixed(4)})"></div>
          </div>
          <div class="grade-bar-value"><strong>${count}</strong> · ${share}%</div>
        </div>`;
    }).join("");
    document.getElementById("gradeDistributionChart").innerHTML = chartHtml;

    // Recent Activity
    const activityList = document.getElementById("recentActivityList");
    const items = (state.activity || []).slice(0, 6);
    if (items.length === 0) {
      activityList.innerHTML = `<li class="activity-item"><span class="activity-meta">No recent activity yet.</span></li>`;
    } else {
      activityList.innerHTML = items
        .map(
          (item) => `
          <li class="activity-item">
            <span class="activity-text">${escapeHtml(item.text)}</span>
            <span class="activity-meta">${escapeHtml(formatRelativeTime(item.timestamp))}</span>
          </li>`
        )
        .join("");
    }

    // Recent Results Table
    const wrap = document.getElementById("recentResultsWrap");
    if (evaluated.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No results published yet",
        desc: "Add subject marks for your students to see calculated totals, grades, and pass/fail summaries here.",
        ctaLabel: "Manage Results",
        ctaId: "emptyDashResultsBtn",
      });
      const btn = document.getElementById("emptyDashResultsBtn");
      if (btn) btn.addEventListener("click", () => navigateTo("results"));
      return;
    }

    const recent = evaluated
      .slice()
      .sort((a, b) => b.result.updatedAt - a.result.updatedAt)
      .slice(0, 6);

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Class</th>
            <th class="col-num">Total Marks</th>
            <th class="col-num">Percentage</th>
            <th class="col-num">Grade</th>
            <th>Status</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${recent
            .map(
              ({ student, result }) => `
            <tr>
              <td><span class="mono-id">${escapeHtml(student.id)}</span></td>
              <td>
                <span class="cell-primary">${escapeHtml(student.fullName)}</span>
                <span class="cell-secondary">Roll ${escapeHtml(student.rollNumber)} · Sec ${escapeHtml(student.section)}</span>
              </td>
              <td>${escapeHtml(student.className)}</td>
              <td class="col-num">${result.totalObtained} / ${result.totalFull}</td>
              <td class="col-num">${result.percentage.toFixed(1)}%</td>
              <td class="col-num"><strong>${escapeHtml(result.grade)}</strong></td>
              <td><span class="${result.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${result.status === "Pass" ? "Passed" : "Failed"}</span></td>
              <td class="col-actions">
                <div class="row-actions">
                  <button type="button" class="row-action-btn" data-action="view-report" data-id="${escapeHtml(student.id)}">Report</button>
                  <button type="button" class="row-action-btn" data-action="edit-result" data-id="${escapeHtml(student.id)}">Edit</button>
                </div>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    bindResultTableRowActions(wrap);
  }

  // =========================================================
  // 2. Students View
  // =========================================================

  function populateStudentFilters() {
    const classFilter = document.getElementById("studentClassFilter");
    const sectionFilter = document.getElementById("studentSectionFilter");
    const selectedClass = classFilter.value;
    const selectedSection = sectionFilter.value;

    const classNames = Array.from(
      new Set([...state.classes.map((c) => c.name), ...state.students.map((s) => s.className)])
    ).sort();

    classFilter.innerHTML =
      `<option value="">All Classes</option>` +
      classNames.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    if (classNames.includes(selectedClass)) classFilter.value = selectedClass;

    const sections = getAllSectionsForClass(classFilter.value);
    sectionFilter.innerHTML =
      `<option value="">All Sections</option>` +
      sections.map((sec) => `<option value="${escapeHtml(sec)}">Section ${escapeHtml(sec)}</option>`).join("");
    if (sections.includes(selectedSection)) sectionFilter.value = selectedSection;
  }

  function renderStudentsTable() {
    const query = document.getElementById("studentSearchInput").value.trim().toLowerCase();
    const classVal = document.getElementById("studentClassFilter").value;
    const sectionVal = document.getElementById("studentSectionFilter").value;

    const filtered = state.students.filter((st) => {
      const matchesQuery =
        !query ||
        st.fullName.toLowerCase().includes(query) ||
        st.id.toLowerCase().includes(query);
      const matchesClass = !classVal || st.className === classVal;
      const matchesSection = !sectionVal || st.section === sectionVal;
      return matchesQuery && matchesClass && matchesSection;
    });

    filtered.sort((a, b) => a.className.localeCompare(b.className) || a.section.localeCompare(b.section) || Number(a.rollNumber) - Number(b.rollNumber));

    document.getElementById("studentsCountMeta").textContent =
      `Showing ${filtered.length} of ${state.students.length} ${state.students.length === 1 ? "student" : "students"}`;

    const wrap = document.getElementById("studentsTableWrap");

    if (state.students.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No students added yet",
        desc: "Add your first student profile to begin managing records, subject marks, and printable reports.",
        ctaLabel: "Add First Student",
        ctaId: "emptyAddStudentBtn",
      });
      const btn = document.getElementById("emptyAddStudentBtn");
      if (btn) btn.addEventListener("click", () => openAddStudentView());
      return;
    }

    if (filtered.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No matching students",
        desc: "Try adjusting your search query or clearing the class and section filters.",
        ctaLabel: "Clear Filters",
        ctaId: "emptyClearFiltersBtn",
      });
      const btn = document.getElementById("emptyClearFiltersBtn");
      if (btn) btn.addEventListener("click", resetStudentFilters);
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Full Name</th>
            <th>Class &amp; Section</th>
            <th class="col-num">Roll</th>
            <th>Contact</th>
            <th>Result</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((st) => {
              const res = calculateStudentResult(st.id);
              const resultHtml = res
                ? `<span class="${res.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${res.grade} · ${res.status === "Pass" ? "Passed" : "Failed"}</span>`
                : `<span class="status-pending-text">Pending</span>`;
              return `
                <tr>
                  <td><span class="mono-id">${escapeHtml(st.id)}</span></td>
                  <td>
                    <span class="cell-primary">${escapeHtml(st.fullName)}</span>
                    <span class="cell-secondary">${escapeHtml(st.gender)} · ${escapeHtml(st.fatherName)}</span>
                  </td>
                  <td>${escapeHtml(st.className)} · Sec ${escapeHtml(st.section)}</td>
                  <td class="col-num">${escapeHtml(st.rollNumber)}</td>
                  <td>
                    <span class="cell-primary">${escapeHtml(st.phone)}</span>
                    <span class="cell-secondary">${escapeHtml(st.email)}</span>
                  </td>
                  <td>${resultHtml}</td>
                  <td class="col-actions">
                    <div class="row-actions">
                      <button type="button" class="row-action-btn" data-st-action="profile" data-id="${escapeHtml(st.id)}">Profile</button>
                      <button type="button" class="row-action-btn" data-st-action="marks" data-id="${escapeHtml(st.id)}">Marks</button>
                      <button type="button" class="row-action-btn" data-st-action="edit" data-id="${escapeHtml(st.id)}">Edit</button>
                      <button type="button" class="row-action-btn danger" data-st-action="delete" data-id="${escapeHtml(st.id)}">Delete</button>
                    </div>
                  </td>
                </tr>`;
            })
            .join("")}
        </tbody>
      </table>`;

    wrap.querySelectorAll("[data-st-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.stAction;
        const id = btn.dataset.id;
        if (action === "profile") openStudentProfileModal(id);
        else if (action === "marks") openManageResultsForStudent(id);
        else if (action === "edit") openEditStudentView(id);
        else if (action === "delete") confirmDeleteStudent(id);
      });
    });
  }

  function resetStudentFilters() {
    document.getElementById("studentSearchInput").value = "";
    document.getElementById("studentClassFilter").value = "";
    populateStudentFilters();
    document.getElementById("studentSectionFilter").value = "";
    renderStudentsTable();
  }

  function openStudentProfileModal(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return;

    const res = calculateStudentResult(st.id);
    document.getElementById("profileModalTitle").textContent = "Student Profile";
    document.getElementById("profileModalSub").textContent = `${st.id} · ${st.className}, Section ${st.section}`;

    const academicSection = res
      ? `
        <div class="result-summary-strip">
          <div class="summary-cell">
            <span class="summary-cell-label">Total Marks</span>
            <span class="summary-cell-value">${res.totalObtained} / ${res.totalFull}</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Percentage</span>
            <span class="summary-cell-value">${res.percentage.toFixed(1)}%</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Final Grade</span>
            <span class="summary-cell-value">${escapeHtml(res.grade)}</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Status</span>
            <span class="summary-cell-value ${res.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${res.status === "Pass" ? "Passed" : "Failed"}</span>
          </div>
        </div>`
      : `<p class="meta-text">No marks have been recorded for this student yet.</p>`;

    document.getElementById("profileModalBody").innerHTML = `
      <div class="profile-banner">
        <div class="profile-avatar" aria-hidden="true">${escapeHtml(getInitials(st.fullName))}</div>
        <div>
          <h3 class="profile-name">${escapeHtml(st.fullName)}</h3>
          <p class="profile-meta-line">Roll ${escapeHtml(st.rollNumber)} · ${escapeHtml(st.className)}, Section ${escapeHtml(st.section)} · ${escapeHtml(st.gender)}</p>
        </div>
      </div>

      <div class="profile-details-grid">
        <div class="pd-item"><span class="pd-label">Student ID</span><span class="pd-value mono-id">${escapeHtml(st.id)}</span></div>
        <div class="pd-item"><span class="pd-label">Date of Birth</span><span class="pd-value">${escapeHtml(formatDate(st.dob))}</span></div>
        <div class="pd-item"><span class="pd-label">Father's Name</span><span class="pd-value">${escapeHtml(st.fatherName)}</span></div>
        <div class="pd-item"><span class="pd-label">Mother's Name</span><span class="pd-value">${escapeHtml(st.motherName)}</span></div>
        <div class="pd-item"><span class="pd-label">Phone Number</span><span class="pd-value">${escapeHtml(st.phone)}</span></div>
        <div class="pd-item"><span class="pd-label">Email Address</span><span class="pd-value">${escapeHtml(st.email)}</span></div>
      </div>

      <div class="profile-academic-box">
        <h4 class="profile-academic-title">Academic Summary</h4>
        ${academicSection}
      </div>`;

    document.getElementById("profileModalFooter").innerHTML = `
      <button type="button" class="btn btn-secondary" id="pmEditBtn">Edit Student</button>
      <button type="button" class="btn btn-secondary" id="pmMarksBtn">Manage Marks</button>
      <button type="button" class="btn btn-primary" id="pmReportBtn">View Marksheet</button>`;

    document.getElementById("pmEditBtn").addEventListener("click", () => {
      closeStudentProfileModal();
      openEditStudentView(st.id);
    });
    document.getElementById("pmMarksBtn").addEventListener("click", () => {
      closeStudentProfileModal();
      openManageResultsForStudent(st.id);
    });
    document.getElementById("pmReportBtn").addEventListener("click", () => {
      closeStudentProfileModal();
      openReportForStudent(st.id);
    });

    document.getElementById("profileModal").classList.remove("hidden");
  }

  function closeStudentProfileModal() {
    document.getElementById("profileModal").classList.add("hidden");
  }

  function confirmDeleteStudent(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return;
    openConfirmModal({
      title: "Delete Student Record",
      message: `Are you sure you want to delete ${st.fullName} (${st.id})? Any marks recorded for this student will also be removed.`,
      confirmLabel: "Delete Student",
      isDanger: true,
      onConfirm: () => {
        state.students = state.students.filter((s) => s.id !== studentId);
        delete state.results[studentId];
        if (lastSelectedResultStudentId === studentId) lastSelectedResultStudentId = "";
        if (lastSelectedReportStudentId === studentId) lastSelectedReportStudentId = "";
        logActivity(`Deleted student ${st.fullName} (${st.id}).`);
        renderCurrentView();
        showToast(`Deleted student ${st.fullName}.`, "success");
      },
    });
  }

  // =========================================================
  // 3. Add / Edit Student View
  // =========================================================

  function populateStudentFormDropdowns(selectedClass = "", selectedSection = "") {
    const clsSelect = document.getElementById("stClass");
    const secSelect = document.getElementById("stSection");

    const classNames = state.classes.map((c) => c.name);
    if (selectedClass && !classNames.includes(selectedClass)) classNames.push(selectedClass);

    clsSelect.innerHTML =
      `<option value="">Select class</option>` +
      classNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");

    const finalClass = selectedClass || clsSelect.value;
    clsSelect.value = classNames.includes(finalClass) ? finalClass : "";

    populateStudentFormSections(clsSelect.value, selectedSection);
  }

  function populateStudentFormSections(className, selectedSection = "") {
    const secSelect = document.getElementById("stSection");
    const sections = className ? getAllSectionsForClass(className) : ["A", "B"];
    if (selectedSection && !sections.includes(selectedSection)) sections.push(selectedSection);

    secSelect.innerHTML =
      `<option value="">Select section</option>` +
      sections.map((sec) => `<option value="${escapeHtml(sec)}">${escapeHtml(sec)}</option>`).join("");
    secSelect.value = sections.includes(selectedSection) ? selectedSection : "";
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
  }

  function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    if (input) input.classList.add("is-invalid");
    const err = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (err) err.textContent = message;
  }

  function resetStudentFormToAdd() {
    const form = document.getElementById("studentForm");
    form.reset();
    clearFormErrors(form);
    document.getElementById("editingStudentOriginalId").value = "";
    document.getElementById("studentFormTitle").textContent = "Add New Student";
    document.getElementById("studentFormSubtitle").textContent = "Enter complete student profile information";
    document.getElementById("saveStudentBtn").textContent = "Save Student";
    document.getElementById("cancelEditStudentBtn").classList.add("hidden");
    populateStudentFormDropdowns();
    document.getElementById("stId").value = generateNextStudentId();
  }

  function openAddStudentView() {
    resetStudentFormToAdd();
    navigateTo("add-student");
  }

  function openEditStudentView(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return;

    const form = document.getElementById("studentForm");
    clearFormErrors(form);

    document.getElementById("editingStudentOriginalId").value = st.id;
    document.getElementById("studentFormTitle").textContent = `Edit Student — ${st.fullName}`;
    document.getElementById("studentFormSubtitle").textContent = `Updating record for ${st.id}`;
    document.getElementById("saveStudentBtn").textContent = "Update Student";
    document.getElementById("cancelEditStudentBtn").classList.remove("hidden");

    populateStudentFormDropdowns(st.className, st.section);

    document.getElementById("stId").value = st.id;
    document.getElementById("stFullName").value = st.fullName;
    document.getElementById("stFatherName").value = st.fatherName;
    document.getElementById("stMotherName").value = st.motherName;
    document.getElementById("stClass").value = st.className;
    populateStudentFormSections(st.className, st.section);
    document.getElementById("stSection").value = st.section;
    document.getElementById("stRoll").value = st.rollNumber;
    document.getElementById("stDob").value = st.dob;
    document.getElementById("stGender").value = st.gender;
    document.getElementById("stPhone").value = st.phone;
    document.getElementById("stEmail").value = st.email;

    navigateTo("add-student");
  }

  function handleStudentFormSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormErrors(form);

    const originalId = document.getElementById("editingStudentOriginalId").value.trim();
    const id = document.getElementById("stId").value.trim();
    const fullName = document.getElementById("stFullName").value.trim();
    const fatherName = document.getElementById("stFatherName").value.trim();
    const motherName = document.getElementById("stMotherName").value.trim();
    const className = document.getElementById("stClass").value.trim();
    const section = document.getElementById("stSection").value.trim();
    const rollRaw = document.getElementById("stRoll").value.trim();
    const rollNumber = Number(rollRaw);
    const dob = document.getElementById("stDob").value.trim();
    const gender = document.getElementById("stGender").value.trim();
    const phone = document.getElementById("stPhone").value.trim();
    const email = document.getElementById("stEmail").value.trim();

    let isValid = true;
    const fail = (field, msg) => {
      setFieldError(field, msg);
      isValid = false;
    };

    if (!id) fail("stId", "Student ID is required.");
    else if (state.students.some((s) => s.id.toLowerCase() === id.toLowerCase() && s.id !== originalId)) {
      fail("stId", "This Student ID is already assigned to another student.");
    }

    if (!fullName) fail("stFullName", "Full name is required.");
    if (!fatherName) fail("stFatherName", "Father's name is required.");
    if (!motherName) fail("stMotherName", "Mother's name is required.");
    if (!className) fail("stClass", "Please select a class.");
    if (!section) fail("stSection", "Please select a section.");
    if (!rollRaw || Number.isNaN(rollNumber) || rollNumber < 1) {
      fail("stRoll", "Enter a valid positive roll number.");
    }
    if (!dob) fail("stDob", "Date of birth is required.");
    if (!gender) fail("stGender", "Please select a gender.");
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      fail("stPhone", "Enter a valid phone number.");
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      fail("stEmail", "Enter a valid email address.");
    }

    if (!isValid) {
      showToast("Please fix the highlighted fields before saving.", "error");
      return;
    }

    const payload = {
      id,
      fullName,
      fatherName,
      motherName,
      className,
      section,
      rollNumber,
      dob,
      gender,
      phone,
      email,
      createdAt: Date.now(),
    };

    if (originalId) {
      const idx = state.students.findIndex((s) => s.id === originalId);
      if (idx !== -1) {
        payload.createdAt = state.students[idx].createdAt || Date.now();
        state.students[idx] = payload;
        // If Student ID changed, migrate existing results record
        if (originalId !== id && state.results[originalId]) {
          state.results[id] = state.results[originalId];
          delete state.results[originalId];
        }
        if (lastSelectedResultStudentId === originalId) lastSelectedResultStudentId = id;
        if (lastSelectedReportStudentId === originalId) lastSelectedReportStudentId = id;
      }
      logActivity(`Updated student profile for ${fullName} (${id}).`);
      showToast(`Updated ${fullName}'s profile.`, "success");
    } else {
      state.students.push(payload);
      lastSelectedResultStudentId = id;
      logActivity(`Added new student ${fullName} (${id}) to ${className}.`);
      showToast(`Added student ${fullName} successfully.`, "success");
    }

    resetStudentFormToAdd();
    navigateTo("students");
  }

  // =========================================================
  // 4. Manage Results View
  // =========================================================

  function populateResultsSelectors() {
    const classFilter = document.getElementById("resultClassFilter");
    const tableClassFilter = document.getElementById("resultsTableClassFilter");
    const studentSelect = document.getElementById("resultStudentSelect");

    const prevFilter = classFilter.value;
    const prevTableFilter = tableClassFilter.value;
    const prevStudent = lastSelectedResultStudentId || studentSelect.value;

    const classNames = Array.from(
      new Set([...state.classes.map((c) => c.name), ...state.students.map((s) => s.className)])
    ).sort();

    const opts =
      `<option value="">All Classes</option>` +
      classNames.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

    classFilter.innerHTML = opts;
    tableClassFilter.innerHTML = opts;
    if (classNames.includes(prevFilter)) classFilter.value = prevFilter;
    if (classNames.includes(prevTableFilter)) tableClassFilter.value = prevTableFilter;

    const activeClass = classFilter.value;
    const filteredStudents = state.students
      .filter((s) => !activeClass || s.className === activeClass)
      .sort((a, b) => a.fullName.localeCompare(b.fullName));

    studentSelect.innerHTML =
      `<option value="">Choose a student...</option>` +
      filteredStudents
        .map(
          (s) =>
            `<option value="${escapeHtml(s.id)}">${escapeHtml(s.fullName)} (${escapeHtml(s.id)} · ${escapeHtml(s.className)}-${escapeHtml(s.section)})</option>`
        )
        .join("");

    if (filteredStudents.some((s) => s.id === prevStudent)) {
      studentSelect.value = prevStudent;
      lastSelectedResultStudentId = prevStudent;
    } else if (filteredStudents.length > 0 && !prevStudent) {
      studentSelect.value = filteredStudents[0].id;
      lastSelectedResultStudentId = filteredStudents[0].id;
    } else {
      studentSelect.value = "";
    }
  }

  function renderResultEditor() {
    const container = document.getElementById("resultEditorContainer");
    const studentId = document.getElementById("resultStudentSelect").value;
    const student = state.students.find((s) => s.id === studentId);

    if (state.students.length === 0) {
      container.innerHTML = renderEmptyState({
        title: "No students available",
        desc: "Add students first so you can record their subject-wise marks.",
        ctaLabel: "Add Student",
        ctaId: "resEmptyAddStudent",
      });
      const btn = document.getElementById("resEmptyAddStudent");
      if (btn) btn.addEventListener("click", openAddStudentView);
      return;
    }

    if (state.subjects.length === 0) {
      container.innerHTML = renderEmptyState({
        title: "No subjects available",
        desc: "Create at least one subject in the Subjects page before recording marks.",
        ctaLabel: "Add Subjects",
        ctaId: "resEmptyAddSubject",
      });
      const btn = document.getElementById("resEmptyAddSubject");
      if (btn) btn.addEventListener("click", () => navigateTo("subjects"));
      return;
    }

    if (!student) {
      container.innerHTML = renderEmptyState({
        title: "Select a student above",
        desc: "Choose any student from the dropdown to add, edit, or delete subject-wise marks.",
      });
      return;
    }

    const availableSubjects = getSubjectsForStudent(student);
    const existingMarks = (state.results[student.id] && state.results[student.id].marks) || {};
    const calc = calculateStudentResult(student.id);

    const subjectOptions = availableSubjects
      .map(
        (sub) =>
          `<option value="${escapeHtml(sub.id)}" data-full="${sub.fullMarks}">${escapeHtml(sub.name)} (${escapeHtml(sub.code)} · Max ${sub.fullMarks})${existingMarks[sub.id] !== undefined ? " — Added" : ""}</option>`
      )
      .join("");

    const summaryHtml = calc
      ? `
        <div class="result-summary-strip">
          <div class="summary-cell">
            <span class="summary-cell-label">Total Marks</span>
            <span class="summary-cell-value">${calc.totalObtained} / ${calc.totalFull}</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Percentage</span>
            <span class="summary-cell-value">${calc.percentage.toFixed(2)}%</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Grade</span>
            <span class="summary-cell-value">${escapeHtml(calc.grade)}</span>
          </div>
          <div class="summary-cell">
            <span class="summary-cell-label">Final Status</span>
            <span class="summary-cell-value ${calc.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${calc.status === "Pass" ? "Passed" : "Failed"}</span>
          </div>
        </div>`
      : "";

    const marksTableHtml = calc
      ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th class="col-num">Max</th>
                <th class="col-num">Pass</th>
                <th class="col-num">Marks Obtained</th>
                <th class="col-num">Grade</th>
                <th>Status</th>
                <th class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${calc.entries
                .map(
                  (e) => `
                <tr>
                  <td>
                    <span class="cell-primary">${escapeHtml(e.name)}</span>
                    <span class="cell-secondary mono-id">${escapeHtml(e.code)}</span>
                  </td>
                  <td class="col-num">${e.fullMarks}</td>
                  <td class="col-num">${e.passMarks}</td>
                  <td class="col-num">
                    <input
                      type="number"
                      class="inline-mark-input"
                      data-mark-input="${escapeHtml(e.subjectId)}"
                      min="0"
                      max="${e.fullMarks}"
                      step="1"
                      value="${e.obtained}"
                      aria-label="Marks for ${escapeHtml(e.name)}"
                    />
                  </td>
                  <td class="col-num"><strong>${escapeHtml(e.grade)}</strong></td>
                  <td><span class="${e.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${e.status === "Pass" ? "Passed" : "Failed"}</span></td>
                  <td class="col-actions">
                    <div class="row-actions">
                      <button type="button" class="row-action-btn" data-mark-save="${escapeHtml(e.subjectId)}">Update</button>
                      <button type="button" class="row-action-btn danger" data-mark-del="${escapeHtml(e.subjectId)}">Delete</button>
                    </div>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="editor-footer-actions">
          <button type="button" class="btn btn-ghost btn-sm status-fail-text" id="deleteAllMarksBtn">Delete All Marks</button>
          <div class="editor-footer-right">
            <button type="button" class="btn btn-secondary btn-sm" id="saveAllInlineMarksBtn">Save All Changes</button>
            <button type="button" class="btn btn-primary btn-sm" id="editorViewMarksheetBtn">View Marksheet</button>
          </div>
        </div>`
      : renderEmptyState({
          title: "No marks recorded for this student",
          desc: `Select a subject above and enter marks for ${student.fullName} to compute their grade automatically.`,
        });

    container.innerHTML = `
      <form class="add-mark-form" id="addMarkForm" novalidate>
        <div class="form-field">
          <label for="markSubjectSelect">Subject</label>
          <select id="markSubjectSelect">${subjectOptions}</select>
        </div>
        <div class="form-field">
          <label for="markValueInput">Marks</label>
          <input type="number" id="markValueInput" min="0" max="100" step="1" placeholder="0 – 100" required />
        </div>
        <button type="submit" class="btn btn-primary">Save Mark</button>
      </form>
      ${summaryHtml}
      ${marksTableHtml}`;

    // Sync max attribute & pre-fill mark if already exists
    const subjectSelectEl = document.getElementById("markSubjectSelect");
    const markValEl = document.getElementById("markValueInput");
    const syncMarkInput = () => {
      const sid = subjectSelectEl.value;
      const sub = state.subjects.find((s) => s.id === sid);
      if (sub) {
        markValEl.max = String(sub.fullMarks);
        markValEl.placeholder = `0 – ${sub.fullMarks}`;
        markValEl.value = existingMarks[sid] !== undefined ? existingMarks[sid] : "";
      }
    };
    subjectSelectEl.addEventListener("change", syncMarkInput);
    syncMarkInput();

    // Add/update single mark from form
    document.getElementById("addMarkForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const sid = subjectSelectEl.value;
      const sub = state.subjects.find((s) => s.id === sid);
      if (!sub) return;
      const raw = markValEl.value.trim();
      const num = Number(raw);
      if (raw === "" || Number.isNaN(num) || num < 0 || num > sub.fullMarks) {
        showToast(`Enter valid marks between 0 and ${sub.fullMarks} for ${sub.name}.`, "error");
        markValEl.focus();
        return;
      }

      if (!state.results[student.id]) {
        state.results[student.id] = { marks: {}, updatedAt: Date.now() };
      }
      const isUpdate = state.results[student.id].marks[sid] !== undefined;
      state.results[student.id].marks[sid] = Math.round(num);
      state.results[student.id].updatedAt = Date.now();

      const updatedCalc = calculateStudentResult(student.id);
      logActivity(
        `${isUpdate ? "Updated" : "Added"} ${sub.name} mark (${Math.round(num)}) for ${student.fullName} — ${updatedCalc ? "Grade " + updatedCalc.grade : ""}.`
      );
      showToast(`Saved ${sub.name} mark for ${student.fullName}.`, "success");
      renderResultEditor();
      renderAllResultsTable();
    });

    // Inline row Update buttons
    container.querySelectorAll("[data-mark-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.markSave;
        const sub = state.subjects.find((s) => s.id === sid);
        const input = container.querySelector(`[data-mark-input="${sid}"]`);
        if (!sub || !input) return;
        const num = Number(input.value);
        if (input.value.trim() === "" || Number.isNaN(num) || num < 0 || num > sub.fullMarks) {
          showToast(`Enter valid marks between 0 and ${sub.fullMarks} for ${sub.name}.`, "error");
          input.focus();
          return;
        }
        state.results[student.id].marks[sid] = Math.round(num);
        state.results[student.id].updatedAt = Date.now();
        logActivity(`Updated ${sub.name} mark (${Math.round(num)}) for ${student.fullName}.`);
        showToast(`Updated ${sub.name} mark to ${Math.round(num)}.`, "success");
        renderResultEditor();
        renderAllResultsTable();
      });
    });

    // Inline row Delete buttons
    container.querySelectorAll("[data-mark-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.markDel;
        const sub = state.subjects.find((s) => s.id === sid);
        if (!sub) return;
        openConfirmModal({
          title: "Delete Subject Mark",
          message: `Remove ${sub.name} marks for ${student.fullName}?`,
          confirmLabel: "Delete Mark",
          isDanger: true,
          onConfirm: () => {
            if (state.results[student.id] && state.results[student.id].marks) {
              delete state.results[student.id].marks[sid];
              state.results[student.id].updatedAt = Date.now();
              if (Object.keys(state.results[student.id].marks).length === 0) {
                delete state.results[student.id];
              }
            }
            logActivity(`Removed ${sub.name} mark for ${student.fullName}.`);
            showToast(`Removed ${sub.name} mark.`, "success");
            renderResultEditor();
            renderAllResultsTable();
          },
        });
      });
    });

    // Save all inline marks at once
    const saveAllBtn = document.getElementById("saveAllInlineMarksBtn");
    if (saveAllBtn) {
      saveAllBtn.addEventListener("click", () => {
        const inputs = container.querySelectorAll("[data-mark-input]");
        const updates = [];
        for (const input of inputs) {
          const sid = input.dataset.markInput;
          const sub = state.subjects.find((s) => s.id === sid);
          if (!sub) continue;
          const num = Number(input.value);
          if (input.value.trim() === "" || Number.isNaN(num) || num < 0 || num > sub.fullMarks) {
            showToast(`Invalid mark for ${sub.name}. Must be between 0 and ${sub.fullMarks}.`, "error");
            input.focus();
            return;
          }
          updates.push([sid, Math.round(num)]);
        }
        if (!state.results[student.id]) state.results[student.id] = { marks: {}, updatedAt: Date.now() };
        updates.forEach(([sid, val]) => {
          state.results[student.id].marks[sid] = val;
        });
        state.results[student.id].updatedAt = Date.now();
        const c = calculateStudentResult(student.id);
        logActivity(`Updated all subject marks for ${student.fullName} — Grade ${c ? c.grade : "—"}.`);
        showToast(`Saved all marks for ${student.fullName}.`, "success");
        renderResultEditor();
        renderAllResultsTable();
      });
    }

    // Delete all marks for selected student
    const delAllBtn = document.getElementById("deleteAllMarksBtn");
    if (delAllBtn) {
      delAllBtn.addEventListener("click", () => {
        openConfirmModal({
          title: "Delete Entire Result Sheet",
          message: `Remove all recorded subject marks for ${student.fullName} (${student.id})?`,
          confirmLabel: "Delete All Marks",
          isDanger: true,
          onConfirm: () => {
            delete state.results[student.id];
            logActivity(`Cleared all marks for ${student.fullName} (${student.id}).`);
            showToast(`Deleted all marks for ${student.fullName}.`, "success");
            renderResultEditor();
            renderAllResultsTable();
          },
        });
      });
    }

    // View Marksheet shortcut
    const viewMsBtn = document.getElementById("editorViewMarksheetBtn");
    if (viewMsBtn) {
      viewMsBtn.addEventListener("click", () => openReportForStudent(student.id));
    }
  }

  function renderAllResultsTable() {
    const query = document.getElementById("resultsTableSearch").value.trim().toLowerCase();
    const classVal = document.getElementById("resultsTableClassFilter").value;
    const statusVal = document.getElementById("resultsStatusFilter").value;

    const rows = [];
    state.students.forEach((st) => {
      const calc = calculateStudentResult(st.id);
      if (!calc) return;
      if (classVal && st.className !== classVal) return;
      if (statusVal && calc.status !== statusVal) return;
      if (query && !st.fullName.toLowerCase().includes(query) && !st.id.toLowerCase().includes(query)) return;
      rows.push({ student: st, result: calc });
    });

    rows.sort((a, b) => b.result.percentage - a.result.percentage);

    const wrap = document.getElementById("allResultsTableWrap");
    if (rows.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No matching results found",
        desc: "Record marks for students using the editor above or clear your current search and filter selections.",
      });
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Class</th>
            <th class="col-num">Subjects</th>
            <th class="col-num">Total Marks</th>
            <th class="col-num">Percentage</th>
            <th class="col-num">Grade</th>
            <th>Status</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              ({ student, result }) => `
            <tr>
              <td><span class="mono-id">${escapeHtml(student.id)}</span></td>
              <td>
                <span class="cell-primary">${escapeHtml(student.fullName)}</span>
                <span class="cell-secondary">Roll ${escapeHtml(student.rollNumber)} · Sec ${escapeHtml(student.section)}</span>
              </td>
              <td>${escapeHtml(student.className)}</td>
              <td class="col-num">${result.entries.length}</td>
              <td class="col-num">${result.totalObtained} / ${result.totalFull}</td>
              <td class="col-num">${result.percentage.toFixed(1)}%</td>
              <td class="col-num"><strong>${escapeHtml(result.grade)}</strong></td>
              <td>
                <span class="${result.status === "Pass" ? "status-pass-text" : "status-fail-text"}">
                  ${result.status === "Pass" ? "Passed" : "Failed"}
                </span>
                ${
                  result.failedSubjectsCount > 0
                    ? `<span class="cell-secondary">${result.failedSubjectsCount} subject${result.failedSubjectsCount > 1 ? "s" : ""} failed</span>`
                    : ""
                }
              </td>
              <td class="col-actions">
                <div class="row-actions">
                  <button type="button" class="row-action-btn" data-action="view-report" data-id="${escapeHtml(student.id)}">Report</button>
                  <button type="button" class="row-action-btn" data-action="edit-result" data-id="${escapeHtml(student.id)}">Edit</button>
                  <button type="button" class="row-action-btn danger" data-action="delete-result" data-id="${escapeHtml(student.id)}">Delete</button>
                </div>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    bindResultTableRowActions(wrap);
  }

  function bindResultTableRowActions(wrap) {
    wrap.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        if (action === "view-report") {
          openReportForStudent(id);
        } else if (action === "edit-result") {
          openManageResultsForStudent(id);
        } else if (action === "delete-result") {
          const st = state.students.find((s) => s.id === id);
          if (!st) return;
          openConfirmModal({
            title: "Delete Student Result",
            message: `Delete all recorded marks for ${st.fullName} (${st.id})?`,
            confirmLabel: "Delete Result",
            isDanger: true,
            onConfirm: () => {
              delete state.results[id];
              logActivity(`Deleted result sheet for ${st.fullName} (${st.id}).`);
              showToast(`Deleted result sheet for ${st.fullName}.`, "success");
              renderCurrentView();
            },
          });
        }
      });
    });
  }

  function openManageResultsForStudent(studentId) {
    lastSelectedResultStudentId = studentId;
    document.getElementById("resultClassFilter").value = "";
    navigateTo("results");
    document.getElementById("resultStudentSelect").value = studentId;
    renderResultEditor();
  }

  // =========================================================
  // 5. Subjects View
  // =========================================================

  function populateSubjectClassDropdown() {
    const sel = document.getElementById("subClassScope");
    const prev = sel.value;
    const classes = state.classes.map((c) => c.name);
    sel.innerHTML =
      `<option value="All Classes">All Classes</option>` +
      classes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    if (prev === "All Classes" || classes.includes(prev)) sel.value = prev;
  }

  function renderSubjectsTable() {
    document.getElementById("subjectsCountMeta").textContent =
      `${state.subjects.length} ${state.subjects.length === 1 ? "subject" : "subjects"} registered`;

    const wrap = document.getElementById("subjectsTableWrap");
    if (state.subjects.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No subjects created",
        desc: "Add your first subject using the form on the left to start grading student results.",
      });
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Subject Name</th>
            <th>Class Scope</th>
            <th class="col-num">Full Marks</th>
            <th class="col-num">Pass Marks</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${state.subjects
            .slice()
            .sort((a, b) => a.code.localeCompare(b.code))
            .map(
              (sub) => `
            <tr>
              <td><span class="mono-id">${escapeHtml(sub.code)}</span></td>
              <td><span class="cell-primary">${escapeHtml(sub.name)}</span></td>
              <td>${escapeHtml(sub.classScope || "All Classes")}</td>
              <td class="col-num">${escapeHtml(sub.fullMarks)}</td>
              <td class="col-num">${escapeHtml(sub.passMarks)}</td>
              <td class="col-actions">
                <div class="row-actions">
                  <button type="button" class="row-action-btn" data-sub-edit="${escapeHtml(sub.id)}">Edit</button>
                  <button type="button" class="row-action-btn danger" data-sub-del="${escapeHtml(sub.id)}">Delete</button>
                </div>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    wrap.querySelectorAll("[data-sub-edit]").forEach((btn) => {
      btn.addEventListener("click", () => startEditSubject(btn.dataset.subEdit));
    });
    wrap.querySelectorAll("[data-sub-del]").forEach((btn) => {
      btn.addEventListener("click", () => confirmDeleteSubject(btn.dataset.subDel));
    });
  }

  function startEditSubject(id) {
    const sub = state.subjects.find((s) => s.id === id);
    if (!sub) return;
    clearFormErrors(document.getElementById("subjectForm"));
    document.getElementById("editingSubjectId").value = sub.id;
    document.getElementById("subCode").value = sub.code;
    document.getElementById("subName").value = sub.name;
    document.getElementById("subClassScope").value = sub.classScope || "All Classes";
    document.getElementById("subFullMarks").value = sub.fullMarks;
    document.getElementById("subPassMarks").value = sub.passMarks;
    document.getElementById("subjectFormTitle").textContent = "Edit Subject";
    document.getElementById("saveSubjectBtn").textContent = "Update Subject";
    document.getElementById("cancelEditSubjectBtn").classList.remove("hidden");
  }

  function resetSubjectForm() {
    const form = document.getElementById("subjectForm");
    form.reset();
    clearFormErrors(form);
    document.getElementById("editingSubjectId").value = "";
    document.getElementById("subFullMarks").value = "100";
    document.getElementById("subPassMarks").value = "33";
    document.getElementById("subjectFormTitle").textContent = "Add Subject";
    document.getElementById("saveSubjectBtn").textContent = "Save Subject";
    document.getElementById("cancelEditSubjectBtn").classList.add("hidden");
  }

  function handleSubjectFormSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormErrors(form);

    const editId = document.getElementById("editingSubjectId").value;
    const code = document.getElementById("subCode").value.trim().toUpperCase();
    const name = document.getElementById("subName").value.trim();
    const classScope = document.getElementById("subClassScope").value || "All Classes";
    const fullMarks = Number(document.getElementById("subFullMarks").value);
    const passMarks = Number(document.getElementById("subPassMarks").value);

    let ok = true;
    if (!code) {
      setFieldError("subCode", "Subject code is required.");
      ok = false;
    } else if (state.subjects.some((s) => s.code.toLowerCase() === code.toLowerCase() && s.id !== editId)) {
      setFieldError("subCode", "This subject code already exists.");
      ok = false;
    }
    if (!name) {
      setFieldError("subName", "Subject name is required.");
      ok = false;
    }
    if (Number.isNaN(fullMarks) || fullMarks < 10 || fullMarks > 200) {
      setFieldError("subFullMarks", "Enter between 10 and 200.");
      ok = false;
    }
    if (Number.isNaN(passMarks) || passMarks < 1 || passMarks >= fullMarks) {
      setFieldError("subPassMarks", "Must be less than full marks.");
      ok = false;
    }

    if (!ok) return;

    if (editId) {
      const idx = state.subjects.findIndex((s) => s.id === editId);
      if (idx !== -1) {
        state.subjects[idx] = { id: editId, code, name, classScope, fullMarks, passMarks };
      }
      logActivity(`Updated subject ${name} (${code}).`);
      showToast(`Updated subject ${name}.`, "success");
    } else {
      const newId = `sub-${Date.now()}`;
      state.subjects.push({ id: newId, code, name, classScope, fullMarks, passMarks });
      logActivity(`Added subject ${name} (${code}).`);
      showToast(`Added subject ${name}.`, "success");
    }

    resetSubjectForm();
    renderSubjectsTable();
  }

  function confirmDeleteSubject(id) {
    const sub = state.subjects.find((s) => s.id === id);
    if (!sub) return;
    openConfirmModal({
      title: "Delete Subject",
      message: `Delete ${sub.name} (${sub.code})? Any recorded marks for this subject will be removed from student result sheets.`,
      confirmLabel: "Delete Subject",
      isDanger: true,
      onConfirm: () => {
        state.subjects = state.subjects.filter((s) => s.id !== id);
        Object.keys(state.results).forEach((sid) => {
          if (state.results[sid] && state.results[sid].marks) {
            delete state.results[sid].marks[id];
            if (Object.keys(state.results[sid].marks).length === 0) {
              delete state.results[sid];
            }
          }
        });
        if (document.getElementById("editingSubjectId").value === id) resetSubjectForm();
        logActivity(`Deleted subject ${sub.name} (${sub.code}).`);
        showToast(`Deleted subject ${sub.name}.`, "success");
        renderSubjectsTable();
      },
    });
  }

  // =========================================================
  // 6. Classes View
  // =========================================================

  function renderClassesTable() {
    document.getElementById("classesCountMeta").textContent =
      `${state.classes.length} ${state.classes.length === 1 ? "class" : "classes"} configured`;

    const wrap = document.getElementById("classesTableWrap");
    if (state.classes.length === 0) {
      wrap.innerHTML = renderEmptyState({
        title: "No classes configured",
        desc: "Create your first class with its sections and class teacher using the form on the left.",
      });
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Class Name</th>
            <th>Sections</th>
            <th>Class Teacher</th>
            <th class="col-num">Students</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${state.classes
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((cls) => {
              const studentCount = state.students.filter((s) => s.className === cls.name).length;
              return `
              <tr>
                <td><span class="cell-primary">${escapeHtml(cls.name)}</span></td>
                <td>${escapeHtml(cls.sections.join(", "))}</td>
                <td>${escapeHtml(cls.teacher)}</td>
                <td class="col-num">${studentCount}</td>
                <td class="col-actions">
                  <div class="row-actions">
                    <button type="button" class="row-action-btn" data-cls-edit="${escapeHtml(cls.id)}">Edit</button>
                    <button type="button" class="row-action-btn danger" data-cls-del="${escapeHtml(cls.id)}">Delete</button>
                  </div>
                </td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>`;

    wrap.querySelectorAll("[data-cls-edit]").forEach((btn) => {
      btn.addEventListener("click", () => startEditClass(btn.dataset.clsEdit));
    });
    wrap.querySelectorAll("[data-cls-del]").forEach((btn) => {
      btn.addEventListener("click", () => confirmDeleteClass(btn.dataset.clsDel));
    });
  }

  function startEditClass(id) {
    const cls = state.classes.find((c) => c.id === id);
    if (!cls) return;
    clearFormErrors(document.getElementById("classForm"));
    document.getElementById("editingClassId").value = cls.id;
    document.getElementById("clsName").value = cls.name;
    document.getElementById("clsSections").value = cls.sections.join(", ");
    document.getElementById("clsTeacher").value = cls.teacher;
    document.getElementById("classFormTitle").textContent = "Edit Class";
    document.getElementById("saveClassBtn").textContent = "Update Class";
    document.getElementById("cancelEditClassBtn").classList.remove("hidden");
  }

  function resetClassForm() {
    const form = document.getElementById("classForm");
    form.reset();
    clearFormErrors(form);
    document.getElementById("editingClassId").value = "";
    document.getElementById("classFormTitle").textContent = "Add Class";
    document.getElementById("saveClassBtn").textContent = "Save Class";
    document.getElementById("cancelEditClassBtn").classList.add("hidden");
  }

  function handleClassFormSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormErrors(form);

    const editId = document.getElementById("editingClassId").value;
    const name = document.getElementById("clsName").value.trim();
    const rawSections = document.getElementById("clsSections").value;
    const sections = Array.from(
      new Set(
        rawSections
          .split(",")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    const teacher = document.getElementById("clsTeacher").value.trim();

    let ok = true;
    if (!name) {
      setFieldError("clsName", "Class name is required.");
      ok = false;
    } else if (state.classes.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editId)) {
      setFieldError("clsName", "A class with this name already exists.");
      ok = false;
    }
    if (sections.length === 0) {
      setFieldError("clsSections", "Enter at least one section (e.g. A, B).");
      ok = false;
    }
    if (!teacher) {
      setFieldError("clsTeacher", "Class teacher name is required.");
      ok = false;
    }
    if (!ok) return;

    if (editId) {
      const idx = state.classes.findIndex((c) => c.id === editId);
      if (idx !== -1) {
        const oldName = state.classes[idx].name;
        state.classes[idx] = { id: editId, name, sections, teacher };
        // Keep students & subject scopes linked if class was renamed
        if (oldName !== name) {
          state.students.forEach((st) => {
            if (st.className === oldName) st.className = name;
          });
          state.subjects.forEach((sub) => {
            if (sub.classScope === oldName) sub.classScope = name;
          });
        }
      }
      logActivity(`Updated class ${name}.`);
      showToast(`Updated class ${name}.`, "success");
    } else {
      state.classes.push({ id: `cls-${Date.now()}`, name, sections, teacher });
      logActivity(`Added class ${name} (Sections: ${sections.join(", ")}).`);
      showToast(`Added class ${name}.`, "success");
    }

    resetClassForm();
    renderClassesTable();
  }

  function confirmDeleteClass(id) {
    const cls = state.classes.find((c) => c.id === id);
    if (!cls) return;
    const count = state.students.filter((s) => s.className === cls.name).length;
    const extraMsg =
      count > 0
        ? ` Note: ${count} ${count === 1 ? "student is" : "students are"} currently assigned to this class and will keep their student records.`
        : "";
    openConfirmModal({
      title: "Delete Class",
      message: `Are you sure you want to delete ${cls.name}?${extraMsg}`,
      confirmLabel: "Delete Class",
      isDanger: true,
      onConfirm: () => {
        state.classes = state.classes.filter((c) => c.id !== id);
        if (document.getElementById("editingClassId").value === id) resetClassForm();
        logActivity(`Deleted class ${cls.name}.`);
        showToast(`Deleted class ${cls.name}.`, "success");
        renderClassesTable();
      },
    });
  }

  // =========================================================
  // 7. Reports / Printable Marksheet View
  // =========================================================

  function populateReportSelectors() {
    const classFilter = document.getElementById("reportClassFilter");
    const studentSelect = document.getElementById("reportStudentSelect");
    const prevClass = classFilter.value;
    const prevStudent = lastSelectedReportStudentId || studentSelect.value;

    const classNames = Array.from(
      new Set([...state.classes.map((c) => c.name), ...state.students.map((s) => s.className)])
    ).sort();

    classFilter.innerHTML =
      `<option value="">All Classes</option>` +
      classNames.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    if (classNames.includes(prevClass)) classFilter.value = prevClass;

    const activeClass = classFilter.value;
    const filtered = state.students
      .filter((s) => !activeClass || s.className === activeClass)
      .sort((a, b) => a.fullName.localeCompare(b.fullName));

    studentSelect.innerHTML =
      `<option value="">Choose a student...</option>` +
      filtered
        .map((s) => {
          const hasRes = Boolean(calculateStudentResult(s.id));
          return `<option value="${escapeHtml(s.id)}">${escapeHtml(s.fullName)} (${escapeHtml(s.id)})${hasRes ? "" : " — Pending"}</option>`;
        })
        .join("");

    if (filtered.some((s) => s.id === prevStudent)) {
      studentSelect.value = prevStudent;
      lastSelectedReportStudentId = prevStudent;
    } else {
      const firstWithResult = filtered.find((s) => calculateStudentResult(s.id));
      const pick = firstWithResult || filtered[0];
      studentSelect.value = pick ? pick.id : "";
      lastSelectedReportStudentId = pick ? pick.id : "";
    }
  }

  function renderMarksheet() {
    const container = document.getElementById("marksheetContainer");
    const studentId = document.getElementById("reportStudentSelect").value;
    const student = state.students.find((s) => s.id === studentId);
    const printBtn = document.getElementById("printReportBtn");

    if (!student) {
      printBtn.disabled = true;
      container.innerHTML = `<div class="card">${renderEmptyState({
        title: "No student selected",
        desc: "Add students and select one above to generate a printable academic marksheet.",
        ctaLabel: "Go to Students",
        ctaId: "reportEmptyStudentsBtn",
      })}</div>`;
      const btn = document.getElementById("reportEmptyStudentsBtn");
      if (btn) btn.addEventListener("click", () => navigateTo("students"));
      return;
    }

    const result = calculateStudentResult(student.id);
    if (!result) {
      printBtn.disabled = true;
      container.innerHTML = `<div class="card">${renderEmptyState({
        title: `Marks pending for ${student.fullName}`,
        desc: "Record subject-wise marks in Manage Results to generate this student's printable marksheet.",
        ctaLabel: "Record Marks",
        ctaId: "reportEmptyMarksBtn",
      })}</div>`;
      const btn = document.getElementById("reportEmptyMarksBtn");
      if (btn) btn.addEventListener("click", () => openManageResultsForStudent(student.id));
      return;
    }

    printBtn.disabled = false;
    const school = state.settings;
    const clsObj = state.classes.find((c) => c.name === student.className);
    const classTeacher = clsObj ? clsObj.teacher : "Class Teacher";
    const pubDate = formatDate(school.publicationDate || new Date().toISOString().slice(0, 10));

    container.innerHTML = `
      <article class="marksheet-paper" id="printableMarksheet">
        <div class="marksheet-inner-frame">
          <header class="marksheet-school-header">
            <div class="marksheet-emblem" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
              </svg>
            </div>
            <h2 class="marksheet-school-name">${escapeHtml(school.schoolName || "Sunbeam Academy")}</h2>
            ${school.motto ? `<p class="marksheet-motto">${escapeHtml(school.motto)}</p>` : ""}
            ${school.address ? `<p class="marksheet-address">${escapeHtml(school.address)}</p>` : ""}
            <span class="marksheet-doc-title">Official Academic Marksheet · Session ${escapeHtml(school.session || new Date().getFullYear())}</span>
          </header>

          <section class="marksheet-info-grid" aria-label="Student information">
            <div>
              <div class="ms-info-row"><span class="ms-info-label">Student Name</span><span class="ms-info-value">${escapeHtml(student.fullName)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Student ID</span><span class="ms-info-value">${escapeHtml(student.id)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Father's Name</span><span class="ms-info-value">${escapeHtml(student.fatherName)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Mother's Name</span><span class="ms-info-value">${escapeHtml(student.motherName)}</span></div>
            </div>
            <div>
              <div class="ms-info-row"><span class="ms-info-label">Class</span><span class="ms-info-value">${escapeHtml(student.className)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Section</span><span class="ms-info-value">${escapeHtml(student.section)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Roll Number</span><span class="ms-info-value">${escapeHtml(student.rollNumber)}</span></div>
              <div class="ms-info-row"><span class="ms-info-label">Date of Birth</span><span class="ms-info-value">${escapeHtml(formatDate(student.dob))}</span></div>
            </div>
          </section>

          <table class="marksheet-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject</th>
                <th class="num">Full Marks</th>
                <th class="num">Pass Marks</th>
                <th class="num">Marks Obtained</th>
                <th class="center">Grade</th>
                <th class="center">Result</th>
              </tr>
            </thead>
            <tbody>
              ${result.entries
                .map(
                  (e) => `
                <tr>
                  <td>${escapeHtml(e.code)}</td>
                  <td>${escapeHtml(e.name)}</td>
                  <td class="num">${e.fullMarks}</td>
                  <td class="num">${e.passMarks}</td>
                  <td class="num">${e.obtained}</td>
                  <td class="center"><strong>${escapeHtml(e.grade)}</strong></td>
                  <td class="center ${e.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${e.status === "Pass" ? "Pass" : "Fail"}</td>
                </tr>`
                )
                .join("")}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">Grand Total</td>
                <td class="num">${result.totalFull}</td>
                <td class="num">—</td>
                <td class="num">${result.totalObtained}</td>
                <td class="center">${escapeHtml(result.grade)}</td>
                <td class="center ${result.status === "Pass" ? "status-pass-text" : "status-fail-text"}">${result.status === "Pass" ? "Pass" : "Fail"}</td>
              </tr>
            </tfoot>
          </table>

          <section class="marksheet-summary-grid" aria-label="Final result summary">
            <div class="ms-sum-box">
              <span class="ms-sum-label">Total Marks</span>
              <span class="ms-sum-val">${result.totalObtained} / ${result.totalFull}</span>
            </div>
            <div class="ms-sum-box">
              <span class="ms-sum-label">Percentage</span>
              <span class="ms-sum-val">${result.percentage.toFixed(2)}%</span>
            </div>
            <div class="ms-sum-box">
              <span class="ms-sum-label">Grade</span>
              <span class="ms-sum-val">${escapeHtml(result.grade)}</span>
            </div>
            <div class="ms-sum-box ${result.status === "Pass" ? "result-pass" : "result-fail"}">
              <span class="ms-sum-label">Final Result</span>
              <span class="ms-sum-val">${result.status === "Pass" ? "PASSED" : "FAILED"}</span>
            </div>
          </section>

          <div class="marksheet-meta-footer">
            <span>Date of Publication: <strong>${escapeHtml(pubDate)}</strong></span>
            <span>Grading Scale: 80+ A+ · 70–79 A · 60–69 A- · 50–59 B · 40–49 C · 33–39 D · 0–32 F</span>
          </div>

          <div class="marksheet-signatures">
            <div class="sig-line">
              ${escapeHtml(classTeacher)}
              <span class="sig-sub">Class Teacher</span>
            </div>
            <div class="sig-line">
              Controller of Examinations
              <span class="sig-sub">Evaluation Board</span>
            </div>
            <div class="sig-line">
              ${escapeHtml(school.principal || "Principal")}
              <span class="sig-sub">Principal</span>
            </div>
          </div>
        </div>
      </article>`;
  }

  function openReportForStudent(studentId) {
    lastSelectedReportStudentId = studentId;
    document.getElementById("reportClassFilter").value = "";
    navigateTo("reports");
    document.getElementById("reportStudentSelect").value = studentId;
    renderMarksheet();
  }

  function handlePrintReport() {
    if (currentView !== "reports") {
      navigateTo("reports");
    }
    const ms = document.getElementById("printableMarksheet");
    if (!ms) {
      showToast("Select a student with published marks to print.", "warning");
      return;
    }
    window.print();
  }

  // =========================================================
  // 8. Settings View (School Profile, Export, Import, Reset)
  // =========================================================

  function renderSettingsView() {
    const s = state.settings;
    document.getElementById("setSchoolName").value = s.schoolName || "";
    document.getElementById("setSchoolMotto").value = s.motto || "";
    document.getElementById("setSchoolAddress").value = s.address || "";
    document.getElementById("setSession").value = s.session || "";
    document.getElementById("setPubDate").value = s.publicationDate || "";
    document.getElementById("setPrincipal").value = s.principal || "";

    const resultCount = Object.keys(state.results).filter((id) => Boolean(calculateStudentResult(id))).length;
    document.getElementById("storageSummary").innerHTML = `
      <div class="ds-item"><strong>${state.students.length}</strong><span>Students</span></div>
      <div class="ds-item"><strong>${state.classes.length}</strong><span>Classes</span></div>
      <div class="ds-item"><strong>${state.subjects.length}</strong><span>Subjects</span></div>
      <div class="ds-item"><strong>${resultCount}</strong><span>Results</span></div>`;
  }

  function handleSettingsFormSubmit(event) {
    event.preventDefault();
    clearFormErrors(event.currentTarget);

    const schoolName = document.getElementById("setSchoolName").value.trim();
    if (!schoolName) {
      setFieldError("setSchoolName", "School name is required.");
      return;
    }

    state.settings = {
      schoolName,
      motto: document.getElementById("setSchoolMotto").value.trim(),
      address: document.getElementById("setSchoolAddress").value.trim(),
      session: document.getElementById("setSession").value.trim() || String(new Date().getFullYear()),
      publicationDate:
        document.getElementById("setPubDate").value || new Date().toISOString().slice(0, 10),
      principal: document.getElementById("setPrincipal").value.trim(),
    };

    syncSchoolBrand();
    logActivity(`Updated school settings for ${schoolName}.`);
    showToast("School settings saved.", "success");
  }

  function exportDataAsJson() {
    try {
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `student-results-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      logActivity("Exported full system backup to JSON file.");
      showToast("Data backup downloaded as JSON.", "success");
      if (currentView === "dashboard") renderDashboard();
    } catch (err) {
      showToast("Failed to export JSON backup.", "error");
    }
  }

  function handleImportData(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidDataShape(parsed)) {
          showToast("Invalid backup file format. Expected students, classes, subjects, results, and settings.", "error");
          return;
        }
        openConfirmModal({
          title: "Import Backup Data",
          message: `Replace all current records with this backup (${parsed.students.length} students, ${parsed.classes.length} classes, ${parsed.subjects.length} subjects)?`,
          confirmLabel: "Import Data",
          isDanger: false,
          onConfirm: () => {
            state = parsed;
            if (!Array.isArray(state.activity)) state.activity = [];
            lastSelectedResultStudentId = "";
            lastSelectedReportStudentId = "";
            logActivity(`Imported backup file "${file.name}".`);
            syncSchoolBrand();
            renderCurrentView();
            showToast("Backup data imported successfully.", "success");
          },
        });
      } catch (err) {
        showToast("Could not parse JSON file. Make sure it is a valid backup.", "error");
      }
    };
    reader.onerror = () => showToast("Failed to read selected file.", "error");
    reader.readAsText(file);
  }

  function confirmResetDemoData() {
    openConfirmModal({
      title: "Reset Demo Data",
      message: "This will replace all current records with the default sample students, classes, subjects, and results.",
      confirmLabel: "Reset Demo Data",
      isDanger: false,
      onConfirm: () => {
        state = createDemoData();
        lastSelectedResultStudentId = "";
        lastSelectedReportStudentId = "";
        persist();
        renderCurrentView();
        showToast("Demo data has been restored.", "success");
      },
    });
  }

  function confirmClearAllData() {
    openConfirmModal({
      title: "Clear All Data",
      message: "This will permanently remove all students, classes, subjects, and results from LocalStorage. This action cannot be undone unless you have exported a backup.",
      confirmLabel: "Clear Everything",
      isDanger: true,
      onConfirm: () => {
        state = createEmptyData();
        lastSelectedResultStudentId = "";
        lastSelectedReportStudentId = "";
        persist();
        renderCurrentView();
        showToast("All records cleared from LocalStorage.", "success");
      },
    });
  }

  // =========================================================
  // Shared Empty State Helper
  // =========================================================

  function renderEmptyState({ title, desc, ctaLabel = "", ctaId = "" }) {
    return `
      <div class="empty-state">
        <div class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="9" y1="15" x2="15" y2="15"/>
          </svg>
        </div>
        <h3 class="empty-title">${escapeHtml(title)}</h3>
        <p class="empty-desc">${escapeHtml(desc)}</p>
        ${ctaLabel ? `<button type="button" class="btn btn-primary btn-sm" id="${escapeHtml(ctaId)}">${escapeHtml(ctaLabel)}</button>` : ""}
      </div>`;
  }

  // =========================================================
  // Event Wiring & Boot
  // =========================================================

  function bindGlobalEvents() {
    // Sidebar navigation buttons
    document.querySelectorAll("#sidebarNav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        if (view === "add-student") {
          openAddStudentView();
        } else {
          navigateTo(view);
        }
      });
    });

    // Quick data-goto links
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.goto));
    });

    // Topbar CTA button
    document.getElementById("topbarPrimaryBtn").addEventListener("click", () => {
      const meta = VIEW_META[currentView];
      if (meta && meta.ctaAction) meta.ctaAction();
    });

    // Mobile drawer controls
    document.getElementById("menuToggleBtn").addEventListener("click", openSidebarMobile);
    document.getElementById("sidebarCloseBtn").addEventListener("click", closeSidebarMobile);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeSidebarMobile);

    // Students view filters
    document.getElementById("studentSearchInput").addEventListener("input", renderStudentsTable);
    document.getElementById("studentClassFilter").addEventListener("change", () => {
      populateStudentFilters();
      renderStudentsTable();
    });
    document.getElementById("studentSectionFilter").addEventListener("change", renderStudentsTable);
    document.getElementById("resetStudentFiltersBtn").addEventListener("click", resetStudentFilters);

    // Student add/edit form
    document.getElementById("stClass").addEventListener("change", (ev) => {
      populateStudentFormSections(ev.target.value);
    });
    document.getElementById("studentForm").addEventListener("submit", handleStudentFormSubmit);
    document.getElementById("cancelEditStudentBtn").addEventListener("click", () => {
      resetStudentFormToAdd();
      navigateTo("students");
    });
    document.getElementById("resetStudentFormBtn").addEventListener("click", () => {
      setTimeout(() => {
        clearFormErrors(document.getElementById("studentForm"));
        if (!document.getElementById("editingStudentOriginalId").value) {
          document.getElementById("stId").value = generateNextStudentId();
        }
      }, 0);
    });

    // Manage Results selectors & filters
    document.getElementById("resultClassFilter").addEventListener("change", () => {
      lastSelectedResultStudentId = "";
      populateResultsSelectors();
      renderResultEditor();
    });
    document.getElementById("resultStudentSelect").addEventListener("change", (ev) => {
      lastSelectedResultStudentId = ev.target.value;
      renderResultEditor();
    });
    document.getElementById("resultsTableSearch").addEventListener("input", renderAllResultsTable);
    document.getElementById("resultsTableClassFilter").addEventListener("change", renderAllResultsTable);
    document.getElementById("resultsStatusFilter").addEventListener("change", renderAllResultsTable);

    // Subjects form
    document.getElementById("subjectForm").addEventListener("submit", handleSubjectFormSubmit);
    document.getElementById("cancelEditSubjectBtn").addEventListener("click", resetSubjectForm);

    // Classes form
    document.getElementById("classForm").addEventListener("submit", handleClassFormSubmit);
    document.getElementById("cancelEditClassBtn").addEventListener("click", resetClassForm);

    // Reports controls
    document.getElementById("reportClassFilter").addEventListener("change", () => {
      lastSelectedReportStudentId = "";
      populateReportSelectors();
      renderMarksheet();
    });
    document.getElementById("reportStudentSelect").addEventListener("change", (ev) => {
      lastSelectedReportStudentId = ev.target.value;
      renderMarksheet();
    });
    document.getElementById("printReportBtn").addEventListener("click", handlePrintReport);

    // Settings controls
    document.getElementById("settingsForm").addEventListener("submit", handleSettingsFormSubmit);
    document.getElementById("exportDataBtn").addEventListener("click", exportDataAsJson);
    document.getElementById("importDataInput").addEventListener("change", handleImportData);
    document.getElementById("resetDemoBtn").addEventListener("click", confirmResetDemoData);
    document.getElementById("clearAllDataBtn").addEventListener("click", confirmClearAllData);

    // Profile modal close handlers
    document.getElementById("closeProfileModalBtn").addEventListener("click", closeStudentProfileModal);
    document.getElementById("profileModal").addEventListener("click", (ev) => {
      if (ev.target === ev.currentTarget) closeStudentProfileModal();
    });

    // Confirmation modal handlers
    document.getElementById("confirmCancelBtn").addEventListener("click", closeConfirmModal);
    document.getElementById("confirmCancelXBtn").addEventListener("click", closeConfirmModal);
    document.getElementById("confirmModal").addEventListener("click", (ev) => {
      if (ev.target === ev.currentTarget) closeConfirmModal();
    });
    document.getElementById("confirmAcceptBtn").addEventListener("click", () => {
      const fn = confirmCallback;
      closeConfirmModal();
      if (typeof fn === "function") fn();
    });

    // Escape key closes open overlays
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (!document.getElementById("confirmModal").classList.contains("hidden")) {
          closeConfirmModal();
        } else if (!document.getElementById("profileModal").classList.contains("hidden")) {
          closeStudentProfileModal();
        } else if (document.getElementById("sidebar").classList.contains("open")) {
          closeSidebarMobile();
        }
      }
    });
  }

  // Initialize App
  document.addEventListener("DOMContentLoaded", () => {
    bindGlobalEvents();
    resetStudentFormToAdd();
    syncSchoolBrand();
    renderDashboard();
  });
})();
