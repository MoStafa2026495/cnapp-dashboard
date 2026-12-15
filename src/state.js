function makeWidgetId(name, existingIds) {
  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "widget";
  let id = slug;
  let n = 2;
  while (existingIds.has(id)) id = `${slug}-${n++}`;
  return id;
}

function allWidgetIds(state) {
  return new Set(state.categories.flatMap((c) => c.widgets.map((w) => w.id)));
}

export function addWidget(state, categoryId, { name, text = "", type = "text", data = [] }) {
  if (!name || !name.trim()) return state;
  if (!state.categories.some((c) => c.id === categoryId)) return state;
  const widget = {
    id: makeWidgetId(name, allWidgetIds(state)),
    name: name.trim(),
    text,
    type,
    data,
  };
  return {
    ...state,
    categories: state.categories.map((c) =>
      c.id === categoryId ? { ...c, widgets: [...c.widgets, widget] } : c
    ),
  };
}

export function removeWidget(state, categoryId, widgetId) {
  return {
    ...state,
    categories: state.categories.map((c) =>
      c.id === categoryId
        ? { ...c, widgets: c.widgets.filter((w) => w.id !== widgetId) }
        : c
    ),
  };
}

export function searchWidgets(widgets, query) {
  const q = (query ?? "").trim().toLowerCase();
  if (!q) return widgets;
  return widgets.filter((w) => w.name.toLowerCase().includes(q));
}
