import { usePreferencesStore, WIDGET_REGISTRY } from '../stores/preferencesStore';

interface Props {
  onClose: () => void;
}

export default function DashboardCustomizer({ onClose }: Props) {
  const { visibleWidgets, toggleWidget } = usePreferencesStore();

  return (
    <div className="customizer-panel" role="dialog" aria-label="Customize dashboard">
      <div className="customizer-header">
        <h3>Customize Dashboard</h3>
        <button onClick={onClose} aria-label="Close customizer">
          Close
        </button>
      </div>
      <ul className="customizer-list">
        {WIDGET_REGISTRY.map((widget) => (
          <li key={widget.id} className="customizer-item">
            <label>
              <input
                type="checkbox"
                checked={visibleWidgets.includes(widget.id)}
                onChange={() => toggleWidget(widget.id)}
              />
              {widget.label}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
