// src/jsx-runtime.ts
// ✅ Lightweight JSX runtime: hỗ trợ createElement, fragment, render, mount, useState, useEffect, useRef.

export interface VNode {
  type: string | ComponentFunction;
  props: Record<string, any> | null;
  children: (VNode | string | number)[];
}

export interface ComponentProps {
  children?: (VNode | string | number)[];
  [key: string]: any;
}

export type ComponentFunction = (props: ComponentProps) => VNode | null;

// ---------------- Helpers ----------------
function isText(node: any): node is string | number {
  return typeof node === "string" || typeof node === "number";
}

function flattenChildren(arr: any[]): (VNode | string | number)[] {
  const out: (VNode | string | number)[] = [];
  function walk(x: any) {
    if (x == null || x === false) return;
    if (Array.isArray(x)) return x.forEach(walk);
    out.push(x);
  }
  walk(arr);
  return out;
}

function camelToKebab(s: string) {
  return s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
}

// ---------------- JSX constructors ----------------
export function createElement(
  type: string | ComponentFunction,
  props: Record<string, any> | null,
  ...rawChildren: (VNode | string | number | null | undefined | boolean | (VNode | string | number)[])[]
): VNode {
  const children = flattenChildren(rawChildren as any);
  return { type, props: props ?? {}, children };
}

export function createFragment(
  props: Record<string, any> | null,
  ...rawChildren: (VNode | string | number | null | undefined | boolean | (VNode | string | number)[])[]
): VNode {
  const children = flattenChildren(rawChildren as any);
  return { type: "__fragment", props: props ?? {}, children };
}

// ---------------- Component + rendering ----------------
type CompInstance = {
  fn: ComponentFunction;
  props: ComponentProps;
  hooks: any[];
  update: () => void;
  dom?: Node | null;
};

let currentInstance: CompInstance | null = null;
let hookIndex = 0;

export function renderToDOM(vnode: VNode | string | number | null): Node {
  if (vnode == null || vnode === (false as any)) return document.createTextNode("");
  if (isText(vnode)) return document.createTextNode(String(vnode));

  if ((vnode as VNode).type === "__fragment") {
    const frag = document.createDocumentFragment();
    for (const c of (vnode as VNode).children) frag.appendChild(renderToDOM(c));
    return frag;
  }

  // Function component
  if (typeof (vnode as VNode).type === "function") {
    const fn = vnode.type as ComponentFunction;
    const props = vnode.props || {};
    const instance: CompInstance = {
      fn,
      props,
      hooks: [],
      update: () => {},
      dom: null,
    };

    let firstRender = true;

    instance.update = () => {
      const prevDom = instance.dom;
      const prevInstance = currentInstance;
      currentInstance = instance;
      hookIndex = 0;

      const nextVNode = instance.fn(instance.props);
      const newDom = renderToDOM(nextVNode);
      instance.dom = newDom;

      currentInstance = prevInstance;

      if (prevDom && prevDom.parentNode) {
        prevDom.parentNode.replaceChild(newDom, prevDom);
      } else if (firstRender) {
        firstRender = false;
      }
    };

    const prevInstance = currentInstance;
    currentInstance = instance;
    hookIndex = 0;

    const rendered = fn(props);
    const dom = renderToDOM(rendered);
    instance.dom = dom;

    currentInstance = prevInstance;
    return dom;
  }

  // Regular HTML element
  const { type, props = {}, children } = vnode as VNode;
  const el = document.createElement(type as string);
  const safeProps = props ?? {};

  for (const key of Object.keys(safeProps)) {
    const value = safeProps[key];
    if (value == null) continue;

    if (key === "class" || key === "className") {
      el.className = value;
      continue;
    }

    if (key === "style") {
      if (typeof value === "string") {
        (el as HTMLElement).style.cssText = value;
      } else if (typeof value === "object") {
        for (const sKey of Object.keys(value)) {
          const v = value[sKey];
          try {
            (el as any).style[sKey] = v;
          } catch {
            (el as HTMLElement).style.cssText += `${camelToKebab(sKey)}: ${v};`;
          }
        }
      }
      continue;
    }

    if (key === "ref" && typeof value === "function") {
      value(el);
      continue;
    }

    if (/^on[A-Z]/.test(key) && typeof value === "function") {
      const eventName = key.slice(2).toLowerCase();
      el.addEventListener(eventName, value);
      continue;
    }

    if (typeof value === "boolean") {
      if (value) (el as any)[key] = true;
      if (value) el.setAttribute(key, "");
      continue;
    }

    el.setAttribute(key, String(value));
  }

  for (const c of children || []) {
    el.appendChild(renderToDOM(c));
  }

  return el;
}

// ---------------- Mount ----------------
export function mount(vnode: VNode, container: HTMLElement) {
  container.innerHTML = ""; // ✅ clear toàn bộ
  const dom = renderToDOM(vnode);
  container.appendChild(dom);
}

// ---------------- Hooks ----------------
export function useState<T>(initial: T): [() => T, (updater: T | ((prev: T) => T)) => void] {
  if (!currentInstance) {
    let value = initial;
    return [() => value, (u) => (value = typeof u === "function" ? (u as any)(value) : u)];
  }

  const instance = currentInstance;
  const idx = hookIndex++;
  const hooks = instance.hooks;

  if (hooks[idx] === undefined) hooks[idx] = { state: initial };

  const getter = () => hooks[idx].state as T;
  const setter = (up: T | ((prev: T) => T)) => {
    const prev = hooks[idx].state as T;
    hooks[idx].state = typeof up === "function" ? (up as any)(prev) : up;
    instance.update(); // ✅ dùng instance, không phải currentInstance
  };

  return [getter, setter];
}

export function useEffect(effect: () => void | (() => void), deps?: any[]) {
  if (!currentInstance) return;
  const instance = currentInstance;
  const idx = hookIndex++;
  const hooks = instance.hooks;
  const prev = hooks[idx];
  const prevDeps = prev?.deps;

  const changed = !deps || !prevDeps || deps.some((d, i) => d !== prevDeps[i]);
  if (changed) {
    if (prev?.cleanup) prev.cleanup(); // ✅ cleanup trước
    hooks[idx] = { deps };
    setTimeout(() => {
      const cleanup = effect();
      if (typeof cleanup === "function") hooks[idx].cleanup = cleanup;
    });
  }
}

export function useRef<T>(initialValue: T) {
  if (!currentInstance) return { current: initialValue };
  const idx = hookIndex++;
  const hooks = currentInstance.hooks;
  if (hooks[idx] === undefined) hooks[idx] = { current: initialValue };
  return hooks[idx];
}

// ---------------- JSX typing ----------------
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}
