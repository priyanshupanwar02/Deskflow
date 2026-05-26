const VALID_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['open', 'resolved'],
  resolved: ['in_progress', 'closed'],
  closed: ['resolved']
};

/**
 * Validates whether a status transition is permitted.
 * @param {string} fromStatus 
 * @param {string} toStatus 
 * @returns {boolean}
 */
const isValidTransition = (fromStatus, toStatus) => {
  // If the status is not changing, it is always valid
  if (fromStatus === toStatus) {
    return true;
  }

  const allowedDestinations = VALID_TRANSITIONS[fromStatus];
  if (!allowedDestinations) {
    return false;
  }

  return allowedDestinations.includes(toStatus);
};

module.exports = {
  isValidTransition,
  VALID_TRANSITIONS
};
