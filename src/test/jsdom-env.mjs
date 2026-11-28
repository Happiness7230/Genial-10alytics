import { builtinEnvironments } from 'vitest/environments';

/** @type {import('vitest/environments').Environment} */
const jsdomWithNativeAbort = {
  name: 'jsdom-native-abort',
  transformMode: 'web',
  async setup(global, options) {
    const NativeAbortController = global.AbortController;
    const NativeAbortSignal = global.AbortSignal;
    const result = await builtinEnvironments.jsdom.setup(global, options);
    global.AbortController = NativeAbortController;
    global.AbortSignal = NativeAbortSignal;
    if (global.window) {
      global.window.AbortController = NativeAbortController;
      global.window.AbortSignal = NativeAbortSignal;
    }
    return result;
  },
};

export default jsdomWithNativeAbort;
