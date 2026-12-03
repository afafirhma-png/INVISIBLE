/* Main interface, navigation, simulation, and report logic. */
document.addEventListener("DOMContentLoaded", function () {
  const $ = (id) => document.getElementById(id);
  const store = window.InvisibleStore;
  let currentUser = { name: "Demo User", role: "Business Owner" };
  const pages = ["dashboard", "dependencies", "analysis", "recovery", "reports"];

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
  }
  function goTo(page) {
    pages.forEach(name => {
      $("page-" + name).classList.toggle("active-page", name === page);
      document.querySelector('[data-page="' + name + '"]').classList.toggle("active", name === page);
    });
    const titles = { dashboard: "Dashboard", dependencies: "Dependency Mapping", analysis: "Disruption Analysis", recovery: "Recovery Plan", reports: "Risk Reports" };
    $("page-title").textContent = titles[page];
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function riskPill(risk) { return '<span class="pill ' + risk + '">' + escapeHTML(risk) + ' Risk</span>'; }
  function resourceById(id) { return store.getData().resources.find(item => item.id === Number(id)); }

  function renderDashboard() {
    const data = store.getData();
    $("stat-resources").textContent = data.resources.length;
    $("stat-high").textContent = data.resources.filter(x => x.risk === "High").length;
    $("stat-disruptions").textContent = data.history.length;
    $("stat-actions").textContent = data.actions.length;
    $("dashboard-dependencies").innerHTML = data.resources.slice(0, 5).map(item =>
      '<div class="compact-item"><div><strong>' + escapeHTML(item.name) + '</strong><small>' + escapeHTML(item.category) + '</small></div>' + riskPill(item.risk) + '</div>'
    ).join("") || '<p class="empty-small">No resources added yet.</p>';
    const pending = data.actions.filter(x => !x.done).slice(0, 3);
    $("dashboard-actions").innerHTML = pending.map(item =>
      '<div class="action-item"><span class="check-mark">✓</span><div><strong>' + escapeHTML(item.title) + '</strong><p>' + escapeHTML(item.detail || "Recovery action") + '</p></div></div>'
    ).join("") || '<p class="empty-small">All recovery actions are completed.</p>';
    $("dashboard-history").innerHTML = historyTable(data.history.slice(0, 4));
  }

  function renderDependencies() {
    const resources = store.getData().resources;
    $("dependency-list").innerHTML = resources.map(item => {
      const parent = item.dependsOn ? resourceById(item.dependsOn) : null;
      return '<article class="resource-card"><div class="resource-card-top"><span class="resource-meta">' + escapeHTML(item.category) + '</span>' + riskPill(item.risk) + '</div><h3>' + escapeHTML(item.name) + '</h3><p>Depends on: <strong>' + (parent ? escapeHTML(parent.name) : "No direct dependency") + '</strong></p><div class="alternative"><strong>Alternative:</strong> ' + escapeHTML(item.alternative || "Not specified") + '</div></article>';
    }).join("") || '<p class="empty-small">No resources yet. Add your first resource.</p>';
    $("dependency-chain").innerHTML = resources.map((item, index) =>
      (index ? '<span class="chain-arrow">→</span>' : '') + '<span class="chain-node">' + escapeHTML(item.name) + '</span>'
    ).join("") || '<span class="muted">No dependency chain available.</span>';
    const options = resources.map(item => '<option value="' + item.id + '">' + escapeHTML(item.name) + '</option>').join("");
    $("scenario-resource").innerHTML = options || '<option value="">No resources available</option>';
    $("resource-dependency").innerHTML = '<option value="">No dependency</option>' + options;
  }

  function renderRecovery() {
    const actions = store.getData().actions;
    const completed = actions.filter(x => x.done).length;
    const percent = actions.length ? Math.round(completed / actions.length * 100) : 0;
    $("progress-label").textContent = completed + " of " + actions.length + " actions completed";
    $("progress-percent").textContent = percent + "%";
    $("progress-fill").style.width = percent + "%";
    $("recovery-actions").innerHTML = actions.map(item =>
      '<div class="recovery-row ' + (item.done ? "done" : "") + '"><input type="checkbox" data-toggle-action="' + item.id + '" ' + (item.done ? "checked" : "") + ' aria-label="Mark ' + escapeHTML(item.title) + ' complete"><div class="recovery-copy"><strong>' + escapeHTML(item.title) + '</strong><p>' + escapeHTML(item.detail || "No description added") + '</p></div><button class="delete-btn" data-delete-action="' + item.id + '" aria-label="Delete action">×</button></div>'
    ).join("") || '<p class="empty-small">No recovery actions. Add an action to get started.</p>';
  }

  function historyTable(history) {
    if (!history.length) return '<p class="empty-small">No disruption simulations have been run yet.</p>';
    return '<div class="table-wrap"><table><thead><tr><th>Resource</th><th>Disruption</th><th>Impact</th><th>Risk</th><th>Date</th></tr></thead><tbody>' +
      history.map(item => '<tr><td><strong>' + escapeHTML(item.resource) + '</strong></td><td>' + escapeHTML(item.type) + '</td><td>' + item.affected + ' affected</td><td>' + riskPill(item.risk).replace(" Risk", "") + '</td><td>' + escapeHTML(item.date) + '</td></tr>').join("") +
      '</tbody></table></div>';
  }

  function renderReports() {
    const data = store.getData();
    const high = data.resources.filter(x => x.risk === "High").length;
    const completed = data.actions.filter(x => x.done).length;
    const rate = data.actions.length ? Math.round(completed / data.actions.length * 100) : 0;
    $("report-disruptions").textContent = data.history.length;
    $("report-high").textContent = high;
    $("report-recovery").textContent = rate + "%";
    $("report-history").innerHTML = historyTable(data.history);
    const total = data.resources.length || 1;
    $("risk-bars").innerHTML = ["High", "Medium", "Low"].map(risk => {
      const count = data.resources.filter(x => x.risk === risk).length;
      return '<div class="risk-bar-row"><strong>' + risk + '</strong><div class="bar-track"><div class="bar-fill ' + risk + ' bar-' + risk.toLowerCase() + '"></div></div><span>' + count + '</span></div>';
    }).join("");
  }

  function renderAll() {
    renderDashboard();
    renderDependencies();
    renderRecovery();
    renderReports();
  }

  $("login-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const name = $("login-name").value.trim();
    if (!name) return;
    currentUser = { name: name, role: $("login-role").value };
    $("login-screen").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("side-user").textContent = name;
    $("side-role").textContent = currentUser.role;
    $("user-avatar").textContent = name.charAt(0).toUpperCase();
    $("top-user-name").textContent = name;
    $("welcome-name").textContent = name.split(" ")[0];
    renderAll();
  });

  $("logout-btn").addEventListener("click", function () {
    $("app").classList.add("hidden");
    $("login-screen").classList.remove("hidden");
    $("login-name").value = "";
  });
  $("navigation").addEventListener("click", function (event) {
    const button = event.target.closest("[data-page]");
    if (button) goTo(button.dataset.page);
  });
  document.addEventListener("click", function (event) {
    const go = event.target.closest("[data-go]");
    if (go) goTo(go.dataset.go);
    const close = event.target.closest("[data-close]");
    if (close) $(close.dataset.close).close();
    const del = event.target.closest("[data-delete-action]");
    if (del) {
      store.deleteAction(Number(del.dataset.deleteAction));
      renderAll();
      showToast("Recovery action deleted.");
    }
  });
  $("add-resource-btn").addEventListener("click", function () {
    renderDependencies();
    $("resource-dialog").showModal();
  });
  $("resource-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const dependency = $("resource-dependency").value;
    store.addResource({
      name: $("resource-name").value.trim(),
      category: $("resource-category").value,
      risk: $("resource-risk").value,
      dependsOn: dependency ? Number(dependency) : null,
      alternative: $("resource-alternative").value.trim() || "Not specified"
    });
    event.target.reset();
    $("resource-dialog").close();
    renderAll();
    showToast("Business resource added.");
  });
  $("add-action-btn").addEventListener("click", () => $("action-dialog").showModal());
  $("action-form").addEventListener("submit", function (event) {
    event.preventDefault();
    store.addAction({ title: $("action-title").value.trim(), detail: $("action-detail").value.trim(), done: false });
    event.target.reset();
    $("action-dialog").close();
    renderAll();
    showToast("Recovery action added.");
  });
  $("recovery-actions").addEventListener("change", function (event) {
    const checkbox = event.target.closest("[data-toggle-action]");
    if (!checkbox) return;
    store.toggleAction(Number(checkbox.dataset.toggleAction));
    renderAll();
  });

  $("scenario-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const selected = resourceById($("scenario-resource").value);
    if (!selected) { showToast("Add a resource before running a simulation."); return; }
    const resources = store.getData().resources;
    const affected = resources.filter(item => item.dependsOn === selected.id);
    let risk = selected.risk;
    if (affected.length >= 2 && risk === "Low") risk = "Medium";
    if (affected.length >= 3) risk = "High";
    const notes = $("scenario-notes").value.trim();
    const result = {
      resource: selected.name,
      type: $("scenario-type").value,
      affected: affected.length,
      risk: risk,
      date: new Date().toLocaleDateString()
    };
    store.addHistory(result);
    const affectedHTML = affected.length
      ? affected.map(item => '<div class="impact-row"><span>' + escapeHTML(item.name) + '</span>' + riskPill(item.risk) + '</div>').join("")
      : '<p class="muted">No directly connected resources were found in the current map.</p>';
    $("analysis-result").innerHTML =
      '<div class="result-summary"><strong>Scenario: ' + escapeHTML(result.resource) + ' unavailable</strong><p>Estimated scenario risk: ' + riskPill(risk) + '</p><p>' + (notes ? escapeHTML(notes) : "No additional details provided.") + '</p></div><h4>Potentially affected resources (' + affected.length + ')</h4><div class="impact-list">' + affectedHTML + '</div><div class="notice result-notice"><strong>Suggested response:</strong> ' + escapeHTML(selected.alternative || "Identify an alternative resource") + '. Review the recovery plan and confirm availability.</div>';
    renderAll();
    showToast("Disruption analysis completed and saved.");
  });

  $("export-btn").addEventListener("click", function () {
    const data = store.getData();
    const rows = [["Resource", "Disruption", "Affected resources", "Risk", "Date"]];
    data.history.forEach(item => rows.push([item.resource, item.type, item.affected, item.risk, item.date]));
    const csv = rows.map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "invisible-risk-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Report exported as CSV.");
  });

  renderAll();
});
