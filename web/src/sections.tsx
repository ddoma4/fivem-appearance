import { Button, Label, ListBox, SearchField, Select } from '@heroui/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Group, Icon, Range, Stepper, Swatches } from './controls';
import { useLocale } from './locale';
import type { PedFaceFeatures, PedHeadOverlays, Tattoo } from './types';
import type { Actions, EditorState } from './useAppearance';

export interface SectionProps {
  editor: EditorState;
  actions: Actions;
}

function Search({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { editor } = useLocale();

  return (
    <SearchField aria-label={editor.search} fullWidth variant="secondary" value={value} onChange={onChange}>
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder={editor.search} />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}

const rowClass =
  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm outline-none [content-visibility:auto] [contain-intrinsic-size:auto_1.25rem] hover:bg-default focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus';

export function PedSection({ editor, actions }: SectionProps) {
  const { editor: texts } = useLocale();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const selected = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selected.current?.scrollIntoView({ block: 'center' });
  }, []);

  const query = search.trim().toLowerCase().replaceAll(' ', '_');
  const { items } = editor.settings.ped.model;
  // The two that can be fully customised come first.
  const models = [...new Set([...items.filter((model) => model.includes('freemode')), ...items])].filter((model) =>
    model.includes(query)
  );

  const choose = async (model: string) => {
    setLoading(model);
    try {
      await actions.setModel(model);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <Search value={search} onChange={setSearch} />
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {models.map((model) => {
          const isSelected = model === editor.data.model;

          return (
            <button
              key={model}
              ref={isSelected ? selected : null}
              type="button"
              aria-pressed={isSelected}
              disabled={loading !== null}
              className={`${rowClass} ${isSelected ? 'bg-accent-soft text-accent-soft-foreground' : ''}`}
              onClick={() => void choose(model)}
            >
              <span className="min-w-0 flex-1 truncate">{model}</span>
              {loading === model ? <Icon name="spinner" className="fa-spin" /> : isSelected && <Icon name="check" />}
            </button>
          );
        })}
        {models.length === 0 && <p className="py-6 text-center text-sm text-muted">{texts.noResults}</p>}
      </div>
    </div>
  );
}

export function HeadBlendSection({ editor: { data, saved, settings }, actions }: SectionProps) {
  const { headBlend: texts } = useLocale();

  return (['shape', 'skin'] as const).map((kind) => (
    <Group key={kind} title={texts[kind].title}>
      <div className="flex gap-3">
        {([`${kind}First`, `${kind}Second`] as const).map((key, index) => (
          <Stepper
            key={key}
            label={index ? texts[kind].secondOption : texts[kind].firstOption}
            {...settings.headBlend[key]}
            value={data.headBlend[key]}
            saved={saved.headBlend[key]}
            onChange={(value) => actions.setHeadBlend(key, value)}
          />
        ))}
      </div>
      <Range
        label={texts[kind].mix}
        {...settings.headBlend[`${kind}Mix`]}
        value={data.headBlend[`${kind}Mix`]}
        saved={saved.headBlend[`${kind}Mix`]}
        onChange={(value) => actions.setHeadBlend(`${kind}Mix`, value)}
      />
    </Group>
  ));
}

export function FaceSection({ editor: { data, saved, settings }, actions }: SectionProps) {
  const { faceFeatures: t } = useLocale();

  const groups: [string, [keyof PedFaceFeatures, string][]][] = [
    [
      t.nose.title,
      [
        ['noseWidth', t.nose.width],
        ['nosePeakHigh', t.nose.height],
        ['nosePeakSize', t.nose.size],
        ['noseBoneHigh', t.nose.boneHeight],
        ['nosePeakLowering', t.nose.peakHeight],
        ['noseBoneTwist', t.nose.boneTwist],
      ],
    ],
    [
      t.eyebrows.title,
      [
        ['eyeBrownHigh', t.eyebrows.height],
        ['eyeBrownForward', t.eyebrows.depth],
      ],
    ],
    [
      t.cheeks.title,
      [
        ['cheeksBoneHigh', t.cheeks.boneHeight],
        ['cheeksBoneWidth', t.cheeks.boneWidth],
        ['cheeksWidth', t.cheeks.width],
      ],
    ],
    [
      t.eyesAndMouth.title,
      [
        ['eyesOpening', t.eyesAndMouth.eyesOpening],
        ['lipsThickness', t.eyesAndMouth.lipsThickness],
      ],
    ],
    [
      t.jaw.title,
      [
        ['jawBoneWidth', t.jaw.width],
        ['jawBoneBackSize', t.jaw.size],
      ],
    ],
    [
      t.chin.title,
      [
        ['chinBoneLowering', t.chin.lowering],
        ['chinBoneLenght', t.chin.length],
        ['chinBoneSize', t.chin.size],
        ['chinHole', t.chin.hole],
      ],
    ],
    [t.neck.title, [['neckThickness', t.neck.thickness]]],
  ];

  return groups.map(([title, features]) => (
    <Group key={title} title={title}>
      {features.map(([key, label]) => (
        <Range
          key={key}
          label={label}
          {...settings.faceFeatures[key]}
          value={data.faceFeatures[key]}
          saved={saved.faceFeatures[key]}
          onChange={(value) => actions.setFaceFeature(key, value)}
        />
      ))}
    </Group>
  ));
}

function Overlay({ editor, actions, name }: SectionProps & { name: keyof PedHeadOverlays }) {
  const { headOverlays: texts, editor: editorTexts } = useLocale();
  const settings = editor.settings.headOverlays[name];
  const value = editor.data.headOverlays[name];
  const saved = editor.saved.headOverlays[name];

  return (
    <Group title={texts[name]}>
      <Stepper
        label={texts.style}
        {...settings.style}
        value={value.style}
        saved={saved.style}
        onChange={(style) => actions.setOverlay(name, 'style', style)}
      />
      <Range
        label={texts.opacity}
        {...settings.opacity}
        value={value.opacity}
        saved={saved.opacity}
        onChange={(opacity) => actions.setOverlay(name, 'opacity', opacity)}
      />
      {settings.color && (
        <Swatches
          label={texts.color}
          colors={settings.color.items}
          value={value.color}
          saved={saved.color}
          onChange={(color) => actions.setOverlay(name, 'color', color)}
        />
      )}
      {settings.color && name === 'makeUp' && (
        <Swatches
          label={editorTexts.secondColor}
          colors={settings.color.items}
          value={value.secondColor}
          saved={saved.secondColor}
          onChange={(color) => actions.setOverlay(name, 'secondColor', color)}
        />
      )}
    </Group>
  );
}

const HAIR_OVERLAYS = ['beard', 'eyebrows', 'chestHair'] as const;
const SKIN_OVERLAYS = [
  'makeUp',
  'blush',
  'lipstick',
  'ageing',
  'complexion',
  'blemishes',
  'sunDamage',
  'moleAndFreckles',
  'bodyBlemishes',
] as const;

export function HairSection({ editor, actions }: SectionProps) {
  const { hair: texts } = useLocale().headOverlays;
  const { data, saved, settings, config } = editor;
  const fades = settings.tattoos.items.ZONE_HAIR ?? [];
  const fadeIndex = (from: typeof data) =>
    Math.max(
      0,
      fades.findIndex(({ name }) => name === from.tattoos?.ZONE_HAIR?.[0]?.name)
    );

  return (
    <>
      <Group title={texts.title}>
        <Stepper
          label={texts.style}
          {...settings.hair.style}
          value={data.hair.style}
          saved={saved.hair.style}
          onChange={(value) => actions.setHair('style', value)}
        />
        {!config.automaticFade && fades.length > 0 && (
          <Stepper
            label={texts.fade}
            min={0}
            max={fades.length - 1}
            value={fadeIndex(data)}
            saved={fadeIndex(saved)}
            onChange={(value) => actions.setFade(fades[value]!)}
          />
        )}
        {(['color', 'highlight'] as const).map((key) => (
          <Swatches
            key={key}
            label={texts[key]}
            colors={settings.hair[key].items}
            value={data.hair[key]}
            saved={saved.hair[key]}
            onChange={(value) => actions.setHair(key, value)}
          />
        ))}
      </Group>
      {HAIR_OVERLAYS.map((name) => (
        <Overlay key={name} name={name} editor={editor} actions={actions} />
      ))}
    </>
  );
}

export function SkinSection({ editor, actions }: SectionProps) {
  const { headOverlays: texts } = useLocale();

  return (
    <>
      <Group title={texts.eyeColor}>
        <Stepper
          label={texts.style}
          {...editor.settings.eyeColor}
          value={editor.data.eyeColor}
          saved={editor.saved.eyeColor}
          onChange={actions.setEyeColor}
        />
      </Group>
      {SKIN_OVERLAYS.map((name) => (
        <Overlay key={name} name={name} editor={editor} actions={actions} />
      ))}
    </>
  );
}

interface VariationProps {
  title: string;
  texts: { drawable: string; texture: string };
  settings: Record<'drawable' | 'texture', { min: number; max: number }> | undefined;
  value: { drawable: number; texture: number } | undefined;
  saved: { drawable: number; texture: number } | undefined;
  onChange: (value: { drawable: number; texture: number }) => void;
}

function VariationGroup({ title, texts, settings, value, saved, onChange }: VariationProps) {
  if (!settings || !value) return null;

  // Going back to the saved piece also brings back its texture.
  const setDrawable = (drawable: number) =>
    onChange(saved && drawable === saved.drawable ? { ...saved } : { drawable, texture: 0 });

  return (
    <Group title={title}>
      <div className="flex gap-3">
        <Stepper
          label={texts.drawable}
          {...settings.drawable}
          value={value.drawable}
          saved={saved?.drawable}
          onChange={setDrawable}
        />
        <Stepper
          label={texts.texture}
          min={Math.max(0, settings.texture.min)}
          max={settings.texture.max}
          value={value.texture}
          saved={saved?.drawable === value.drawable ? saved.texture : undefined}
          onChange={(texture) => onChange({ drawable: value.drawable, texture })}
        />
      </div>
    </Group>
  );
}

const variation = <T extends { drawable: unknown; texture: unknown }>(item: T | undefined) =>
  item && ({ drawable: item.drawable, texture: item.texture } as Pick<T, 'drawable' | 'texture'>);

export function ClothesSection({ editor: { data, saved, settings }, actions }: SectionProps) {
  const { components: t } = useLocale();

  const components: [number, string][] = [
    [11, t.jackets],
    [8, t.shirt],
    [3, t.upperBody],
    [4, t.lowerBody],
    [6, t.shoes],
    [1, t.mask],
    [7, t.scarfAndChains],
    [5, t.bags],
    [9, t.bodyArmor],
    [10, t.decals],
  ];

  return components.map(([id, title]) => (
    <VariationGroup
      key={id}
      title={title}
      texts={t}
      settings={variation(settings.components.find((c) => c.component_id === id))}
      value={variation(data.components.find((c) => c.component_id === id))}
      saved={variation(saved.components.find((c) => c.component_id === id))}
      onChange={(value) => void actions.setComponent(id, value)}
    />
  ));
}

export function PropsSection({ editor: { data, saved, settings }, actions }: SectionProps) {
  const { props: t } = useLocale();

  const props: [number, string][] = [
    [0, t.hats],
    [1, t.glasses],
    [2, t.ear],
    [6, t.watches],
    [7, t.bracelets],
  ];

  return props.map(([id, title]) => (
    <VariationGroup
      key={id}
      title={title}
      texts={t}
      settings={variation(settings.props.find((p) => p.prop_id === id))}
      value={variation(data.props.find((p) => p.prop_id === id))}
      saved={variation(saved.props.find((p) => p.prop_id === id))}
      onChange={(value) => void actions.setProp(id, value)}
    />
  ));
}

export function TattooSection({ editor: { data, settings }, actions }: SectionProps) {
  const { tattoos: texts, editor: editorTexts } = useLocale();
  const zones = Object.keys(settings.tattoos.items).filter((zone) => zone !== 'ZONE_HAIR');
  const [zone, setZone] = useState(zones[0] ?? '');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  const endPreview = useRef(actions.endPreview);
  endPreview.current = actions.endPreview;
  const hasPreview = useRef(false);
  hasPreview.current = preview !== null;

  useEffect(
    () => () => {
      if (hasPreview.current) endPreview.current();
    },
    []
  );

  const zoneName = (key: string) => (texts.items as Record<string, string>)[key] ?? key;
  const applied = data.tattoos?.[zone] ?? [];
  const isMale = data.model === 'mp_m_freemode_01';

  // Some tattoos only exist for one of the two bodies.
  const items = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (settings.tattoos.items[zone] ?? []).filter(
      (tattoo) => (isMale ? tattoo.hashMale : tattoo.hashFemale) && tattoo.label.toLowerCase().includes(query)
    );
  }, [settings.tattoos, zone, search, isMale]);

  const show = (tattoo: Tattoo) => {
    setPreview(tattoo.name);
    actions.previewTattoo(tattoo);
  };

  const toggle = (tattoo: Tattoo) => {
    setPreview(null);
    actions.toggleTattoo(tattoo);
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <Select
        fullWidth
        variant="secondary"
        aria-label={texts.title}
        value={zone}
        onChange={(key) => {
          if (key === null) return;
          setZone(String(key));
          setPreview(null);
          if (preview) actions.endPreview();
        }}
      >
        <Label className="sr-only">{texts.title}</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {zones.map((key) => {
              const count = data.tattoos?.[key]?.length;
              const name = count ? `${zoneName(key)} (${count})` : zoneName(key);
              return (
                <ListBox.Item key={key} id={key} textValue={name}>
                  {name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              );
            })}
          </ListBox>
        </Select.Popover>
      </Select>
      <Search value={search} onChange={setSearch} />
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {items.map((tattoo) => {
          const isApplied = applied.some(({ name }) => name === tattoo.name);
          const isShown = preview === tattoo.name;

          return (
            <div key={tattoo.name} className={`flex items-center gap-1 rounded-lg ${isShown ? 'bg-default' : ''}`}>
              <button type="button" className={rowClass} aria-pressed={isShown} onClick={() => show(tattoo)}>
                <Icon
                  name={isApplied ? 'check' : isShown ? 'eye' : 'pen-nib'}
                  className={isApplied ? 'text-accent' : 'text-muted'}
                />
                <span className="min-w-0 flex-1 truncate">{tattoo.label}</span>
              </button>
              {(isApplied || isShown) && (
                <Button
                  size="sm"
                  className="me-1 shrink-0"
                  variant={isApplied ? 'danger-soft' : 'primary'}
                  onPress={() => toggle(tattoo)}
                >
                  {isApplied ? texts.delete : texts.apply}
                </Button>
              )}
            </div>
          );
        })}
        {items.length === 0 && <p className="py-6 text-center text-sm text-muted">{editorTexts.noResults}</p>}
      </div>
    </div>
  );
}
