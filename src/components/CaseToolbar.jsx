export default function CaseToolbar({ onChangeCase, onCopy, copied }) {
  const actions = [
    { id: 'upper', label: 'KATTA' },
    { id: 'lower', label: 'kichik' },
    { id: 'sentence', label: 'Gap uslubi' },
    { id: 'title', label: 'Sarlavha' },
    { id: 'trim', label: 'Tozalash' },
  ];

  return (
    <div className="toolbar">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className="chip-button"
          onClick={() => onChangeCase(action.id)}
        >
          {action.label}
        </button>
      ))}
      <button type="button" className="chip-button accent" onClick={onCopy}>
        {copied ? 'Nusxalandi' : 'Nusxalash'}
      </button>
    </div>
  );
}
