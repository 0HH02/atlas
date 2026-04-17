import type { EmpireData, PersonData, GeographyCollection, MythologyItem } from '@/types';

import persaData from '@data/imperios/persa.json';
import egipcioData from '@data/imperios/egipcio.json';
import griegoData from '@data/imperios/griego.json';

import riosData from '@data/geografia/rios.geojson';
import rutasData from '@data/geografia/rutas.geojson';

import talesMiletoData from '@data/biografias/tales_mileto.json';
import anaximandroData from '@data/biografias/anaximandro.json';
import anaximenesData from '@data/biografias/anaximenes.json';
import pitagorasData from '@data/biografias/pitagoras.json';
import heraclitoData from '@data/biografias/heraclito.json';
import xenofantesColofonData from '@data/biografias/xenofantes_colofon.json';
import parmenidesData from '@data/biografias/parmenides.json';
import zenonEleaData from '@data/biografias/zenon_elea.json';
import melisoSamosData from '@data/biografias/meliso_samos.json';
import protagorasData from '@data/biografias/protagoras.json';
import empedoclesData from '@data/biografias/empedocles.json';
import socratesData from '@data/biografias/socrates.json';
import hipocratesData from '@data/biografias/hipocrates.json';
import democritoData from '@data/biografias/democrito.json';
import antistenesData from '@data/biografias/antistenes.json';
import aristipoData from '@data/biografias/aristipo.json';
import platonData from '@data/biografias/platon.json';
import aristotelesData from '@data/biografias/aristoteles.json';
import diogenesSinopeData from '@data/biografias/diogenes_sinope.json';
import epicuroData from '@data/biografias/epicuro.json';
import zenonCitioData from '@data/biografias/zenon_citio.json';
import euclidesData from '@data/biografias/euclides.json';
import arquimedesData from '@data/biografias/arquimedes.json';
import herodotoData from '@data/biografias/herodoto.json';

import mitologiaData from '@data/mitologia/mitologia.json';

export function loadEmpires(): EmpireData[] {
  return [persaData, egipcioData, griegoData] as unknown as EmpireData[];
}

export function loadRivers(): GeographyCollection {
  return riosData as unknown as GeographyCollection;
}

export function loadRoutes(): GeographyCollection {
  return rutasData as unknown as GeographyCollection;
}

export function loadBiographies(): PersonData[] {
  return [
    talesMiletoData,
    anaximandroData,
    anaximenesData,
    pitagorasData,
    heraclitoData,
    xenofantesColofonData,
    parmenidesData,
    zenonEleaData,
    melisoSamosData,
    protagorasData,
    empedoclesData,
    socratesData,
    hipocratesData,
    democritoData,
    antistenesData,
    aristipoData,
    platonData,
    aristotelesData,
    diogenesSinopeData,
    epicuroData,
    zenonCitioData,
    euclidesData,
    arquimedesData,
    herodotoData,
  ] as unknown as PersonData[];
}

export function loadMythology(): MythologyItem[] {
  return mitologiaData as unknown as MythologyItem[];
}
