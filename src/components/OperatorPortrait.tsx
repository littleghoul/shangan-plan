/// <reference types="vite/client" />
import React, { useEffect, useState } from 'react';
import { AIRDROP_ASSETS } from '../data/airdropConfig';
import type { Operator } from '../types';
import yanyu from '../portraits/op-01-liyou.webp?inline';
import luoji from '../portraits/op-02-luoren.webp?inline';
import fazheng from '../portraits/op-03-fazheng.webp?inline';
import kexing from '../portraits/op-04-kexin.webp?inline';
import wenmo from '../portraits/op-05-wenmo.webp?inline';
import anlan from '../portraits/op-06-anlan.webp?inline';
import nightflight from '../portraits/liyou.webp?inline';

// These small previews ship in the JS bundle. Roster taps never wait for a network response.
const previews: Record<string, string> = {
  'op-01': yanyu, 'op-02': luoji, 'op-03': fazheng,
  'op-04': kexing, 'op-05': wenmo, 'op-06': anlan
};

interface Props {
  operator: Operator;
  src: string;
  className?: string;
  onError?: () => void;
}

export function OperatorPortrait(props: Props) {
  // A new image node prevents WebViews from keeping the previous portrait visible during load.
  const skin = props.src === AIRDROP_ASSETS.yanyuSkin ? 'nightflight' : 'base';
  return <PortraitImage key={props.operator.id + skin} {...props} />;
}

function PortraitImage({ operator, src, className = '', onError }: Props) {
  const preview = src === AIRDROP_ASSETS.yanyuSkin ? nightflight : previews[operator.id];
  const [loaded, setLoaded] = useState('');
  const full = loaded === src;
  useEffect(() => {
    if (!preview || src.startsWith('data:')) return;
    let live = true;
    const image = new Image();
    // Rapid browsing should not enqueue six large downloads.
    const timer = window.setTimeout(() => {
      image.onload = () => {
        if (live) setLoaded(src);
      };
      image.src = src;
    }, 120);
    return () => {
      live = false;
      window.clearTimeout(timer);
      image.onload = null;
      image.removeAttribute('src');
    };
  }, [src, preview]);

  return (
    <img
      className={`operator-preview ${className}`}
      data-operator={operator.id}
      alt={operator.name}
      decoding="sync"
      src={full || !preview || src.startsWith('data:') ? src : preview}
      onError={() => full && preview ? setLoaded('') : onError?.()}
    />
  );
}
