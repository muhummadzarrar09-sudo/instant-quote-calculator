import { FormData, EstimateResult } from './types';
import { calculateEstimate } from './pricing';
import { supabase } from './supabase';

// Upload a photo to Supabase Storage and return its public URL
export async function uploadPhotoAPI(file: File): Promise<{ url: string }> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from('customer-photos')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) throw new Error(`Photo upload failed: ${error.message}`);

  const { data } = supabase.storage
    .from('customer-photos')
    .getPublicUrl(fileName);

  return { url: data.publicUrl };
}

// Calculate estimate AND save submission to Supabase
export async function calculateEstimateAPI(data: FormData): Promise<{ submissionId: string } & EstimateResult> {
  const estimate = calculateEstimate(data);

  const { data: row, error } = await supabase
    .from('submissions')
    .insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      window_count: data.windowCount,
      door_count: data.doorCount,
      window_size: data.windowSize,
      door_type: data.doorType,
      trim_preference: data.trimPreference,
      notes: data.notes,
      interior_photo_url: data.interiorPhotoUrl ?? null,
      exterior_photo_url: data.exteriorPhotoUrl ?? null,
      estimate_low: estimate.estimateLow,
      estimate_high: estimate.estimateHigh,
    })
    .select('id')
    .single();

  if (error) throw new Error(`Failed to save submission: ${error.message}`);

  return { submissionId: row.id, ...estimate };
}

// Redirect to Stripe Payment Link with customer metadata
// The client must create a Payment Link in their Stripe dashboard once
// and set VITE_STRIPE_PAYMENT_LINK in env vars.
// Success URL in Stripe dashboard should be: https://yourdomain.com/?success=true
export async function createCheckoutAPI(submissionId: string, email: string): Promise<{ url: string }> {
  const paymentLink = import.meta.env.VITE_STRIPE_PAYMENT_LINK;
  if (!paymentLink) throw new Error('VITE_STRIPE_PAYMENT_LINK is not set.');

  const url = new URL(paymentLink);
  url.searchParams.set('client_reference_id', submissionId);
  url.searchParams.set('prefilled_email', email);

  return { url: url.toString() };
}
