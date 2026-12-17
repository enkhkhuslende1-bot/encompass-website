// Site settings.
// wishApi: the address of the "wish" Supabase Edge Function, for example
//   "https://abcdefghijklmnop.supabase.co/functions/v1/wish"
// Leave it empty and the Wishing Well still works, with calendar reminders only (no emails).
window.ENC_CONFIG = Object.assign({
  wishApi: ""
}, window.ENC_CONFIG);
