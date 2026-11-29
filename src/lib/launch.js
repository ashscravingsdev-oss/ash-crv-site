// When the website opens to everyone: Tuesday, Dec 1, 2026 at 9:00 AM Pacific.
// Until then visitors to ashscravings.com see the coming-soon page.
export const LAUNCH_AT = "2026-12-01T09:00:00-08:00"
export const LAUNCHED = () => Date.now() >= Date.parse(LAUNCH_AT)
