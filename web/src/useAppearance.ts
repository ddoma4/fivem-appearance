import { useRef, useState } from 'react';
import { post } from './nui';
import type {
  AppearanceSettings,
  ComponentSettings,
  CustomizationConfig,
  PedAppearance,
  PedFaceFeatures,
  PedHair,
  PedHeadBlend,
  PedHeadOverlays,
  PedHeadOverlayValue,
  PropSettings,
  Tattoo,
  TattooList,
} from './types';

interface Editor {
  config: CustomizationConfig;
  settings: AppearanceSettings;
  data: PedAppearance;
  saved: PedAppearance;
}

type Variation = { drawable: number; texture: number };

/** The look being edited. Every change is shown on the character right away. */
export function useAppearance() {
  const [editor, setEditor] = useState<Editor | null>(null);
  // Changes can follow each other before React renders, so they start from here.
  const latest = useRef<Editor | null>(null);

  const update = (next: Editor | null) => {
    latest.current = next;
    setEditor(next);
  };

  const change = (changes: Partial<PedAppearance>) => {
    const current = latest.current;
    if (current) update({ ...current, data: { ...current.data, ...changes } });
  };

  const changeSettings = (changes: (settings: AppearanceSettings) => Partial<AppearanceSettings>) => {
    const current = latest.current;
    if (current) update({ ...current, settings: { ...current.settings, ...changes(current.settings) } });
  };

  const getData = () => latest.current!.data;

  const setTattoos = (tattoos: TattooList, event = 'appearance_apply_tattoo') => {
    change({ tattoos });
    void post(event, tattoos);
  };

  const actions = {
    async open() {
      const { config, appearanceSettings, appearanceData } = await post<{
        config: CustomizationConfig | null;
        appearanceSettings: AppearanceSettings;
        appearanceData: PedAppearance;
      }>('appearance_get_settings_and_data');

      // Closed again in the meantime.
      if (!config) return;

      update({ config, settings: appearanceSettings, data: appearanceData, saved: appearanceData });
    },

    close: () => update(null),
    getData,

    async setModel(model: string) {
      const result = await post<{ appearanceSettings: AppearanceSettings; appearanceData: PedAppearance }>(
        'appearance_change_model',
        model
      );
      const current = latest.current;
      if (current) update({ ...current, settings: result.appearanceSettings, data: result.appearanceData });
    },

    setHeadBlend(key: keyof PedHeadBlend, value: number) {
      const headBlend = { ...getData().headBlend, [key]: value };
      change({ headBlend });
      void post('appearance_change_head_blend', headBlend);
    },

    setFaceFeature(key: keyof PedFaceFeatures, value: number) {
      const faceFeatures = { ...getData().faceFeatures, [key]: value };
      change({ faceFeatures });
      void post('appearance_change_face_feature', faceFeatures);
    },

    setHair(key: keyof PedHair, value: number) {
      const hair = { ...getData().hair, [key]: value };
      change({ hair });
      void post('appearance_change_hair', hair);
    },

    setOverlay(key: keyof PedHeadOverlays, option: keyof PedHeadOverlayValue, value: number) {
      const { headOverlays } = getData();
      const overlay = { ...headOverlays[key], [option]: value };

      // A style or colour would not be visible otherwise.
      if (option !== 'opacity' && overlay.opacity === 0) overlay.opacity = 1;

      const next = { ...headOverlays, [key]: overlay };
      change({ headOverlays: next });
      void post('appearance_change_head_overlay', next);
    },

    setEyeColor(eyeColor: number) {
      change({ eyeColor });
      void post('appearance_change_eye_color', eyeColor);
    },

    async setComponent(id: number, value: Variation) {
      const component = { component_id: id, ...value };
      change({ components: getData().components.map((c) => (c.component_id === id ? component : c)) });

      const settings = await post<ComponentSettings>('appearance_change_component', component);
      changeSettings((s) => ({ components: s.components.map((c) => (c.component_id === id ? settings : c)) }));
    },

    async setProp(id: number, value: Variation) {
      const prop = { prop_id: id, ...value };
      change({ props: getData().props.map((p) => (p.prop_id === id ? prop : p)) });

      const settings = await post<PropSettings>('appearance_change_prop', prop);
      changeSettings((s) => ({ props: s.props.map((p) => (p.prop_id === id ? settings : p)) }));
    },

    setFade(tattoo: Tattoo) {
      setTattoos({ ...getData().tattoos, [tattoo.zone]: [tattoo] });
    },

    toggleTattoo(tattoo: Tattoo) {
      const { tattoos } = getData();
      const applied = tattoos?.[tattoo.zone] ?? [];
      const others = applied.filter(({ name }) => name !== tattoo.name);
      const isApplied = others.length < applied.length;

      setTattoos(
        { ...tattoos, [tattoo.zone]: isApplied ? others : [...applied, tattoo] },
        isApplied ? 'appearance_delete_tattoo' : 'appearance_apply_tattoo'
      );
    },

    previewTattoo: (tattoo: Tattoo) =>
      void post('appearance_preview_tattoo', { data: getData().tattoos ?? {}, tattoo }),

    /** Takes off a tattoo that was only being previewed. */
    endPreview() {
      if (latest.current) void post('appearance_apply_tattoo', getData().tattoos ?? {});
    },
  };

  return { editor, actions };
}

export type Actions = ReturnType<typeof useAppearance>['actions'];
export type EditorState = Editor;
