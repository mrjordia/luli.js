export interface DestroyableResource { destroy(): void; }

export const isDestroyable = (resource: unknown): resource is DestroyableResource => {
    return resource !== null && typeof resource === 'object' && 'destroy' in resource && typeof (resource as any).destroy === 'function';
};