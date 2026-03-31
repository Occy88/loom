import { createContext } from 'react';
import { EngineContextValue } from './types';

export const EngineContext = createContext<EngineContextValue | null>(null);
