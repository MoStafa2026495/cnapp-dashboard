import { useMemo, useState } from 'react';
import initialData from './data/dashboard.json';
import { addWidget, removeWidget, searchWidgets } from './state.js';
import { DonutChart, BarChart } from './components/Charts.jsx';

function WidgetBody({ widget }) {
  if (widget.type === 'donut' && widget.data?.length) return <DonutChart data={widget.data} />;
  if (widget.type === 'bar' && widget.data?.length) return <BarChart data={widget.data} />;
  if (widget.type === 'empty' || !widget.data?.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">∅</div>
        <p>Nothing reported here yet</p>
        <span>Data will appear once this widget starts receiving results.</span>
      </div>
    );
  }
  return <p className="widget-text">{widget.text}</p>;
}

function WidgetCard({ widget, onRemove }) {
  return (
    <article className="card">
      <header className="card-head">
        <div>
          <span className="card-tag">{widget.type === 'empty' ? 'awaiting data' : widget.type}</span>
          <h3>{widget.name}</h3>
        </div>
        <button className="icon-btn" aria-label={`Remove ${widget.name}`} title="Remove widget" onClick={onRemove}>×</button>
      </header>
      {widget.text && widget.type !== 'empty' && <p className="widget-text">{widget.text}</p>}
      <WidgetBody widget={widget} />
    </article>
  );
}

function AddWidgetPanel({ category, catalog, presentIds, onToggle, onCreate, onClose }) {
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const results = searchWidgets(catalog, query);

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="panel" onClick={(e) => e.stopPropagation()} aria-label="Add widget panel">
        <header className="panel-head">
          <div>
            <h2>Add Widget</h2>
            <p>{category.name}</p>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>×</button>
        </header>

        <label className="field">
          <span>Search widgets</span>
          <input
            type="search"
            placeholder="Search by widget name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </label>

        <ul className="widget-list">
          {results.map((w) => (
            <li key={w.id}>
              <label>
                <input
                  type="checkbox"
                  checked={presentIds.has(w.id)}
                  onChange={() => onToggle(w)}
                />
                <span>{w.name}</span>
              </label>
            </li>
          ))}
          {results.length === 0 && <li className="no-results">No widgets match “{query}”.</li>}
        </ul>

        <form
          className="create-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onCreate(name.trim(), text.trim());
            setName('');
            setText('');
          }}
        >
          <h3>Create a new widget</h3>
          <label className="field">
            <span>Widget name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Open Alerts" />
          </label>
          <label className="field">
            <span>Widget text</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Short description…" rows="3" />
          </label>
          <button className="primary-btn" type="submit" disabled={!name.trim()}>Add widget</button>
        </form>
      </aside>
    </div>
  );
}

export default function App() {
  const [dashboard, setDashboard] = useState(initialData);
  // widgets that can be re-added per category
  const [catalog, setCatalog] = useState(() =>
    Object.fromEntries(initialData.categories.map((c) => [c.id, c.widgets]))
  );
  const [openCategoryId, setOpenCategoryId] = useState(null);

  const openCategory = dashboard.categories.find((c) => c.id === openCategoryId) || null;
  const totalWidgets = useMemo(
    () => dashboard.categories.reduce((s, c) => s + c.widgets.length, 0),
    [dashboard]
  );

  const handleRemove = (categoryId, widgetId) =>
    setDashboard((s) => removeWidget(s, categoryId, widgetId));

  const handleToggle = (categoryId, widget) => {
    setDashboard((s) => {
      const present = s.categories
        .find((c) => c.id === categoryId)
        ?.widgets.some((w) => w.id === widget.id);
      if (present) return removeWidget(s, categoryId, widget.id);
      return {
        ...s,
        categories: s.categories.map((c) =>
          c.id === categoryId ? { ...c, widgets: [...c.widgets, widget] } : c
        ),
      };
    });
  };

  const handleCreate = (categoryId, name, text) => {
    setDashboard((s) => {
      const next = addWidget(s, categoryId, { name, text, type: 'text', data: [] });
      const created = next.categories
        .find((c) => c.id === categoryId)
        ?.widgets.find((w) => w.name === name);
      if (created) {
        setCatalog((cat) => ({
          ...cat,
          [categoryId]: [...(cat[categoryId] || []), created],
        }));
      }
      return next;
    });
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">◈</span>
          <div>
            <h1>Cloud Posture<br />Console</h1>
            <p>CNAPP overview</p>
          </div>
        </div>

        <nav className="side-nav" aria-label="Dashboard categories">
          <span className="side-nav-label">Categories</span>
          {dashboard.categories.map((category, i) => (
            <a key={category.id} href={`#${category.id}`}>
              <span className="nav-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="nav-name">{category.name}</span>
              <span className="nav-count">{category.widgets.length}</span>
            </a>
          ))}
        </nav>

        <div className="side-stat">
          <strong>{totalWidgets}</strong>
          <span>active widgets</span>
          <small>across {dashboard.categories.length} categories</small>
        </div>

        <p className="side-note">
          Every section below is built from the JSON model — add, remove or
          search widgets and the view updates in place.
        </p>
      </aside>

      <main className="container">
        <div className="page-intro">
          <p className="eyebrow">Security posture at a glance</p>
          <h2>What needs attention today?</h2>
          <p>
            Accounts, workloads and registry images in one place. Each card is
            a widget you can keep, remove, or bring back from its category.
          </p>
        </div>

        {dashboard.categories.map((category, i) => (
          <section key={category.id} id={category.id} className="category">
            <div className="category-head">
              <div className="category-title">
                <span className="category-index">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2>{category.name}</h2>
                  <p>{category.widgets.length} widget{category.widgets.length === 1 ? '' : 's'} shown</p>
                </div>
              </div>
              <button className="add-btn" onClick={() => setOpenCategoryId(category.id)}>
                + Add Widget
              </button>
            </div>
            {category.widgets.length === 0 ? (
              <div className="category-empty">
                <p>This category is empty for now.</p>
                <button className="add-btn" onClick={() => setOpenCategoryId(category.id)}>
                  + Add Widget
                </button>
              </div>
            ) : (
              <div className="grid">
                {category.widgets.map((widget) => (
                  <WidgetCard
                    key={widget.id}
                    widget={widget}
                    onRemove={() => handleRemove(category.id, widget.id)}
                  />
                ))}
                <button className="add-card" onClick={() => setOpenCategoryId(category.id)}>
                  <span className="add-card-plus">+</span>
                  Add another widget
                  <small>Pick from the list or create your own</small>
                </button>
              </div>
            )}
          </section>
        ))}

        <footer className="footer">
          React front end · categories and widgets rendered from JSON · local state only
        </footer>
      </main>

      {openCategory && (
        <AddWidgetPanel
          category={openCategory}
          catalog={catalog[openCategory.id] || []}
          presentIds={new Set(openCategory.widgets.map((w) => w.id))}
          onToggle={(w) => handleToggle(openCategory.id, w)}
          onCreate={(name, text) => handleCreate(openCategory.id, name, text)}
          onClose={() => setOpenCategoryId(null)}
        />
      )}
    </div>
  );
}
