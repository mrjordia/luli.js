#include "common/binding/light-in"

fn calculatePointLightShadow(worldPos:vec3f, light:LightIn, shadowIdx: i32) -> f32 {
    let toLight = worldPos - light.dirOrPosAndW.xyz;
    let distanceToLight = length(toLight);

    let ax = abs(toLight.x);
    let ay = abs(toLight.y);
    let az = abs(toLight.z);
    let useX = ax >= ay && ax >= az;
    let useY = ay >= ax && ay >= az;
    let useZ = !(useX || useY);
    let faceX = i32(!(toLight.x >= 0.0)) * 1;
    let faceY = 2 + i32(!(toLight.y >= 0.0));
    let faceZ = 4 + i32(!(toLight.z >= 0.0));
    let faceOffset = i32(useX) * faceX + i32(useY) * faceY + i32(useZ) * faceZ;

    let pointShadow = shadows[shadowIdx + faceOffset];
    let clipPos = pointShadow.viewProj * vec4f(worldPos, 1.0);
    let ndc = clipPos.xyz / clipPos.w;

    var uv = ndc.xy * 0.5 + 0.5;
    uv.y = 1.0 - uv.y;
    let safeUv = clamp(uv, vec2f(0.0), vec2f(1.0));
    let safeDepth = clamp(ndc.z - pointShadow.bias, 0.0, 1.0);
    let inRange = distanceToLight <= light.range;
    let inShadowUv = uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0;
    let inShadowDepth = ndc.z >= -1.0 && ndc.z <= 1.0;
    let visibleMask = inRange && inShadowUv && inShadowDepth;

    var factor = 0.0;
    let texel = 1.0 / pointShadow.mapSize;
    for (var x: i32 = -2; x < 2; x++) {
        for (var y: i32 = -2; y < 2; y++) {
            let offset = vec2f(f32(x), f32(y)) * texel;
            let sample = textureSampleCompare(shadowDepthArray, shadowSampler, safeUv + offset, shadowIdx + faceOffset, safeDepth);
            factor += select(1.0, sample, visibleMask);
        }
    }
    let sample = factor / 16.0;
    return select(1.0, sample, visibleMask);
}

fn calculateDirectionalLightShadow(worldPos:vec3f, light:LightIn, shadowIdx: i32) -> f32 {
    let cameraViewPosition = camera.view * vec4f(worldPos, 1.0);
    let viewDepth = -cameraViewPosition.z;

    var cascadeIndex = 0;
    if (light.cascadeCount >= 2.0 && viewDepth > light.cascadeSplit1) {
        cascadeIndex = 1;
    }
    if (light.cascadeCount >= 3.0 && viewDepth > light.cascadeSplit2) {
        cascadeIndex = 2;
    }
    if (light.cascadeCount >= 4.0 && viewDepth > light.cascadeSplit3) {
        cascadeIndex = 3;
    }

    let shadow = shadows[shadowIdx + cascadeIndex];
    let clipPos = shadow.viewProj * vec4f(worldPos, 1.0);
    let ndc = clipPos.xyz / clipPos.w;

    var uv = ndc.xy * 0.5 + 0.5;
    uv.y = 1.0 - uv.y;
    let safeUv = clamp(uv, vec2f(0.0), vec2f(1.0));
    let safeDepth = clamp(ndc.z - shadow.bias, 0.0, 1.0);
    let visibleMask = uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0 && ndc.z >= -1.0 && ndc.z <= 1.0;

    var factor = 0.0;
    let texel = 1.0 / shadow.mapSize;
    for (var x: i32 = -2; x < 2; x++) {
        for (var y: i32 = -2; y < 2; y++) {
            let offset = vec2f(f32(x), f32(y)) * texel;
            let sample = textureSampleCompare(shadowDepthArray, shadowSampler, safeUv + offset, shadowIdx + cascadeIndex, safeDepth);
            factor += select(1.0, sample, visibleMask);
        }
    }
    let sample = factor / 16.0;
    return select(1.0, sample, visibleMask);
}

fn calculateShadow(worldPos:vec3f, light:LightIn) -> f32 {
    if (light.enabled ==0 || light.castShadow ==0) {
        return 1.0;
    }

    let shadowIdxF = light.shadowLightIndex;
    if(shadowIdxF < 0.0){
        return 1.0;
    }
    let shadowIdx = i32(shadowIdxF);
    switch(u32(light.lightType)){
        case LIGHT_TYPE_POINT:{
            return calculatePointLightShadow(worldPos, light,shadowIdx);
        }
        case LIGHT_TYPE_DIRECTIONAL:{
            return calculateDirectionalLightShadow(worldPos, light,shadowIdx);
        }
        default:{
            return 1.0;
        }
    }
}