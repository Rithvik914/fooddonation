const adminEmails = ['dheerajdasari88@gmail.com', '1rithvik.sakinala@gmail.com', 'varmavarshith06@gmail.com'];

const normalizeEmail = (email) => (email || '').trim().toLowerCase();

const isAdminEmail = (email) => adminEmails.includes(normalizeEmail(email));

module.exports = {
  adminEmails,
  normalizeEmail,
  isAdminEmail,
};