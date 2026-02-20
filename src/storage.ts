export interface Storage {
    get<T>(key: string, defaultValue?: T): T;
    update(key: string, value: any): Thenable<void>;
}
