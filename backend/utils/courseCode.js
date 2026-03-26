const crypto = require('crypto');

/**
 * Generate a unique course code
 * Format: CRS-XXXXXX (6 char alphanumeric)
 */
const generateCourseCode = () => {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CRS-${code}`;
};

module.exports = { generateCourseCode };
