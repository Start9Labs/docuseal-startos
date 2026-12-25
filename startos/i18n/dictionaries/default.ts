export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting DocuSeal!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,

  // interfaces.ts
  'Web UI': 4,
  'The web interface of DocuSeal': 5,

  // primaryUrl.ts
  URL: 6,
  'Set Primary URL': 7,
  'Choose which of your DocuSeal URLs should serve as the primary URL for the purposes of generating signing-request links, webhook callbacks, and absolute URLs in the API.': 8,

  // main.ts (store)
  'store.json not found': 9,

  // actions/manageSmtp.ts
  'Configure SMTP': 10,
  'Configure SMTP credentials for sending signing-request emails. Choose StartOS system SMTP, supply your own server, or disable. While SMTP is managed here, DocuSeal\'s built-in Email/SMTP settings UI is hidden — set this action to "Disabled" if you want to manage SMTP from inside DocuSeal instead.': 11,

  // init/primaryUrlTask.ts
  'Choose the URL DocuSeal puts in the signing-request links and webhook callbacks it sends': 12,
  // actions/connectApp.ts
  'Keep the value supplied by the requesting service.': 13,
  App: 14,
  'The service on this server that asks for access.': 15,
  'Connect an App': 16,
  'Give another service on this server access to DocuSeal’s API, with a key that service generated.': 17,
  'The service will be able to read and change everything an admin can through DocuSeal’s API. A key it already has is replaced.': 18,
  'Open DocuSeal and create your admin account, then try again.': 19,
  'DocuSeal could not change the key: ${error}': 20,
  'No app is connected.': 21,
  'Disconnect an App': 22,
  'Take back the API key of a service connected with Connect an App.': 23,
  'The service loses access to DocuSeal at once.': 24,
  'This service is no longer installed.': 25,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
