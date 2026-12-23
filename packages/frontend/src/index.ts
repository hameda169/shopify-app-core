// API clients
export { BILLING_ENDPOINT, getBilling, updateBilling, type BillingInfo, type PlanName } from './api/billing';
export { getSettings, SETTINGS_ENDPOINT, updateSettings } from './api/settings';
export { getUserSettings, updateUserSettings, USER_SETTINGS_ENDPOINT, type UserSettings } from './api/userSettings';
export { ANALYTICS_ENDPOINT, getAnalytics, type DateRange } from './api/analytics';
export { EMBED_ENDPOINT, getEmbedStatus, type EmbedStatus } from './api/embed';

// React Query hooks
export { useBillingQuery, useUpdateBillingMutation } from './hooks/useBilling';
export { useSettingsQuery, useUpdateSettingsMutation } from './hooks/useSettings';
export { useUpdateUserSettingsMutation, useUserSettingsQuery } from './hooks/useUserSettings';
export { useEmbedStatusQuery } from './hooks/useEmbedStatus';
export { useAnalyticsQuery } from './hooks/useAnalytics';

// Components
export {
  AppLayout,
  ComingSoonPage,
  CustomCard,
  PolarisRouterLink,
  renderShopifyApp,
  SaveBar,
  SettingsPage,
  ShopifyApp,
  type AppLayoutProps,
  type AppPage,
  type ComingSoonPageProps,
  type NavLinkItem,
  type SettingsPageProps,
  type ShopifyAppProps,
} from './components';

// Utils
export { hexToHsb, hexToRgb, hsbToHex, hsbToRgb, rgbToHex, rgbToHsb } from './utils/color';
