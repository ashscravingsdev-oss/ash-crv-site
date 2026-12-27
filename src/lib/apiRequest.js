// utils/userApiRequest.js
import Cookies from 'js-cookie';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// guestOk: if the sign-in ran out, don't send them to the sign-in page. The caller
// gets a 401 error and carries on signed out.
export const apiRequest = async (endpoint, { guestOk = false, ...options } = {}) => {
    const token = Cookies.get('accessToken');

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    if (response.status === 401) {
        const body = await response.json().catch(() => ({}));
        // A wrong password on the change-password form isn't a sign-in that ran out
        if (/current password/i.test(body.message || '')) throw { ...body, status: 401 };
        Cookies.remove('accessToken');
        Cookies.remove('user');
        if (!guestOk) {
            // Come back to this same page after signing in
            const here = window.location.pathname + window.location.search;
            window.location.href = '/login?redirect=' + encodeURIComponent(here);
        }
        throw Object.assign(new Error('Session expired'), { status: 401 });
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        error.status = response.status;
        throw error;
    }

    return response.json();
};