/* Local browser storage helpers and initial demo data. */
(function () {
  const KEY = "invisible_business_data_v1";
  const initialData = {
    resources: [
      { id: 1, name: "Fresh Ingredients", category: "Inventory", risk: "Medium", dependsOn: 2, alternative: "Backup Wholesale Market" },
      { id: 2, name: "Main Supplier", category: "Supplier", risk: "High", dependsOn: null, alternative: "Local Wholesale Market" },
      { id: 3, name: "Kitchen Equipment", category: "Equipment", risk: "Medium", dependsOn: null, alternative: "Manual preparation tools" },
      { id: 4, name: "Delivery Service", category: "Delivery", risk: "Low", dependsOn: 2, alternative: "In-house delivery" },
      { id: 5, name: "Point of Sale System", category: "Technology", risk: "High", dependsOn: null, alternative: "Manual billing register" },
      { id: 6, name: "Kitchen Staff", category: "Staff", risk: "Medium", dependsOn: 3, alternative: "Cross-trained staff" }
    ],
    actions: [
      { id: 1, title: "Contact an alternative supplier", detail: "Confirm availability and prices with the local wholesale market.", done: true },
      { id: 2, title: "Maintain emergency inventory", detail: "Keep essential ingredients available for unexpected delays.", done: true },
      { id: 3, title: "Prepare a manual billing process", detail: "Keep a paper-based process ready if the POS system fails.", done: false }
    ],
    history: [],
    nextId: 7
  };
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) return clone(initialData);
      const parsed = JSON.parse(saved);
      if (!parsed.resources || !parsed.actions || !parsed.history) return clone(initialData);
      return parsed;
    } catch (error) {
      return clone(initialData);
    }
  }
  let data = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
  window.InvisibleStore = {
    getData: function () { return data; },
    save: save,
    reset: function () { data = clone(initialData); save(); },
    addResource: function (resource) { resource.id = data.nextId++; data.resources.push(resource); save(); },
    addAction: function (action) { action.id = data.nextId++; data.actions.push(action); save(); },
    toggleAction: function (id) { const item = data.actions.find(x => x.id === id); if (item) item.done = !item.done; save(); },
    deleteAction: function (id) { data.actions = data.actions.filter(x => x.id !== id); save(); },
    addHistory: function (item) { item.id = data.nextId++; data.history.unshift(item); save(); }
  };
})();
