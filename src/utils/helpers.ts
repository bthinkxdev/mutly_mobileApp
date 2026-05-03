export function formatCurrency(value: string | number | undefined | null): string {
  if (value == null) return '₹0.00';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return isNaN(num) ? '₹0.00' : `₹${num.toFixed(2)}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const e = error as Record<string, unknown>;
    if (e.response && typeof e.response === 'object') {
      const res = e.response as Record<string, unknown>;
      const data = res.data as Record<string, unknown> | undefined;
      // API envelope: { success: false, message: "...", errors: {...} }
      if (data?.message) {
        const msg = String(data.message);
        // Append first field-level error if present
        if (data.errors && typeof data.errors === 'object') {
          const errs = data.errors as Record<string, string[]>;
          const firstField = Object.values(errs)[0];
          if (firstField?.[0] && firstField[0] !== msg) return `${msg}: ${firstField[0]}`;
        }
        return msg;
      }
    }
    if (e.message) return String(e.message);
  }
  return 'Something went wrong. Please try again.';
}

export function variantSnapshotLabel(snapshot: Record<string, string> | null | undefined): string {
  if (!snapshot) return '';
  return Object.values(snapshot).join(' / ');
}
