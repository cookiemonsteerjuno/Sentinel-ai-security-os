
export enum ActiveTab {
  DASHBOARD = 'DASHBOARD',
  TERMINAL = 'TERMINAL',
  VOICE_COMM = 'VOICE_COMM',
  VISUALS = 'VISUALS',
  AUDIO = 'AUDIO',
  SANDBOX = 'SANDBOX',
  AUTOMATOR = 'AUTOMATOR',
  FILE_SYSTEM = 'FILE_SYSTEM',
  COMMAND_REF = 'COMMAND_REF',
  SECURITY_INTEL = 'SECURITY_INTEL',
}

export enum SecurityStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  WARNING = 'WARNING',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
    webkitAudioContext: typeof AudioContext;
  }
}
