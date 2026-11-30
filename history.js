(() => {
  if (!TellerX.requireAuth()) return;
  const data = TellerX.getAccount();
  TellerX.renderTransactions(document.querySelector('.full-history'), data.account.transactions, 'No transactions yet. Deposits, withdrawals, and transfers will appear here.');
})();
