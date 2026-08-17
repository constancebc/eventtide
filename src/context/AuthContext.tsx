"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirestoreDb, isFirebaseConfigured } from "@/lib/firebase";
import type { AppUser } from "@/types";

type AuthContextValue = {
  user: User | null;
  profile: AppUser | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureUserProfile(user: User, displayName?: string) {
  const ref = doc(getFirestoreDb(), "users", user.uid);
  const snapshot = await getDoc(ref);
  const name =
    displayName?.trim() ||
    user.displayName ||
    user.email?.split("@")[0] ||
    "Guest";

  if (!snapshot.exists()) {
    const profile: AppUser = {
      uid: user.uid,
      email: user.email ?? "",
      displayName: name,
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, {
      ...profile,
      createdAtServer: serverTimestamp(),
    });
    return profile;
  }

  return {
    uid: user.uid,
    email: String(snapshot.data().email ?? user.email ?? ""),
    displayName: String(snapshot.data().displayName ?? name),
    createdAt: String(snapshot.data().createdAt ?? new Date().toISOString()),
  } satisfies AppUser;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(() => isFirebaseConfigured());

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    const unsubscribe = onAuthStateChanged(
      getFirebaseAuth(),
      async (nextUser) => {
        setUser(nextUser);
        if (!nextUser) {
          setProfile(null);
          setLoading(false);
          return;
        }

        try {
          const nextProfile = await ensureUserProfile(nextUser);
          setProfile(nextProfile);
        } catch (error) {
          console.error("Failed to load user profile:", error);
          setProfile({
            uid: nextUser.uid,
            email: nextUser.email ?? "",
            displayName:
              nextUser.displayName ||
              nextUser.email?.split("@")[0] ||
              "Guest",
            createdAt: new Date().toISOString(),
          });
        } finally {
          setLoading(false);
        }
      },
    );

    return unsubscribe;
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const credential = await createUserWithEmailAndPassword(
        getFirebaseAuth(),
        email,
        password,
      );
      await updateProfile(credential.user, { displayName });
      const nextProfile = await ensureUserProfile(credential.user, displayName);
      setProfile(nextProfile);
    },
    [],
  );

  const logIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  }, []);

  const logOut = useCallback(async () => {
    await signOut(getFirebaseAuth());
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      signUp,
      logIn,
      logOut,
    }),
    [user, profile, loading, signUp, logIn, logOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
