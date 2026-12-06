// Public, non-secret settings can be supplied as GitHub Actions variables.
// Never put passwords, service-role keys or other private credentials here.
export const GOOGLE_FORM_EMBED_URL = import.meta.env.VITE_GOOGLE_FORM_EMBED_URL || '';
export const GOOGLE_FORM_PUBLIC_URL = import.meta.env.VITE_GOOGLE_FORM_PUBLIC_URL || '';
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || '';
export const SOCIAL_LINKS = {
  instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
  facebook: import.meta.env.VITE_FACEBOOK_URL || ''
};
