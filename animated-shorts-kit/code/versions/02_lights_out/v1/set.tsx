// 02_lights_out set: the house kit (ground floor + bedroom, story-switched lamps) + the shadow + the dark hand from the blanket.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useHouseMats, House, type HouseMats} from '../../engine/kits/house/house';
import {Shadow, DarkHand} from '../../engine/kits/house/shadow';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useHouseMats();
type P = {d: HouseMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st}) => <House m={d} s={st.house} f={f} />;
export const SetAfter: React.FC<P> = ({f, st, cam}) => (<>
  {st.shadow && <Shadow s={st.shadow} f={f} cam={cam} />}
  {st.hand && <DarkHand p={st.hand.p} k={st.hand.k} ang={st.hand.ang} f={f} cam={cam} />}
</>);
