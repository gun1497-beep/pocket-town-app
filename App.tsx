import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { Joystick } from './src/components/Joystick';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  ZoneId,
  FISH_LIST,
  BUG_LIST,
  FURNITURE_SHOP,
  COSTUME_SHOP,
  PET_SHOP,
  NPCS,
  PlacedFurniture,
} from './src/data/worldData';

const SAVE_KEY = 'pocket_town_save_v1';

interface WildBug {
  uid: string;
  id: string;
  emoji: string;
  name: string;
  price: number;
  x: number;
  y: number;
}

interface BagItem {
  uid: string;
  name: string;
  emoji: string;
  price: number;
  kind: 'fish' | 'bug';
}

export default function App() {
  const { width: winW, height: winH } = Dimensions.get('window');

  const [zone, setZone] = useState<ZoneId>('plaza');
  const [coins, setCoins] = useState(120);
  const [gems, setGems] = useState(10);
  const [rodLevel, setRodLevel] = useState(1);

  const [playerPos, setPlayerPos] = useState({ x: 600, y: 480 });
  const [petPos, setPetPos] = useState({ x: 560, y: 500 });
  const [facingLeft, setFacingLeft] = useState(false);

  const [bag, setBag] = useState<BagItem[]>([]);
  const [dex, setDex] = useState<string[]>([]);
  const [ownedCostumes, setOwnedCostumes] = useState<string[]>(['default']);
  const [equippedCostume, setEquippedCostume] = useState('default');
  const [ownedPets, setOwnedPets] = useState<string[]>([]);
  const [equippedPet, setEquippedPet] = useState<string | null>(null);
  const [ownedFurniture, setOwnedFurniture] = useState<string[]>(['plant']);
  const [placedFurniture, setPlacedFurniture] = useState<PlacedFurniture[]>([
    { uid: 'init_plant', id: 'plant', x: 520, y: 380 },
  ]);

  const [wildBugs, setWildBugs] = useState<WildBug[]>([]);
  const [fishState, setFishState] = useState<'idle' | 'waiting' | 'bite'>('idle');
  const [toast, setToast] = useState<string | null>(null);

  const [modalType, setModalType] = useState<
    null | 'shop' | 'bag' | 'dex' | 'home_edit'
  >(null);
  const [shopTab, setShopTab] = useState<'costume' | 'pet' | 'furniture' | 'gear'>('costume');
  const [placingItem, setPlacingItem] = useState<string | null>(null);

  const joyVec = useRef({ dx: 0, dy: 0 });
  const posRef = useRef(playerPos);
  posRef.current = playerPos;

  // Load saved data
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const s = JSON.parse(raw);
        if (typeof s.coins === 'number') setCoins(s.coins);
        if (typeof s.gems === 'number') setGems(s.gems);
        if (typeof s.rodLevel === 'number') setRodLevel(s.rodLevel);
        if (Array.isArray(s.bag)) setBag(s.bag);
        if (Array.isArray(s.dex)) setDex(s.dex);
        if (Array.isArray(s.ownedCostumes)) setOwnedCostumes(s.ownedCostumes);
        if (s.equippedCostume) setEquippedCostume(s.equippedCostume);
        if (Array.isArray(s.ownedPets)) setOwnedPets(s.ownedPets);
        if (s.equippedPet !== undefined) setEquippedPet(s.equippedPet);
        if (Array.isArray(s.ownedFurniture)) setOwnedFurniture(s.ownedFurniture);
        if (Array.isArray(s.placedFurniture)) setPlacedFurniture(s.placedFurniture);
      } catch {}
    })();
  }, []);

  // Auto save
  useEffect(() => {
    const t = setTimeout(() => {
      AsyncStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          coins,
          gems,
          rodLevel,
          bag,
          dex,
          ownedCostumes,
          equippedCostume,
          ownedPets,
          equippedPet,
          ownedFurniture,
          placedFurniture,
        })
      ).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [
    coins,
    gems,
    rodLevel,
    bag,
    dex,
    ownedCostumes,
    equippedCostume,
    ownedPets,
    equippedPet,
    ownedFurniture,
    placedFurniture,
  ]);

  // Spawn bugs in forest
  useEffect(() => {
    const initial: WildBug[] = Array.from({ length: 6 }).map((_, idx) => {
      const b = BUG_LIST[Math.floor(Math.random() * BUG_LIST.length)];
      return {
        uid: `bug_${Date.now()}_${idx}`,
        id: b.id,
        emoji: b.emoji,
        name: b.name,
        price: b.price,
        x: 240 + Math.random() * 720,
        y: 220 + Math.random() * 480,
      };
    });
    setWildBugs(initial);
  }, []);

  // Movement & pet follow loop (60fps-like 25ms tick)
  useEffect(() => {
    const iv = setInterval(() => {
      const { dx, dy } = joyVec.current;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        if (dx < -0.1) setFacingLeft(true);
        else if (dx > 0.1) setFacingLeft(false);

        const speed = 5.4;
        const minX = zone === 'home' ? 320 : 80;
        const maxX = zone === 'home' ? 880 : WORLD_WIDTH - 80;
        const minY = zone === 'home' ? 250 : 120;
        const maxY = zone === 'home' ? 680 : WORLD_HEIGHT - 120;

        const nx = Math.max(minX, Math.min(maxX, posRef.current.x + dx * speed));
        const ny = Math.max(minY, Math.min(maxY, posRef.current.y + dy * speed));
        setPlayerPos({ x: nx, y: ny });

        setPetPos((prev) => ({
          x: prev.x + (nx - 36 - prev.x) * 0.12,
          y: prev.y + (ny + 14 - prev.y) * 0.12,
        }));
      }
    }, 25);
    return () => clearInterval(iv);
  }, [zone]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const switchZone = (next: ZoneId) => {
    setFishState('idle');
    setPlacingItem(null);
    setZone(next);
    setPlayerPos({ x: 600, y: 480 });
    setPetPos({ x: 560, y: 495 });
    Haptics.selectionAsync().catch(() => {});
  };

  // Fishing Action
  const onFishPress = () => {
    if (fishState === 'idle') {
      setFishState('waiting');
      showToast('Casting line... Wait for a bite!');
      const delay = 1400 + Math.random() * 2000;
      setTimeout(() => {
        setFishState('bite');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      }, delay);
    } else if (fishState === 'bite') {
      setFishState('idle');
      const available = FISH_LIST.filter((f) => f.minRodLevel <= rodLevel);
      const caught = available[Math.floor(Math.random() * available.length)];
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setBag((prev) => [
        ...prev,
        { uid: `f_${Date.now()}`, name: caught.name, emoji: caught.emoji, price: caught.price, kind: 'fish' },
      ]);
      if (!dex.includes(caught.id)) setDex((prev) => [...prev, caught.id]);
      showToast(`Caught ${caught.emoji} ${caught.name}! (+${caught.price}🪙 value)`);
    } else {
      setFishState('idle');
      showToast('Pulled too early!');
    }
  };

  // Bug Catching Action
  const onCatchBug = () => {
    const near = wildBugs.find(
      (b) => Math.hypot(b.x - playerPos.x, b.y - playerPos.y) < 110
    );
    if (!near) {
      showToast('Walk closer to a glowing bug in the forest!');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setBag((prev) => [
      ...prev,
      { uid: `b_${Date.now()}`, name: near.name, emoji: near.emoji, price: near.price, kind: 'bug' },
    ]);
    if (!dex.includes(near.id)) setDex((prev) => [...prev, near.id]);
    showToast(`Caught ${near.emoji} ${near.name}!`);

    // Respawn another bug
    const nextB = BUG_LIST[Math.floor(Math.random() * BUG_LIST.length)];
    setWildBugs((prev) => [
      ...prev.filter((item) => item.uid !== near.uid),
      {
        uid: `bug_${Date.now()}`,
        id: nextB.id,
        emoji: nextB.emoji,
        name: nextB.name,
        price: nextB.price,
        x: 240 + Math.random() * 720,
        y: 220 + Math.random() * 480,
      },
    ]);
  };

  // Sell all bag items
  const sellAllBag = () => {
    if (bag.length === 0) return;
    const mult = equippedPet === 'dog' ? 1.1 : 1;
    const total = Math.round(bag.reduce((s, i) => s + i.price, 0) * mult);
    setCoins((c) => c + total);
    setBag([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`Sold all catches for +${total} 🪙!`);
  };

  // Place furniture in My Home
  const onHomeTap = (evt: any) => {
    if (zone !== 'home' || !placingItem) return;
    const { locationX, locationY } = evt.nativeEvent;
    setPlacedFurniture((prev) => [
      ...prev,
      { uid: `pf_${Date.now()}`, id: placingItem, x: locationX, y: locationY },
    ]);
    setPlacingItem(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    showToast('Furniture placed!');
  };

  const costume = COSTUME_SHOP.find((c) => c.id === equippedCostume) || COSTUME_SHOP[0];
  const petObj = PET_SHOP.find((p) => p.id === equippedPet);

  // Camera offset
  const camX = Math.max(
    -(WORLD_WIDTH - winW),
    Math.min(0, winW / 2 - playerPos.x)
  );
  const camY = Math.max(
    -(WORLD_HEIGHT - winH),
    Math.min(0, winH / 2 - playerPos.y)
  );

  const zoneBg =
    zone === 'plaza'
      ? '#9ae6b4'
      : zone === 'beach'
      ? '#fde68a'
      : zone === 'forest'
      ? '#68d391'
      : '#fef3c7';

  const nearNPC = NPCS.find(
    (n) => n.zone === zone && Math.hypot(n.x - playerPos.x, n.y - playerPos.y) < 95
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* World Viewport */}
        <View style={styles.viewport}>
          <View
            style={[
              styles.world,
              {
                width: WORLD_WIDTH,
                height: WORLD_HEIGHT,
                backgroundColor: zoneBg,
                transform: [{ translateX: camX }, { translateY: camY }],
              },
            ]}
            onTouchEnd={onHomeTap}
          >
            {/* Zone landmarks */}
            {zone === 'plaza' && (
              <>
                <View style={styles.plazaTiles} />
                <Text style={[styles.landmark, { left: 565, top: 410 }]}>⛲</Text>
                <Text style={[styles.landmark, { left: 260, top: 240 }]}>🏪</Text>
                <Text style={[styles.landmark, { left: 820, top: 240 }]}>🏠</Text>
                <Text style={[styles.landmark, { left: 200, top: 640 }]}>🌳</Text>
                <Text style={[styles.landmark, { left: 950, top: 630 }]}>🌺</Text>
              </>
            )}

            {zone === 'beach' && (
              <>
                <View style={styles.oceanArea}>
                  <Text style={styles.oceanText}>🌊 ~ ~ ~ ~ Ocean ~ ~ ~ ~ 🌊</Text>
                </View>
                <View style={styles.pier} />
                <Text style={[styles.landmark, { left: 250, top: 260 }]}>🌴</Text>
                <Text style={[styles.landmark, { left: 900, top: 270 }]}>🏖️</Text>
              </>
            )}

            {zone === 'forest' && (
              <>
                <Text style={[styles.landmark, { left: 220, top: 220 }]}>🌲</Text>
                <Text style={[styles.landmark, { left: 920, top: 220 }]}>🌳</Text>
                <Text style={[styles.landmark, { left: 220, top: 660 }]}>🍄</Text>
                <Text style={[styles.landmark, { left: 920, top: 650 }]}>🌲</Text>
                {wildBugs.map((b) => (
                  <View key={b.uid} style={[styles.bugNode, { left: b.x, top: b.y }]}>
                    <Text style={{ fontSize: 28 }}>{b.emoji}</Text>
                  </View>
                ))}
              </>
            )}

            {zone === 'home' && (
              <View style={styles.homeFloor}>
                <Text style={styles.homeBanner}>🏡 My Sweet Home (Tap to place furniture)</Text>
                {placedFurniture.map((pf) => {
                  const meta = FURNITURE_SHOP.find((f) => f.id === pf.id);
                  if (!meta) return null;
                  return (
                    <TouchableOpacity
                      key={pf.uid}
                      style={[styles.furnitureNode, { left: pf.x - 24, top: pf.y - 24 }]}
                      onLongPress={() => {
                        setPlacedFurniture((prev) => prev.filter((x) => x.uid !== pf.uid));
                        showToast(`Removed ${meta.name}`);
                      }}
                    >
                      <Text style={{ fontSize: 40 }}>{meta.emoji}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* NPCs */}
            {NPCS.filter((n) => n.zone === zone).map((npc) => (
              <View key={npc.id} style={[styles.npcNode, { left: npc.x - 24, top: npc.y - 48 }]}>
                <Text style={styles.npcLabel}>{npc.name}</Text>
                <Text style={{ fontSize: 38 }}>{npc.emoji}</Text>
              </View>
            ))}

            {/* Companion Pet */}
            {petObj && (
              <View style={[styles.petNode, { left: petPos.x - 16, top: petPos.y - 28 }]}>
                <Text style={{ fontSize: 26 }}>{petObj.emoji}</Text>
              </View>
            )}

            {/* Player Character */}
            <View
              style={[
                styles.playerNode,
                {
                  left: playerPos.x - 22,
                  top: playerPos.y - 52,
                  transform: [{ scaleX: facingLeft ? -1 : 1 }],
                },
              ]}
            >
              {costume.hat ? <Text style={styles.hat}>{costume.hat}</Text> : null}
              <View style={[styles.avatarHead]}>
                <Text style={{ fontSize: 26 }}>😊</Text>
              </View>
              <View style={[styles.avatarBody, { backgroundColor: costume.shirtColor }]} />
            </View>
          </View>
        </View>

        {/* Top HUD */}
        <View style={styles.hudTop}>
          <View style={styles.pillRow}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>🪙 {coins}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>💎 {gems}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>📖 {dex.length}/11</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.zoneBar}>
            {(['plaza', 'beach', 'forest', 'home'] as ZoneId[]).map((z) => (
              <TouchableOpacity
                key={z}
                style={[styles.zoneBtn, zone === z && styles.zoneBtnActive]}
                onPress={() => switchZone(z)}
              >
                <Text style={[styles.zoneBtnText, zone === z && { color: '#fff' }]}>
                  {z === 'plaza'
                    ? '⛲ Plaza'
                    : z === 'beach'
                    ? '🏖️ Beach'
                    : z === 'forest'
                    ? '🌲 Forest'
                    : '🏠 My Home'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {toast && (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        )}

        {/* Controls Layer */}
        <View style={styles.controls} pointerEvents="box-none">
          <Joystick
            onMove={(dx, dy) => {
              joyVec.current = { dx, dy };
            }}
            onEnd={() => {
              joyVec.current = { dx: 0, dy: 0 };
            }}
          />

          <View style={styles.rightActions}>
            {nearNPC && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#f59e0b' }]}
                onPress={() => Alert.alert(nearNPC.name, nearNPC.line)}
              >
                <Text style={styles.actionText}>💬 Talk</Text>
              </TouchableOpacity>
            )}

            {zone === 'beach' && (
              <TouchableOpacity
                style={[
                  styles.actionBtn,
                  fishState === 'bite' && { backgroundColor: '#ef4444' },
                ]}
                onPress={onFishPress}
              >
                <Text style={styles.actionText}>
                  {fishState === 'idle'
                    ? '🎣 Fish'
                    : fishState === 'waiting'
                    ? '⏳ Wait...'
                    : '❗ PULL!'}
                </Text>
              </TouchableOpacity>
            )}

            {zone === 'forest' && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#10b981' }]}
                onPress={onCatchBug}
              >
                <Text style={styles.actionText}>🕸️ Catch</Text>
              </TouchableOpacity>
            )}

            {zone === 'home' && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#8b5cf6' }]}
                onPress={() => setModalType('home_edit')}
              >
                <Text style={styles.actionText}>🪑 Decor</Text>
              </TouchableOpacity>
            )}

            <View style={styles.miniMenu}>
              <TouchableOpacity style={styles.menuBtn} onPress={() => setModalType('shop')}>
                <Text style={styles.menuBtnText}>🛍️ Shop</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => setModalType('bag')}>
                <Text style={styles.menuBtnText}>🎒 Bag ({bag.length})</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => setModalType('dex')}>
                <Text style={styles.menuBtnText}>📖 Book</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Modals */}
        <Modal visible={modalType !== null} transparent animationType="slide">
          <View style={styles.modalBg}>
            <View style={styles.modalCard}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>
                  {modalType === 'shop'
                    ? '🛍️ Town Shop'
                    : modalType === 'bag'
                    ? '🎒 My Catch Bag'
                    : modalType === 'dex'
                    ? '📖 Creature Collection'
                    : '🪑 Place Furniture'}
                </Text>
                <TouchableOpacity onPress={() => setModalType(null)}>
                  <Text style={{ fontSize: 20, fontWeight: '800' }}>✕</Text>
                </TouchableOpacity>
              </View>

              {modalType === 'shop' && (
                <>
                  <View style={styles.tabRow}>
                    {(['costume', 'pet', 'furniture', 'gear'] as const).map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.tabBtn, shopTab === t && styles.tabBtnActive]}
                        onPress={() => setShopTab(t)}
                      >
                        <Text style={[styles.tabText, shopTab === t && { color: '#fff' }]}>
                          {t.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <ScrollView style={{ maxHeight: 360 }}>
                    {shopTab === 'costume' &&
                      COSTUME_SHOP.map((c) => {
                        const owned = ownedCostumes.includes(c.id);
                        return (
                          <View key={c.id} style={styles.listRow}>
                            <Text style={{ fontSize: 24 }}>{c.hat || '👕'}</Text>
                            <View style={{ flex: 1, marginLeft: 10 }}>
                              <Text style={styles.rowTitle}>{c.name}</Text>
                              <Text style={styles.rowSub}>{owned ? 'Owned' : `${c.price} 🪙`}</Text>
                            </View>
                            <TouchableOpacity
                              style={styles.buyBtn}
                              onPress={() => {
                                if (owned) setEquippedCostume(c.id);
                                else if (coins >= c.price) {
                                  setCoins((x) => x - c.price);
                                  setOwnedCostumes((p) => [...p, c.id]);
                                  setEquippedCostume(c.id);
                                } else showToast('Not enough coins!');
                              }}
                            >
                              <Text style={styles.buyBtnText}>
                                {equippedCostume === c.id ? 'Equipped' : owned ? 'Wear' : 'Buy'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        );
                      })}

                    {shopTab === 'pet' &&
                      PET_SHOP.map((p) => {
                        const owned = ownedPets.includes(p.id);
                        return (
                          <View key={p.id} style={styles.listRow}>
                            <Text style={{ fontSize: 28 }}>{p.emoji}</Text>
                            <View style={{ flex: 1, marginLeft: 10 }}>
                              <Text style={styles.rowTitle}>{p.name}</Text>
                              <Text style={styles.rowSub}>
                                {p.bonusText} · {owned ? 'Owned' : `${p.price} 🪙`}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={styles.buyBtn}
                              onPress={() => {
                                if (owned) setEquippedPet(p.id);
                                else if (coins >= p.price) {
                                  setCoins((x) => x - p.price);
                                  setOwnedPets((arr) => [...arr, p.id]);
                                  setEquippedPet(p.id);
                                } else showToast('Not enough coins!');
                              }}
                            >
                              <Text style={styles.buyBtnText}>
                                {equippedPet === p.id ? 'Following' : owned ? 'Equip' : 'Adopt'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        );
                      })}

                    {shopTab === 'furniture' &&
                      FURNITURE_SHOP.map((f) => (
                        <View key={f.id} style={styles.listRow}>
                          <Text style={{ fontSize: 28 }}>{f.emoji}</Text>
                          <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={styles.rowTitle}>{f.name}</Text>
                            <Text style={styles.rowSub}>
                              {f.desc} · {f.price} 🪙
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.buyBtn}
                            onPress={() => {
                              if (coins >= f.price) {
                                setCoins((x) => x - f.price);
                                setOwnedFurniture((arr) => [...arr, f.id]);
                                showToast(`Bought ${f.name}! Place it in My Home.`);
                              } else showToast('Not enough coins!');
                            }}
                          >
                            <Text style={styles.buyBtnText}>Buy</Text>
                          </TouchableOpacity>
                        </View>
                      ))}

                    {shopTab === 'gear' && (
                      <View style={styles.listRow}>
                        <Text style={{ fontSize: 28 }}>🎣</Text>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.rowTitle}>Fishing Rod Lv.{rodLevel}</Text>
                          <Text style={styles.rowSub}>
                            {rodLevel >= 3 ? 'Max Level (Catches Whales!)' : `Upgrade cost: ${rodLevel * 150} 🪙`}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.buyBtn}
                          disabled={rodLevel >= 3}
                          onPress={() => {
                            const cost = rodLevel * 150;
                            if (coins >= cost) {
                              setCoins((x) => x - cost);
                              setRodLevel((r) => r + 1);
                              showToast('Fishing Rod upgraded!');
                            } else showToast('Not enough coins!');
                          }}
                        >
                          <Text style={styles.buyBtnText}>{rodLevel >= 3 ? 'MAX' : 'Upgrade'}</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </ScrollView>
                </>
              )}

              {modalType === 'bag' && (
                <>
                  <ScrollView style={{ maxHeight: 320 }}>
                    {bag.length === 0 ? (
                      <Text style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>
                        Your bag is empty. Catch fish or bugs!
                      </Text>
                    ) : (
                      bag.map((item) => (
                        <View key={item.uid} style={styles.listRow}>
                          <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
                          <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={styles.rowTitle}>{item.name}</Text>
                            <Text style={styles.rowSub}>{item.price} 🪙</Text>
                          </View>
                        </View>
                      ))
                    )}
                  </ScrollView>
                  {bag.length > 0 && (
                    <TouchableOpacity
                      style={[styles.buyBtn, { marginTop: 12, padding: 14, alignItems: 'center' }]}
                      onPress={sellAllBag}
                    >
                      <Text style={[styles.buyBtnText, { fontSize: 15 }]}>Sell All Catches</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              {modalType === 'dex' && (
                <ScrollView style={{ maxHeight: 360 }}>
                  {[...FISH_LIST, ...BUG_LIST].map((item) => {
                    const found = dex.includes(item.id);
                    return (
                      <View key={item.id} style={styles.listRow}>
                        <Text style={{ fontSize: 26, opacity: found ? 1 : 0.2 }}>{item.emoji}</Text>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.rowTitle}>{found ? item.name : '???'}</Text>
                          <Text style={styles.rowSub}>{item.rarity}</Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              )}

              {modalType === 'home_edit' && (
                <ScrollView style={{ maxHeight: 320 }}>
                  {ownedFurniture.map((fid, idx) => {
                    const meta = FURNITURE_SHOP.find((f) => f.id === fid);
                    if (!meta) return null;
                    return (
                      <View key={`${fid}_${idx}`} style={styles.listRow}>
                        <Text style={{ fontSize: 28 }}>{meta.emoji}</Text>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.rowTitle}>{meta.name}</Text>
                          <Text style={styles.rowSub}>Tap Place, then tap anywhere in My Home</Text>
                        </View>
                        <TouchableOpacity
                          style={styles.buyBtn}
                          onPress={() => {
                            setPlacingItem(fid);
                            setModalType(null);
                            showToast(`Tap anywhere in your home to place ${meta.name}!`);
                          }}
                        >
                          <Text style={styles.buyBtnText}>Place</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#7dd3fc' },
  viewport: { flex: 1, overflow: 'hidden' },
  world: { position: 'relative' },
  plazaTiles: {
    position: 'absolute',
    left: 360,
    top: 260,
    width: 480,
    height: 360,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  oceanArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 280,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  oceanText: { color: '#fff', fontWeight: '800', fontSize: 18, opacity: 0.7 },
  pier: {
    position: 'absolute',
    left: 550,
    top: 520,
    width: 100,
    height: 170,
    backgroundColor: '#b45309',
    borderRadius: 12,
  },
  homeFloor: {
    position: 'absolute',
    left: 300,
    top: 230,
    width: 600,
    height: 460,
    backgroundColor: '#fef9c3',
    borderRadius: 28,
    borderWidth: 8,
    borderColor: '#d97706',
    padding: 16,
  },
  homeBanner: { textAlign: 'center', fontWeight: '700', color: '#92400e', fontSize: 14 },
  landmark: { position: 'absolute', fontSize: 54 },
  bugNode: { position: 'absolute' },
  furnitureNode: { position: 'absolute' },
  npcNode: { position: 'absolute', alignItems: 'center' },
  npcLabel: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  petNode: { position: 'absolute' },
  playerNode: { position: 'absolute', alignItems: 'center' },
  hat: { fontSize: 22, marginBottom: -8, zIndex: 2 },
  avatarHead: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fde68a',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarBody: {
    width: 28,
    height: 22,
    borderRadius: 8,
    marginTop: -4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  hudTop: { position: 'absolute', top: 44, left: 12, right: 12 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: { fontWeight: '800', fontSize: 13, color: '#1e293b' },
  zoneBar: { flexDirection: 'row' },
  zoneBtn: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 6,
  },
  zoneBtnActive: { backgroundColor: '#2563eb' },
  zoneBtnText: { fontWeight: '700', fontSize: 12, color: '#1e293b' },
  toast: {
    position: 'absolute',
    top: 130,
    alignSelf: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  toastText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  controls: {
    position: 'absolute',
    bottom: 24,
    left: 18,
    right: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  rightActions: { alignItems: 'flex-end', gap: 10 },
  actionBtn: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  miniMenu: { flexDirection: 'row', gap: 6 },
  menuBtn: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
  },
  menuBtnText: { fontWeight: '800', fontSize: 12, color: '#1e293b' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 28,
  },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  tabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#f1f5f9', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#2563eb' },
  tabText: { fontSize: 11, fontWeight: '800', color: '#475569' },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rowTitle: { fontWeight: '800', fontSize: 14, color: '#0f172a' },
  rowSub: { fontSize: 12, color: '#64748b' },
  buyBtn: { backgroundColor: '#2563eb', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  buyBtnText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});
