// @ts-check
// Wires the intake form. The input state works; review, confirmation and the list are to build.

import { validateRequest } from './validate.js';

/** @typedef {import('./validate.js').IntakeRequest} IntakeRequest */
/** @typedef {import('./validate.js').IntakeErrors} IntakeErrors */

/** @type {Array<keyof IntakeRequest>} */
const VALIDATED_FIELDS = ['title', 'area', 'impact'];

/**
 * @template {Element} T
 * @param {string} selector
 * @param {new () => T} type
 * @returns {T}
 */
function query(selector, type) {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Missing element: ${selector}`);
  return element;
}

const form = query('#intake-form', HTMLFormElement);
const status = query('#flow-status', HTMLElement);

/**
 * @param {HTMLFormElement} source
 * @returns {IntakeRequest}
 */
function readRequest(source) {
  const data = new FormData(source);
  const text = (/** @type {string} */ name) => String(data.get(name) ?? '');
  return {
    title: text('title'),
    details: text('details'),
    area: text('area'),
    impact: text('impact'),
  };
}

/**
 * The element that carries aria-invalid and aria-describedby for a field.
 * Radio groups use their fieldset; everything else uses the control with the field's id.
 *
 * @param {keyof IntakeRequest} name
 * @returns {HTMLElement}
 */
function describedElement(name) {
  return query(`#${name}`, HTMLElement);
}

/**
 * @param {HTMLElement} element
 * @param {string} id
 * @param {boolean} present
 */
function toggleDescribedBy(element, id, present) {
  const ids = new Set((element.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
  if (present) ids.add(id);
  else ids.delete(id);
  if (ids.size > 0) element.setAttribute('aria-describedby', [...ids].join(' '));
  else element.removeAttribute('aria-describedby');
}

/** @param {IntakeErrors} errors */
function showErrors(errors) {
  for (const name of VALIDATED_FIELDS) {
    const target = describedElement(name);
    const error = query(`#${name}-error`, HTMLElement);
    const message = errors[name];

    error.textContent = message ?? '';
    error.hidden = !message;
    toggleDescribedBy(target, error.id, Boolean(message));
    if (message) target.setAttribute('aria-invalid', 'true');
    else target.removeAttribute('aria-invalid');
  }
}

/** @param {string} message an empty message clears the status */
function announce(message) {
  if (!message) {
    status.replaceChildren();
    return;
  }
  const alert = document.createElement('p');
  alert.className = 'alert';
  alert.textContent = message;
  status.replaceChildren(alert);
}

/** @param {keyof IntakeRequest} name */
function focusField(name) {
  const target = describedElement(name);
  const control = target instanceof HTMLFieldSetElement ? target.querySelector('input') : target;
  control?.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const request = readRequest(form);
  const errors = validateRequest(request);
  showErrors(errors);

  const firstInvalid = VALIDATED_FIELDS.find((name) => errors[name]);
  if (firstInvalid) {
    announce('');
    focusField(firstInvalid);
    return;
  }

  // TODO: show the review step (#step-review) instead of this message.
  announce('Your request is ready to review. The review step is not built yet.');
});

// Shows which commit this page was built from, so a deployed URL can be matched to a review.
const commit = document.querySelector('meta[name="flowdex-commit"]')?.getAttribute('content');
query('#build-ref', HTMLElement).textContent = commit ? commit.slice(0, 7) : 'local';
