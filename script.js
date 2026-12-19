// ===============================
// FITSTREAK - JAVASCRIPT
// ===============================

const STORAGE_KEY = "fitstreak_entries_v2";
const GOAL_KEY = "fitstreak_goal_v2";

let activities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let weeklyGoal = Number(localStorage.getItem(GOAL_KEY)) || 150;
let editingId = null;

// HTML Elements
const activityForm = document.getElementById("activityForm");
const activityDate = document.getElementById("activityDate");
const activityType = document.getElementById("activityType");
const activityMinutes = document.getElementById("activityMinutes");
const energyLevel = document.getElementById("energyLevel");
const activityNote = document.getElementById("activityNote");
const submitBtn = document.getElementById("submitBtn");

// Today's local date
function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

activityDate.value = getLocalDate();
document.getElementById("weeklyGoal").value = weeklyGoal;


// Save data
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    localStorage.setItem(GOAL_KEY, weeklyGoal);
}


// Date helpers
function parseLocalDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function getMonday(date) {
    const result = new Date(date);
    const day = result.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    result.setDate(result.getDate() + difference);
    result.setHours(0, 0, 0, 0);

    return result;
}

function isCurrentWeek(dateString) {
    const date = parseLocalDate(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monday = getMonday(today);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 7);

    return date >= monday && date < sunday;
}


// Form submission
activityForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = activityDate.value;
    const type = activityType.value;
    const minutes = Number(activityMinutes.value);
    const energy = Number(energyLevel.value);
    const note = activityNote.value.trim();

    if (!date || !type || !energyLevel.value) {
        alert("Please fill in all required fields.");
        return;
    }

    if (!Number.isInteger(minutes) || minutes <= 0) {
        alert("Please enter a positive whole number of minutes.");
        return;
    }

    if (!Number.isInteger(energy) || energy < 1 || energy > 5) {
        alert("Please select an energy level from 1 to 5.");
        return;
    }

    const selectedDate = parseLocalDate(date);
    const today = parseLocalDate(getLocalDate());

    if (selectedDate > today) {
        alert("Please select today or an earlier date.");
        return;
    }

    if (editingId !== null) {
        const index = activities.findIndex(item => item.id === editingId);

        if (index !== -1) {
            activities[index] = {
                id: editingId,
                date,
                type,
                minutes,
                energy,
                note
            };
        }

        editingId = null;
        submitBtn.textContent = "Save Activity";

    } else {
        activities.push({
            id: Date.now(),
            date,
            type,
            minutes,
            energy,
            note
        });
    }

    saveData();
    activityForm.reset();
    activityDate.value = getLocalDate();

    updateApp();
});


// Display history
function displayHistory() {
    const historyList = document.getElementById("historyList");

    const category = document.getElementById("filterCategory").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const search = document.getElementById("searchActivity")
        .value.trim().toLowerCase();

    const filtered = activities
        .filter(item => {
            const categoryMatch =
                category === "All" || item.type === category;

            const startMatch =
                !startDate || item.date >= startDate;

            const endMatch =
                !endDate || item.date <= endDate;

            const searchMatch =
                item.type.toLowerCase().includes(search) ||
                item.note.toLowerCase().includes(search);

            return categoryMatch &&
                startMatch &&
                endMatch &&
                searchMatch;
        })
        .sort((a, b) =>
            b.date.localeCompare(a.date) || b.id - a.id
        );

    if (filtered.length === 0) {
        historyList.innerHTML =
            '<p class="empty-message">No activities found.</p>';
        return;
    }

    historyList.innerHTML = "";

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "history-item";

        const title = document.createElement("h3");
        title.textContent = item.type;

        const details = document.createElement("p");
        details.textContent =
            `${item.date} | ${item.minutes} minutes`;

        const energy = document.createElement("p");
        energy.textContent = `Energy after activity: ${item.energy}/5`;

        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(energy);

        if (item.note) {
            const note = document.createElement("p");
            note.textContent = `Note: ${item.note}`;
            card.appendChild(note);
        }

        const actions = document.createElement("div");
        actions.className = "history-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editActivity(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteActivity(item.id));

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        card.appendChild(actions);

        historyList.appendChild(card);
    });
}


// Edit activity
function editActivity(id) {
    const item = activities.find(activity => activity.id === id);

    if (!item) return;

    editingId = id;

    activityDate.value = item.date;
    activityType.value = item.type;
    activityMinutes.value = item.minutes;
    energyLevel.value = item.energy;
    activityNote.value = item.note;

    submitBtn.textContent = "Update Activity";

    document.getElementById("add-activity")
        .scrollIntoView({ behavior: "smooth" });
}


// Delete activity
function deleteActivity(id) {
    const confirmed = confirm("Are you sure you want to delete this activity?");

    if (!confirmed) return;

    activities = activities.filter(item => item.id !== id);

    if (editingId === id) {
        editingId = null;
        activityForm.reset();
        activityDate.value = getLocalDate();
        submitBtn.textContent = "Save Activity";
    }

    saveData();
    updateApp();
}


// Filters
document.getElementById("filterCategory")
    .addEventListener("change", displayHistory);

document.getElementById("startDate")
    .addEventListener("change", displayHistory);

document.getElementById("endDate")
    .addEventListener("change", displayHistory);

document.getElementById("searchActivity")
    .addEventListener("input", displayHistory);

document.getElementById("clearFiltersBtn")
    .addEventListener("click", function() {
        document.getElementById("filterCategory").value = "All";
        document.getElementById("startDate").value = "";
        document.getElementById("endDate").value = "";
        document.getElementById("searchActivity").value = "";

        displayHistory();
    });


// Save weekly goal
document.getElementById("saveGoalBtn")
    .addEventListener("click", function() {
        const goal = Number(
            document.getElementById("weeklyGoal").value
        );

        if (!Number.isInteger(goal) || goal <= 0) {
            alert("Please enter a positive whole-number goal.");
            return;
        }

        weeklyGoal = goal;
        saveData();
        updateApp();

        alert("Weekly goal saved!");
    });


// Dashboard
function updateDashboard() {
    const today = getLocalDate();

    const todayMinutes = activities
        .filter(item => item.date === today)
        .reduce((sum, item) => sum + item.minutes, 0);

    const weekActivities = activities.filter(item =>
        isCurrentWeek(item.date)
    );

    const weeklyMinutes = weekActivities
        .reduce((sum, item) => sum + item.minutes, 0);

    document.getElementById("todayMinutes").textContent =
        todayMinutes;

    document.getElementById("weeklyMinutes").textContent =
        weeklyMinutes;

    document.getElementById("totalActivities").textContent =
        activities.length;

    document.getElementById("reportTotalMinutes").textContent =
        weeklyMinutes + " minutes";

    const percentage = Math.min(
        (weeklyMinutes / weeklyGoal) * 100,
        100
    );

    document.getElementById("goalProgressBar").style.width =
        percentage + "%";

    document.getElementById("goalProgressText").textContent =
        `${weeklyMinutes} / ${weeklyGoal} minutes (${Math.round(percentage)}%)`;
}


// Smart alerts
function updateAlerts() {
    const today = parseLocalDate(getLocalDate());

    const inactivityAlert =
        document.getElementById("inactivityAlert");

    const goalAlert =
        document.getElementById("goalAlert");

    if (activities.length === 0) {
        inactivityAlert.textContent =
            "Welcome! Log your first activity to get started.";
    } else {
        const latestDate = activities
            .map(item => parseLocalDate(item.date))
            .reduce((latest, date) =>
                date > latest ? date : latest
            );

        const daysSince = Math.floor(
            (today - latestDate) / 86400000
        );

        if (daysSince >= 3) {
            inactivityAlert.textContent =
                `No activity recorded for ${daysSince} days. Consider taking a movement break!`;
        } else if (daysSince === 0) {
            inactivityAlert.textContent =
                "Great! You've recorded activity today.";
        } else {
            inactivityAlert.textContent =
                `Your last recorded activity was ${daysSince} day(s) ago.`;
        }
    }

    const weeklyMinutes = activities
        .filter(item => isCurrentWeek(item.date))
        .reduce((sum, item) => sum + item.minutes, 0);

    const remaining = Math.max(0, weeklyGoal - weeklyMinutes);

    if (remaining === 0) {
        goalAlert.textContent =
            "Congratulations! You've reached your weekly activity goal!";
    } else {
        goalAlert.textContent =
            `You're ${remaining} minutes short of this week's goal.`;
    }
}


// Weekly chart
function updateChart() {
    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    const today = new Date();
    const monday = getMonday(today);

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    const dailyTotals = [];

    days.forEach((day, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const dayNumber = String(date.getDate()).padStart(2, "0");
        const dateString = `${year}-${month}-${dayNumber}`;

        const total = activities
            .filter(item => item.date === dateString)
            .reduce((sum, item) => sum + item.minutes, 0);

        dailyTotals.push({ day, total });
    });

    const maxTotal = Math.max(
        30,
        ...dailyTotals.map(item => item.total)
    );

    dailyTotals.forEach(item => {
        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("div");
        label.className = "chart-label";

        const dayName = document.createElement("span");
        dayName.textContent = item.day;

        const minutes = document.createElement("span");
        minutes.textContent = item.total + " min";

        label.appendChild(dayName);
        label.appendChild(minutes);

        const bar = document.createElement("div");
        bar.className = "chart-bar";
        bar.style.width =
            (item.total / maxTotal * 100) + "%";

        row.appendChild(label);
        row.appendChild(bar);

        chart.appendChild(row);
    });
}


// Update everything
function updateApp() {
    displayHistory();
    updateDashboard();
    updateAlerts();
    updateChart();
}


// Start application
updateApp();