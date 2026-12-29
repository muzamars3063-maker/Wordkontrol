// Email yozishdagi ko'p uchraydigan xatolar: bo'sh joy, nuqta o'rniga vergul,
// rus klaviaturasida @ o'rniga chiqadigan qo'shtirnoq.
export function cleanEmail(value) {
  let email = String(value ?? '')
    .replace(/[\s\u200B-\u200D\uFEFF]/g, '')
    .replace(/^mailto:/i, '')
    .replaceAll(',', '.')
    .replace(/\.+$/, '')
    .toLowerCase();
  if (!email.includes('@')) email = email.replace(/(.)["“”«»](.)/, '$1@$2');
  return email;
}

// To'g'ri bo'lsa null, aks holda { text, suggestion }. suggestion bir bosishda qo'yiladi.
export function emailProblem(email) {
  if (!email) return { text: 'Emailni yozing. Masalan: ali@gmail.com' };
  if (/[^\x21-\x7E]/.test(email)) return { text: 'Emailni lotin harflarida yozing. Masalan: ali@gmail.com' };
  const parts = email.split('@');
  if (parts.length === 1) {
    const glued = /^(.+?)(gmail\.com|mail\.ru|icloud\.com|yandex\.ru)$/.exec(email);
    return { text: 'Emailda @ belgisi yo\'q.', suggestion: glued ? `${glued[1]}@${glued[2]}` : `${email}@gmail.com` };
  }
  const [name, domain] = parts;
  if (parts.length > 2) return { text: 'Emailda @ belgisi bitta bo\'lishi kerak.' };
  if (!name) return { text: '@ belgisidan oldin nomingizni yozing. Masalan: ali@gmail.com' };
  if (!domain) return { text: '@ belgisidan keyin gmail.com kabi manzil yozing.', suggestion: `${name}@gmail.com` };
  if (!domain.includes('.')) {
    return { text: `"${domain}" dan keyin .com yoki .uz yetishmayapti.`, suggestion: `${name}@${domain}.${domain === 'mail' || domain === 'yandex' ? 'ru' : 'com'}` };
  }
  if (!/^[a-z0-9._%+-]+$/.test(name) || !/^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(domain) || /^\.|\.\.|\.$/.test(name)) {
    return { text: "Emailda ortiqcha belgi bor. Masalan: ali@gmail.com" };
  }
  return null;
}
