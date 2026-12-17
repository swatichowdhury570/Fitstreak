// =================================
// FITSTREAK - ACTIVITY TRACKER
// =================================

// Load saved records from browser
let activities = JSON.parse(
    localStorage.getItem("fitstreakActivities") || "[]"
);

// Load weekly goal
let weeklyGoal = Number(
    localStorage.getItem("fitstreakGoal") || 300
);

// Today's date
function todayDate() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Set today's date in form
document.getElementById("date").value = todayDate();

// Save data permanently in browser
function saveData() {
    localStorage.setItem(
        "fitstreakActivities",
        JSON.stringify(activities)
    );

    localStorage.setItem(
        "fitstreakGoal",
        weeklyGoal
    );
}

// Last 7 days including today
function lastSevenDays() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(today);
    start.setDate(today.getDate() - 6);

    return activities.filter(item => {
        return item.date >= formatDate(start) &&
               item.date <= todayDate();
    });
}

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
}

// =================================
// ADD NEW ACTIVITY
// =================================

document.getElementById("activityForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const date = document.getElementById("date").value;
    const activity = document.getElementById("activity").value;
    const minutes = Number(document.getElementById("minutes").value);
    const energy = Number(document.getElementById("energy").value);

    if (!date || !activity || !minutes || !energy) {
        alert("Please fill in all fields.");
        return;
    }

    if (date > todayDate()) {
        alert("Future dates are not allowed.");
        return;
    }

    if (!Number.isInteger(minutes) || minutes <= 0) {
        alert("Enter a positive whole number of minutes.");
        return;
    }

    if (!Number.isInteger(energy) ||
        energy < 1 || energy > 5) {
        alert("Energy rating must be between 1 and 5.");
        return;
    }

    activities.push({
        id: Date.now(),
        date,
        activity,
        minutes,
        energy
    });

    saveData();

    this.reset();
    document.getElementById("date").value = todayDate();

    updateDashboard();

    alert("Activity saved successfully!");
});

// =================================
// DISPLAY ACTIVITY HISTORY
// =================================

function displayHistory() {

    const records = document.getElementById("records");
    const search = document.getElementById("search")
        .value.toLowerCase();

    const filter = document.getElementById("filter").value;

    records.innerHTML = "";

    const sorted = [...activities].sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
    );

    const filtered = sorted.filter(item => {

        const matchesSearch =
            item.activity.toLowerCase().includes(search) ||
            item.date.includes(search);

        const matchesFilter =
            filter === "" || item.activity === filter;

        return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
        records.innerHTML = "<p>No activities found.</p>";
        return;
    }

    filtered.forEach(item => {

        const div = document.createElement("div");
        div.className = "record";

        const info = document.createElement("p");
        info.textContent =
            item.date + " | " + item.activity +
            " | " + item.minutes + " minutes" +
            " | Energy: " + item.energy + "/5";

        const editBtn = document.createElement("button");
        editBtn.className = "edit";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            editActivity(item.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteActivity(item.id);
        });

        div.appendChild(info);
        div.appendChild(editBtn);
        div.appendChild(deleteBtn);

        records.appendChild(div);
    });
}

// Search and filter
document.getElementById("search")
.addEventListener("input", displayHistory);

document.getElementById("filter")
.addEventListener("change", displayHistory);

// =================================
// EDIT ACTIVITY
// =================================

function editActivity(id) {

    const item = activities.find(a => a.id === id);

    if (!item) return;

    const newDate = prompt("Enter date (YYYY-MM-DD):", item.date);
    if (newDate === null) return;

    const newActivity = prompt(
        "Enter activity:",
        item.activity
    );
    if (newActivity === null) return;

    const newMinutes = prompt(
        "Enter active minutes:",
        item.minutes
    );
    if (newMinutes === null) return;

    const newEnergy = prompt(
        "Enter energy rating (1 to 5):",
        item.energy
    );
    if (newEnergy === null) return;

    const parsedMinutes = Number(newMinutes);
    const parsedEnergy = Number(newEnergy);

    const validDate =
        /^\d{4}-\d{2}-\d{2}$/.test(newDate) &&
        !isNaN(new Date(newDate + "T00:00:00").getTime()) &&
        formatDate(new Date(newDate + "T00:00:00")) === newDate;

    if (!validDate || newDate > todayDate()) {
        alert("Please enter a valid date.");
        return;
    }

    if (!newActivity.trim() ||
        !Number.isInteger(parsedMinutes) ||
        parsedMinutes <= 0 ||
        !Number.isInteger(parsedEnergy) ||
        parsedEnergy < 1 || parsedEnergy > 5) {

        alert("Invalid information. Please try again.");
        return;
    }

    item.date = newDate;
    item.activity = newActivity.trim();
    item.minutes = parsedMinutes;
    item.energy = parsedEnergy;

    saveData();
    updateDashboard();

    alert("Activity updated!");
}

// =================================
// DELETE ACTIVITY
// =================================

function deleteActivity(id) {

    if (!confirm("Are you sure you want to delete this activity?")) {
        return;
    }

    activities = activities.filter(item => item.id !== id);

    saveData();
    updateDashboard();
}

// =================================
// WEEKLY DASHBOARD
// =================================

function updateDashboard() {

    const week = lastSevenDays();

    const total = week.reduce(
        (sum, item) => sum + item.minutes, 0
    );

    const activeDates = new Set(
        week.map(item => item.date)
    );

    document.getElementById("totalMinutes")
        .textContent = total;

    document.getElementById("activeDays")
        .textContent = activeDates.size;

    document.getElementById("goalDisplay")
        .textContent = weeklyGoal;

    const progress = Math.min(
        (total / weeklyGoal) * 100, 100
    );

    const progressBar =
        document.getElementById("progressBar");

    progressBar.max = weeklyGoal;
    progressBar.value = total;

    document.getElementById("progressText")
        .textContent =
        total + " / " + weeklyGoal +
        " minutes (" + Math.round(progress) + "%)";

    displayHistory();
    drawChart();
    showAlerts(total);
}

// =================================
// SET WEEKLY GOAL
// =================================

document.getElementById("setGoal")
.addEventListener("click", function() {

    const value = Number(
        document.getElementById("goalInput").value
    );

    if (!Number.isInteger(value) || value <= 0) {
        alert("Please enter a positive whole-number goal.");
        return;
    }

    weeklyGoal = value;

    saveData();
    updateDashboard();

    document.getElementById("goalInput").value = "";

    alert("Weekly goal updated!");
});

// =================================
// ACTIVITY CHART
// =================================

function drawChart() {

    const canvas = document.getElementById("activityChart");
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth || 300;
    const height = 260;

    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const activitiesByType = {};

    lastSevenDays().forEach(item => {

        activitiesByType[item.activity] =
            (activitiesByType[item.activity] || 0) +
            item.minutes;
    });

    const names = Object.keys(activitiesByType);
    const values = Object.values(activitiesByType);

    ctx.clearRect(0, 0, width, height);

    if (names.length === 0) {
        ctx.fillStyle = "#555";
        ctx.font = "15px Arial";
        ctx.fillText("No activity data yet.", 15, 40);
        return;
    }

    const maxValue = Math.max(...values, 1);
    const barWidth = Math.max(
        15,
        (width - 40) / names.length - 15
    );

    const gap = 15;
    const startX = 20;
    const chartHeight = 175;

    names.forEach((name, i) => {

        const x = startX + i * (barWidth + gap);

        const barHeight =
            (values[i] / maxValue) * chartHeight;

        const y = chartHeight - barHeight + 10;

        ctx.fillStyle = "#20b2aa";

        ctx.fillRect(
            x, y, barWidth, barHeight
        );

        ctx.fillStyle = "#263445";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            values[i],
            x + barWidth / 2,
            y - 5
        );

        ctx.save();
        ctx.translate(
            x + barWidth / 2,
            chartHeight + 28
        );

        ctx.rotate(-0.3);

        ctx.fillText(name, 0, 0);

        ctx.restore();
    });
}

// =================================
// SMART ALERTS
// =================================

function showAlerts(total) {

    const alertsList =
        document.getElementById("alertsList");

    alertsList.innerHTML = "";

    function addAlert(message) {

        const div = document.createElement("div");
        div.textContent = message;

        alertsList.appendChild(div);
    }

    const remaining = Math.max(
        0, weeklyGoal - total
    );

    if (remaining === 0) {

        addAlert("Congratulations! You reached your weekly goal!");

    } else {

        addAlert(
            "You're " + remaining +
            " minutes short of this week's goal."
        );
    }

    if (activities.length === 0) {

        addAlert("No activity logged yet. Time to get moving!");

    } else {

        const latestDate = activities
            .map(item => item.date)
            .sort()
            .pop();

        const latest = new Date(
            latestDate + "T00:00:00"
        );

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const difference = Math.floor(
            (today - latest) / 86400000
        );

        if (difference >= 3) {

            addAlert(
                "No activity logged for " +
                difference + " days. Time to move!"
            );

        } else {

            addAlert("Great! Keep recording your activities.");
        }
    }
}

// =================================
// START APPLICATION
// =================================

updateDashboard();
