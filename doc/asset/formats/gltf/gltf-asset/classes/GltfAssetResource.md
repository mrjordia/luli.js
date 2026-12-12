[**luli.js API文档**](../../../../../README.md)

***

[luli.js API文档](../../../../../modules.md) / [asset/formats/gltf/gltf-asset](../README.md) / GltfAssetResource

# Class: GltfAssetResource

Defined in: [src/asset/formats/gltf/gltf-asset.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L94)

glTF/GLB 解析后的可复用模型资源。
几何体、材质、Skeleton、AnimationClip 在多个实例之间共享；
每次 instantiate() 生成独立的 Entity 层级和组件状态。

## Extends

- [`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md)

## Constructors

### Constructor

> **new GltfAssetResource**(`data`): `GltfAssetResource`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:117](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L117)

#### Parameters

##### data

[`GltfAssetBuildData`](../interfaces/GltfAssetBuildData.md)

#### Returns

`GltfAssetResource`

#### Overrides

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`constructor`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#constructor)

## Properties

### animationResults

> `readonly` **animationResults**: [`GltfAnimationBuildResult`](../../gltf-animation-builder/interfaces/GltfAnimationBuildResult.md)[]

Defined in: [src/asset/formats/gltf/gltf-asset.ts:102](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L102)

***

### assetKey

> **assetKey**: `string` = `''`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:96](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L96)

***

### assetType

> `readonly` **assetType**: [`MODEL`](../../../../asset-types/enumerations/ASSET_TYPE.md#model) = `ASSET_TYPE.MODEL`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:97](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L97)

***

### clipResources

> `readonly` **clipResources**: [`AnimationClipResource`](../../gltf-resources/classes/AnimationClipResource.md)[]

Defined in: [src/asset/formats/gltf/gltf-asset.ts:104](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L104)

***

### container

> `readonly` **container**: [`GltfContainer`](../../gltf-container/interfaces/GltfContainer.md)

Defined in: [src/asset/formats/gltf/gltf-asset.ts:99](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L99)

***

### destroyed

> **destroyed**: `boolean` = `false`

Defined in: [src/core/resource/abstract-resource.ts:16](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/resource/abstract-resource.ts#L16)

#### Inherited from

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`destroyed`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#destroyed)

***

### geometries

> `readonly` **geometries**: [`AbstractGeometry`](../../../../../geometry/abstract-geometry/classes/AbstractGeometry.md)[]

Defined in: [src/asset/formats/gltf/gltf-asset.ts:100](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L100)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/resource/abstract-resource.ts:15](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/resource/abstract-resource.ts#L15)

#### Inherited from

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`id`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#id)

***

### name

> `readonly` **name**: `string`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L98)

***

### primitiveBindings

> `readonly` **primitiveBindings**: `Map`\<`number`, [`GltfPrimitiveBinding`](../interfaces/GltfPrimitiveBinding.md)[]\>

Defined in: [src/asset/formats/gltf/gltf-asset.ts:105](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L105)

***

### revision

> **revision**: `number` = `0`

Defined in: [src/core/resource/abstract-resource.ts:21](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/resource/abstract-resource.ts#L21)

资源重建版本号。
设备丢失恢复等场景调用 recreate() 后自增，依赖该资源的组件可据此重新上传 CPU 侧数据。

#### Inherited from

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`revision`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#revision)

***

### skeletonResources

> `readonly` **skeletonResources**: [`SkeletonResource`](../../gltf-resources/classes/SkeletonResource.md)[]

Defined in: [src/asset/formats/gltf/gltf-asset.ts:103](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L103)

***

### skeletonResults

> `readonly` **skeletonResults**: [`GltfSkeletonBuildResult`](../../gltf-skeleton-builder/interfaces/GltfSkeletonBuildResult.md)[]

Defined in: [src/asset/formats/gltf/gltf-asset.ts:101](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L101)

***

### type

> `readonly` **type**: [`MODEL`](../../../../../constant/enumerations/RESOURCE_TYPE.md#model) = `RESOURCE_TYPE.MODEL`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:95](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L95)

#### Overrides

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`type`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#type)

## Accessors

### defaultMaterial

#### Get Signature

> **get** **defaultMaterial**(): [`AbstractMaterial`](../../../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/asset/formats/gltf/gltf-asset.ts:148](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L148)

##### Returns

[`AbstractMaterial`](../../../../../material/abstract-material/classes/AbstractMaterial.md)

***

### json

#### Get Signature

> **get** **json**(): [`GltfRoot`](../../gltf-types/interfaces/GltfRoot.md)

Defined in: [src/asset/formats/gltf/gltf-asset.ts:140](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L140)

##### Returns

[`GltfRoot`](../../gltf-types/interfaces/GltfRoot.md)

***

### materials

#### Get Signature

> **get** **materials**(): `ReadonlyMap`\<`number`, [`AbstractMaterial`](../../../../../material/abstract-material/classes/AbstractMaterial.md)\>

Defined in: [src/asset/formats/gltf/gltf-asset.ts:144](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L144)

##### Returns

`ReadonlyMap`\<`number`, [`AbstractMaterial`](../../../../../material/abstract-material/classes/AbstractMaterial.md)\>

***

### refCount

#### Get Signature

> **get** **refCount**(): `number`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:152](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L152)

##### Returns

`number`

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:509](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L509)

#### Returns

`void`

#### Overrides

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`destroy`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#destroy)

***

### instantiate()

> **instantiate**(`options?`): [`Entity`](../../../../../core/entity/classes/Entity.md)

Defined in: [src/asset/formats/gltf/gltf-asset.ts:173](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L173)

创建模型实例。
返回的根 Entity 需要由调用方加入 Scene：scene.add(root)。

#### Parameters

##### options?

[`GltfInstantiateOptions`](../interfaces/GltfInstantiateOptions.md) = `{}`

#### Returns

[`Entity`](../../../../../core/entity/classes/Entity.md)

***

### recreate()

> **recreate**(): `Promise`\<`void`\>

Defined in: [src/asset/formats/gltf/gltf-asset.ts:441](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L441)

设备丢失后重建资源。
几何体 Buffer 由 ResourceManager 统一 recreate；
材质在这里重新构建并替换实例上的引用。

#### Returns

`Promise`\<`void`\>

#### Overrides

[`AbstractResource`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md).[`recreate`](../../../../../core/resource/abstract-resource/classes/AbstractResource.md#recreate)

***

### release()

> **release**(): `void`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:162](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L162)

#### Returns

`void`

***

### retain()

> **retain**(): `this`

Defined in: [src/asset/formats/gltf/gltf-asset.ts:156](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/asset/formats/gltf/gltf-asset.ts#L156)

#### Returns

`this`
