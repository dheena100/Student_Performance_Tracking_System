// ================= DATA ARCHITECTURE STATE CONTROLLER =================
let students = JSON.parse(localStorage.getItem("spts_students")) || [
    { id: "1", name: "Alice Vance", dept: "Computer Science", marks: 92 },
    { id: "2", name: "Devon Miller", dept: "Electrical Engineering", marks: 45 }
];
let courses = JSON.parse(localStorage.getItem("spts_courses")) || [
    { id: "c1", code: "CS-302", title: "Data Structures", dept: "Computer Science", credits: 4 },
    { id: "c2", code: "EE-101", title: "Circuit Analysis", dept: "Electrical Engineering", credits: 3 }
];
let events = JSON.parse(localStorage.getItem("spts_events")) || [
    { id: "e1", name: "TechXplore Hackathon", date: "2026-10-14", venue: "Main Arena Auditorium" },
    { id: "e2", name: "Dean's Leadership Forum", date: "2026-11-02", venue: "Conference Block-B" }
];
let libraryLogs = JSON.parse(localStorage.getItem("spts_library")) || [
    { id: "l1", title: "Introduction to Algorithms", student: "Alice Vance", date: "2026-06-01", status: "Issued" }
];

let activeEditId = null;

// ================= FRAMEWORK CONTROLLER & ROUTER =================
document.querySelectorAll(".nav-item").forEach(tabTrigger => {
    tabTrigger.addEventListener("click", function() {
        document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(view => view.classList.remove("active"));
        
        this.classList.add("active");
        const targetViewId = this.getAttribute("data-target");
        document.getElementById(targetViewId).classList.add("active");
    });
});

// ================= MODAL WINDOW PORTAL ROUTING =================
document.querySelectorAll(".open-modal-btn").forEach(btn => {
    btn.addEventListener("click", function() {
        const modalId = this.getAttribute("data-modal");
        activeEditId = null; 
        document.getElementById(modalId).style.display = "flex";
    });
});

document.querySelectorAll(".close-modal-btn").forEach(btn => {
    btn.addEventListener("click", function() {
        this.closest(".modal").style.display = "none";
    });
});

window.onclick = (e) => {
    if (e.target.classList.contains("modal")) { e.target.style.display = "none"; }
};

// ================= SUB-SYSTEM PIPELINE: STUDENT MODULE =================
const runStudentPipeline = () => {
    const table = document.getElementById("studentTable");
    const search = document.getElementById("searchInput").value.toLowerCase().trim();
    const filter = document.getElementById("deptFilter").value;

    const matched = students.filter(s => {
        return s.name.toLowerCase().includes(search) && (filter === "all" || s.dept === filter);
    });

    table.innerHTML = "";
    matched.forEach(s => {
        let badge = s.marks >= 85 ? "Excellent" : s.marks >= 50 ? "Average" : "Probation";
        let badgeCls = s.marks >= 85 ? "badge-excellent" : s.marks >= 50 ? "badge-average" : "badge-poor";
        
        table.innerHTML += `<tr>
            <td><strong>${s.name}</strong></td>
            <td>${s.dept}</td>
            <td>${s.marks}%</td>
            <td><span class="badge ${badgeCls}">${badge}</span></td>
            <td>
                <button class="action-btn edit" onclick="triggerEditStudent('${s.id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="action-btn delete" onclick="triggerDeleteStudent('${s.id}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });
    calculateKPIs();
};

const calculateKPIs = () => {
    document.getElementById("totalStudents").innerText = students.length;
    if(students.length === 0) {
        document.getElementById("classAverage").innerText = "0%";
        document.getElementById("alertCount").innerText = "0";
        return;
    }
    const sum = students.reduce((acc, curr) => acc + curr.marks, 0);
    document.getElementById("classAverage").innerText = `${Math.round(sum / students.length)}%`;
    document.getElementById("alertCount").innerText = students.filter(s => s.marks < 50).length;
};

document.getElementById("saveStudentBtn").onclick = function() {
    const name = document.getElementById("studName").value.trim();
    const dept = document.getElementById("studDept").value;
    const marks = parseInt(document.getElementById("studMarks").value, 10);

    if(!name || isNaN(marks)) return alert("Invalid Form Submission Data.");

    if(!activeEditId) {
        students.push({ id: Date.now().toString(), name, dept, marks });
    } else {
        students = students.map(s => s.id === activeEditId ? { id: activeEditId, name, dept, marks } : s);
    }
    localStorage.setItem("spts_students", JSON.stringify(students));
    document.getElementById("studentModal").style.display = "none";
    runStudentPipeline();
};

window.triggerEditStudent = (id) => {
    const match = students.find(s => s.id === id);
    activeEditId = id;
    document.getElementById("studName").value = match.name;
    document.getElementById("studDept").value = match.dept;
    document.getElementById("studMarks").value = match.marks;
    document.getElementById("studentModal").style.display = "flex";
};

window.triggerDeleteStudent = (id) => {
    if(confirm("Confirm deletion process?")) {
        students = students.filter(s => s.id !== id);
        localStorage.setItem("spts_students", JSON.stringify(students));
        runStudentPipeline();
    }
};

// ================= SUB-SYSTEM PIPELINE: SEMESTER MODULE =================
const runSemesterPipeline = () => {
    const table = document.getElementById("semesterTable");
    table.innerHTML = "";
    courses.forEach(c => {
        table.innerHTML += `<tr>
            <td><code>${c.code}</code></td>
            <td>${c.title}</td>
            <td>${c.dept}</td>
            <td><strong>${c.credits} Units</strong></td>
            <td><button class="action-btn delete" onclick="deleteCourse('${c.id}')"><i class="fa-solid fa-trash"></i></button></td>
        </tr>`;
    });
    document.getElementById("totalCourses").innerText = courses.length;
};

document.getElementById("saveCourseBtn").onclick = () => {
    const code = document.getElementById("courseCode").value.trim();
    const title = document.getElementById("courseTitle").value.trim();
    const dept = document.getElementById("courseDept").value;
    const credits = parseInt(document.getElementById("courseCredits").value, 10);

    if(!code || !title || isNaN(credits)) return alert("Complete fields accurately.");
    courses.push({ id: Date.now().toString(), code, title, dept, credits });
    localStorage.setItem("spts_courses", JSON.stringify(courses));
    document.getElementById("semesterModal").style.display = "none";
    runSemesterPipeline();
};

window.deleteCourse = (id) => {
    courses = courses.filter(c => c.id !== id);
    localStorage.setItem("spts_courses", JSON.stringify(courses));
    runSemesterPipeline();
};

// ================= SUB-SYSTEM PIPELINE: EVENTS MODULE =================
const runEventsPipeline = () => {
    const container = document.getElementById("eventsContainer");
    container.innerHTML = "";
    events.forEach(e => {
        container.innerHTML += `
        <div class="event-card">
            <div>
                <h3>${e.name}</h3>
                <div class="event-details">
                    <p><i class="fa-solid fa-clock"></i> Scheduled: ${e.date}</p>
                    <p><i class="fa-solid fa-location-dot"></i> Venue: ${e.venue}</p>
                </div>
            </div>
            <button class="action-btn delete" style="width:fit-content" onclick="deleteEvent('${e.id}')">Cancel Event</button>
        </div>`;
    });
};

document.getElementById("saveEventBtn").onclick = () => {
    const name = document.getElementById("eventName").value.trim();
    const date = document.getElementById("eventDate").value;
    const venue = document.getElementById("eventVenue").value.trim();

    if(!name || !date || !venue) return alert("Verify parameters.");
    events.push({ id: Date.now().toString(), name, date, venue });
    localStorage.setItem("spts_events", JSON.stringify(events));
    document.getElementById("eventModal").style.display = "none";
    runEventsPipeline();
};

window.deleteEvent = (id) => {
    events = events.filter(e => e.id !== id);
    localStorage.setItem("spts_events", JSON.stringify(events));
    runEventsPipeline();
};

// ================= SUB-SYSTEM PIPELINE: LIBRARY MODULE =================
const runLibraryPipeline = () => {
    const table = document.getElementById("libraryTable");
    table.innerHTML = "";
    libraryLogs.forEach(l => {
        table.innerHTML += `<tr>
            <td><strong>${l.title}</strong></td>
            <td>${l.student}</td>
            <td>${l.date}</td>
            <td><span class="badge badge-active">${l.status}</span></td>
            <td><button class="action-btn delete" onclick="returnAsset('${l.id}')"><i class="fa-solid fa-rotate-left"></i> Return</button></td>
        </tr>`;
    });
};

document.getElementById("saveBookBtn").onclick = () => {
    const title = document.getElementById("bookTitle").value.trim();
    const student = document.getElementById("borrowerName").value.trim();
    const date = document.getElementById("checkoutDate").value;

    if(!title || !student || !date) return alert("Check all metadata rows.");
    libraryLogs.push({ id: Date.now().toString(), title, student, date, status: "Issued" });
    localStorage.setItem("spts_library", JSON.stringify(libraryLogs));
    document.getElementById("libraryModal").style.display = "none";
    runLibraryPipeline();
};

window.returnAsset = (id) => {
    libraryLogs = libraryLogs.filter(l => l.id !== id);
    localStorage.setItem("spts_library", JSON.stringify(libraryLogs));
    runLibraryPipeline();
};

// ================= CONTROLLER INITIALIZATION ENGINE =================
document.getElementById("searchInput").addEventListener("keyup", runStudentPipeline);
document.getElementById("deptFilter").addEventListener("change", runStudentPipeline);

const initSystemBootstrap = () => {
    runStudentPipeline();
    runSemesterPipeline();
    runEventsPipeline();
    runLibraryPipeline();
};

initSystemBootstrap();