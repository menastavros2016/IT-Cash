import { SettingsService } from './settings.service';
export declare class SettingsController {
    private settingsService;
    constructor(settingsService: SettingsService);
    getAll(tenantId: string): Promise<{}>;
    setMany(tenantId: string, body: Record<string, any>): Promise<{}>;
}
