import type { Ref } from 'react';
import { SCENE_VIEWBOX } from '../config';
import { DesktopRig } from './DesktopRig';
import { MonitorScreen } from './MonitorScreen';

/** Stages 1 + 2: the desktop rig with the live monitor screen on top. */
type Props = {
  ref?: Ref<HTMLDivElement>;
  poweredOn: boolean;
  loading: boolean;
  loadingFadedOut: boolean;
  powerOnDuration: number;
  progressDuration: number;
  loadingLabel: string;
};

const { width: VW, height: VH } = SCENE_VIEWBOX;

export function DesktopScene({ ref, poweredOn, loadingLabel, ...screen }: Props) {
  return (
    <div
      ref={ref}
      className="relative @container"
      style={{
        // Keep the rig's aspect ratio and fit it in portrait and landscape.
        width: `min(92vw, ${(VW / VH) * 78}vh)`,
        aspectRatio: `${VW} / ${VH}`,
      }}
    >
      <DesktopRig poweredOn={poweredOn} />
      <MonitorScreen poweredOn={poweredOn} label={loadingLabel} {...screen} />
    </div>
  );
}
