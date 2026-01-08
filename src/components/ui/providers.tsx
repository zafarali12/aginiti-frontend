'use client';

import { createContext, useContext, useState } from 'react';
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';

// Prevent Font Awesome from adding its CSS since we did it manually above
config.autoAddCss = false;

export function Providers({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}