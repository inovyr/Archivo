import { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase';

interface AuthContextType {
    currentUser: User | null;
    loading: boolean;
    login: (email: string, pass: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const unsubscribe = onAuthStateChanged(auth, (user) => {
                setCurrentUser(prev => prev?.uid === 'demo-uid' ? prev : user);
                setLoading(false);
            });
            return unsubscribe;
        } catch (error) {
            console.error("Firebase Init Error:", error);
            setLoading(false);
        }
    }, []);

    const login = async (email: string, pass: string) => {
        if (email === "demo@institucion.gob" && pass === "demo123") {
            setCurrentUser({ uid: 'demo-uid', email: 'demo@institucion.gob', displayName: 'Mock User' } as User);
            return Promise.resolve();
        }
        return signInWithEmailAndPassword(auth, email, pass).then(() => { });
    };

    const logout = async () => {
        if (currentUser?.uid === 'demo-uid') {
            setCurrentUser(null);
            return Promise.resolve();
        }
        return signOut(auth);
    };

    const value = {
        currentUser,
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
