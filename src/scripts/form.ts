/**
 * Envío de formularios a Formspree sin salir de la página.
 * Sin JavaScript el formulario se envía igualmente (POST normal).
 */
export function ajaxForm(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const label = button.textContent;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    button.textContent = form.dataset.sending ?? '…';
    status.hidden = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      form.dispatchEvent(new Event('reset-ui'));
      status.textContent = form.dataset.success ?? 'OK';
      status.className = 'mt-6 border-l-2 border-laiton bg-papier px-4 py-3 text-encre';
    } catch {
      status.textContent = form.dataset.error ?? 'Error';
      status.className = 'mt-6 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-red-900';
    } finally {
      status.hidden = false;
      button.disabled = false;
      button.textContent = label;
      status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
