(() => {
  const form = document.querySelector('.login-form');
  const password = document.querySelector('.input-pwd');
  const toggle = document.querySelector('.show-password');
  const message = document.querySelector('.login-message');

  if (TellerX.getSession()) window.location.replace('dashboard.html');

  toggle?.addEventListener('change', () => {
    password.type = toggle.checked ? 'text' : 'password';
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.querySelector('.input-acc').value.trim();
    if (!name || !password.value.trim()) {
      message.textContent = 'Enter an account name and password to continue.';
      return;
    }

    try {
      TellerX.signIn(name);
      form.querySelector('button').disabled = true;
      message.textContent = 'Signing in…';
      window.location.assign('dashboard.html');
    } catch (error) {
      message.textContent = error.message || 'Unable to start the demo session.';
    }
  });
})();
