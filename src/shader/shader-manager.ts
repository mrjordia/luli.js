import { ShaderLibrary } from './shader-library';
import { ShaderPreprocessor } from './shader-preprocessor';
import { ShaderPublic } from './shader-public';

/**
 * 着色器管理器：编译 / 缓存 GPU 着色器模块（含 WGSL 预处理与公共资源）。
 * @group 着色器
 */
export class ShaderManager {
    private static _initialized = false;

    static initialize(): void {
        if (this._initialized) return;
        ShaderLibrary.initBuiltins();
        this._initialized = true;
    }

    static get(shaderNames: string[], defines?: string[], shaderPublic?: ShaderPublic): string {
        // 惰性初始化：材质/管线可能在 Renderer 启动前就请求着色器（单测/工具链）
        this.initialize();
        let code = '';
        for (const name of shaderNames) {
            const src = ShaderLibrary.getShaderSource(name);
            if (src === undefined) {
                throw new Error(`[ShaderManager] 未注册的着色器: ${name}`);
            }
            code += src + '\n';
        }
        const defineSet = new Set(defines ?? []);
        const fcode=ShaderPreprocessor.process(code, defineSet, shaderPublic);
        return fcode;
    }

    /** 是否已注册指定着色器（用于外部着色器注册的前置校验） */
    static has(name: string): boolean {
        this.initialize();
        return ShaderLibrary.getShaderSource(name) !== undefined;
    }

    static registerShader(name: string, shader: string): void {
        ShaderLibrary.registerShaderSource(name, shader);
    }
}