// @ts-check
// Saves requests in this browser only (localStorage). Nothing is sent to a server.

/** @typedef {import('./validate.js').IntakeRequest & { id: string, createdAt: string }} SavedRequest */

const STORAGE_KEY = 'intake.requests.v1';

/** @returns {SavedRequest[]} */
export function loadRequests() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * @param {import('./validate.js').IntakeRequest} request
 * @returns {SavedRequest[]} every saved request, including the new one
 */
export function saveRequest(request) {
  const saved = { ...request, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  const all = [...loadRequests(), saved];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return all;
}

export function clearRequests() {
  localStorage.removeItem(STORAGE_KEY);
}
