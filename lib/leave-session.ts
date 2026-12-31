/**
 * Delete a session as the user leaves the page. `keepalive` lets the request
 * finish after the page is gone. (sendBeacon can't do this: it only sends POST.)
 */
export function deleteSessionOnLeave(sessionId: string): void {
  fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
    keepalive: true,
  }).catch(() => {
    // The scheduled database cleanup removes it within the hour instead.
  });
}
