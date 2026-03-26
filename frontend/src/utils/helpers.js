export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  });
};

export const formatPrice = (price) => {
  if (!price || price === 0) return 'Free';
  return `₹${price.toLocaleString('en-IN')}`;
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const calculateLevel = (xp) => {
  return Math.floor(xp / 100) + 1;
};

export const xpForNextLevel = (xp) => {
  const currentLevel = calculateLevel(xp);
  return currentLevel * 100;
};
