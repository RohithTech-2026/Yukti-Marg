import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { createDefaultGuidanceData } from '../data/guidanceContent';
import type {
  CareerMilestone,
  HashedSecret,
  ReflectionEntry,
  UserAccount,
  UserGuidanceData,
} from '../types/app';
import { firestoreDb } from './firebase';

interface FirestoreUserDoc {
  uid: string;
  fullName: string;
  email: string;
  photoURL: string | null;
  provider: 'google' | 'email';
  appLockHash: HashedSecret | null;
  careerStage: UserGuidanceData['careerStage'];
  careerDomain: UserGuidanceData['careerDomain'];
  lifeWheel: UserGuidanceData['lifeWheel'];
  studyHabits: UserGuidanceData['studyHabits'];
  createdAt: string;
  lastLoginAt: string;
  updatedAt: string;
}

function getDb() {
  if (!firestoreDb) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return firestoreDb;
}

function buildAccountFromDoc(data: FirestoreUserDoc): UserAccount {
  return {
    id: data.uid,
    uid: data.uid,
    fullName: data.fullName,
    email: data.email,
    photoURL: data.photoURL ?? null,
    provider: data.provider ?? 'google',
    appLockHash: data.appLockHash ?? null,
    createdAt: data.createdAt,
    lastLoginAt: data.lastLoginAt,
  };
}

/**
 * Loads the authenticated user's Firestore profile or creates one with
 * student-friendly defaults and starter subcollection items on first login.
 */
export async function loadOrCreateCloudProfile(
  firebaseUser: User,
  overrideFullName?: string
): Promise<{ account: UserAccount; guidance: UserGuidanceData }> {
  const db = getDb();
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);
  const now = new Date().toISOString();
  const provider: 'google' | 'email' = firebaseUser.providerData.some(
    (p) => p.providerId === 'google.com'
  )
    ? 'google'
    : 'email';

  if (!snap.exists()) {
    const defaults = createDefaultGuidanceData();
    const displayName =
      (overrideFullName || firebaseUser.displayName || '').trim() ||
      (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Student');

    const newDoc: FirestoreUserDoc = {
      uid: firebaseUser.uid,
      fullName: displayName.slice(0, 100),
      email: (firebaseUser.email ?? '').trim().toLowerCase(),
      photoURL: firebaseUser.photoURL ?? null,
      provider,
      appLockHash: null,
      careerStage: defaults.careerStage,
      careerDomain: defaults.careerDomain,
      lifeWheel: defaults.lifeWheel,
      studyHabits: defaults.studyHabits,
      createdAt: now,
      lastLoginAt: now,
      updatedAt: now,
    };

    const batch = writeBatch(db);
    batch.set(userRef, newDoc);

    for (const reflection of defaults.reflections) {
      const refDoc = doc(db, 'users', firebaseUser.uid, 'reflections', reflection.id);
      batch.set(refDoc, reflection);
    }

    for (const milestone of defaults.milestones) {
      const msDoc = doc(db, 'users', firebaseUser.uid, 'milestones', milestone.id);
      batch.set(msDoc, milestone);
    }

    await batch.commit();

    return {
      account: buildAccountFromDoc(newDoc),
      guidance: defaults,
    };
  }

  const existing = snap.data() as FirestoreUserDoc;
  const nextName =
    existing.fullName ||
    (overrideFullName || firebaseUser.displayName || '').trim() ||
    'Student';
  const nextPhoto = firebaseUser.photoURL ?? existing.photoURL ?? null;

  await updateDoc(userRef, {
    lastLoginAt: now,
    updatedAt: now,
    fullName: nextName.slice(0, 100),
    photoURL: nextPhoto,
  });

  const [refSnap, msSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, 'users', firebaseUser.uid, 'reflections'),
        orderBy('createdAt', 'desc')
      )
    ),
    getDocs(
      query(
        collection(db, 'users', firebaseUser.uid, 'milestones'),
        orderBy('createdAt', 'desc')
      )
    ),
  ]);

  const reflections = refSnap.docs.map((d) => d.data() as ReflectionEntry);
  const milestones = msSnap.docs.map((d) => d.data() as CareerMilestone);
  const defaults = createDefaultGuidanceData();

  const updatedDoc: FirestoreUserDoc = {
    ...existing,
    fullName: nextName,
    photoURL: nextPhoto,
    lastLoginAt: now,
    updatedAt: now,
  };

  return {
    account: buildAccountFromDoc(updatedDoc),
    guidance: {
      lifeWheel: existing.lifeWheel ?? defaults.lifeWheel,
      careerStage: existing.careerStage ?? defaults.careerStage,
      careerDomain: existing.careerDomain ?? defaults.careerDomain,
      studyHabits: existing.studyHabits ?? defaults.studyHabits,
      reflections,
      milestones,
      updatedAt: now,
    },
  };
}

/**
 * Subscribes to live Firestore updates across user profile, reflections, and milestones
 * so mobile and desktop stay synchronized automatically.
 */
export function subscribeCloudGuidance(
  uid: string,
  callbacks: {
    onProfileChange: (
      patch: Partial<
        Pick<
          UserGuidanceData,
          'lifeWheel' | 'careerStage' | 'careerDomain' | 'studyHabits' | 'updatedAt'
        >
      >,
      appLockHash: HashedSecret | null
    ) => void;
    onReflectionsChange: (reflections: ReflectionEntry[]) => void;
    onMilestonesChange: (milestones: CareerMilestone[]) => void;
    onError: (err: Error) => void;
  }
): Unsubscribe {
  const db = getDb();

  const unsubUser = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Partial<FirestoreUserDoc>;
      callbacks.onProfileChange(
        {
          ...(data.lifeWheel ? { lifeWheel: data.lifeWheel } : {}),
          ...(data.careerStage ? { careerStage: data.careerStage } : {}),
          ...(data.careerDomain ? { careerDomain: data.careerDomain } : {}),
          ...(data.studyHabits ? { studyHabits: data.studyHabits } : {}),
          ...(data.updatedAt ? { updatedAt: data.updatedAt } : {}),
        },
        data.appLockHash ?? null
      );
    },
    (error) => callbacks.onError(error)
  );

  const unsubReflections = onSnapshot(
    query(collection(db, 'users', uid, 'reflections'), orderBy('createdAt', 'desc')),
    (snap) => {
      callbacks.onReflectionsChange(snap.docs.map((d) => d.data() as ReflectionEntry));
    },
    (error) => callbacks.onError(error)
  );

  const unsubMilestones = onSnapshot(
    query(collection(db, 'users', uid, 'milestones'), orderBy('createdAt', 'desc')),
    (snap) => {
      callbacks.onMilestonesChange(snap.docs.map((d) => d.data() as CareerMilestone));
    },
    (error) => callbacks.onError(error)
  );

  return () => {
    unsubUser();
    unsubReflections();
    unsubMilestones();
  };
}

export async function saveCloudAppLockHash(
  uid: string,
  appLockHash: HashedSecret
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  await updateDoc(doc(db, 'users', uid), {
    appLockHash,
    updatedAt: now,
  });
}

export async function saveCloudProfileGuidance(
  uid: string,
  patch: Pick<
    UserGuidanceData,
    'lifeWheel' | 'careerStage' | 'careerDomain' | 'studyHabits'
  >
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  await updateDoc(doc(db, 'users', uid), {
    lifeWheel: patch.lifeWheel,
    careerStage: patch.careerStage,
    careerDomain: patch.careerDomain,
    studyHabits: patch.studyHabits,
    updatedAt: now,
  });
}

export async function addCloudReflection(
  uid: string,
  entry: ReflectionEntry
): Promise<void> {
  const db = getDb();
  await setDoc(doc(db, 'users', uid, 'reflections', entry.id), entry);
}

export async function deleteCloudReflection(
  uid: string,
  reflectionId: string
): Promise<void> {
  const db = getDb();
  await deleteDoc(doc(db, 'users', uid, 'reflections', reflectionId));
}

export async function addCloudMilestone(
  uid: string,
  milestone: CareerMilestone
): Promise<void> {
  const db = getDb();
  await setDoc(doc(db, 'users', uid, 'milestones', milestone.id), milestone);
}

export async function toggleCloudMilestone(
  uid: string,
  milestoneId: string,
  completed: boolean
): Promise<void> {
  const db = getDb();
  await updateDoc(doc(db, 'users', uid, 'milestones', milestoneId), {
    completed,
  });
}

export async function deleteCloudMilestone(
  uid: string,
  milestoneId: string
): Promise<void> {
  const db = getDb();
  await deleteDoc(doc(db, 'users', uid, 'milestones', milestoneId));
}
