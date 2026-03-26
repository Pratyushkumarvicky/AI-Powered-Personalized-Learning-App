const { v4: uuidv4 } = require('uuid');

/**
 * Generate a unique user ID with role prefix
 * Format: ST-XXXXXXXX (Student), TC-XXXXXXXX (Teacher), AD-XXXXXXXX (Admin)
 */
const generateUserId = (role) => {
  const prefix = role === 'admin' ? 'AD' : role === 'teacher' ? 'TC' : 'ST';
  const unique = uuidv4().split('-')[0].toUpperCase();
  return `${prefix}-${unique}`;
};

module.exports = { generateUserId };
