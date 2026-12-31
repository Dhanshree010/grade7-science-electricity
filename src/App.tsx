import { useEffect, useState } from 'react';
import { TopBar, type NavTab } from './components/TopBar';
import { HomeLanding } from './components/HomeLanding';
import { ConceptsTab } from './components/ConceptsTab';
import { SimulationsHub } from './components/SimulationsHub';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';
import { SafetyGate } from './components/SafetyGate';
import { Mission1TorchXRay } from './missions/Mission1TorchXRay';
import { Mission2PowerPack } from './missions/Mission2PowerPack';
import { Mission3FlipLed } from './missions/Mission3FlipLed';
import { Mission4CircuitSwitch } from './missions/Mission4CircuitSwitch';
import { Mission5Blueprint } from './missions/Mission5Blueprint';
import { Mission6Conductors } from './missions/Mission6Conductors';
import { WrapUpChallenges } from './missions/WrapUpChallenges';
import { FreeLabSandbox } from './missions/FreeLabSandbox';
import { CircuitDuelModule } from './duel/CircuitDuelModule';
import { audioEngine } from './engine/audioEngine';
import {
  loadProgress,
  resetProgress,
  saveProgress,
  type ProgressState,
  type TestedMaterialRow,
} from './engine/progressStore';
import { getDict } from './data/missions';

type View =
  | 'home'
  | 'intro'
  | 'concepts'
  | 'simulations'
  | 'mission-1'
  | 'mission-2'
  | 'mission-3'
  | 'mission-4'
  | 'mission-5'
  | 'mission-6'
  | 'wrapup'
  | 'sandbox'
  | 'duel';

function getActiveTab(view: View): NavTab {
  if (view === 'home') return 'home';
  if (view === 'intro') return 'intro';
  if (view === 'concepts') return 'concepts';
  if (view === 'duel') return 'duel';
  return 'simulations';
}

export default function App() {
  const initialRoomParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('room') ?? ''
      : '';
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [view, setView] = useState<View>(initialRoomParam ? 'duel' : 'home');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [blinkerOpen, setBlinkerOpen] = useState(false);
  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const [resetTick, setResetTick] = useState(0);

  const dict = getDict();

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const unlock = () => audioEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const stopTransientAudio = () => {
    audioEngine.stopMorseTone();
    audioEngine.stopSpeech();
    setBlinkerOpen(false);
  };

  const navigate = (next: View) => {
    stopTransientAudio();
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const handleCompleteMission = (missionId: number, note: string) => {
    setProgress((prev) => ({
      ...prev,
      completedMissions: prev.completedMissions.includes(missionId)
        ? prev.completedMissions
        : [...prev.completedMissions, missionId],
      unlockedNotes: prev.unlockedNotes.includes(note)
        ? prev.unlockedNotes
        : [...prev.unlockedNotes, note],
    }));
  };

  const handleRecordMaterial = (row: TestedMaterialRow) => {
    setProgress((prev) => {
      const exists = prev.testedMaterials.some((r) => r.id === row.id);
      return {
        ...prev,
        testedMaterials: exists
          ? prev.testedMaterials.map((r) => (r.id === row.id ? row : r))
          : [...prev.testedMaterials, row],
      };
    });
  };

  const openMission = (id: number) => {
    audioEngine.unlock();
    audioEngine.play('click');
    navigate(`mission-${id}` as View);
  };

  const handleBack = () => {
    audioEngine.play('click');
    if (view.startsWith('mission-') || view === 'wrapup' || view === 'sandbox') {
      navigate('simulations');
    } else {
      navigate('home');
    }
  };

  const handleResetCurrentMission = () => {
    stopTransientAudio();
    setResetTick((t) => t + 1);
  };

  const backLabel =
    view.startsWith('mission-') || view === 'wrapup' || view === 'sandbox'
      ? 'Simulations'
      : 'Home';

  const handleSaveCheatNote = (note: string) => {
    setProgress((prev) => ({
      ...prev,
      unlockedNotes: prev.unlockedNotes.includes(note)
        ? prev.unlockedNotes
        : [...prev.unlockedNotes, note],
    }));
  };

  if (view === 'duel') {
    return (
      <CircuitDuelModule
        initialRoomCode={initialRoomParam}
        onSaveCheatNote={handleSaveCheatNote}
        onExit={() => {
          if (initialRoomParam && typeof window !== 'undefined') {
            window.history.replaceState({}, '', window.location.pathname);
          }
          navigate('home');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F8FAFC] text-ink flex flex-col">
      <TopBar
        dict={dict}
        activeTab={getActiveTab(view)}
        showBack={view !== 'home'}
        backLabel={backLabel}
        muted={muted}
        noteCount={progress.unlockedNotes.length}
        blinkerOpen={blinkerOpen}
        onBack={handleBack}
        onSelectTab={(tab) => {
          audioEngine.unlock();
          audioEngine.play('click');
          navigate(tab);
        }}
        onOpenLab={() => {
          audioEngine.unlock();
          audioEngine.play('chime');
          navigate('sandbox');
        }}
        onToggleSheet={() => setSheetOpen((v) => !v)}
        onToggleMute={handleToggleMute}
        onToggleBlinker={() => setBlinkerOpen((v) => !v)}
      />

      <main className="flex-1 w-full bg-mv-cream">
        {view === 'home' && (
          <HomeLanding
            dict={dict}
            completedMissions={progress.completedMissions}
            onEnterLab={() => navigate('simulations')}
            onOpenIntro={() => navigate('intro')}
            onOpenDuel={() => navigate('duel')}
            onOpenMission={openMission}
          />
        )}

        {view === 'intro' && (
          <div className="py-2 md:py-4">
            <SafetyGate
              dict={dict}
              onBack={handleBack}
              onPass={() => {
                setProgress((prev) => ({ ...prev, safetyPassed: true }));
                openMission(1);
              }}
            />
          </div>
        )}

        {view === 'concepts' && (
          <ConceptsTab
            dict={dict}
            unlockedNotes={progress.unlockedNotes}
            testedMaterials={progress.testedMaterials}
            onBack={handleBack}
            onOpenMission={openMission}
            onOpenWrapUp={() => navigate('wrapup')}
          />
        )}

        {view === 'simulations' && (
          <SimulationsHub
            dict={dict}
            completedMissions={progress.completedMissions}
            onBack={handleBack}
            onOpenMission={openMission}
            onOpenWrapUp={() => navigate('wrapup')}
            onOpenSandbox={() => navigate('sandbox')}
            onOpenDuel={() => navigate('duel')}
            onReset={() => {
              if (window.confirm('Reset all saved mission progress?')) {
                setProgress(resetProgress());
              }
            }}
          />
        )}

        {view === 'mission-1' && (
          <Mission1TorchXRay
            key={`m1-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(1)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            onSolve={(note) => handleCompleteMission(1, note)}
            onNext={() => openMission(2)}
          />
        )}

        {view === 'mission-2' && (
          <Mission2PowerPack
            key={`m2-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(2)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            onSolve={(note) => handleCompleteMission(2, note)}
            onNext={() => openMission(3)}
          />
        )}

        {view === 'mission-3' && (
          <Mission3FlipLed
            key={`m3-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(3)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            onSolve={(note) => handleCompleteMission(3, note)}
            onNext={() => openMission(4)}
          />
        )}

        {view === 'mission-4' && (
          <Mission4CircuitSwitch
            key={`m4-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(4)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            onSolve={(note) => handleCompleteMission(4, note)}
            onNext={() => openMission(5)}
          />
        )}

        {view === 'mission-5' && (
          <Mission5Blueprint
            key={`m5-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(5)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            onSolve={(note) => handleCompleteMission(5, note)}
            onNext={() => openMission(6)}
          />
        )}

        {view === 'mission-6' && (
          <Mission6Conductors
            key={`m6-${resetTick}`}
            dict={dict}
            alreadyDone={progress.completedMissions.includes(6)}
            blinkerOpen={blinkerOpen}
            onBack={handleBack}
            onReset={handleResetCurrentMission}
            onDismissBlinker={() => setBlinkerOpen(false)}
            testedMaterials={progress.testedMaterials}
            onRecordMaterial={handleRecordMaterial}
            onSolve={(note) => handleCompleteMission(6, note)}
            onNext={() => navigate('wrapup')}
          />
        )}

        {view === 'wrapup' && (
          <WrapUpChallenges
            dict={dict}
            completedMissions={progress.completedMissions}
            testedMaterials={progress.testedMaterials}
            wrapUpCompleted={progress.wrapUpCompleted}
            onBack={handleBack}
            onCompletePart={(id) =>
              setProgress((prev) => ({
                ...prev,
                wrapUpCompleted: prev.wrapUpCompleted.includes(id)
                  ? prev.wrapUpCompleted
                  : [...prev.wrapUpCompleted, id],
              }))
            }
          />
        )}

        {view === 'sandbox' && (
          <FreeLabSandbox
            initialJson={progress.sandboxJson}
            onBack={handleBack}
            onSaveJson={(json) => setProgress((prev) => ({ ...prev, sandboxJson: json }))}
          />
        )}
      </main>

      <CheatSheetDrawer
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        dict={dict}
        unlockedNotes={progress.unlockedNotes}
        testedMaterials={progress.testedMaterials}
      />
    </div>
  );
}
