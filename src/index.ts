
export { deepEquals } from "./datum-utils.js";
export { deepClone } from "./datum-utils.js";

export { deepDiffLow } from "./diff-high.js";
export { deepDiffTyped, antiDiffTyped } from "./diff-high.js";
export { flattenObject, unflattenObject } from "./diff-high.js";

export { type PatchResult } from "./patch-low.js";
export { diffToPatchLog, deepPatchLog } from "./patch-low.js";
export { applyPatchLog, revertPatchLog } from "./patch-low.js";
export { forcePatchLog, getPointerValue } from "./patch-low.js";
export { immutablePatch } from "./patch-low.js";
export { deepCompact } from "./diff-high.js";

export { UpdateCode } from "./merge-low.js";
export { UpdateCode as MC } from "./merge-low.js";
export { type MergeCode } from "./merge-low.js";
export { updateCodeInfo } from "./merge-high.js";

export { mergeVectors } from "./merge-low.js";
export { shallowMerge, immutableMerge } from "./merge-high.js";
export { deepMerge, immutableDeepMerge } from "./merge-high.js";
export { diffFromMerge, patchFromMerge } from "./merge-high.js";
export { bypassMergeDiff as bypassMerge } from "./merge-high.js";

export { type DetailConfig } from "./merge-conf.js";
export { detailMerge, immutableDetailMerge } from "./merge-conf.js";
export { type MergeConfig } from "./merge-conf.js";
export { fillUpdateCodes } from "./merge-conf.js";
export { customMerge, immutableCustomMerge } from "./merge-conf.js";
export { customMergeDiff } from "./merge-conf.js";

export { type MergeResult } from "./merge-patch.js";
export { customMergePatch, bypassMergePatch } from "./merge-patch.js";
export { deepMergeLog, selectPathCode } from "./merge-patch.js";

//defaults
export { deepMerge as merge } from "./merge-high.js";
export { customMergeDiff as mergeDiff } from "./merge-conf.js";
export * from "./diff-lib/deep-diff.js";
export { deepDiffLow as deepDiff } from "./diff-high.js";
