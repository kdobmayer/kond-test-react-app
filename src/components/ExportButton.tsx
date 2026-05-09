interface ExportButtonProps {
  data: unknown[];
  filename: string;
  format?: 'csv' | 'json';
}

export default function ExportButton({ data, filename, format = 'csv' }: ExportButtonProps) {
  const exportData = () => {
    let content: string;
    let mimeType: string;

    if (format === 'json') {
      content = JSON.stringify(data, null, 2);
      mimeType = 'application/json';
    } else {
      if (data.length === 0) return;
      const headers = Object.keys(data[0] as object);
      const rows = data.map((row) =>
        headers.map((h) => {
          const val = (row as Record<string, unknown>)[h];
          const str = String(val ?? '');
          return str.includes(',') ? `"${str}"` : str;
        }).join(',')
      );
      content = [headers.join(','), ...rows].join('\n');
      mimeType = 'text/csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={exportData} className="export-btn" aria-label={`Export as ${format.toUpperCase()}`}>
      📥 Export {format.toUpperCase()}
    </button>
  );
}
