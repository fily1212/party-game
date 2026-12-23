// File generato da scripts/gen-registry.mjs: non modificarlo a mano.
import type { GameMeta } from '@/lib/types';
import type { GameFactory } from '@/server/engine';
import astaMeta from './asta/meta';
import asta from './asta/server';
import bombaMeta from './bomba/meta';
import bomba from './bomba/server';
import bugiardoMeta from './bugiardo/meta';
import bugiardo from './bugiardo/server';
import cacciaColoreMeta from './caccia-colore/meta';
import cacciaColore from './caccia-colore/server';
import champagneMeta from './champagne/meta';
import champagne from './champagne/server';
import completaFraseMeta from './completa-frase/meta';
import completaFrase from './completa-frase/server';
import corsaPazzaMeta from './corsa-pazza/meta';
import corsaPazza from './corsa-pazza/server';
import disegnaMeta from './disegna/meta';
import disegna from './disegna/server';
import impostoreMeta from './impostore/meta';
import impostore from './impostore/server';
import intesaMeta from './intesa/meta';
import intesa from './intesa/server';
import menteSporcaMeta from './mente-sporca/meta';
import menteSporca from './mente-sporca/server';
import mimoMeta from './mimo/meta';
import mimo from './mimo/server';
import nomiCoseMeta from './nomi-cose/meta';
import nomiCose from './nomi-cose/server';
import obbligoVeritaMeta from './obbligo-verita/meta';
import obbligoVerita from './obbligo-verita/server';
import paroleVietateMeta from './parole-vietate/meta';
import paroleVietate from './parole-vietate/server';
import piuProbabileMeta from './piu-probabile/meta';
import piuProbabile from './piu-probabile/server';
import quantoCiVaiMeta from './quanto-ci-vai/meta';
import quantoCiVai from './quanto-ci-vai/server';
import quizLampoMeta from './quiz-lampo/meta';
import quizLampo from './quiz-lampo/server';
import riflessiMeta from './riflessi/meta';
import riflessi from './riflessi/server';
import selfieMeta from './selfie/meta';
import selfie from './selfie/server';
import sequenzaMeta from './sequenza/meta';
import sequenza from './sequenza/server';
import sullaFronteMeta from './sulla-fronte/meta';
import sullaFronte from './sulla-fronte/server';
import sumoMeta from './sumo/meta';
import sumo from './sumo/server';
import territorioMeta from './territorio/meta';
import territorio from './territorio/server';
import tiroFuneMeta from './tiro-fune/meta';
import tiroFune from './tiro-fune/server';
import tombolaMeta from './tombola/meta';
import tombola from './tombola/server';
import traslocoMeta from './trasloco/meta';
import trasloco from './trasloco/server';
import versiEquivociMeta from './versi-equivoci/meta';
import versiEquivoci from './versi-equivoci/server';

export const serverGames: Record<string, { meta: GameMeta; create: GameFactory }> = {
  'asta': { meta: astaMeta, create: asta },
  'bomba': { meta: bombaMeta, create: bomba },
  'bugiardo': { meta: bugiardoMeta, create: bugiardo },
  'caccia-colore': { meta: cacciaColoreMeta, create: cacciaColore },
  'champagne': { meta: champagneMeta, create: champagne },
  'completa-frase': { meta: completaFraseMeta, create: completaFrase },
  'corsa-pazza': { meta: corsaPazzaMeta, create: corsaPazza },
  'disegna': { meta: disegnaMeta, create: disegna },
  'impostore': { meta: impostoreMeta, create: impostore },
  'intesa': { meta: intesaMeta, create: intesa },
  'mente-sporca': { meta: menteSporcaMeta, create: menteSporca },
  'mimo': { meta: mimoMeta, create: mimo },
  'nomi-cose': { meta: nomiCoseMeta, create: nomiCose },
  'obbligo-verita': { meta: obbligoVeritaMeta, create: obbligoVerita },
  'parole-vietate': { meta: paroleVietateMeta, create: paroleVietate },
  'piu-probabile': { meta: piuProbabileMeta, create: piuProbabile },
  'quanto-ci-vai': { meta: quantoCiVaiMeta, create: quantoCiVai },
  'quiz-lampo': { meta: quizLampoMeta, create: quizLampo },
  'riflessi': { meta: riflessiMeta, create: riflessi },
  'selfie': { meta: selfieMeta, create: selfie },
  'sequenza': { meta: sequenzaMeta, create: sequenza },
  'sulla-fronte': { meta: sullaFronteMeta, create: sullaFronte },
  'sumo': { meta: sumoMeta, create: sumo },
  'territorio': { meta: territorioMeta, create: territorio },
  'tiro-fune': { meta: tiroFuneMeta, create: tiroFune },
  'tombola': { meta: tombolaMeta, create: tombola },
  'trasloco': { meta: traslocoMeta, create: trasloco },
  'versi-equivoci': { meta: versiEquivociMeta, create: versiEquivoci },
};
