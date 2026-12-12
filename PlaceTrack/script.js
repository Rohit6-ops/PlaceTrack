const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const search = document.getElementById("search");
const STORAGE_KEY = "placetrack_applications";

let applications = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

document.getElementById("today").textContent =
  new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
document.getElementById("date").value = new Date().toISOString().slice(0, 10);

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function updateDashboard() {
  document.getElementById("totalCount").textContent = applications.length;
  document.getElementById("interviewCount").textContent = applications.filter(a => a.status === "Interview").length;
  document.getElementById("selectedCount").textContent = applications.filter(a => a.status === "Selected").length;
  document.getElementById("rejectedCount").textContent = applications.filter(a => a.status === "Rejected").length;
}

function renderApplications() {
  const keyword = search.value.toLowerCase();
  const filtered = applications.filter(a => a.company.toLowerCase().includes(keyword));
  list.innerHTML = "";

  filtered.forEach(app => {
    const row = document.createElement("tr");
    [app.company, app.role, app.date].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const statusCell = document.createElement("td");
    const select = document.createElement("select");
    ["Applied", "Interview", "Selected", "Rejected"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = app.status === status;
      select.appendChild(option);
    });
    select.addEventListener("change", () => {
      app.status = select.value;
      saveApplications();
      updateDashboard();
      renderApplications();
    });
    statusCell.appendChild(select);
    row.appendChild(statusCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete";
    deleteButton.addEventListener("click", () => {
      applications = applications.filter(item => item.id !== app.id);
      saveApplications();
      updateDashboard();
      renderApplications();
    });
    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);
    list.appendChild(row);
  });

  document.getElementById("emptyMessage").style.display = filtered.length ? "none" : "block";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const application = {
    id: Date.now(),
    company: document.getElementById("company").value.trim(),
    role: document.getElementById("role").value.trim(),
    date: document.getElementById("date").value,
    status: document.getElementById("status").value
  };
  if (!application.company || !application.role) return;
  applications.push(application);
  saveApplications();
  updateDashboard();
  renderApplications();
  form.reset();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
});

search.addEventListener("input", renderApplications);
updateDashboard();
renderApplications();
