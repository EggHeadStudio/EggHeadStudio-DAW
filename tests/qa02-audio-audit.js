import {runInstrumentAcceptance,runInstrumentRoutingAcceptance,runLegacyMigrationAcceptance} from './instrument-browser-acceptance.js';
import {runEqAudioAcceptance,runEqLiveAcceptance,runMasterEqLiveAcceptance} from './eq-audio-acceptance.js';
import {runOfflineBoundarySignalAcceptance,runOfflineRenderAcceptance} from './offline-render-acceptance.js';

export async function runQA02AudioAudit(){
 const results={};
 results.instrument=await runInstrumentAcceptance();
 results.routing=await runInstrumentRoutingAcceptance();
 results.legacy=await runLegacyMigrationAcceptance();
 results.eqOffline=await runEqAudioAcceptance();
 results.eqLive=await runEqLiveAcceptance();
 results.masterEqLive=await runMasterEqLiveAcceptance();
 results.offline=await runOfflineRenderAcceptance();
 results.offlineBoundaries=await runOfflineBoundarySignalAcceptance();
 return results;
}
