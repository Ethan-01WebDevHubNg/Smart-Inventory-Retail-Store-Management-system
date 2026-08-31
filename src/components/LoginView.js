/**
 * Login Screen View (Pure Vanilla JavaScript)
 * Authentication, preset quick login buttons, password reveal, validation.
 */

import { renderIcon } from '../utils/icons.js';
import { renderSmartInvLogo } from './SmartInvLogo.js';

export function createLoginView({ onLoginSuccess }) {
  const container = document.createElement('div');
  container.className = 'si-login-container';

  let showPassword = false;
  let username = '';
  let password = '';
  let isLoading = false;

  function render() {
    container.innerHTML = `
      <div class="si-login-ambient-blob si-login-ambient-1"></div>
      <div class="si-login-ambient-blob si-login-ambient-2"></div>
      
      <div class="si-login-card">
        <!-- Brand Header with Standardized Left-Aligned Logo -->
        <div class="si-login-header" style="align-items: flex-start; text-align: left; margin-bottom: 20px;">
          ${renderSmartInvLogo({ size: 42, showText: true, subtitle: 'Retail Intelligence & Inventory Control', variant: 'light' })}
          <div style="margin-top: 14px; width: 100%;">
            <h2 style="font-size: 19px; font-weight: 800; color: var(--si-on-surface); letter-spacing: -0.3px; margin: 0;">Terminal Access</h2>
            <p class="si-login-tagline" style="text-align: left; margin-top: 4px; max-width: 100%;">
              Authenticate with your staff operator credentials to unlock register and stock controls.
            </p>
          </div>
        </div>

        <!-- Preset Quick Login Pills -->
        <div class="si-login-demo-box">
          <div class="si-login-demo-title">
            ${renderIcon('sparkles', { size: 13, color: 'var(--si-primary-container)' })}
            <span>Instant Demo Accounts</span>
          </div>
          <div class="si-login-demo-pills">
            <button type="button" class="si-demo-pill" id="presetAdminBtn">
              <strong>Administrator</strong>
              <span>Admin / Admin</span>
            </button>
            <button type="button" class="si-demo-pill" id="presetStaffBtn">
              <strong>Staff Operator</strong>
              <span>Staff 1 / Staff 1</span>
            </button>
          </div>
        </div>

        <!-- Inline Error Banner -->
        <div
          class="si-login-error-banner"
          id="loginErrorBanner"
          style="display: none; margin-bottom: 16px;"
        >
          ${renderIcon('alert-triangle', { size: 16, color: 'var(--si-error)' })}
          <span id="loginErrorText" style="font-size: 12px; font-weight: 600;"></span>
        </div>

        <form class="si-login-form" id="loginForm">
          <div class="si-form-group" style="display: flex; flex-direction: column; gap: 6px;">
            <label class="si-label" for="loginUsername" style="font-size: 12px; font-weight: 700; color: var(--si-on-surface);">Staff Username</label>
            <div class="si-input-icon-wrapper" style="position: relative; display: flex; align-items: center;">
              <span class="si-input-icon" style="position: absolute; left: 12px; pointer-events: none; display: flex; align-items: center;">
                ${renderIcon('user', { size: 16, color: 'var(--si-outline)' })}
              </span>
              <input
                id="loginUsername"
                type="text"
                class="si-input with-icon"
                placeholder="e.g. Admin or Staff 1"
                value="${username}"
                required
                autocomplete="username"
                style="width: 100%; height: 42px; padding-left: 38px; border: 1px solid var(--si-outline-variant); border-radius: 8px; font-size: 14px;"
              />
            </div>
          </div>

          <div class="si-form-group" style="display: flex; flex-direction: column; gap: 6px; margin-top: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <label class="si-label" for="loginPassword" style="font-size: 12px; font-weight: 700; color: var(--si-on-surface);">Access Password</label>
              <span style="font-size: 11px; color: var(--si-on-surface-variant);">Case-sensitive</span>
            </div>
            <div class="si-input-icon-wrapper" style="position: relative; display: flex; align-items: center;">
              <span class="si-input-icon" style="position: absolute; left: 12px; pointer-events: none; display: flex; align-items: center;">
                ${renderIcon('lock', { size: 16, color: 'var(--si-outline)' })}
              </span>
              <input
                id="loginPassword"
                type="${showPassword ? 'text' : 'password'}"
                class="si-input with-icon"
                placeholder="Enter password"
                value="${password}"
                required
                autocomplete="current-password"
                style="width: 100%; height: 42px; padding-left: 38px; padding-right: 42px; border: 1px solid var(--si-outline-variant); border-radius: 8px; font-size: 14px;"
              />
              <button
                type="button"
                id="togglePassBtn"
                style="position: absolute; right: 6px; width: 32px; height: 32px; color: var(--si-outline); display: flex; align-items: center; justify-content: center; background: transparent; border: none; cursor: pointer; border-radius: 6px;"
                title="${showPassword ? 'Hide password' : 'Show password'}"
              >
                ${renderIcon(showPassword ? 'eye-off' : 'eye', { size: 18, color: '#64748b' })}
              </button>
            </div>
          </div>

          <button
            type="submit"
            class="si-btn si-btn-primary si-login-submit-btn"
            id="submitLoginBtn"
            style="width: 100%; padding: 12px; font-weight: 700; font-size: 14px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 20px; cursor: pointer;"
          >
            <span>Sign In to Terminal</span>${renderIcon('arrow-right', { size: 16 })}
          </button>
        </form>

        <div class="si-login-footer" style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; display: flex; flex-direction: column; gap: 6px; align-items: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; color: #059669; font-weight: 600;">
            ${renderIcon('shield-check', { size: 15, color: '#059669' })}
            <span>Offline Local Storage • Secured POS Register</span>
          </div>
          <span style="font-size: 11px; color: var(--si-on-surface-variant);">
            IndexedDB Cryptographic Integrity Active
          </span>
        </div>
      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    const presetAdminBtn = container.querySelector('#presetAdminBtn');
    const presetStaffBtn = container.querySelector('#presetStaffBtn');
    const togglePassBtn = container.querySelector('#togglePassBtn');
    const form = container.querySelector('#loginForm');
    const usernameInput = container.querySelector('#loginUsername');
    const passwordInput = container.querySelector('#loginPassword');
    const submitBtn = container.querySelector('#submitLoginBtn');
    const errorBanner = container.querySelector('#loginErrorBanner');
    const errorText = container.querySelector('#loginErrorText');

    function showError(msg) {
      if (errorBanner && errorText) {
        errorText.textContent = msg;
        errorBanner.style.display = 'flex';
      }
    }

    function clearError() {
      if (errorBanner) {
        errorBanner.style.display = 'none';
      }
    }

    if (usernameInput) {
      usernameInput.addEventListener('input', (e) => {
        username = e.target.value;
        clearError();
      });
    }

    if (passwordInput) {
      passwordInput.addEventListener('input', (e) => {
        password = e.target.value;
        clearError();
      });
    }

    if (presetAdminBtn) {
      presetAdminBtn.addEventListener('click', () => {
        username = 'Admin';
        password = 'Admin';
        if (usernameInput) usernameInput.value = 'Admin';
        if (passwordInput) passwordInput.value = 'Admin';
        clearError();
        presetAdminBtn.classList.add('active');
        if (presetStaffBtn) presetStaffBtn.classList.remove('active');
        if (usernameInput) usernameInput.focus();
      });
    }

    if (presetStaffBtn) {
      presetStaffBtn.addEventListener('click', () => {
        username = 'Staff 1';
        password = 'Staff 1';
        if (usernameInput) usernameInput.value = 'Staff 1';
        if (passwordInput) passwordInput.value = 'Staff 1';
        clearError();
        presetStaffBtn.classList.add('active');
        if (presetAdminBtn) presetAdminBtn.classList.remove('active');
        if (usernameInput) usernameInput.focus();
      });
    }

    if (togglePassBtn && passwordInput) {
      togglePassBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showPassword = !showPassword;
        passwordInput.type = showPassword ? 'text' : 'password';
        togglePassBtn.innerHTML = renderIcon(showPassword ? 'eye-off' : 'eye', { size: 18, color: '#64748b' });
        togglePassBtn.title = showPassword ? 'Hide password' : 'Show password';
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curUser = (usernameInput?.value || username || '').trim();
        const curPass = (passwordInput?.value || password || '').trim();

        if (!curUser || !curPass) {
          showError('Please enter both username and password.');
          return;
        }

        isLoading = true;
        clearError();
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>Authenticating...</span>`;
        }

        try {
          const { dbEngine } = await import('../db/indexedDB.js');
          const result = await dbEngine.authenticateUser(curUser, curPass);

          if (result.success && result.user) {
            isLoading = false;
            onLoginSuccess(result.user);
          } else {
            isLoading = false;
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = `<span>Sign In to Terminal</span>${renderIcon('arrow-right', { size: 16 })}`;
            }
            showError(result.message || 'Invalid username or password.');
          }
        } catch (err) {
          isLoading = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>Sign In to Terminal</span>${renderIcon('arrow-right', { size: 16 })}`;
          }
          showError(err.message || 'Login failed. Please try again.');
        }
      });
    }
  }

  render();
  return {
    element: container,
    update() {
      render();
    },
  };
}
