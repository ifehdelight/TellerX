(() => {
  if (!TellerX.requireAuth()) return;
  const recipient = TellerX.recipient;
  document.querySelector('.recipient-name').textContent = recipient.name;
  document.querySelector('.recipient-account').textContent = recipient.account;
  const form = document.querySelector('.transfer-form');
  const input = form.querySelector('[name="amount"]');
  const message = form.querySelector('[role="status"]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amountCents = TellerX.parseAmount(input.value);
    if (amountCents === null) {
      TellerX.setMessage(message, 'Enter an amount greater than zero, with no more than two decimal places.', 'error');
      input.focus();
      return;
    }
    const result = TellerX.transact('transfer', amountCents, `Transfer to ${recipient.name} · ${recipient.account}`);
    if (!result.ok) {
      TellerX.setMessage(message, result.error, 'error');
      return;
    }
    form.reset();
    TellerX.setMessage(message, `Transfer complete — ${TellerX.formatMoney(amountCents)} sent to ${recipient.name}.`, 'success');
  });
})();
