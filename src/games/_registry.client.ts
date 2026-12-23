// File generato da scripts/gen-registry.mjs: non modificarlo a mano.
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { GameMeta } from '@/lib/types';
import type { PhoneProps, TvProps } from '@/lib/props';
import astaMeta from './asta/meta';
import bombaMeta from './bomba/meta';
import bugiardoMeta from './bugiardo/meta';
import cacciaColoreMeta from './caccia-colore/meta';
import champagneMeta from './champagne/meta';
import completaFraseMeta from './completa-frase/meta';
import corsaPazzaMeta from './corsa-pazza/meta';
import disegnaMeta from './disegna/meta';
import impostoreMeta from './impostore/meta';
import intesaMeta from './intesa/meta';
import menteSporcaMeta from './mente-sporca/meta';
import mimoMeta from './mimo/meta';
import nomiCoseMeta from './nomi-cose/meta';
import obbligoVeritaMeta from './obbligo-verita/meta';
import paroleVietateMeta from './parole-vietate/meta';
import piuProbabileMeta from './piu-probabile/meta';
import quantoCiVaiMeta from './quanto-ci-vai/meta';
import quizLampoMeta from './quiz-lampo/meta';
import riflessiMeta from './riflessi/meta';
import selfieMeta from './selfie/meta';
import sequenzaMeta from './sequenza/meta';
import sullaFronteMeta from './sulla-fronte/meta';
import sumoMeta from './sumo/meta';
import territorioMeta from './territorio/meta';
import tiroFuneMeta from './tiro-fune/meta';
import tombolaMeta from './tombola/meta';
import traslocoMeta from './trasloco/meta';
import versiEquivociMeta from './versi-equivoci/meta';

export const clientGames: Record<string, { meta: GameMeta; Tv: ComponentType<TvProps>; Phone: ComponentType<PhoneProps> }> = {
  'asta': {
    meta: astaMeta,
    Tv: dynamic<TvProps>(() => import('./asta/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./asta/Phone'), { ssr: false }),
  },
  'bomba': {
    meta: bombaMeta,
    Tv: dynamic<TvProps>(() => import('./bomba/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./bomba/Phone'), { ssr: false }),
  },
  'bugiardo': {
    meta: bugiardoMeta,
    Tv: dynamic<TvProps>(() => import('./bugiardo/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./bugiardo/Phone'), { ssr: false }),
  },
  'caccia-colore': {
    meta: cacciaColoreMeta,
    Tv: dynamic<TvProps>(() => import('./caccia-colore/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./caccia-colore/Phone'), { ssr: false }),
  },
  'champagne': {
    meta: champagneMeta,
    Tv: dynamic<TvProps>(() => import('./champagne/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./champagne/Phone'), { ssr: false }),
  },
  'completa-frase': {
    meta: completaFraseMeta,
    Tv: dynamic<TvProps>(() => import('./completa-frase/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./completa-frase/Phone'), { ssr: false }),
  },
  'corsa-pazza': {
    meta: corsaPazzaMeta,
    Tv: dynamic<TvProps>(() => import('./corsa-pazza/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./corsa-pazza/Phone'), { ssr: false }),
  },
  'disegna': {
    meta: disegnaMeta,
    Tv: dynamic<TvProps>(() => import('./disegna/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./disegna/Phone'), { ssr: false }),
  },
  'impostore': {
    meta: impostoreMeta,
    Tv: dynamic<TvProps>(() => import('./impostore/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./impostore/Phone'), { ssr: false }),
  },
  'intesa': {
    meta: intesaMeta,
    Tv: dynamic<TvProps>(() => import('./intesa/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./intesa/Phone'), { ssr: false }),
  },
  'mente-sporca': {
    meta: menteSporcaMeta,
    Tv: dynamic<TvProps>(() => import('./mente-sporca/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./mente-sporca/Phone'), { ssr: false }),
  },
  'mimo': {
    meta: mimoMeta,
    Tv: dynamic<TvProps>(() => import('./mimo/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./mimo/Phone'), { ssr: false }),
  },
  'nomi-cose': {
    meta: nomiCoseMeta,
    Tv: dynamic<TvProps>(() => import('./nomi-cose/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./nomi-cose/Phone'), { ssr: false }),
  },
  'obbligo-verita': {
    meta: obbligoVeritaMeta,
    Tv: dynamic<TvProps>(() => import('./obbligo-verita/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./obbligo-verita/Phone'), { ssr: false }),
  },
  'parole-vietate': {
    meta: paroleVietateMeta,
    Tv: dynamic<TvProps>(() => import('./parole-vietate/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./parole-vietate/Phone'), { ssr: false }),
  },
  'piu-probabile': {
    meta: piuProbabileMeta,
    Tv: dynamic<TvProps>(() => import('./piu-probabile/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./piu-probabile/Phone'), { ssr: false }),
  },
  'quanto-ci-vai': {
    meta: quantoCiVaiMeta,
    Tv: dynamic<TvProps>(() => import('./quanto-ci-vai/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./quanto-ci-vai/Phone'), { ssr: false }),
  },
  'quiz-lampo': {
    meta: quizLampoMeta,
    Tv: dynamic<TvProps>(() => import('./quiz-lampo/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./quiz-lampo/Phone'), { ssr: false }),
  },
  'riflessi': {
    meta: riflessiMeta,
    Tv: dynamic<TvProps>(() => import('./riflessi/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./riflessi/Phone'), { ssr: false }),
  },
  'selfie': {
    meta: selfieMeta,
    Tv: dynamic<TvProps>(() => import('./selfie/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./selfie/Phone'), { ssr: false }),
  },
  'sequenza': {
    meta: sequenzaMeta,
    Tv: dynamic<TvProps>(() => import('./sequenza/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./sequenza/Phone'), { ssr: false }),
  },
  'sulla-fronte': {
    meta: sullaFronteMeta,
    Tv: dynamic<TvProps>(() => import('./sulla-fronte/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./sulla-fronte/Phone'), { ssr: false }),
  },
  'sumo': {
    meta: sumoMeta,
    Tv: dynamic<TvProps>(() => import('./sumo/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./sumo/Phone'), { ssr: false }),
  },
  'territorio': {
    meta: territorioMeta,
    Tv: dynamic<TvProps>(() => import('./territorio/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./territorio/Phone'), { ssr: false }),
  },
  'tiro-fune': {
    meta: tiroFuneMeta,
    Tv: dynamic<TvProps>(() => import('./tiro-fune/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./tiro-fune/Phone'), { ssr: false }),
  },
  'tombola': {
    meta: tombolaMeta,
    Tv: dynamic<TvProps>(() => import('./tombola/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./tombola/Phone'), { ssr: false }),
  },
  'trasloco': {
    meta: traslocoMeta,
    Tv: dynamic<TvProps>(() => import('./trasloco/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./trasloco/Phone'), { ssr: false }),
  },
  'versi-equivoci': {
    meta: versiEquivociMeta,
    Tv: dynamic<TvProps>(() => import('./versi-equivoci/Tv'), { ssr: false }),
    Phone: dynamic<PhoneProps>(() => import('./versi-equivoci/Phone'), { ssr: false }),
  },
};
