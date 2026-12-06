import { SITE_CONFIG } from '../config/siteConfig';
import type { BillingCycle, PricingTier, ProductId } from '../data/products';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import type { UserProfile } from './authService';

export type SubscriptionStatus = 'pending_verification' | 'active' | 'rejected' | 'expired';

export interface SubscriptionRecord {
  id: string;
  userId: string;
  userEmail: string;
  productId: ProductId;
  productName: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  amountUsdt: number;
  network: string;
  walletAddressPaidTo: string;
  txId: string;
  senderAddress: string;
  screenshotPath: string;
  screenshotName: string;
  screenshotPreviewUrl?: string;
  status: SubscriptionStatus;
  licenseKey: string | null;
  submittedAt: string;
  verificationDeadline: string;
}

const PREVIEW_SUBSCRIPTIONS_KEY = 'kestrel_preview_subscriptions_v1';

function readPreviewSubscriptions(): SubscriptionRecord[] {
  try {
    const raw = localStorage.getItem(PREVIEW_SUBSCRIPTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePreviewSubscriptions(items: SubscriptionRecord[]): void {
  localStorage.setItem(PREVIEW_SUBSCRIPTIONS_KEY, JSON.stringify(items));
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read payment screenshot.'));
    reader.readAsDataURL(file);
  });
}

export async function submitCryptoPayment(params: {
  user: UserProfile;
  plan: PricingTier;
  billingCycle: BillingCycle;
  amountUsdt: number;
  network: string;
  walletAddressPaidTo: string;
  txId: string;
  senderAddress: string;
  screenshotFile: File | null;
}): Promise<{ subscription: SubscriptionRecord | null; error?: string }> {
  const orderId = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const verificationDeadline = new Date(
    Date.now() + SITE_CONFIG.verificationWindowMinutes * 60 * 1000
  ).toISOString();

  const cleanTxId = params.txId.trim();
  const cleanSender = params.senderAddress.trim();
  const screenshotName = params.screenshotFile?.name ?? '';

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    let screenshotPath = '';

    if (params.screenshotFile) {
      const safeName = params.screenshotFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageKey = `${params.user.id}/${orderId}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from('payment_screenshots')
        .upload(storageKey, params.screenshotFile, { upsert: false });

      if (uploadError) {
        return {
          subscription: null,
          error: `Screenshot upload failed: ${uploadError.message}`,
        };
      }
      screenshotPath = storageKey;
    }

    const row = {
      id: orderId,
      user_id: params.user.id,
      user_email: params.user.email,
      product_id: params.plan.productId,
      product_name: params.plan.productName,
      plan_id: params.plan.id,
      plan_name: params.plan.name,
      billing_cycle: params.billingCycle,
      amount_usdt: params.amountUsdt,
      network: params.network,
      wallet_address_paid_to: params.walletAddressPaidTo,
      tx_id: cleanTxId || null,
      sender_address: cleanSender || null,
      screenshot_path: screenshotPath || null,
      screenshot_name: screenshotName || null,
      status: 'pending_verification' as const,
      license_key: null,
      submitted_at: submittedAt,
      verification_deadline: verificationDeadline,
    };

    const { data, error } = await supabase
      .from('subscriptions')
      .insert(row)
      .select('*')
      .single();

    if (error) {
      return { subscription: null, error: error.message };
    }

    return {
      subscription: {
        id: data.id,
        userId: data.user_id,
        userEmail: data.user_email,
        productId: data.product_id,
        productName: data.product_name,
        planId: data.plan_id,
        planName: data.plan_name,
        billingCycle: data.billing_cycle,
        amountUsdt: Number(data.amount_usdt),
        network: data.network,
        walletAddressPaidTo: data.wallet_address_paid_to,
        txId: data.tx_id ?? '',
        senderAddress: data.sender_address ?? '',
        screenshotPath: data.screenshot_path ?? '',
        screenshotName: data.screenshot_name ?? '',
        status: data.status,
        licenseKey: data.license_key,
        submittedAt: data.submitted_at,
        verificationDeadline: data.verification_deadline,
      },
    };
  }

  let screenshotPreviewUrl: string | undefined;
  if (params.screenshotFile) {
    try {
      screenshotPreviewUrl = await fileToDataUrl(params.screenshotFile);
    } catch {
      screenshotPreviewUrl = undefined;
    }
  }

  const record: SubscriptionRecord = {
    id: orderId,
    userId: params.user.id,
    userEmail: params.user.email,
    productId: params.plan.productId,
    productName: params.plan.productName,
    planId: params.plan.id,
    planName: params.plan.name,
    billingCycle: params.billingCycle,
    amountUsdt: params.amountUsdt,
    network: params.network,
    walletAddressPaidTo: params.walletAddressPaidTo,
    txId: cleanTxId,
    senderAddress: cleanSender,
    screenshotPath: screenshotName ? `local/${orderId}-${screenshotName}` : '',
    screenshotName,
    screenshotPreviewUrl,
    status: 'pending_verification',
    licenseKey: null,
    submittedAt,
    verificationDeadline,
  };

  const existing = readPreviewSubscriptions();
  writePreviewSubscriptions([record, ...existing]);
  return { subscription: record };
}

export async function fetchUserSubscriptions(userId: string): Promise<SubscriptionRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      userEmail: row.user_email,
      productId: row.product_id,
      productName: row.product_name,
      planId: row.plan_id,
      planName: row.plan_name,
      billingCycle: row.billing_cycle,
      amountUsdt: Number(row.amount_usdt),
      network: row.network,
      walletAddressPaidTo: row.wallet_address_paid_to,
      txId: row.tx_id ?? '',
      senderAddress: row.sender_address ?? '',
      screenshotPath: row.screenshot_path ?? '',
      screenshotName: row.screenshot_name ?? '',
      status: row.status,
      licenseKey: row.license_key,
      submittedAt: row.submitted_at,
      verificationDeadline: row.verification_deadline,
    }));
  }

  return readPreviewSubscriptions().filter((sub) => sub.userId === userId);
}
