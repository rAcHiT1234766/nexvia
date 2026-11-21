import type { ConfigByKind, NodeKind } from '@/domain/types';

import type { ErrorLookup } from '../errorLookup';

export interface NodeFormProps<TKind extends NodeKind> {
  config: ConfigByKind[TKind];
  errorFor: ErrorLookup;
  onChange: (config: ConfigByKind[TKind]) => void;
}

// One group of settings inside a form, such as the HTTP settings of an action.
export interface SettingsFieldsProps<TSettings> {
  settings: TSettings;
  errorFor: ErrorLookup;
  onChange: (settings: TSettings) => void;
}
