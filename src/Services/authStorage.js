const TOKEN_STORAGE_KEY = "token";
const USER_STORAGE_KEY = "autocare.user";

export function readAuthSession() {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    const storedUser = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!token && !storedUser) {
        return null;
    }

    try {
        return {
            accessToken: token,
            user: storedUser ? JSON.parse(storedUser) : null,
        };
    } catch {
        clearAuthSession();
        console.error("Unable to restore the saved sign-in. Please sign in again.");
        return null;
    }
}

export function writeAuthSession(session) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, session.accessToken);
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
}

export function clearAuthSession() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
}

export function getAccessToken() {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}
