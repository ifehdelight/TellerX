(() => {
  const STORAGE_KEY = 'tellerx:accounts';
  const SESSION_KEY = 'tellerx:session';
  const STARTING_BALANCE = 50000;
  const MAX_TRANSACTIONS = 200;
  const recipient = Object.freeze({ name: 'TellerX Demo Reserve', account: '000123456789' });

  function readAccounts() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  }

  function writeAccounts(accounts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      throw new Error('Your browser could not save the demo account. Check local storage settings.');
    }
  }

  function getSession() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return session && typeof session.key === 'string' && typeof session.name === 'string' ? session : null;
    } catch {
      return null;
    }
  }

  function getAccount() {
    const session = getSession();
    if (!session) return null;
    const accounts = readAccounts();
    const account = accounts[session.key];
    if (!account || !Number.isSafeInteger(account.balanceCents) || !Array.isArray(account.transactions)) return null;
    return { session, accounts, account };
  }

  function signIn(name) {
    const displayName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!displayName) throw new Error('Enter an account name to continue.');
    const key = displayName.toLocaleLowerCase();
    const accounts = readAccounts();
    if (!accounts[key]) accounts[key] = { name: displayName, balanceCents: STARTING_BALANCE, transactions: [] };
    else accounts[key].name = displayName;
    writeAccounts(accounts);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ key, name: displayName }));
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
  }

  function requireAuth() {
    if (!getAccount()) {
      signOut();
      window.location.replace('index.html');
      return false;
    }
    return true;
  }

  function formatMoney(cents) {
    const amount = (Number.isSafeInteger(cents) ? cents : 0) / 100;
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);
  }

  function parseAmount(value) {
    const input = String(value ?? '').trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(input)) return null;
    const amount = Number(input);
    if (!Number.isFinite(amount) || amount <= 0) return null;
    const cents = Math.round(amount * 100);
    return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
  }

  function transact(type, amountCents, description) {
    const data = getAccount();
    if (!data) return { ok: false, error: 'Your demo session has ended. Please sign in again.' };
    if (!['deposit', 'withdrawal', 'transfer'].includes(type) || !Number.isSafeInteger(amountCents) || amountCents <= 0) {
      return { ok: false, error: 'Enter a valid amount greater than zero (up to two decimal places).' };
    }
    if (type !== 'deposit' && amountCents > data.account.balanceCents) {
      return { ok: false, error: 'Insufficient funds for this transaction.' };
    }

    const nextBalance = data.account.balanceCents + (type === 'deposit' ? amountCents : -amountCents);
    if (!Number.isSafeInteger(nextBalance) || nextBalance < 0) return { ok: false, error: 'This transaction cannot be completed.' };
    data.account.balanceCents = nextBalance;
    data.account.transactions.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      amountCents,
      description: String(description || '').slice(0, 120),
      createdAt: new Date().toISOString()
    });
    data.account.transactions = data.account.transactions.slice(0, MAX_TRANSACTIONS);
    try {
      writeAccounts(data.accounts);
      return { ok: true, balanceCents: nextBalance };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  function setMessage(element, text, state = '') {
    if (!element) return;
    element.textContent = text;
    element.classList.toggle('is-error', state === 'error');
    element.classList.toggle('is-success', state === 'success');
  }

  function handleAmountForm(form, type) {
    if (!form) return;
    const amountInput = form.querySelector('[name="amount"]');
    const message = form.querySelector('[role="status"]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amountCents = parseAmount(amountInput.value);
      if (amountCents === null) {
        setMessage(message, 'Enter an amount greater than zero, with no more than two decimal places.', 'error');
        amountInput.focus();
        return;
      }
      const result = transact(type, amountCents, type === 'deposit' ? 'Cash deposit' : 'ATM withdrawal');
      if (!result.ok) {
        setMessage(message, result.error, 'error');
        return;
      }
      form.reset();
      setMessage(message, `${type === 'deposit' ? 'Deposit' : 'Withdrawal'} complete — ${formatMoney(amountCents)}.`, 'success');
    });
  }

  function renderTransactions(container, transactions, emptyText = 'No transactions yet.') {
    if (!container) return;
    container.replaceChildren();
    if (!transactions.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = emptyText;
      container.append(empty);
      return;
    }
    transactions.forEach((transaction) => {
      const item = document.createElement('li');
      item.className = 'transaction-item';
      const detail = document.createElement('div');
      detail.className = 'transaction-detail';
      const title = document.createElement('strong');
      title.textContent = transaction.type === 'deposit' ? 'Deposit' : transaction.type === 'withdrawal' ? 'Withdrawal' : 'Transfer';
      const description = document.createElement('span');
      description.textContent = transaction.description || title.textContent;
      const date = document.createElement('time');
      const parsedDate = new Date(transaction.createdAt);
      date.dateTime = Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toISOString();
      date.textContent = Number.isNaN(parsedDate.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsedDate);
      detail.append(title, description, date);
      const amount = document.createElement('strong');
      const isCredit = transaction.type === 'deposit';
      amount.className = `transaction-amount ${isCredit ? 'credit' : 'debit'}`;
      amount.textContent = `${isCredit ? '+' : '−'}${formatMoney(transaction.amountCents)}`;
      item.append(detail, amount);
      container.append(item);
    });
  }

  window.TellerX = Object.freeze({
    recipient,
    getSession,
    getAccount,
    signIn,
    signOut,
    requireAuth,
    formatMoney,
    parseAmount,
    transact,
    setMessage,
    handleAmountForm,
    renderTransactions
  });
})();
