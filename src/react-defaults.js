'use client';
import { createContext, createElement as h, useContext } from 'react';
const Defaults = createContext({});
export const useDefaults = () => useContext(Defaults);
/** Size, stroke, colour and language for every icon inside. Can be nested. */
export function IconDefaults({ children, ...values }) { return h(Defaults.Provider, { value: { ...useDefaults(), ...values } }, children); }
