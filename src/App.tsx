import { createDeck, loadBanks, usableQuestion } from './utils/raidRules';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnalyticsModal } from './components/AnalyticsModal';
import { ArchiveModal } from './components/ArchiveModal';
import { BootSequence } from './components/BootSequence';
import { CombatRaidView, RaidResult } from './components/CombatRaidView';
import { DeployView, RaidConfig } from './components/DeployView';
import { FeedbackModal } from './components/FeedbackModal';
import { LobbyView } from './components/LobbyView';
import { OperatorsView } from './components/OperatorsView';
import { SettingsModal } from './components/SettingsModal';
import { StashView } from './components/StashView';
import { TopNav } from './components/TopNav';
import { UpdateModal } from './components/UpdateModal';
import { VaultView } from './components/VaultView';
import { MOTTO_LIST, OPERATORS, ZONE_MAPS } from './data/gameData';
import { BankManifestItem, NavTab, PlayerProfile, Question } from './types';
import { trackAppLaunch } from './utils/analytics';
import {
  exchangeAirdropItem,
  executeAirdropPull,
  getEffectiveOperatorImage,
  getEquippedFrameImage,
  getEquippedTitleItem,
  getOperatorStarLevel,
  upgradeOperatorStar
} from './utils/airdropEngine';
import { sfx } from './utils/sound';
import { voice } from './utils/voice';
import { addXpAndLevel, getTodayKey, loadProfile, saveProfile } from './utils/storage';
import { checkForHotUpdate, registerServiceWorker } from './utils/updater';

export function App() {
  const [saveError, setSaveError] = useState(false);
  const [booted, setBooted] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('lobby');
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [banks, setBanks] = useState<BankManifestItem[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [bankError, setBankError] = useState('');
  const [reload, setReload] = useState(0);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [showArchive, setShowArchive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [hasUpdate, setHasUpdate] = useState(false);

  const [activeRaid, setActiveRaid] = useState<{
    config: RaidConfig;
    questions: Question[];
  } | null>(null);

  // Sync exact viewport pixel dimensions for 100% reliable mobile landscape rotation across all WebViews
  useEffect(() => {
    const syncViewport = () => {
      document.documentElement.style.setProperty('--vp-w', `${window.innerWidth}px`);
      document.documentElement.style.setProperty('--vp-h', `${window.innerHeight}px`);
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);

  // Map rotated-portrait physical touch drag (clientX) to vertical scrollTop so swiping works natively
  useEffect(() => {
    let activeScroller: HTMLElement | null = null;
    let startX = 0;
    let lastX = 0;
    let moved = false;

    const isRotatedPortrait = () => window.innerWidth <= 900 && window.innerHeight > window.innerWidth;

    const findScrollable = (target: EventTarget | null): HTMLElement | null => {
      let el = target instanceof HTMLElement ? target : null;
      while (el) {
        if (
          el.hasAttribute('data-scroll') || el.classList.contains('question-stem-box') ||
          el.classList.contains('vault-list') ||
          el.classList.contains('operator-details-body') ||
          el.classList.contains('operator-roster-list') ||
          el.classList.contains('main-content') ||
          el.classList.contains('combat-body') ||
          el.classList.contains('modal-card')
        ) {
          if (el.scrollHeight > el.clientHeight + 2) return el;
        }
        el = el.parentElement;
      }
      return document.querySelector('.main-content') as HTMLElement | null;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!isRotatedPortrait() || e.touches.length !== 1) return;
      activeScroller = findScrollable(e.target);
      startX = e.touches[0].clientX;
      lastX = startX;
      moved = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!activeScroller || !isRotatedPortrait() || e.touches.length !== 1) return;
      const curX = e.touches[0].clientX;
      const dx = curX - lastX;
      if (Math.abs(curX - startX) > 6 || moved) {
        moved = true;
        activeScroller.scrollTop += dx * 1.35;
        lastX = curX;
        e.preventDefault();
      }
    };

    const onTouchEnd = () => {
      activeScroller = null;
      moved = false;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    registerServiceWorker();
    trackAppLaunch();
  }, []);

  // Recheck when returning from the background. Manual checks own the badge while the dialog is open.
  useEffect(() => {
    if (showUpdate || location.protocol === 'file:') return;
    let active = true;
    const refresh = async () => {
      if (document.hidden) return;
      const result = await checkForHotUpdate();
      if (active && !result.error) setHasUpdate(result.hasUpdate);
    };
    void refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [showUpdate]);

  // Persist profile & audio toggle
  useEffect(() => {
    if (!saveProfile(profile)) setSaveError(true);
    else setSaveError(false);
    document.documentElement.classList.toggle('large-text', profile.largeText);
    document.documentElement.classList.toggle('calm', profile.reducedMotion);
    sfx.enabled = profile.soundEnabled;
    sfx.voiceEnabled = profile.voiceEnabled;
    voice.enabled = profile.voiceEnabled;
    if (!profile.voiceEnabled) {
      voice.stop();
    }
  }, [profile]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoadingBanks(true);
    setBankError('');
    loadBanks(signal).then(({banks, questions, failed}) => {
      if (signal.aborted) return;
      let custom: Question[] = [];
      try {
        custom = JSON.parse(localStorage.getItem('shangan_custom_v1') || '[]')
          .filter((q: Question) => usableQuestion(q) && q.bankId.startsWith('custom_'));
      } catch { setBankError('本地自定义题库读取失败'); }
      const grouped = new Map<string, BankManifestItem>();
      for (const q of custom) {
        const bank = grouped.get(q.bankId) || { id: q.bankId, name: q.bankName, shortName: q.bankName.slice(0,6), file: 'custom', operatorId: 'op-03', count: 0 };
        bank.count++;
        grouped.set(q.bankId, bank);
      }
      setBanks([...banks, ...grouped.values()]);
      setAllQuestions([...questions, ...custom]);
      if (failed.length) setBankError(failed.join('、') + ' 加载失败，其他题库可用');
    }).catch(() => {
      if (!signal.aborted) setBankError('题库加载失败，请检查网络');
    }).finally(() => {
      if (!signal.aborted) setLoadingBanks(false);
    });
    return () => controller.abort();
  }, [reload]);

  const selectedOperator = useMemo(
    () => OPERATORS.find((o) => o.id === profile.selectedOperatorId) || OPERATORS[0],
    [profile.selectedOperatorId]
  );
  const equippedTitle = useMemo(() => getEquippedTitleItem(profile), [profile]);
  const equippedFrameImg = useMemo(() => getEquippedFrameImage(profile), [profile]);
  const selectedOperatorStar = useMemo(
    () => getOperatorStarLevel(profile, selectedOperator.id),
    [profile, selectedOperator.id]
  );
  const selectedOperatorImage = useMemo(
    () => getEffectiveOperatorImage(selectedOperator, profile),
    [selectedOperator, profile]
  );

  const startRaid = (cfg: RaidConfig) => {
    const pool = createDeck(allQuestions, cfg.bankId, profile);
    if (!pool.length) {
      window.alert('没有可用题目，请检查题库是否已加载或导入。');
      return;
    }
    if (cfg.zone.entryFee > profile.hafuCoins) return;

    // Deduct entry fee & equipped supplies
    setProfile((prev) => {
      const nextSupplies = { ...prev.supplies };
      for (const sId of cfg.equippedSupplies) {
        nextSupplies[sId] = Math.max(0, (nextSupplies[sId] || 0) - 1);
      }
      return {
        ...prev,
        hafuCoins: Math.max(0, prev.hafuCoins - cfg.zone.entryFee),
        supplies: nextSupplies
      };
    });

    setActiveRaid({ config: cfg, questions: pool });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleQuickDeploy = (mode: 'patrol' | 'wrong' | 'focus') => {
    if (mode === 'wrong' && profile.wrongIds.length === 0) {
      setActiveTab('deploy');
      return;
    }
    startRaid({
      zone: ZONE_MAPS[0],
      bankId: mode === 'patrol' ? 'all' : mode,
      equippedSupplies: []
    });
  };

  const handleFinishRaid = (result: RaidResult) => {
    setProfile((prev) => {
      const nextBankStats = { ...prev.bankStats };
      const wrongSet = new Set(prev.wrongIds);
      let correctCount = 0;

      for (const rec of result.answeredRecords) {
        const cur = nextBankStats[rec.bankId] || { answered: 0, correct: 0 };
        nextBankStats[rec.bankId] = {
          answered: cur.answered + 1,
          correct: cur.correct + (rec.correct ? 1 : 0)
        };
        if (rec.correct) {
          correctCount += 1;
          wrongSet.delete(rec.questionId);
        } else {
          wrongSet.add(rec.questionId);
        }
      }

      const { xp, level } = addXpAndLevel(prev, result.xpGained);
      const today = getTodayKey();
      const sameDay = prev.claimedQuestsDate === today;
      const shouldGrantFirstRaidKey = !prev.firstRaidKeyGranted && result.answeredRecords.length > 0;

      const next: PlayerProfile = {
        ...prev,
        hafuCoins: prev.hafuCoins + result.bonusCoins,
        airdropKeys: prev.airdropKeys + (shouldGrantFirstRaidKey ? 1 : 0),
        firstRaidKeyGranted: prev.firstRaidKeyGranted || shouldGrantFirstRaidKey,
        xp,
        level,
        todayMerit: (sameDay ? prev.todayMerit : 0) + correctCount * 10 + (result.extracted ? 30 : 0),
        todayAnswered: (sameDay ? prev.todayAnswered : 0) + result.answeredRecords.length,
        todayMaxCombo: Math.max(sameDay ? prev.todayMaxCombo : 0, result.maxCombo),
        todayExtracted: (sameDay ? prev.todayExtracted : 0) + (result.extracted ? 1 : 0),
        claimedQuestsDate: today,
        claimedQuestIds: sameDay ? prev.claimedQuestIds : [],
        totalAnswered: prev.totalAnswered + result.answeredRecords.length,
        totalCorrect: prev.totalCorrect + correctCount,
        totalExtractions: prev.totalExtractions + (result.extracted ? 1 : 0),
        totalMias: prev.totalMias + (result.extracted ? 0 : 1),
        bankStats: nextBankStats,
        wrongIds: Array.from(wrongSet),
        stash: [...result.keptLoot, ...prev.stash]
      };
      return next;
    });
  };

  const returnToLobby = () => {
    setActiveRaid(null);
    setActiveTab('lobby');
  };

  const handleExecuteAirdropPull = (mode: 'single' | 'ten') => {
    const res = executeAirdropPull(profile, mode);
    if (!res.ok || !res.batch) {
      return { ok: false, error: res.error };
    }
    // Atomic commit & synchronous persistence before animation renders
    saveProfile(res.nextProfile);
    setProfile(res.nextProfile);
    return { ok: true, batch: res.batch };
  };

  const handleExchangeAirdropItem = (itemId: string) => {
    const res = exchangeAirdropItem(profile, itemId);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    saveProfile(res.nextProfile);
    setProfile(res.nextProfile);
    return { ok: true };
  };

  const handleUpgradeOperatorStar = (operatorId: string) => {
    const res = upgradeOperatorStar(profile, operatorId);
    if (!res.ok) return;
    saveProfile(res.nextProfile);
    setProfile(res.nextProfile);
  };

  const handleEquipSkin = (operatorId: string, skinId: string | null) => {
    setProfile((p) => {
      const nextEquipped = { ...p.equippedSkins };
      if (skinId) nextEquipped[operatorId] = skinId;
      else delete nextEquipped[operatorId];
      const next = { ...p, equippedSkins: nextEquipped };
      return next;
    });
  };

  const handleEquipTitle = (titleId: string | null) => {
    setProfile((p) => {
      const next = { ...p, equippedTitleId: titleId };
      return next;
    });
  };

  const handleEquipFrame = (frameId: string | null) => {
    setProfile((p) => {
      const next = { ...p, equippedFrameId: frameId };
      return next;
    });
  };

  const handleSelectShowcase = (collectibleId: string | null) => {
    setProfile((p) => {
      const next = { ...p, showcasedCollectibleId: collectibleId };
      return next;
    });
  };

  const handleToggleFavorite = (qId: string) => {
    setProfile((prev) => ({
      ...prev,
      favoriteIds: prev.favoriteIds.includes(qId)
        ? prev.favoriteIds.filter((id) => id !== qId)
        : [qId, ...prev.favoriteIds]
    }));
  };

  const handleImportCustomQuestions = (bankName: string, questions: Question[]) => {
    const first = questions[0];
    if (!first) return;
    const custom = [...allQuestions.filter(q => q.bankId.startsWith('custom_')), ...questions];
    localStorage.setItem('shangan_custom_v1', JSON.stringify(custom));
    setBanks((prev) => [
      ...prev,
      {
        id: first.bankId,
        name: bankName,
        shortName: bankName.slice(0, 6),
        operatorId: 'op-03',
        count: questions.length,
        file: 'custom'
      }
    ]);
    setAllQuestions((prev) => [...questions, ...prev]);
  };

  if (activeRaid) {
    return (
      <div className="landscape-stage scanlines">
        <CombatRaidView
          zone={activeRaid.config.zone}
          operator={selectedOperator}
          operatorStar={selectedOperatorStar}
          operatorImage={selectedOperatorImage}
          equippedSkinId={profile.equippedSkins?.[selectedOperator.id] || null}
          frameImage={equippedFrameImg}
          willGrantFirstRaidKey={!profile.firstRaidKeyGranted}
          questions={activeRaid.questions}
          equippedSupplies={activeRaid.config.equippedSupplies}
          favoriteIds={profile.favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onFinishRaid={handleFinishRaid}
          onReturn={returnToLobby}
          saveError={saveError}
        />
      </div>
    );
  }

  return (
    <div className="landscape-stage app-shell scanlines">
      {!booted && <BootSequence onComplete={() => setBooted(true)} />}

      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={profile}
        onToggleSound={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onOpenArchive={() => setShowArchive(true)}
        onOpenSettings={() => setShowSettings(true)}
        hasUpdate={hasUpdate}
      />

      {saveError && <div className="bank-alert">存档空间不足或不可写，请到设置导出进度</div>}
      {bankError && <div className="bank-alert" role="alert">{bankError}
        <button className="icon-btn" onClick={() => setReload(v => v + 1)}>重试加载</button>
      </div>}
      <main className={`main-content${activeTab === 'lobby' ? ' base-screen' : ''}${activeTab === 'operators' ? ' main-content-fit' : ''}`}>
        {loadingBanks || !allQuestions.length ? (
          <div className="tac-panel" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
              {loadingBanks ? '正在载入行动题库…' : '等待重连'}
            </div>
          </div>
        ) : activeTab === 'lobby' ? (
          <LobbyView
            profile={profile}
            banks={banks}
            selectedOperator={selectedOperator}
            totalQuestions={allQuestions.length}
            onNavigate={setActiveTab}
            onQuickDeploy={handleQuickDeploy}
            onDailyCheckIn={() =>
              setProfile((p) => {
                const today = getTodayKey();
                if (p.lastCheckInDate === today) return p;
                return {
                  ...p,
                  hafuCoins: p.hafuCoins + 60,
                  streakDays: p.streakDays + 1,
                  lastCheckInDate: today
                };
              })
            }
            onClaimQuest={(questId, reward) =>
              setProfile((p) => {
                const today = getTodayKey();
                const claimed = p.claimedQuestsDate === today ? p.claimedQuestIds : [];
                if (claimed.includes(questId)) return p;
                return {
                  ...p,
                  hafuCoins: p.hafuCoins + reward,
                  claimedQuestsDate: today,
                  claimedQuestIds: [...claimed, questId]
                };
              })
            }
          />
        ) : activeTab === 'deploy' ? (
          <DeployView
            profile={profile}
            banks={banks}
            selectedOperator={selectedOperator}
            onStartRaid={startRaid}
          />
        ) : activeTab === 'operators' ? (
          <OperatorsView
            profile={profile}
            onSelectOperator={(id) => setProfile((p) => ({ ...p, selectedOperatorId: id }))}
            onConfirmAndReturn={(id) => {
              setProfile((p) => ({ ...p, selectedOperatorId: id }));
              setActiveTab('lobby');
            }}
            onUnlockOperator={(id, cost) =>
              setProfile((p) =>
                p.hafuCoins >= cost && !p.unlockedOperators.includes(id)
                  ? {
                      ...p,
                      hafuCoins: p.hafuCoins - cost,
                      unlockedOperators: [...p.unlockedOperators, id],
                      selectedOperatorId: id
                    }
                  : p
              )
            }
            onUpgradeOperatorStar={handleUpgradeOperatorStar}
            onEquipSkin={handleEquipSkin}
          />
        ) : activeTab === 'stash' ? (
          <StashView
            profile={profile}
            onSellItem={(instanceId) =>
              setProfile((p) => {
                const target = p.stash.find((i) => (i.instanceId || i.id) === instanceId);
                if (!target) return p;
                return {
                  ...p,
                  hafuCoins: p.hafuCoins + target.value,
                  stash: p.stash.filter((i) => (i.instanceId || i.id) !== instanceId)
                };
              })
            }
            onSellAllNonRed={() =>
              setProfile((p) => {
                const soldVal = p.stash.filter((i) => i.rarity !== 'red').reduce((s, i) => s + i.value, 0);
                return {
                  ...p,
                  hafuCoins: p.hafuCoins + soldVal,
                  stash: p.stash.filter((i) => i.rarity === 'red')
                };
              })
            }
            onBuySupply={(supplyId, cost) =>
              setProfile((p) =>
                p.hafuCoins >= cost
                  ? {
                      ...p,
                      hafuCoins: p.hafuCoins - cost,
                      supplies: { ...p.supplies, [supplyId]: (p.supplies[supplyId] || 0) + 1 }
                    }
                  : p
              )
            }
            onExecutePull={handleExecuteAirdropPull}
            onExchangeItem={handleExchangeAirdropItem}
            onEquipSkin={handleEquipSkin}
            onEquipTitle={handleEquipTitle}
            onEquipFrame={handleEquipFrame}
            onSelectShowcase={handleSelectShowcase}
          />
        ) : (
          <VaultView
            banks={banks}
            allQuestions={allQuestions}
            profile={profile}
            onToggleFavorite={handleToggleFavorite}
            onImportCustomQuestions={handleImportCustomQuestions}
          />
        )}
      </main>

      {/* Bottom Persistent Tactical Bar */}
      {activeTab !== 'lobby' && <footer className="bottom-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 8px var(--green)' }} />
          <strong style={{ fontSize: 13 }}>{profile.callsign}</strong>
          {equippedTitle && (
            <span className="bottom-title-pill">
              <img src={equippedTitle.image} alt="" style={{ height: 14, width: 'auto', objectFit: 'contain' }} />
              {equippedTitle.name}
            </span>
          )}
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            // 出战 {selectedOperator.code} {selectedOperator.name} {'★'.repeat(selectedOperatorStar)}
          </span>
        </div>

        <div className="ticker-wrap">{MOTTO_LIST.join('  ·  ')}</div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginBottom: 3 }}>
              <span>行动等级 LV.{String(profile.level).padStart(2, '0')}</span>
              <span>{profile.xp}/100</span>
            </div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${profile.xp}%` }} />
            </div>
          </div>

          <button
            className="btn-primary"
            style={{ padding: '8px 14px', fontSize: 12 }}
            onClick={() => {
              sfx.playClick();
              setActiveTab('deploy');
            }}
          >
            进入战区 <ArrowRight size={14} />
          </button>
        </div>
      </footer>}

      {showArchive && (
        <ArchiveModal
          redeemedCodes={profile.redeemedCodes}
          onRedeem={(code, coins) =>
            setProfile((p) => ({
              ...p,
              hafuCoins: p.hafuCoins + coins,
              redeemedCodes: [...p.redeemedCodes, code]
            }))
          }
          onClose={() => setShowArchive(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          profile={profile}
          onUpdateProfile={(next) => setProfile(next)}
          onOpenUpdate={() => setShowUpdate(true)}
          onOpenFeedback={() => setShowFeedback(true)}
          onOpenAnalytics={() => setShowAnalytics(true)}
          hasUpdate={hasUpdate}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showUpdate && <UpdateModal onClose={() => setShowUpdate(false)} onChecked={setHasUpdate} />}
      {showAnalytics && <AnalyticsModal onClose={() => setShowAnalytics(false)} />}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
    </div>
  );
}

export default App;
