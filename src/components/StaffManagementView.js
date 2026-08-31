/**
 * Staff Management View (Pure Vanilla JavaScript)
 * Staff role allocation, default password generation, user state modification, and access auditing.
 */

import { renderIcon } from '../utils/icons.js';
import { dbEngine } from '../db/indexedDB.js';
import { INITIAL_USERS } from '../utils/mockData.js';

export function createStaffManagementView({ currentUser, onRefreshUsers }) {
  const container = document.createElement('div');
  container.className = 'si-canvas';

  let users = [...INITIAL_USERS];
  let searchQuery = '';
  let selectedRoleFilter = 'ALL';
  let isAddModalOpen = false;
  let editingUser = null;
  let revealedPasswords = {};
  let copiedId = null;
  let actionSuccessMsg = null;

  // Form State
  let formName = '';
  let formUsername = '';
  let formPassword = '';
  let formRole = 'Store Operator';
  let formStatus = 'Active';
  let formEmail = '';
  let formError = '';

  async function loadUsers() {
    try {
      users = await dbEngine.getAllUsers();
      render();
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  }

  function triggerSuccessFeedback(msg) {
    actionSuccessMsg = msg;
    render();
    setTimeout(() => {
      actionSuccessMsg = null;
      render();
    }, 3500);
  }

  function handleOpenAdd() {
    formName = '';
    const nextNum = users.length + 1;
    formUsername = `Staff ${nextNum}`;
    formPassword = `Staff ${nextNum}`;
    formRole = 'Store Operator';
    formStatus = 'Active';
    formEmail = `staff${nextNum}@smartinv.local`;
    formError = '';
    editingUser = null;
    isAddModalOpen = true;
    render();
  }

  function handleOpenEdit(user) {
    editingUser = user;
    formName = user.name || '';
    formUsername = user.username;
    formPassword = user.password || user.default_password || 'Admin';
    formRole = user.role;
    formStatus = user.status || 'Active';
    formEmail = user.email || '';
    formError = '';
    isAddModalOpen = false;
    render();
  }

  function handleGenerateRandomPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
    let pass = '';
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    formPassword = pass;
    render();
  }

  function render() {
    const filteredUsers = users.filter((u) => {
      const matchesSearch =
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.name && u.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        u.role.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = selectedRoleFilter === 'ALL' || u.role === selectedRoleFilter;
      return matchesSearch && matchesRole;
    });

    const totalAdmins = users.filter((u) => u.role === 'Administrator').length;
    const totalOperators = users.filter((u) => u.role === 'Store Operator' || u.role === 'Cashier').length;
    const activeCount = users.filter((u) => u.status !== 'Suspended').length;

    container.innerHTML = `
      <!-- Page Header -->
      <div class="si-page-header">
        <div>
          <h1>Staff & Role Access Management</h1>
          <p>
            Admin control center to add staff members, assign roles, configure default passwords, and audit login access.
          </p>
        </div>

        <button type="button" id="openAddStaffBtn" class="si-btn si-btn-primary">
          ${renderIcon('user-plus', { size: 16 })}
          <span>Add Staff Member</span>
        </button>
      </div>

      <!-- Action Success Toast -->
      ${
        actionSuccessMsg
          ? `
        <div
          style="
            background-color: var(--si-success-container);
            color: var(--si-on-success-container);
            padding: 10px 16px;
            border-radius: var(--si-radius-md);
            font-size: 13px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 8px;
            border: 1px solid #6ee7b7;
          "
        >
          ${renderIcon('check-circle-2', { size: 16 })}
          <span>${actionSuccessMsg}</span>
        </div>
      `
          : ''
      }

      <!-- Staff Stats Summary Cards -->
      <div class="si-bento-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
        <div class="si-bento-card">
          <div class="si-bento-metric-title">
            ${renderIcon('users', { size: 16, color: 'var(--si-primary-container)' })}
            <span>Total Staff Accounts</span>
          </div>
          <div class="si-bento-metric-val">${users.length}</div>
          <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 4px;">
            ${activeCount} active on this terminal
          </p>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-metric-title">
            ${renderIcon('shield', { size: 16, color: '#059669' })}
            <span>Administrators</span>
          </div>
          <div class="si-bento-metric-val" style="color: #059669;">
            ${totalAdmins}
          </div>
          <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 4px;">
            Full system & database permissions
          </p>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-metric-title">
            ${renderIcon('user-check', { size: 16, color: '#2563eb' })}
            <span>Cashiers & Operators</span>
          </div>
          <div class="si-bento-metric-val" style="color: #2563eb;">
            ${totalOperators}
          </div>
          <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 4px;">
            POS sales and stock entry active
          </p>
        </div>
      </div>

      <!-- Table Filter Controls -->
      <div
        class="si-card"
        style="
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        "
      >
        <div style="display: flex; align-items: center; gap: 12px; flex: 1 1 260px;">
          <div class="si-header-search" style="display: flex; flex: 1; max-width: 380px;">
            ${renderIcon('search', { size: 16, color: 'var(--si-outline)' })}
            <input
              type="text"
              id="staffSearchInput"
              placeholder="Search by name, username, or role..."
              value="${searchQuery}"
            />
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 12px; color: var(--si-on-surface-variant); font-weight: 600;">
            Role Filter:
          </span>
          <select
            id="staffRoleFilterSelect"
            class="si-input"
            style="padding: 6px 12px; font-size: 12px; width: auto;"
          >
            <option value="ALL" ${selectedRoleFilter === 'ALL' ? 'selected' : ''}>All Roles (${users.length})</option>
            <option value="Administrator" ${selectedRoleFilter === 'Administrator' ? 'selected' : ''}>Administrator</option>
            <option value="Store Operator" ${selectedRoleFilter === 'Store Operator' ? 'selected' : ''}>Store Operator</option>
            <option value="Cashier" ${selectedRoleFilter === 'Cashier' ? 'selected' : ''}>Cashier</option>
            <option value="Inventory Clerk" ${selectedRoleFilter === 'Inventory Clerk' ? 'selected' : ''}>Inventory Clerk</option>
            <option value="Store Manager" ${selectedRoleFilter === 'Store Manager' ? 'selected' : ''}>Store Manager</option>
          </select>
        </div>
      </div>

      <!-- Staff Ledger Table -->
      <div class="si-card" style="padding: 0; overflow: hidden;">
        <div class="si-table-container">
          <table class="si-table">
            <thead>
              <tr>
                <th style="width: 240px;">Staff Member</th>
                <th>Role</th>
                <th>Default / Current Password</th>
                <th>Status</th>
                <th>Date Registered</th>
                <th style="text-align: right; width: 160px;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredUsers.length === 0
                  ? `
                <tr>
                  <td colspan="6" style="text-align: center; padding: 40px 20px; color: var(--si-on-surface-variant);">
                    ${renderIcon('users', { size: 32, color: 'var(--si-outline)', style: 'margin: 0 auto 8px;' })}
                    <p style="font-weight: 600;">No staff members found matching criteria</p>
                  </td>
                </tr>
              `
                  : filteredUsers
                      .map((user) => {
                        const isCurrentUser = currentUser?.user_id === user.user_id;
                        const isPassRevealed = !!revealedPasswords[user.user_id];
                        const displayPassword = user.password || user.default_password || 'Admin';

                        return `
                        <tr>
                          <td>
                            <div style="display: flex; align-items: center; gap: 10px;">
                              <div
                                style="
                                  width: 36px;
                                  height: 36px;
                                  border-radius: 50%;
                                  background-color: ${user.role === 'Administrator' ? '#eff6ff' : '#f1f5f9'};
                                  color: ${user.role === 'Administrator' ? '#2563eb' : '#475569'};
                                  display: flex;
                                  align-items: center;
                                  justify-content: center;
                                  font-weight: 800;
                                  font-size: 13px;
                                  flex-shrink: 0;
                                  border: 1px solid var(--si-outline-variant);
                                "
                              >
                                ${(user.name || user.username).slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div style="font-weight: 700; color: var(--si-on-surface); display: flex; align-items: center; gap: 6px;">
                                  <span>${user.name || user.username}</span>
                                  ${
                                    isCurrentUser
                                      ? `<span class="si-badge si-badge-healthy" style="font-size: 10px; padding: 1px 5px;">You</span>`
                                      : ''
                                  }
                                </div>
                                <div style="font-size: 11px; color: var(--si-on-surface-variant); font-family: var(--si-font-mono);">
                                  @${user.username}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span
                              class="si-badge ${
                                user.role === 'Administrator'
                                  ? 'si-badge-critical'
                                  : user.role === 'Store Manager'
                                  ? 'si-badge-low'
                                  : 'si-badge-healthy'
                              }"
                              style="font-size: 11px;"
                            >
                              ${user.role}
                            </span>
                          </td>

                          <td>
                            <div style="display: flex; align-items: center; gap: 8px;">
                              <span
                                style="
                                  font-family: var(--si-font-mono);
                                  font-size: 13px;
                                  font-weight: 600;
                                  letter-spacing: ${isPassRevealed ? '0' : '2px'};
                                  color: var(--si-on-surface);
                                "
                              >
                                ${isPassRevealed ? displayPassword : '••••••••'}
                              </span>
                              <button
                                type="button"
                                data-reveal-user-id="${user.user_id}"
                                class="si-toggle-reveal-pass-btn"
                                style="color: var(--si-outline); padding: 2px 4px;"
                                title="${isPassRevealed ? 'Hide password' : 'View password'}"
                              >
                                ${renderIcon(isPassRevealed ? 'eye-off' : 'eye', { size: 14 })}
                              </button>
                              <button
                                type="button"
                                data-copy-user-id="${user.user_id}"
                                class="si-copy-user-cred-btn"
                                style="
                                  color: ${copiedId === user.user_id ? '#059669' : 'var(--si-outline)'};
                                  padding: 2px 4px;
                                "
                                title="Copy credentials"
                              >
                                ${renderIcon(copiedId === user.user_id ? 'check-circle-2' : 'copy', { size: 14 })}
                              </button>
                            </div>
                          </td>

                          <td>
                            ${
                              user.status === 'Suspended'
                                ? `
                              <span class="si-badge si-badge-critical" style="font-size: 11px;">
                                ${renderIcon('user-x', { size: 12, style: 'margin-right: 3px;' })} Suspended
                              </span>
                            `
                                : `
                              <span class="si-badge si-badge-healthy" style="font-size: 11px;">
                                ${renderIcon('check-circle-2', { size: 12, style: 'margin-right: 3px;' })} Active
                              </span>
                            `
                            }
                          </td>

                          <td style="font-size: 12px; color: var(--si-on-surface-variant);">
                            ${new Date(user.created_at || Date.now()).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>

                          <td style="text-align: right;">
                            <div style="display: flex; justify-content: flex-end; gap: 6px;">
                              <button
                                type="button"
                                data-edit-user-id="${user.user_id}"
                                class="si-btn si-btn-outline si-edit-staff-btn"
                                style="padding: 4px 8px; font-size: 11px; height: 28px;"
                                title="Edit role and password"
                              >
                                ${renderIcon('edit-2', { size: 13 })}
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                data-delete-user-id="${user.user_id}"
                                class="si-btn si-delete-staff-btn"
                                ${user.username.toLowerCase() === 'admin' ? 'disabled' : ''}
                                style="
                                  padding: 4px 8px;
                                  font-size: 11px;
                                  height: 28px;
                                  color: ${user.username.toLowerCase() === 'admin' ? 'var(--si-outline-variant)' : 'var(--si-error)'};
                                  background-color: ${user.username.toLowerCase() === 'admin' ? 'transparent' : 'var(--si-error-container)'};
                                "
                                title="Revoke access"
                              >
                                ${renderIcon('trash-2', { size: 13 })}
                              </button>
                            </div>
                          </td>
                        </tr>
                      `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add or Edit Staff Member Modal -->
      ${
        isAddModalOpen || editingUser
          ? `
        <div class="si-modal-backdrop" id="staffModalBackdrop">
          <div class="si-modal-content" style="max-width: 520px;">
            <div class="si-modal-header">
              <div style="display: flex; align-items: center; gap: 10px;">
                ${renderIcon('users', { size: 20, color: 'var(--si-primary-container)' })}
                <h3 style="font-size: 17px; font-weight: 800;">
                  ${editingUser ? `Edit Staff Member (@${editingUser.username})` : 'Register New Staff Member'}
                </h3>
              </div>
              <button type="button" id="closeStaffModalBtn" style="color: var(--si-outline);">
                ${renderIcon('x', { size: 20 })}
              </button>
            </div>

            <form id="staffForm">
              <div class="si-modal-body" style="gap: 16px;">
                ${
                  formError
                    ? `
                  <div class="si-login-error-banner" style="margin: 0;">
                    ${renderIcon('alert-triangle', { size: 15, color: 'var(--si-error)' })}
                    <span>${formError}</span>
                  </div>
                `
                    : ''
                }

                <div class="si-form-group">
                  <label class="si-label">Full Name</label>
                  <input
                    type="text"
                    id="staffFormName"
                    class="si-input"
                    placeholder="e.g. Samuel Okon"
                    value="${formName}"
                  />
                </div>

                <div class="si-form-group">
                  <label class="si-label">Login Username *</label>
                  <input
                    type="text"
                    id="staffFormUsername"
                    class="si-input"
                    placeholder="e.g. Staff 2 or sokon"
                    value="${formUsername}"
                    required
                  />
                </div>

                <div class="si-form-group">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <label class="si-label">Default / Access Password *</label>
                    <button
                      type="button"
                      id="autoGenPassBtn"
                      style="font-size: 11px; color: var(--si-primary-container); font-weight: 700; display: flex; align-items: center; gap: 4px;"
                    >
                      ${renderIcon('sparkles', { size: 12 })} Auto-Generate
                    </button>
                  </div>
                  <input
                    type="text"
                    id="staffFormPassword"
                    class="si-input"
                    placeholder="Enter default password"
                    value="${formPassword}"
                    required
                  />
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  <div class="si-form-group">
                    <label class="si-label">Assigned Role</label>
                    <select
                      id="staffFormRole"
                      class="si-input"
                    >
                      <option value="Store Operator" ${formRole === 'Store Operator' ? 'selected' : ''}>Store Operator</option>
                      <option value="Cashier" ${formRole === 'Cashier' ? 'selected' : ''}>Cashier</option>
                      <option value="Inventory Clerk" ${formRole === 'Inventory Clerk' ? 'selected' : ''}>Inventory Clerk</option>
                      <option value="Store Manager" ${formRole === 'Store Manager' ? 'selected' : ''}>Store Manager</option>
                      <option value="Administrator" ${formRole === 'Administrator' ? 'selected' : ''}>Administrator</option>
                    </select>
                  </div>

                  <div class="si-form-group">
                    <label class="si-label">Account Status</label>
                    <select
                      id="staffFormStatus"
                      class="si-input"
                    >
                      <option value="Active" ${formStatus === 'Active' ? 'selected' : ''}>Active</option>
                      <option value="Suspended" ${formStatus === 'Suspended' ? 'selected' : ''}>Suspended</option>
                    </select>
                  </div>
                </div>

                <div class="si-form-group">
                  <label class="si-label">Staff Notification Email (Optional)</label>
                  <input
                    type="email"
                    id="staffFormEmail"
                    class="si-input"
                    placeholder="e.g. staff@smartinv.local"
                    value="${formEmail}"
                  />
                </div>
              </div>

              <div class="si-modal-footer">
                <button
                  type="button"
                  id="cancelStaffModalBtn"
                  class="si-btn si-btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" class="si-btn si-btn-primary">
                  ${editingUser ? 'Save Changes' : 'Register Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      `
          : ''
      }
    `;

    attachEvents();
  }

  function attachEvents() {
    const addBtn = container.querySelector('#openAddStaffBtn');
    if (addBtn) {
      addBtn.addEventListener('click', handleOpenAdd);
    }

    const searchInput = container.querySelector('#staffSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const input = container.querySelector('#staffSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
    }

    const roleSelect = container.querySelector('#staffRoleFilterSelect');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        selectedRoleFilter = e.target.value;
        render();
      });
    }

    container.querySelectorAll('.si-toggle-reveal-pass-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-reveal-user-id');
        if (uid) {
          revealedPasswords[uid] = !revealedPasswords[uid];
          render();
        }
      });
    });

    container.querySelectorAll('.si-copy-user-cred-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-copy-user-id');
        const user = users.find((u) => u.user_id === uid);
        if (user) {
          const credText = `SmartInv Staff Login\nUsername: ${user.username}\nDefault Password: ${
            user.password || user.default_password || 'Admin'
          }\nRole: ${user.role}`;
          navigator.clipboard.writeText(credText);
          copiedId = user.user_id;
          render();
          setTimeout(() => {
            copiedId = null;
            render();
          }, 2000);
        }
      });
    });

    container.querySelectorAll('.si-edit-staff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-edit-user-id');
        const user = users.find((u) => u.user_id === uid);
        if (user) handleOpenEdit(user);
      });
    });

    container.querySelectorAll('.si-delete-staff-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const uid = btn.getAttribute('data-delete-user-id');
        const user = users.find((u) => u.user_id === uid);
        if (!user) return;

        if (user.username.toLowerCase() === 'admin') {
          alert('The primary Administrator account cannot be deleted.');
          return;
        }
        if (currentUser && currentUser.user_id === user.user_id) {
          alert('You cannot delete your own active administrator account.');
          return;
        }

        if (
          confirm(
            `Are you sure you want to revoke access and delete staff member "${
              user.name || user.username
            }"?`
          )
        ) {
          try {
            await dbEngine.deleteUser(user.user_id);
            triggerSuccessFeedback(`Staff member ${user.username} deleted.`);
            await loadUsers();
            if (onRefreshUsers) onRefreshUsers();
          } catch (err) {
            alert(err.message || 'Failed to delete staff member.');
          }
        }
      });
    });

    const closeBtn = container.querySelector('#closeStaffModalBtn');
    const cancelBtn = container.querySelector('#cancelStaffModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        isAddModalOpen = false;
        editingUser = null;
        render();
      });
    }
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        isAddModalOpen = false;
        editingUser = null;
        render();
      });
    }

    const autoGenBtn = container.querySelector('#autoGenPassBtn');
    if (autoGenBtn) {
      autoGenBtn.addEventListener('click', handleGenerateRandomPassword);
    }

    const form = container.querySelector('#staffForm');
    if (form) {
      const nameInput = form.querySelector('#staffFormName');
      const userInput = form.querySelector('#staffFormUsername');
      const passInput = form.querySelector('#staffFormPassword');
      const roleSel = form.querySelector('#staffFormRole');
      const statusSel = form.querySelector('#staffFormStatus');
      const emailInput = form.querySelector('#staffFormEmail');

      if (nameInput) nameInput.addEventListener('input', (e) => (formName = e.target.value));
      if (userInput) userInput.addEventListener('input', (e) => (formUsername = e.target.value));
      if (passInput) passInput.addEventListener('input', (e) => (formPassword = e.target.value));
      if (roleSel) roleSel.addEventListener('change', (e) => (formRole = e.target.value));
      if (statusSel) statusSel.addEventListener('change', (e) => (formStatus = e.target.value));
      if (emailInput) emailInput.addEventListener('input', (e) => (formEmail = e.target.value));

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!formUsername.trim()) {
          formError = 'Username is required.';
          render();
          return;
        }
        if (!formPassword.trim()) {
          formError = 'Password cannot be empty.';
          render();
          return;
        }

        const existing = users.find(
          (u) =>
            u.username.toLowerCase() === formUsername.trim().toLowerCase() &&
            (!editingUser || u.user_id !== editingUser.user_id)
        );
        if (existing) {
          formError = 'A staff member with this username already exists.';
          render();
          return;
        }

        try {
          if (editingUser) {
            const updated = {
              ...editingUser,
              name: formName.trim() || formUsername.trim(),
              username: formUsername.trim(),
              password: formPassword.trim(),
              default_password: formPassword.trim(),
              role: formRole,
              status: formStatus,
              email: formEmail.trim() || undefined,
            };
            await dbEngine.saveUser(updated);
            triggerSuccessFeedback(`Updated credentials & role for ${updated.username}`);
          } else {
            const newUser = {
              user_id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              name: formName.trim() || formUsername.trim(),
              username: formUsername.trim(),
              password: formPassword.trim(),
              default_password: formPassword.trim(),
              role: formRole,
              status: formStatus,
              email: formEmail.trim() || undefined,
              created_at: Date.now(),
            };
            await dbEngine.saveUser(newUser);
            triggerSuccessFeedback(`New staff member ${newUser.username} registered successfully!`);
          }

          isAddModalOpen = false;
          editingUser = null;
          await loadUsers();
          if (onRefreshUsers) onRefreshUsers();
        } catch (err) {
          formError = err.message || 'Failed to save staff member.';
          render();
        }
      });
    }
  }

  render();
  loadUsers();

  return {
    element: container,
    update(props) {
      if (props.currentUser !== undefined) currentUser = props.currentUser;
      loadUsers();
    },
  };
}
