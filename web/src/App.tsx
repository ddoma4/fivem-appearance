import { Button, Modal, Tooltip } from '@heroui/react';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './controls';
import { LocaleContext, parseLocale } from './locale';
import { post, useNuiEvent, type Events } from './nui';
import {
  ClothesSection,
  FaceSection,
  HairSection,
  HeadBlendSection,
  PedSection,
  PropsSection,
  SkinSection,
  TattooSection,
} from './sections';
import { applyTheme } from './theme';
import { Toolbar } from './Toolbar';
import { useAppearance } from './useAppearance';

export function App() {
  const [locale, setLocale] = useState(() => parseLocale('{}'));
  const [hasSelector, setHasSelector] = useState(false);
  const [isBlurred, setBlurred] = useState(false);
  const [section, setSection] = useState('');
  const [dialog, setDialog] = useState<'save' | 'exit'>('save');
  const [isDialogOpen, setDialogOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const { editor, actions } = useAppearance();

  const setTheme = (theme: Events['appearance_theme'] = {}) => {
    applyTheme(theme);
    setHasSelector(theme.hasSelector ?? false);
    setBlurred((theme.blur ?? 0) > 0);
  };

  useEffect(() => {
    void post('appearance_get_locales').then((json) => setLocale(parseLocale(json)));
  }, []);

  useNuiEvent('appearance_theme', setTheme);
  useNuiEvent('appearance_display', ({ theme }) => {
    setTheme(theme);
    setSection('');
    void actions.open();
  });
  useNuiEvent('appearance_hide', () => {
    setDialogOpen(false);
    actions.close();
  });

  const canExit = editor?.config.allowExit ?? false;

  useEffect(() => {
    if (!canExit) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || isDialogOpen) return;
      // Escape closes these first.
      if (document.querySelector('[role="listbox"]')) return;
      setDialog('exit');
      setDialogOpen(true);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canExit, isDialogOpen]);

  useEffect(() => {
    content.current?.scrollTo(0, 0);
  }, [section]);

  if (!editor) return null;

  const { config, data } = editor;
  const isFreemode = data.model === 'mp_m_freemode_01' || data.model === 'mp_f_freemode_01';

  const sections = [
    { id: 'ped', icon: 'user', title: locale.ped.title, Content: PedSection, isShown: config.ped },
    {
      id: 'headBlend',
      icon: 'people-roof',
      title: locale.headBlend.title,
      Content: HeadBlendSection,
      isShown: isFreemode && config.headBlend,
    },
    {
      id: 'face',
      icon: 'face-smile',
      title: locale.faceFeatures.title,
      Content: FaceSection,
      isShown: isFreemode && config.faceFeatures,
    },
    {
      id: 'hair',
      icon: 'scissors',
      title: locale.headOverlays.hair.title,
      Content: HairSection,
      isShown: isFreemode && config.headOverlays,
    },
    {
      id: 'skin',
      icon: 'wand-magic-sparkles',
      title: locale.headOverlays.title,
      Content: SkinSection,
      isShown: isFreemode && config.headOverlays,
    },
    {
      id: 'clothes',
      icon: 'shirt',
      title: locale.components.title,
      Content: ClothesSection,
      isShown: config.components,
    },
    { id: 'props', icon: 'hat-cowboy', title: locale.props.title, Content: PropsSection, isShown: config.props },
    {
      id: 'tattoos',
      icon: 'pen-nib',
      title: locale.tattoos.title,
      Content: TattooSection,
      isShown: isFreemode && config.tattoos,
    },
  ].filter(({ isShown }) => isShown);

  const current = sections.find(({ id }) => id === section) ?? sections[0];

  const ask = (kind: 'save' | 'exit') => {
    setDialog(kind);
    setDialogOpen(true);
  };

  const accept = () => {
    setDialogOpen(false);
    void (dialog === 'save' ? post('appearance_save', actions.getData()) : post('appearance_exit'));
  };

  return (
    <LocaleContext value={locale}>
      <main className="ox-panel ox-enter fixed inset-y-6 start-6 flex w-[26rem] overflow-hidden rounded-3xl">
        <nav className="flex w-14 shrink-0 flex-col items-center gap-1 border-e border-separator py-3">
          {sections.map(({ id, icon, title }) => (
            <Tooltip key={id} delay={200}>
              <Button
                isIconOnly
                variant={id === current?.id ? 'primary' : 'ghost'}
                aria-label={title}
                aria-current={id === current?.id ? 'page' : undefined}
                onPress={() => setSection(id)}
              >
                <Icon name={icon} />
              </Button>
              <Tooltip.Content placement="right">{title}</Tooltip.Content>
            </Tooltip>
          ))}
          {hasSelector && (
            <Tooltip delay={200}>
              <Button
                isIconOnly
                variant="ghost"
                className="mt-auto"
                aria-label={locale.editor.theme}
                onPress={() => void post('appearance_open_theme')}
              >
                <Icon name="palette" />
              </Button>
              <Tooltip.Content placement="right">{locale.editor.theme}</Tooltip.Content>
            </Tooltip>
          )}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="px-5 pt-4 pb-3 text-lg font-medium">{current?.title}</h1>
          <div ref={content} className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-5">
            {current && <current.Content key={current.id} editor={editor} actions={actions} />}
          </div>
          <footer className="flex gap-2 border-t border-separator px-5 py-4">
            {config.allowExit && (
              <Button fullWidth variant="tertiary" onPress={() => ask('exit')}>
                {locale.editor.exit}
              </Button>
            )}
            <Button fullWidth onPress={() => ask('save')}>
              {locale.editor.save}
            </Button>
          </footer>
        </div>
      </main>
      <div className="pointer-events-none fixed start-[27.5rem] end-0 bottom-6 flex justify-center">
        <div className="pointer-events-auto">
          <Toolbar actions={actions} />
        </div>
      </div>
      <Modal.Backdrop
        isOpen={isDialogOpen}
        onOpenChange={setDialogOpen}
        isDismissable={false}
        variant={isBlurred ? 'blur' : 'opaque'}
      >
        <Modal.Container placement="center" size="xs">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>{locale.modal[dialog].title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className="text-sm text-muted">{locale.modal[dialog].description}</p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onPress={() => setDialogOpen(false)}>
                {locale.modal.decline}
              </Button>
              <Button autoFocus variant={dialog === 'exit' ? 'danger' : 'primary'} onPress={accept}>
                {locale.modal.accept}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </LocaleContext>
  );
}
