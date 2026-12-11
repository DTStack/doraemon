declare let EASY_ENV_IS_NODE: boolean;
declare let EASY_ENV_IS_DEV: boolean;
declare let EASY_ENV_IS_BROWSER: boolean;
declare const DORAEMON_VERSION: string;
declare let process: {
    env: {
        NODE_ENV: string;
    };
};
interface Window {
    __INITIAL_STATE__: any;
    stores: any;
}

declare module '*.png' {
    const value: string;
    export default value;
}
declare module '*.svg' {
    const value: string;
    export default value;
}
declare module '*.jpg' {
    const value: string;
    export default value;
}
declare module '*.jpeg' {
    const value: string;
    export default value;
}
declare module '*.webp' {
    const value: string;
    export default value;
}
