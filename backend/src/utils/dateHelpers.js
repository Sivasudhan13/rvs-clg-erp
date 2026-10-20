import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';

dayjs.extend(utc);

/**
 * Format a date value into a human-readable string.
 * @param {Date|string|number} date
 * @param {string} fmt - dayjs format string
 * @returns {string}
 */
export function formatDate(date, fmt = 'DD MMM YYYY') {
  return dayjs(date).format(fmt);
}

/**
 * Format a date with time.
 * @param {Date|string|number} date
 * @returns {string}
 */
export function formatDateTime(date) {
  return dayjs(date).format('DD MMM YYYY, hh:mm A');
}

/**
 * Return the start of the day (00:00:00.000) in UTC.
 * @param {Date|string|number} date
 * @returns {Date}
 */
export function startOfDay(date) {
  return dayjs.utc(date).startOf('day').toDate();
}

/**
 * Return the end of the day (23:59:59.999) in UTC.
 * @param {Date|string|number} date
 * @returns {Date}
 */
export function endOfDay(date) {
  return dayjs.utc(date).endOf('day').toDate();
}

/**
 * Convert a date to UTC Date object.
 * @param {Date|string|number} date
 * @returns {Date}
 */
export function toUTC(date) {
  return dayjs.utc(date).toDate();
}

/**
 * Check if a string or value is a valid date.
 * @param {*} val
 * @returns {boolean}
 */
export function isValidDate(val) {
  return dayjs(val).isValid();
}
