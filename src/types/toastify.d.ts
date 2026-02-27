declare module 'toastify-js' {
  interface ToastifyOptions {
    text?: string;
    node?: HTMLElement;
    duration?: number;
    close?: boolean;
    gravity?: 'top' | 'bottom';
    position?: 'left' | 'center' | 'right';
    stopOnFocus?: boolean;
    style?: Partial<CSSStyleDeclaration>;
    className?: string | string[];
    onClick?: (this: HTMLElement) => void;
  }

  function Toastify(options: ToastifyOptions): { showToast: () => void };
  export default Toastify;
}
