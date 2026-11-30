(() => {
  if (!TellerX.requireAuth()) return;
  TellerX.handleAmountForm(document.querySelector('.transaction-form'), 'withdrawal');
})();
