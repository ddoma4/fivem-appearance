// Sample data for `bun start`: ?lang=hu, ?ped=1 (not a freemode character), ?mode=light, ?accent=teal and ?blur=12.
import peds from '../../../peds.json';
import tattoos from '../../../tattoos.json';
import { setMock } from '../nui';
import type { AppearanceSettings, ComponentSettings, PedAppearance, PropSettings } from '../types';

const params = new URLSearchParams(location.search);
const locales = import.meta.glob('../../../locales/*.json', { query: '?raw', import: 'default', eager: true });
const locale = locales[`../../../locales/${params.get('lang') ?? 'en'}.json`];

const COMPONENTS = Array.from({ length: 12 }, (_, id) => id);
const PROPS = [0, 1, 2, 6, 7];
const FEATURES =
  'noseWidth nosePeakHigh nosePeakSize noseBoneHigh nosePeakLowering noseBoneTwist eyeBrownHigh eyeBrownForward cheeksBoneHigh cheeksBoneWidth cheeksWidth eyesOpening lipsThickness jawBoneWidth jawBoneBackSize chinBoneLowering chinBoneLenght chinBoneSize chinHole neckThickness'.split(
    ' '
  );
const OVERLAYS =
  'blemishes beard eyebrows ageing makeUp blush complexion sunDamage lipstick moleAndFreckles chestHair bodyBlemishes'.split(
    ' '
  );
const COLORED = ['beard', 'eyebrows', 'makeUp', 'blush', 'lipstick', 'chestHair'];

const each = <T>(keys: string[], value: (key: string) => T) => Object.fromEntries(keys.map((key) => [key, value(key)]));
const colors = Array.from({ length: 64 }, (_, i) => [(i * 37) % 256, (i * 23) % 200, (i * 61) % 180]);
const unit = { min: 0, max: 1, factor: 0.1 };
const parent = { min: 0, max: 45 };

const component = (id: number, drawable: number): ComponentSettings => ({
  component_id: id,
  drawable: { min: 0, max: 40 + id * 20 },
  texture: { min: 0, max: drawable % 6 },
});
const prop = (id: number, drawable: number): PropSettings => ({
  prop_id: id,
  drawable: { min: -1, max: 40 },
  texture: { min: -1, max: drawable < 0 ? -1 : drawable % 6 },
});

const settings = {
  ped: { model: { items: peds } },
  tattoos: { items: tattoos },
  components: COMPONENTS.map((id) => component(id, 15)),
  props: PROPS.map((id) => prop(id, -1)),
  headBlend: {
    shapeFirst: parent,
    shapeSecond: parent,
    skinFirst: parent,
    skinSecond: parent,
    shapeMix: unit,
    skinMix: unit,
  },
  faceFeatures: each(FEATURES, () => ({ min: -1, max: 1, factor: 0.1 })),
  headOverlays: each(OVERLAYS, (key) => ({
    style: { min: 0, max: 23 },
    opacity: unit,
    ...(COLORED.includes(key) && { color: { items: colors } }),
  })),
  hair: { style: { min: 0, max: 80 }, color: { items: colors }, highlight: { items: colors } },
  eyeColor: { min: 0, max: 30 },
} as unknown as AppearanceSettings;

const appearance = {
  model: params.has('ped') ? 'a_m_y_skater_01' : 'mp_m_freemode_01',
  tattoos: {},
  components: COMPONENTS.map((id) => ({ component_id: id, drawable: 15, texture: 0 })),
  props: PROPS.map((id) => ({ prop_id: id, drawable: -1, texture: -1 })),
  headBlend: { shapeFirst: 0, shapeSecond: 21, shapeMix: 0.5, skinFirst: 0, skinSecond: 21, skinMix: 0.5 },
  faceFeatures: each(FEATURES, () => 0),
  headOverlays: each(OVERLAYS, () => ({ style: 0, opacity: 0, color: 0 })),
  hair: { style: 4, color: 2, highlight: 5 },
  eyeColor: 3,
} as unknown as PedAppearance;

const send = (type: string, payload: object = {}) => window.postMessage({ type, payload }, '*');

/** Everything that was sent to the game. */
export const sent: [string, unknown][] = [];
Object.assign(window, { sent });

setMock((event, data) => {
  sent.push([event, structuredClone(data)]);
  const value = data as { component_id: number; prop_id: number; drawable: number };

  switch (event) {
    case 'appearance_get_locales':
      return locale;
    case 'appearance_get_settings_and_data':
      return {
        config: {
          ped: true,
          headBlend: true,
          faceFeatures: true,
          headOverlays: true,
          components: true,
          props: true,
          tattoos: true,
          allowExit: !params.has('noexit'),
          automaticFade: !params.has('fade'),
        },
        appearanceSettings: settings,
        appearanceData: appearance,
      };
    case 'appearance_change_model':
      return { appearanceSettings: settings, appearanceData: { ...appearance, model: data } };
    case 'appearance_change_component':
      return component(value.component_id, value.drawable);
    case 'appearance_change_prop':
      return prop(value.prop_id, value.drawable);
    case 'appearance_save':
    case 'appearance_exit':
      send('appearance_hide');
  }

  return {};
});

setTimeout(() => {
  document.documentElement.style.setProperty(
    'background',
    'linear-gradient(160deg, #6b8cae, #c9a27e 60%, #4d5b46)',
    'important'
  );
  send('appearance_display', {
    theme: {
      mode: params.get('mode') ?? 'dark',
      accent: params.get('accent') ?? undefined,
      blur: Number(params.get('blur') ?? 0),
      hasSelector: true,
    },
  });
}, 200);
