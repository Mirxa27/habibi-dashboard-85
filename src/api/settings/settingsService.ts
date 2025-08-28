import { ApiClient } from '../client';

export interface AppConfigPayload {
  key: string;
  data: Record<string, any>;
}

export const SettingsService = {
  async getPublic() {
    return ApiClient.get<Record<string, any>>('/settings/public');
  },
  async getPrivate() {
    return ApiClient.get<Record<string, any>>('/settings/private');
  },
  async getAppConfig(key: string) {
    return ApiClient.get<AppConfigPayload>(`/settings/app-config/${key}`);
  },
  async upsertAppConfig(payload: AppConfigPayload) {
    return ApiClient.put<AppConfigPayload>(`/settings/app-config/${payload.key}`, payload);
  },
};

export default SettingsService;

