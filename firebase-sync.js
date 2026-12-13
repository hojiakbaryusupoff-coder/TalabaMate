import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const ADMIN_EMAIL = 'hojiakbaryusupoff@gmail.com';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let auth = null;
let db = null;
let googleProvider = null;
let currentUser = null;
let authReady = false;
let hasRemoteDoc = false;
let isApplyingRemote = false;
let syncTimer = null;
let lastSyncedSignature = '';
let pendingRemoteSync = null;

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo: (auth?.currentUser?.providerData || []).map(provider => ({
        providerId: provider.providerId ?? null,
        email: provider.email ?? null
      }))
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function safeAvatarUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function userInitial(user) {
  const base = (user?.displayName || user?.email || 'T').trim();
  return base ? base.charAt(0).toUpperCase() : 'T';
}

function showAuthNotice(message, tone = 'warn') {
  let el = document.getElementById('tsueAuthToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'tsueAuthToast';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:9999;max-width:min(92vw,420px);padding:11px 16px;border-radius:12px;font-size:13.5px;font-weight:600;box-shadow:0 12px 30px rgba(15,23,42,0.22);backdrop-filter:blur(12px);border:1px solid rgba(148,163,184,0.35);transition:opacity .2s;';
    document.body.appendChild(el);
  }
  el.style.background = tone === 'error' ? 'rgba(239,68,68,0.94)' : 'rgba(15,23,42,0.92)';
  el.style.color = '#ffffff';
  el.textContent = message;
  el.hidden = false;
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => { el.hidden = true; }, 5500);
}

let lastSyncStatusText = '';

function isAdminUser(user = currentUser) {
  return Boolean(
    user &&
    user.emailVerified &&
    typeof user.email === 'string' &&
    user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

function collectProfileMetadata(user = currentUser) {
  const profile = {};
  if (typeof user?.email === 'string' && user.email.trim()) {
    profile.email = user.email.trim().slice(0, 160);
  }
  if (typeof user?.displayName === 'string' && user.displayName.trim()) {
    profile.displayName = user.displayName.trim().slice(0, 120);
  }
  const avatar = safeAvatarUrl(user?.photoURL).slice(0, 500);
  if (avatar) {
    profile.photoURL = avatar;
  }
  const activeLang = document.documentElement.lang;
  profile.lang = ['uz', 'ru', 'en', 'kaa'].includes(activeLang) ? activeLang : 'uz';
  return profile;
}

function markSeenInSession(uid) {
  try { sessionStorage.setItem('tsue_last_seen_uid', uid); } catch {}
}

function wasSeenInSession(uid) {
  try { return sessionStorage.getItem('tsue_last_seen_uid') === uid; } catch { return false; }
}

function notifyAuthChange() {
  try {
    window.dispatchEvent(new CustomEvent('tsue:auth-change', {
      detail: {
        user: currentUser,
        isAdmin: isAdminUser(currentUser),
        syncStatus: lastSyncStatusText
      }
    }));
  } catch {}
}

function setSyncStatus(text, tone = 'ok') {
  lastSyncStatusText = text;
  const els = [
    document.getElementById('authSyncStatus'),
    document.getElementById('drawerSyncStatus')
  ];
  for (const el of els) {
    if (!el) continue;
    el.textContent = text;
    el.dataset.tone = tone;
  }
  notifyAuthChange();
}

function renderAuthUI(user) {
  const headerWrap = document.getElementById('headerAuthWrap');
  const signInBtn = document.getElementById('authSignInBtn');
  const userPill = document.getElementById('authUserPill');
  const dropdown = document.getElementById('authDropdown');
  const pillAvatar = document.getElementById('authPillAvatar');
  const pillFallback = document.getElementById('authPillFallback');
  const pillName = document.getElementById('authPillName');
  const dropName = document.getElementById('authDropdownName');
  const dropEmail = document.getElementById('authDropdownEmail');

  const drawerSignIn = document.querySelector('[data-drawer-signin]');
  const drawerUserBox = document.querySelector('[data-drawer-user]');
  const drawerAvatar = document.querySelector('[data-drawer-avatar]');
  const drawerFallback = document.querySelector('[data-drawer-fallback]');
  const drawerName = document.querySelector('[data-drawer-name]');

  if (headerWrap) headerWrap.hidden = false;

  if (!user) {
    if (signInBtn) signInBtn.hidden = false;
    if (userPill) {
      userPill.hidden = true;
      userPill.setAttribute('aria-expanded', 'false');
    }
    if (dropdown) dropdown.hidden = true;
    if (drawerSignIn) drawerSignIn.hidden = false;
    if (drawerUserBox) drawerUserBox.hidden = true;
    return;
  }

  const displayName = (user.displayName || user.email || 'Talaba').trim();
  const shortName = displayName.split(/\s+/)[0] || displayName;
  const avatarSrc = safeAvatarUrl(user.photoURL);
  const initial = userInitial(user);

  if (signInBtn) signInBtn.hidden = true;
  if (userPill) userPill.hidden = false;
  if (pillName) pillName.textContent = shortName;
  if (dropName) dropName.textContent = displayName;
  if (dropEmail) dropEmail.textContent = user.email || '';

  if (pillAvatar && pillFallback) {
    if (avatarSrc) {
      pillAvatar.src = avatarSrc;
      pillAvatar.hidden = false;
      pillFallback.hidden = true;
    } else {
      pillAvatar.removeAttribute('src');
      pillAvatar.hidden = true;
      pillFallback.textContent = initial;
      pillFallback.hidden = false;
    }
  }

  if (drawerSignIn) drawerSignIn.hidden = true;
  if (drawerUserBox) drawerUserBox.hidden = false;
  if (drawerName) drawerName.textContent = displayName;
  if (drawerAvatar && drawerFallback) {
    if (avatarSrc) {
      drawerAvatar.src = avatarSrc;
      drawerAvatar.hidden = false;
      drawerFallback.hidden = true;
    } else {
      drawerAvatar.removeAttribute('src');
      drawerAvatar.hidden = true;
      drawerFallback.textContent = initial;
      drawerFallback.hidden = false;
    }
  }
  notifyAuthChange();
}

function collectLocalSyncData() {
  const trackerPayload = window.TSUETracker?.getSyncPayload?.() || null;
  const gpaPayload = window.TSUEGpaRetake?.getState?.() || null;
  const grantPayload = window.TSUEGrantPrognoz?.getState?.() || null;
  const payload = {};
  if (trackerPayload?.myGroup) payload.myGroup = trackerPayload.myGroup;
  if (gpaPayload) payload.gpaRetake = gpaPayload;
  if (trackerPayload?.paymentTracker) payload.paymentTracker = trackerPayload.paymentTracker;
  if (grantPayload) payload.grantPrognoz = grantPayload;
  return payload;
}

async function saveToCloudNow() {
  if (!db || !authReady || !currentUser || !currentUser.emailVerified || isApplyingRemote) return;
  if (!window.TSUEApp || !window.TSUETracker || !window.TSUEGpaRetake) return;

  const uid = currentUser.uid;
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  const data = collectLocalSyncData();
  const profile = collectProfileMetadata(currentUser);
  const sig = JSON.stringify(data);
  if (hasRemoteDoc && sig === lastSyncedSignature) {
    setSyncStatus('Ma’lumotlar sinxronlangan ✓', 'ok');
    return;
  }

  setSyncStatus('Sinxronlanmoqda…', 'busy');
  try {
    if (!hasRemoteDoc) {
      await setDoc(docRef, {
        uid,
        ...profile,
        ...data,
        lastSeenAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      hasRemoteDoc = true;
    } else {
      await updateDoc(docRef, {
        ...profile,
        ...data,
        lastSeenAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    markSeenInSession(uid);
    lastSyncedSignature = sig;
    setSyncStatus('Ma’lumotlar sinxronlangan ✓', 'ok');
  } catch (error) {
    if (error?.code === 'permission-denied' && data.grantPrognoz) {
      const legacyData = { ...data };
      delete legacyData.grantPrognoz;
      try {
        if (!hasRemoteDoc) {
          await setDoc(docRef, {
            uid,
            ...profile,
            ...legacyData,
            lastSeenAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          hasRemoteDoc = true;
        } else {
          await updateDoc(docRef, {
            ...profile,
            ...legacyData,
            lastSeenAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
        markSeenInSession(uid);
        lastSyncedSignature = sig;
        setSyncStatus('Qisman sinxronlangan (grant qoidasi kutilmoqda)', 'ok');
        console.warn('Firestore rules need grantPrognoz field; synced core fields only.');
        return;
      } catch {}
    }
    setSyncStatus('Sinxronlashda xatolik', 'error');
    handleFirestoreError(error, hasRemoteDoc ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

function scheduleCloudSave() {
  if (!authReady || !currentUser || isApplyingRemote) return;
  if (hasRemoteDoc && window.TSUEApp && window.TSUETracker && window.TSUEGpaRetake) {
    const currentSig = JSON.stringify(collectLocalSyncData());
    if (currentSig === lastSyncedSignature) return;
  }
  setSyncStatus('Saqlanmoqda…', 'busy');
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    saveToCloudNow().catch(() => {});
  }, 1200);
}

async function applyRemoteOrMerge(remoteData) {
  if (!window.TSUEApp || !window.TSUETracker || !window.TSUEGpaRetake) {
    pendingRemoteSync = remoteData;
    return;
  }
  isApplyingRemote = true;
  let needPushBack = false;
  try {
    if (remoteData.gpaRetake) {
      window.TSUEGpaRetake.applyState(remoteData.gpaRetake);
    } else {
      needPushBack = true;
    }
    if (remoteData.grantPrognoz && window.TSUEGrantPrognoz) {
      window.TSUEGrantPrognoz.applyState(remoteData.grantPrognoz);
    } else if (window.TSUEGrantPrognoz) {
      needPushBack = true;
    }
    const trackerResult = window.TSUETracker.applySyncPayload({
      myGroup: remoteData.myGroup,
      paymentTracker: remoteData.paymentTracker
    });
    if (trackerResult?.needPushBack) {
      needPushBack = true;
    }
  } finally {
    isApplyingRemote = false;
  }
  const merged = collectLocalSyncData();
  lastSyncedSignature = JSON.stringify(merged);
  if (needPushBack) {
    await saveToCloudNow().catch(() => {});
    return true;
  }
  setSyncStatus('Ma’lumotlar sinxronlangan ✓', 'ok');
  return false;
}

async function touchProfileAndSeen(user, remoteData) {
  if (!db || !user || !user.uid || !user.emailVerified) return;
  const profile = collectProfileMetadata(user);
  const missingOrChanged =
    !remoteData.lastSeenAt ||
    (profile.email && remoteData.email !== profile.email) ||
    (profile.displayName && remoteData.displayName !== profile.displayName) ||
    (profile.photoURL && remoteData.photoURL !== profile.photoURL) ||
    (profile.lang && remoteData.lang !== profile.lang);
  if (!missingOrChanged && wasSeenInSession(user.uid)) return;

  const path = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      ...profile,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    markSeenInSession(user.uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function loadAndSyncUser(user) {
  if (!db || !user || !user.uid || !user.emailVerified) return;
  const path = `users/${user.uid}`;
  const docRef = doc(db, 'users', user.uid);
  setSyncStatus('Yuklanmoqda…', 'busy');
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      hasRemoteDoc = true;
      const remoteData = snap.data();
      const pushed = await applyRemoteOrMerge(remoteData);
      if (!pushed) {
        await touchProfileAndSeen(user, remoteData).catch(() => {});
      }
    } else {
      hasRemoteDoc = false;
      await saveToCloudNow();
    }
  } catch (error) {
    setSyncStatus('Sinxronlashda xatolik', 'error');
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function listUsersForAdmin(maxResults = 150) {
  if (!db || !authReady || !isAdminUser(currentUser)) return [];
  const path = 'users';
  const safeLimit = Math.min(Math.max(Number(maxResults) || 100, 1), 200);
  try {
    const q = query(
      collection(db, path),
      orderBy('updatedAt', 'desc'),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function setupUiHandlers() {
  const signInBtn = document.getElementById('authSignInBtn');
  const userPill = document.getElementById('authUserPill');
  const dropdown = document.getElementById('authDropdown');
  const signOutBtn = document.getElementById('authSignOutBtn');
  const drawerSignIn = document.querySelector('[data-drawer-signin]');
  const drawerSignOut = document.querySelector('[data-drawer-signout]');

  let signInBusy = false;

  async function handleSignIn() {
    if (!auth || !googleProvider) {
      showAuthNotice('Kirish tizimi hali tayyor emas, sahifani yangilab ko‘ring.', 'error');
      return;
    }
    if (signInBusy) return;
    signInBusy = true;
    try {
      await signInWithPopup(auth, googleProvider);
      const drawer = document.getElementById('sectionDrawer');
      if (drawer?.open) drawer.close();
    } catch (error) {
      const code = error?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          showAuthNotice('Google sahifasiga yo‘naltirilmoqda…', 'warn');
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          showAuthNotice('Google orqali kirishda xatolik: ' + (redirErr?.code || redirErr?.message || 'Noma’lum xato'), 'error');
          console.warn('Google redirect error:', redirErr?.code || redirErr?.message);
          return;
        }
      }
      if (code === 'auth/popup-closed-by-user') {
        showAuthNotice('Kirish oynasi yopildi. Davom etish uchun qayta bosing.', 'warn');
      } else if (code === 'auth/unauthorized-domain') {
        showAuthNotice('Ushbu domen Firebase Authentication ruxsatlariga qo‘shilmagan (' + location.hostname + ').', 'error');
      } else if (code === 'auth/network-request-failed') {
        showAuthNotice('Internet aloqasi uzilgan. Qayta urinib ko‘ring.', 'error');
      } else {
        showAuthNotice('Kirishda xatolik: ' + (code || error?.message || 'Noma’lum xato'), 'error');
      }
      console.warn('Google sign-in error:', code || error?.message);
    } finally {
      signInBusy = false;
    }
  }

  async function handleSignOut() {
    if (!auth) return;
    clearTimeout(syncTimer);
    hasRemoteDoc = false;
    lastSyncedSignature = '';
    pendingRemoteSync = null;
    if (dropdown) dropdown.hidden = true;
    userPill?.setAttribute('aria-expanded', 'false');
    await signOut(auth);
  }

  window.TSUEAuth = {
    getUser: () => currentUser,
    isAdmin: () => isAdminUser(currentUser),
    getSyncStatus: () => lastSyncStatusText,
    listUsers: maxResults => listUsersForAdmin(maxResults),
    signIn: () => handleSignIn(),
    signOut: () => handleSignOut()
  };

  signInBtn?.addEventListener('click', handleSignIn);
  drawerSignIn?.addEventListener('click', handleSignIn);
  signOutBtn?.addEventListener('click', handleSignOut);
  drawerSignOut?.addEventListener('click', handleSignOut);

  userPill?.addEventListener('click', event => {
    event.stopPropagation();
    if (!dropdown) return;
    const opening = dropdown.hidden;
    dropdown.hidden = !opening;
    userPill.setAttribute('aria-expanded', String(opening));
  });

  document.addEventListener('click', event => {
    const wrap = document.getElementById('headerAuthWrap');
    if (dropdown && !dropdown.hidden && wrap && !wrap.contains(event.target)) {
      dropdown.hidden = true;
      userPill?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dropdown && !dropdown.hidden) {
      dropdown.hidden = true;
      userPill?.setAttribute('aria-expanded', 'false');
      userPill?.focus();
    }
  });

  for (const eventName of ['tsue:selection', 'tsue:paid-change', 'tsue:gpa-change', 'tsue:tracker-change', 'tsue:grant-change']) {
    window.addEventListener(eventName, () => scheduleCloudSave());
  }

  window.addEventListener('tsue:ready', () => {
    if (pendingRemoteSync && currentUser) {
      const data = pendingRemoteSync;
      pendingRemoteSync = null;
      applyRemoteOrMerge(data).catch(() => {});
    } else if (currentUser && !hasRemoteDoc) {
      saveToCloudNow().catch(() => {});
    }
  });
}

async function bootFirebase() {
  setupUiHandlers();
  try {
    const response = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
    if (!response.ok) return;
    const cfg = await response.json();
    if (!cfg || !cfg.apiKey || !cfg.projectId || cfg.projectId === 'remixed-project-id') return;

    const app = initializeApp(cfg);
    auth = getAuth(app);
    db = cfg.firestoreDatabaseId
      ? getFirestore(app, cfg.firestoreDatabaseId)
      : getFirestore(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    getRedirectResult(auth).catch(err => {
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain') {
        showAuthNotice('Ushbu domen Firebase ruxsatlariga qo‘shilmagan (' + location.hostname + ').', 'error');
      } else if (code) {
        showAuthNotice('Google orqali kirishni yakunlashda xatolik (' + code + ').', 'error');
      } else {
        showAuthNotice('Google orqali kirishda xatolik yuz berdi.', 'error');
      }
      console.warn('Google redirect result error:', code || err?.message);
    });

    if (typeof window !== 'undefined') {
      testConnection();
    }

    onAuthStateChanged(auth, user => {
      authReady = true;
      currentUser = user || null;
      hasRemoteDoc = false;
      lastSyncedSignature = '';
      renderAuthUI(currentUser);
      if (currentUser) {
        loadAndSyncUser(currentUser).catch(() => {});
      }
    });
  } catch (error) {
    console.warn('Firebase initialization skipped:', error?.message || error);
  }
}

bootFirebase();