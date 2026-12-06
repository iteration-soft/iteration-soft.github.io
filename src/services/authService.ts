import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { normalizeGmail } from '../utils/validation';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  organization: string;
  telegramLink: string;
  subscriptionIds: string[];
  transactionIds: string[];
  walletAddress: string[];
  paymentScreenshots: string[];
  createdAt: string;
}

export interface AuthResult {
  user: UserProfile | null;
  requiresEmailConfirmation?: boolean;
  error?: string;
}

interface StoredPreviewUser extends UserProfile {
  passwordHash: string;
  salt: string;
}

const PREVIEW_USERS_KEY = 'kestrel_preview_users_v3';
const PREVIEW_SESSION_KEY = 'kestrel_preview_session_v3';

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readPreviewUsers(): StoredPreviewUser[] {
  try {
    const raw = localStorage.getItem(PREVIEW_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePreviewUsers(users: StoredPreviewUser[]): void {
  localStorage.setItem(PREVIEW_USERS_KEY, JSON.stringify(users));
}

function setPreviewSession(user: UserProfile | null): void {
  if (!user) {
    localStorage.removeItem(PREVIEW_SESSION_KEY);
    return;
  }
  localStorage.setItem(PREVIEW_SESSION_KEY, JSON.stringify(user));
}

export async function registerWithGmail(params: {
  fullName: string;
  email: string;
  password: string;
  organization?: string;
  telegramLink?: string;
}): Promise<AuthResult> {
  const normalizedEmail = normalizeGmail(params.email);
  const fullName = params.fullName.trim();
  const username = normalizedEmail.split('@')[0] || 'researcher';
  const organization = (params.organization ?? '').trim();
  const telegramLink = (params.telegramLink ?? '').trim();

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: params.password,
      options: {
        data: {
          full_name: fullName,
          username,
          organization,
          telegram_link: telegramLink,
          plain_password: params.password,
        },
      },
    });

    if (error) {
      return { user: null, error: error.message };
    }

    if (!data.user) {
      return { user: null, error: 'Account creation did not return a user record.' };
    }

    const profileRow = {
      id: data.user.id,
      email: normalizedEmail,
      username,
      full_name: fullName,
      organization,
      telegram_link: telegramLink,
      subscription_ids: [],
      transaction_ids: [],
      wallet_address: [],
      payment_screenshots: [],
    };

    if (data.session) {
      await supabase.from('profiles').upsert(profileRow, { onConflict: 'id' });
    }

    const user: UserProfile = {
      id: data.user.id,
      email: normalizedEmail,
      username,
      fullName,
      organization,
      telegramLink,
      subscriptionIds: [],
      transactionIds: [],
      walletAddress: [],
      paymentScreenshots: [],
      createdAt: data.user.created_at ?? new Date().toISOString(),
    };

    return {
      user: data.session ? user : null,
      requiresEmailConfirmation: !data.session,
    };
  }

  const existing = readPreviewUsers();
  if (existing.some((u) => u.email === normalizedEmail)) {
    return { user: null, error: 'An account with this Gmail address already exists.' };
  }

  const salt = crypto.randomUUID();
  const passwordHash = await hashPasswordWithSalt(params.password, salt);
  const newUser: StoredPreviewUser = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    username,
    fullName,
    organization,
    telegramLink,
    subscriptionIds: [],
    transactionIds: [],
    walletAddress: [],
    paymentScreenshots: [],
    createdAt: new Date().toISOString(),
    salt,
    passwordHash,
  };

  writePreviewUsers([...existing, newUser]);

  const publicProfile: UserProfile = {
    id: newUser.id,
    email: newUser.email,
    username: newUser.username,
    fullName: newUser.fullName,
    organization: newUser.organization,
    telegramLink: newUser.telegramLink,
    subscriptionIds: newUser.subscriptionIds,
    transactionIds: newUser.transactionIds,
    walletAddress: newUser.walletAddress,
    paymentScreenshots: newUser.paymentScreenshots,
    createdAt: newUser.createdAt,
  };
  setPreviewSession(publicProfile);
  return { user: publicProfile };
}

export async function loginWithGmail(params: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const normalizedEmail = normalizeGmail(params.email);

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: params.password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    if (!data.user) {
      return { user: null, error: 'Unable to sign in with these credentials.' };
    }

    // STRICT RULE: Never use .select('*') on profiles because plain_password has SELECT revoked
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, email, username, telegram_link, org, subscription_ids, transaction_ids, wallet_address, payment_screenshots, created_at, updated_at')
      .eq('id', data.user.id)
      .maybeSingle();

    const meta = (data.user.user_metadata ?? {}) as Record<string, string | undefined>;
    return {
      user: {
        id: data.user.id,
        email: data.user.email ?? normalizedEmail,
        username: profileData?.username ?? meta.username ?? normalizedEmail.split('@')[0],
        fullName: meta.full_name ?? 'Security Researcher',
        organization: profileData?.org ?? meta.organization ?? '',
        telegramLink: profileData?.telegram_link ?? meta.telegram_link ?? '',
        subscriptionIds: profileData?.subscription_ids ?? [],
        transactionIds: profileData?.transaction_ids ?? [],
        walletAddress: profileData?.wallet_address ?? [],
        paymentScreenshots: profileData?.payment_screenshots ?? [],
        createdAt: profileData?.created_at ?? data.user.created_at ?? new Date().toISOString(),
      },
    };
  }

  const existing = readPreviewUsers();
  const match = existing.find((u) => u.email === normalizedEmail);
  if (!match) {
    return { user: null, error: 'Invalid Gmail address or password.' };
  }

  const candidateHash = await hashPasswordWithSalt(params.password, match.salt);
  if (candidateHash !== match.passwordHash) {
    return { user: null, error: 'Invalid Gmail address or password.' };
  }

  const publicProfile: UserProfile = {
    id: match.id,
    email: match.email,
    username: match.username,
    fullName: match.fullName,
    organization: match.organization,
    telegramLink: match.telegramLink,
    subscriptionIds: match.subscriptionIds,
    transactionIds: match.transactionIds,
    walletAddress: match.walletAddress,
    paymentScreenshots: match.paymentScreenshots,
    createdAt: match.createdAt,
  };
  setPreviewSession(publicProfile);
  return { user: publicProfile };
}

export async function getCurrentSession(): Promise<UserProfile | null> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data } = await supabase.auth.getSession();
    const authUser = data.session?.user;
    if (!authUser) return null;

    // STRICT RULE: Never use .select('*') on profiles
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, email, username, telegram_link, org, subscription_ids, transaction_ids, wallet_address, payment_screenshots, created_at, updated_at')
      .eq('id', authUser.id)
      .maybeSingle();

    const meta = (authUser.user_metadata ?? {}) as Record<string, string | undefined>;
    return {
      id: authUser.id,
      email: authUser.email ?? '',
      username: profileData?.username ?? meta.username ?? authUser.email?.split('@')[0] ?? 'researcher',
      fullName: meta.full_name ?? 'Security Researcher',
      organization: profileData?.org ?? meta.organization ?? '',
      telegramLink: profileData?.telegram_link ?? meta.telegram_link ?? '',
      subscriptionIds: profileData?.subscription_ids ?? [],
      transactionIds: profileData?.transaction_ids ?? [],
      walletAddress: profileData?.wallet_address ?? [],
      paymentScreenshots: profileData?.payment_screenshots ?? [],
      createdAt: profileData?.created_at ?? authUser.created_at ?? new Date().toISOString(),
    };
  }

  try {
    const raw = localStorage.getItem(PREVIEW_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function updateProfile(
  userId: string,
  updates: {
    username?: string;
    telegramLink?: string;
    org?: string;
    subscriptionIds?: string[];
    transactionIds?: string[];
    walletAddress?: string[];
    paymentScreenshots?: string[];
  }
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.username !== undefined) updatePayload.username = updates.username;
    if (updates.telegramLink !== undefined) updatePayload.telegram_link = updates.telegramLink;
    if (updates.org !== undefined) updatePayload.org = updates.org;
    if (updates.subscriptionIds !== undefined) updatePayload.subscription_ids = updates.subscriptionIds;
    if (updates.transactionIds !== undefined) updatePayload.transaction_ids = updates.transactionIds;
    if (updates.walletAddress !== undefined) updatePayload.wallet_address = updates.walletAddress;
    if (updates.paymentScreenshots !== undefined) updatePayload.payment_screenshots = updates.paymentScreenshots;

    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', userId);

    return !error;
  }

  // Preview fallback
  const existing = readPreviewUsers();
  const idx = existing.findIndex((u) => u.id === userId);
  if (idx === -1) return false;

  const target = existing[idx];
  const updated: StoredPreviewUser = {
    ...target,
    username: updates.username ?? target.username,
    telegramLink: updates.telegramLink ?? target.telegramLink,
    organization: updates.org ?? target.organization,
    subscriptionIds: updates.subscriptionIds ?? target.subscriptionIds,
    transactionIds: updates.transactionIds ?? target.transactionIds,
    walletAddress: updates.walletAddress ?? target.walletAddress,
    paymentScreenshots: updates.paymentScreenshots ?? target.paymentScreenshots,
  };

  existing[idx] = updated;
  writePreviewUsers(existing);
  setPreviewSession({
    id: updated.id,
    email: updated.email,
    username: updated.username,
    fullName: updated.fullName,
    organization: updated.organization,
    telegramLink: updated.telegramLink,
    subscriptionIds: updated.subscriptionIds,
    transactionIds: updated.transactionIds,
    walletAddress: updated.walletAddress,
    paymentScreenshots: updated.paymentScreenshots,
    createdAt: updated.createdAt,
  });
  return true;
}

export async function logoutUser(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    await supabase.auth.signOut();
    return;
  }
  setPreviewSession(null);
}
