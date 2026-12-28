// Rollar: nomi, bosh sahifasi va guruhlari. Bitta joyda, hamma shu yerdan oladi.
export const ROLE_LABELS = {
  admin: 'Admin',
  direktor: 'Direktor',
  rahbar: 'Rahbar',
  xodim: 'Xodim',
  mehmon: 'Mehmon',
};

export const ROLE_HOME = {
  admin: '/admin',
  direktor: '/panel',
  rahbar: '/panel/doska',
  xodim: '/ish',
  mehmon: '/ish',
};

export const MANAGER_ROLES = ['direktor', 'rahbar'];
export const WORKER_ROLES = ['xodim', 'mehmon'];

export function homeForRole(role) {
  return ROLE_HOME[role] ?? '/';
}

// Vazifa beradi, qabul qiladi yoki qaytaradi.
export function isManager(user) {
  return MANAGER_ROLES.includes(user?.role);
}
