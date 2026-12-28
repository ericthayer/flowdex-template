/* flowdex-transfer file=src/intake/validate.js rev=0c7257f3 (keep this line) */
// @ts-check

/**
 * @typedef {object} IntakeRequest
 * @property {string} title
 * @property {string} details
 * @property {string} area
 * @property {string} impact
 */

/** @typedef {Partial<Record<keyof IntakeRequest, string>>} IntakeErrors */

export const TITLE_MIN_LENGTH = 5;

/**
 * Checks a request before the review step. Returns one message per invalid field.
 * An empty object means the request is valid.
 *
 * @param {IntakeRequest} request
 * @returns {IntakeErrors}
 */
export function validateRequest(request) {
  /** @type {IntakeErrors} */
  const errors = {};
  const title = request.title.trim();

  if (title === '') {
    errors.title = 'Add a title so the team knows what you need.';
  }
  // TODO: a title needs at least TITLE_MIN_LENGTH characters.

  if (request.area === '') {
    errors.area = 'Choose the product area this request is about.';
  }

  if (request.impact === '') {
    errors.impact = 'Choose who this affects.';
  }

  return errors;
}
