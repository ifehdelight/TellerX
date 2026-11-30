(() => {
  if (!TellerX.requireAuth()) return;
  const data = TellerX.getAccount();
  document.querySelector('.user-welcome').textContent = `Welcome, ${data.account.name}`;
  document.querySelector('.balance').textContent = TellerX.formatMoney(data.account.balanceCents);
  TellerX.renderTransactions(document.querySelector('.recent-list'), data.account.transactions.slice(0, 5), 'Your latest activity will appear here.');
  document.querySelector('.sign-out')?.addEventListener('click', () => {
    TellerX.signOut();
    window.location.replace('index.html');
  });
})();
