import { Button, ToggleButton, Tooltip } from '@heroui/react';
import { useState, type ReactNode } from 'react';
import { Icon } from './controls';
import { useLocale } from './locale';
import { post } from './nui';
import type { Actions } from './useAppearance';

type Part = 'head' | 'body' | 'bottom';

const Hint = ({ text, children }: { text: string; children: ReactNode }) => (
  <Tooltip delay={300}>
    {children}
    <Tooltip.Content placement="top">{text}</Tooltip.Content>
  </Tooltip>
);

const Divider = () => <span className="mx-1 h-6 w-px bg-separator" aria-hidden />;

/** The camera, and taking clothes off to see what is under them. */
export function Toolbar({ actions }: { actions: Actions }) {
  const { editor: t } = useLocale();
  const [camera, setCamera] = useState<'default' | Part>('default');
  const [side, setSide] = useState<'left' | 'right' | null>(null);
  const [removed, setRemoved] = useState<Part[]>([]);

  const cameras = [
    ['default', 'person', t.camera],
    ['head', 'face-smile', t.cameraHead],
    ['body', 'child-reaching', t.cameraBody],
    ['bottom', 'shoe-prints', t.cameraBottom],
  ] as const;

  const clothes = [
    ['head', 'mask', t.hat],
    ['body', 'shirt', t.top],
    ['bottom', 'socks', t.trousers],
  ] as const;

  const moveCamera = (next: 'default' | Part) => {
    setCamera(next);
    setSide(null);
    void post('appearance_set_camera', next);
  };

  const rotate = (next: 'left' | 'right') => {
    const isBack = side === next;
    setSide(isBack ? null : next);
    void (isBack ? post('appearance_set_camera', 'current') : post('appearance_rotate_camera', next));
  };

  const toggleClothes = (key: Part) => {
    const isRemoved = removed.includes(key);
    setRemoved(isRemoved ? removed.filter((part) => part !== key) : [...removed, key]);
    void (isRemoved
      ? post('appearance_wear_clothes', { data: actions.getData(), key })
      : post('appearance_remove_clothes', key));
  };

  return (
    <div className="ox-panel ox-enter-up flex items-center gap-1 rounded-2xl p-1.5" role="toolbar" aria-label={t.view}>
      {cameras.map(([key, icon, text]) => (
        <Hint key={key} text={text}>
          <ToggleButton
            isIconOnly
            variant="ghost"
            aria-label={text}
            isSelected={camera === key}
            onChange={() => moveCamera(key)}
          >
            <Icon name={icon} />
          </ToggleButton>
        </Hint>
      ))}
      <Divider />
      {(['left', 'right'] as const).map((key) => {
        const text = key === 'left' ? t.rotateLeft : t.rotateRight;
        return (
          <Hint key={key} text={text}>
            <ToggleButton
              isIconOnly
              variant="ghost"
              aria-label={text}
              isSelected={side === key}
              onChange={() => rotate(key)}
            >
              <Icon name={key === 'left' ? 'arrow-rotate-right' : 'arrow-rotate-left'} />
            </ToggleButton>
          </Hint>
        );
      })}
      <Hint text={t.turnAround}>
        <Button
          isIconOnly
          variant="ghost"
          aria-label={t.turnAround}
          onPress={() => void post('appearance_turn_around')}
        >
          <Icon name="street-view" />
        </Button>
      </Hint>
      <Divider />
      {clothes.map(([key, icon, name]) => {
        const text = `${t.undress}: ${name}`;
        return (
          <Hint key={key} text={text}>
            <ToggleButton
              isIconOnly
              variant="ghost"
              aria-label={text}
              isSelected={removed.includes(key)}
              onChange={() => toggleClothes(key)}
            >
              <Icon name={icon} />
            </ToggleButton>
          </Hint>
        );
      })}
    </div>
  );
}
