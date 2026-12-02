import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextStore";
import {
    clearAuthSession,
    readAuthSession,
    writeAuthSession,
} from "../Services/authStorage";

function getStoredSession() {
    const storedSession = readAuthSession();
    if (
        !storedSession
        || typeof storedSession.accessToken !== "string"
        || !storedSession.accessToken
        || typeof storedSession.user?.role !== "string"
    ) {
        if (storedSession) {
            clearAuthSession();
            console.error("The saved sign-in is incomplete. Please sign in again.");
        }
        return null;
    }

    return {
        accessToken: storedSession.accessToken,
        user: { ...storedSession.user, role: storedSession.user.role.toUpperCase() },
    };
}

export function AuthProvider({ children }) {
    const [session, setSession] = useState(getStoredSession);

    const establishSession = useCallback(({ accessToken, user }) => {
        if (typeof accessToken !== "string" || !accessToken.trim()) {
            throw new Error("The sign-in response did not include an access token.");
        }
        if (!user || typeof user.role !== "string" || !user.role.trim()) {
            throw new Error("The sign-in response did not include a user role.");
        }

        const sensitiveFields = new Set([
            "accesstoken",
            "token",
            "refreshtoken",
            "password",
            "passwordhash",
        ]);
        const safeUser = Object.fromEntries(
            Object.entries(user).filter(([key]) => !sensitiveFields.has(key.toLowerCase())),
        );
        const nextSession = {
            accessToken: accessToken.trim(),
            user: { ...safeUser, role: user.role.trim().toUpperCase() },
        };

        writeAuthSession(nextSession);
        setSession(nextSession);
        return nextSession;
    }, []);

    const logout = useCallback(() => {
        clearAuthSession();
        setSession(null);
    }, []);

    const completePasswordChange = useCallback(() => {
        if (!session) {
            throw new Error("No signed-in session is available.");
        }
        const nextSession = {
            ...session,
            user: { ...session.user, mustChangePassword: false },
        };
        writeAuthSession(nextSession);
        setSession(nextSession);
        return nextSession;
    }, [session]);

    useEffect(() => {
        window.addEventListener("autocare:unauthorized", logout);
        return () => window.removeEventListener("autocare:unauthorized", logout);
    }, [logout]);

    const value = useMemo(
        () => ({ session, establishSession, completePasswordChange, logout }),
        [session, establishSession, completePasswordChange, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
