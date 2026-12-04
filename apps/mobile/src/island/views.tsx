import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type LayoutRectangle,
  type ScrollViewProps,
  type ViewProps as RNViewProps,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { parsePairing } from '../link/client';
import { EFFORT_LEVELS, type Session } from './demo';
import { Caret, Icon, PulseDot } from './parts';
import { characterFor } from './characters';
import { Pip, moodOf } from './pip';
import { island, KEYS_PER_PAGE, type IslandState, type View as IslandView } from './store';
import {
  BADGE,
  BOT,
  COLOR,
  concentric,
  control,
  DOTS,
  DOTS_BOTTOM,
  HEIGHT,
  LIST_PAD,
  LIST_ROW_X,
  MARK,
  MARKS_RIGHT,
  NARROW_WIDTH,
  PAD_CAMERA,
  ROW,
  SCREEN_R,
  T,
  text,
  TY,
  VIEW_PAD,
} from './tokens';
import type { Side } from '../useCameraSide';

/**
 * The island's views (brief 37, design/mockups/gen-boards.mjs). Every size comes from
 * design/system/tokens.json through ./tokens. The screen is always full height and keeps one size,
 * the narrow one (K-7; the user, 2026-12-03); what does not fit scrolls in its box. No hint lines: a
 * footer only states a fact the screen does not otherwise show (the user, 2026-12-03).
 */
export { HEIGHT, NARROW_WIDTH };

/**
 * The resting pip (the user, 2026-12-03, "Drum roll + peek"), in points: its size, how far it sits from
 * the screen's far edge, and where it stands as a drop below the screen's bottom edge (positive is down).
 * At rest about a third of it is below the edge, so its eyes show; out of sight it is wholly below;
 * a pop runs it a little high, holds, and settles (the mockup's 30-point keyframes, scaled).
 */
export const PIP = {
  size: 56,
  inset: 18,
  rest: 18,
  hidden: 60,
  peak: -11,
  hold: -7,
  duckMs: 120,
  popMs: 650,
} as const;
/** Room kept under a view's content so the resting pip's head never covers it. */
const PIP_CLEAR = 34;

interface ViewProps {
  s: IslandState;
  side: Side;
  still: boolean;
}

const BOX = control('box');
const BOX_CODE = control('box', 'code');
const BOX_BODY = control('box', 'body');
const OPTION = control('option');
const BOX_BG = '#1C1C1E';
const HAIRLINE = 'rgba(84,84,88,0.65)';

/** Padding that keeps content clear of the camera cutout, on whichever side it is (K-8). */
function pad(side: Side, camera: number, far: number) {
  return side === 'left' ? { paddingLeft: camera, paddingRight: far } : { paddingRight: camera, paddingLeft: far };
}

// ---------- words ----------

/** The state's word (A-3), as on the boards. */
const WORDS: Record<Session['state'], string> = { idle: 'Idle', thinking: 'Thinking', running: 'Running', finished: 'Finished', error: 'Errored' };

/** A request's action, from its verb: "Wants to run a command with Bash" becomes "run a command with Bash". */
const action = (verb: string) => verb.replace(/^Wants to /, '');

/**
 * A row's text (A-2, brief 37): a running session shows its step, a waiting one what it asks,
 * the rest their state's word.
 */
function rowText(session: Session, n: number) {
  const req = island.s.queue.find((r) => r.session === n);
  if (req) return `Asking to ${action(req.verb)}`;
  if (session.state === 'running') return session.log.at(-1) ?? WORDS.running;
  return WORDS[session.state];
}

/** The header's line under the title: the state, or "Needs approval" while a request waits. */
const headerWords = (session: Session, n: number) => (island.pendingFor(n) ? 'Needs approval' : WORDS[session.state]);

/** List order: waiting first, then working, then finished or errored, then idle; empty keys last. */
function rank(session: Session | null | undefined, n: number) {
  if (!session) return 4;
  if (island.pendingFor(n)) return 0;
  if (session.state === 'running' || session.state === 'thinking') return 1;
  if (session.state === 'finished' || session.state === 'error') return 2;
  return 3;
}

// ---------- parts ----------

/**
 * The session header: the title and the state's word. The resting pip at the screen's bottom edge
 * names the agent, so the header has no pip of its own (the user, 2026-12-03).
 */
function Header({ s, n, sub }: { s: IslandState; n: number; still?: boolean; sub?: string }) {
  const session = s.sessions[n];
  if (!session) return null;
  return (
    <View style={styles.header}>
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {session.project}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {sub ?? headerWords(session, n)}
        </Text>
      </View>
    </View>
  );
}

/** The size of the view a box sits in, so its corners can follow the screen's (tokens layout.concentric). */
const FullSize = createContext<{ w: number; h: number } | null>(null);

/** A view at full height. Views about an agent keep room at the bottom for its resting pip; pairing has none. */
function Full({ side, pip = true, children }: { side: Side; pip?: boolean; children: React.ReactNode }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const measure = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize((old) => (old && old.w === w && old.h === h ? old : { w, h }));
  };
  return (
    <View onLayout={measure} style={[styles.full, pip ? styles.fullPip : null, pad(side, PAD_CAMERA, VIEW_PAD.far)]}>
      <FullSize.Provider value={size}>{children}</FullSize.Provider>
    </View>
  );
}

/**
 * A box's corners by the corner rule, from where it sits on the screen: a corner close to the screen's
 * corner nests in it (48 - d, never below 24), one far from it eases back to the box's own 12 (the user's
 * reference chart, 2026-12-03). Never rounder than half the box. Until laid out, the box's own corner.
 */
function useBoxCorners() {
  const parent = useContext(FullSize);
  const [at, setAt] = useState<LayoutRectangle | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const l = e.nativeEvent.layout;
    setAt((old) => (old && old.x === l.x && old.y === l.y && old.width === l.width && old.height === l.height ? old : l));
  };
  if (!parent || !at) return { onLayout, corners: null };
  const top = at.y;
  const bottom = parent.h - at.y - at.height;
  const left = at.x;
  const right = parent.w - at.x - at.width;
  const r = (a: number, b: number) => Math.min(at.width / 2, at.height / 2, concentric(SCREEN_R, [a, b], { own: BOX.r }));
  return {
    onLayout,
    corners: {
      borderTopLeftRadius: r(top, left),
      borderTopRightRadius: r(top, right),
      borderBottomLeftRadius: r(bottom, left),
      borderBottomRightRadius: r(bottom, right),
    },
  };
}

/** The grey box (layout.control.box), its corners by the corner rule. It must be a direct child of Full. */
function Box({ style, ...props }: RNViewProps) {
  const { onLayout, corners } = useBoxCorners();
  return <View {...props} onLayout={onLayout} style={[styles.box, style, corners]} />;
}
function BoxScroll({ style, ...props }: ScrollViewProps) {
  const { onLayout, corners } = useBoxCorners();
  return <ScrollView {...props} onLayout={onLayout} style={[styles.box, style, corners]} />;
}

/** The line under a header that says what the box holds. */
function Line({ children }: { children: React.ReactNode }) {
  return <View style={styles.line}>{typeof children === 'string' ? <Text style={styles.sub}>{children}</Text> : children}</View>;
}

/** A footer, only for a fact (no hint lines). */
function Foot({ children }: { children: string }) {
  return (
    <View style={styles.foot}>
      <Text style={styles.footText}>{children}</Text>
    </View>
  );
}

/**
 * The link mark (K-7): where the deck's sessions come from, a monitor for this PC, in a disc the
 * size of a mark. Its stroke is the mark number's stem (tokens type.stem), so the two read as one weight.
 */
const MONITOR = 'M4.5 4.5h15a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2ZM12 17v3.5M8 20.5h8';
const MARK_STROKE = (((T.type.stem as unknown as Record<string, number>)[String(TY.mark.weight)] * TY.mark.size) / MARK.glyph) * 24;
function LinkMark({ s }: { s: IslandState }) {
  const linked = s.link === 'linked';
  return (
    // A tap opens Pair, to reconnect or pair another PC (the user, 2026-12-03). Nothing happens on a long
    // press (the user, 2026-12-03: no press-and-hold actions).
    <Pressable
      style={[styles.mark, !linked && styles.markOff]}
      onPress={island.openPair}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={`${island.pcLabel()}. Pair a PC`}
    >
      <Svg width={MARK.glyph} height={MARK.glyph} viewBox="0 0 24 24" fill="none">
        <Path d={MONITOR} stroke={COLOR.mark} strokeWidth={MARK_STROKE} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

// ---------- views ----------

/**
 * The session list (A-2, K-5, K-7): title "Pips", one row per number key, a swipe for the next page.
 * Rows show the bot and the row's text (no number, no status glyph), sorted by what needs the
 * person first; empty keys come last.
 */
function List({ s, side, still }: ViewProps) {
  const pages = island.pages();
  const first = s.page * KEYS_PER_PAGE + 1;
  const numbers = Array.from({ length: KEYS_PER_PAGE }, (_, i) => first + i)
    .filter((n) => s.page === 0 || s.sessions[n])
    .sort((a, b) => rank(s.sessions[a], a) - rank(s.sessions[b], b) || a - b);
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > 40) island.swipe(g.dx < 0 ? 1 : -1);
      },
    }),
  ).current;
  const markPad = MARKS_RIGHT - MARK.size / 2 - LIST_PAD.far + MARK.size / 2;
  return (
    <View style={[styles.list, pad(side, PAD_CAMERA - LIST_ROW_X, LIST_PAD.far)]} {...swipe.panHandlers}>
      <View style={[styles.titleRow, side === 'left' ? { paddingRight: markPad } : { paddingLeft: markPad }]}>
        <Text style={[styles.title, styles.grow]}>Pips</Text>
        <LinkMark s={s} />
      </View>
      {numbers.map((n) => {
        const session = s.sessions[n];
        if (!session) {
          return (
            <View key={n} style={styles.row} accessibilityLabel={`Key ${n}: no session. Press it to start one.`}>
              <View style={styles.emptyBot} />
              <Text style={[styles.rowText, styles.rowEmpty]} numberOfLines={1}>{`Press ${n} to start one`}</Text>
            </View>
          );
        }
        const ch = characterFor(s.sessions, n)!;
        const words = rowText(session, n);
        const asleep = session.state === 'idle' && !island.pendingFor(n);
        return (
          <Pressable
            key={n}
            style={styles.row}
            onPress={() => island.tapRow(n)}
            accessibilityRole="button"
            accessibilityLabel={`Key ${n}: ${session.project}, ${words}`}
          >
            <Pip mood={moodOf(session, island.pendingFor(n))} size={BOT} still={still} character={ch.K} born={ch.born} />
            <Text style={[styles.rowText, asleep ? styles.rowAsleep : null]} numberOfLines={1}>
              {words}
            </Text>
          </Pressable>
        );
      })}
      {pages > 1 ? (
        <View style={styles.dots} pointerEvents="none" accessibilityRole="image" accessibilityLabel={`Page ${s.page + 1} of ${pages}, swipe to change`}>
          {Array.from({ length: pages }, (_, i) => (
            <View key={i} style={[styles.dot, i === s.page ? styles.dotOn : null]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Pairing with the PC (C-1). The camera's view fills the space under the text, and the first
 * Pipdeck code it sees pairs. The PC side today is `pnpm agent`, which prints the code in its terminal.
 */
function Pair({ side }: ViewProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const asked = useRef(false);
  useEffect(() => {
    if (Platform.OS === 'web' || !permission || permission.granted || asked.current || !permission.canAskAgain) return;
    asked.current = true;
    // A failed request must not raise an unhandled rejection.
    requestPermission().catch(() => null);
  }, [permission, requestPermission]);
  const denied = permission && !permission.granted && !permission.canAskAgain;
  return (
    <Full side={side} pip={false}>
      <Text style={[styles.title, styles.pairTitle]}>Pair with your PC</Text>
      <Text style={[styles.sub, styles.pairLine]}>Open Pipdeck on your PC and choose Pair a Phone, then point this phone at its code.</Text>
      <Box style={styles.camera}>
        {permission?.granted && Platform.OS !== 'web' ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const pairing = parsePairing(data);
              if (pairing) island.scanned(pairing);
            }}
          />
        ) : null}
      </Box>
      {denied ? <Foot>Pipdeck needs the camera. Allow it in Settings.</Foot> : null}
    </Full>
  );
}

/** A permission request (A-4). The command scrolls when long (K-5). */
function RequestView({ s, side, still }: ViewProps) {
  const req = s.queue[0];
  if (!req) return null;
  return (
    <Full side={side}>
      <Header s={s} n={req.session} still={still} />
      <Line>{req.verb}</Line>
      <BoxScroll contentContainerStyle={styles.boxCode}>
        <Text style={styles.code}>{req.body}</Text>
      </BoxScroll>
      <Foot>{`Request 1 of ${s.queue.length}`}</Foot>
    </Full>
  );
}

/** Listening while Redirect is held (V-1). */
function Listening({ s, side, still }: ViewProps) {
  const talk = s.talk;
  if (!talk) return null;
  return (
    <Full side={side}>
      <Header s={s} n={talk.target.session} still={still} />
      <Line>
        <View style={styles.lineRow}>
          <PulseDot size={8} color={COLOR.listening} period={900} glow={false} still={still} />
          <Text style={[styles.sub, { color: COLOR.listening }]}>Listening</Text>
        </View>
      </Line>
      <Box style={styles.boxSay}>
        <Text style={[styles.say, { color: COLOR.textSecondary }]}>
          {talk.text}
          {!talk.ending && <Caret still={still} />}
        </Text>
      </Box>
    </Full>
  );
}

/** A transcript or a saved reply, waiting for Send or Cancel (V-2, R-2). */
function Transcript({ s, side, still }: ViewProps) {
  const tr = s.transcript;
  if (!tr) return null;
  const label = tr.saved ? 'Saved reply' : tr.target.kind === 'reply' ? 'Your reply' : 'Your follow-up';
  return (
    <Full side={side}>
      <Header s={s} n={tr.target.session} still={still} />
      <Line>{label}</Line>
      <BoxScroll contentContainerStyle={styles.boxSay}>
        <Text style={styles.say}>{tr.text}</Text>
      </BoxScroll>
    </Full>
  );
}

/** "7 tool calls this turn: Read 3, Edit 2, Bash 1", most used first; null for none. */
function toolSummary(counts: Record<string, number> | undefined): string | null {
  const all = Object.entries(counts ?? {}).sort((a, b) => b[1] - a[1]);
  const total = all.reduce((sum, [, k]) => sum + k, 0);
  return total ? `${total} tool call${total === 1 ? '' : 's'} this turn: ${all.map(([t, k]) => `${t} ${k}`).join(', ')}` : null;
}

/**
 * A session's view (A-7, A-14): the box holds everything the agent produced this turn, in mono:
 * its last reply, then under a hairline the turn's tool-call count and the call it is on
 * (the user, 2026-12-03: tool call summaries go in the box).
 */
function SessionView({ s, side, still }: ViewProps) {
  const n = s.selected;
  const session = n !== null ? s.sessions[n] : null;
  if (n === null || !session) return null;
  const working = session.state === 'running' || session.state === 'thinking';
  const summary = toolSummary(session.turnTools);
  const reply = session.reply?.replace(/\n{3,}/g, '\n\n').trim();
  const now = working ? session.log.at(-1) : undefined;
  return (
    <Full side={side}>
      <Header s={s} n={n} still={still} />
      <Line>Last reply</Line>
      <Box style={styles.boxBody}>
        <ScrollView style={styles.grow}>
          <Text style={styles.body}>{reply || (working ? 'Nothing written yet this turn.' : 'No reply to show.')}</Text>
        </ScrollView>
        {summary || session.queued ? (
          <View style={styles.calls}>
            {summary ? (
              <Text style={[styles.body, { color: COLOR.textSecondary }]} numberOfLines={2}>
                {summary}
              </Text>
            ) : null}
            {now ? (
              <Text style={styles.body} numberOfLines={1}>
                {now}
              </Text>
            ) : null}
            {session.queued ? (
              <Text style={styles.body} numberOfLines={2}>{`Queued: “${session.queued.replace(/\n/g, ' / ')}”`}</Text>
            ) : null}
          </View>
        ) : null}
      </Box>
    </Full>
  );
}

/**
 * Effort (E-2, brief 37): the five levels as a list at full height, the chosen one highlighted
 * and the current one tagged "now".
 */
function Effort({ s, side, still }: ViewProps) {
  const e = s.effort;
  if (!e) return null;
  return (
    <Full side={side}>
      <Header s={s} n={e.session} still={still} />
      <Line>Effort</Line>
      <View style={styles.levels} accessibilityRole="list" accessibilityLabel={`Effort: ${EFFORT_LEVELS[e.from]} now, ${EFFORT_LEVELS[e.to]} chosen`}>
        {EFFORT_LEVELS.map((level, i) => (
          <View key={level} style={[styles.level, i === e.to ? styles.levelOn : null]} accessibilityState={{ selected: i === e.to }}>
            <Text style={[styles.rowText, i === e.to ? null : styles.rowAsleep]}>{level}</Text>
            {i === e.from ? <Text style={styles.tag}>now</Text> : null}
          </View>
        ))}
      </View>
    </Full>
  );
}

/**
 * A result, in place at full height (brief 37: no half-height card). Under the session's header,
 * a line in the result's colour, then the box with what was answered or sent; the island goes back
 * to the list after about two seconds. Without a session, the result leads, with its words under it.
 */
function ResultView({ s, side, still }: ViewProps) {
  const card = s.card;
  if (!card) return null;
  const tone = BADGE[card.tone] ?? BADGE.neutral;
  const n = card.session && s.sessions[card.session] ? card.session : null;
  const lead = n === null;
  const resultLine = (
    <View style={styles.lineRow}>
      <Icon name={card.glyph} size={lead ? TY.title.lineHeight : TY.sub.lineHeight} color={tone.fg} stroke={2.6} />
      <Text style={[lead ? styles.title : styles.sub, { color: tone.fg }, styles.grow]} numberOfLines={2}>
        {card.title}
      </Text>
    </View>
  );
  if (lead) {
    return (
      <Full side={side}>
        {resultLine}
        <Text style={[styles.sub, styles.resultSub]}>{card.sub}</Text>
      </Full>
    );
  }
  return (
    <Full side={side}>
      <Header s={s} n={n} still={still} />
      <Line>{resultLine}</Line>
      {card.box ? (
        <BoxScroll contentContainerStyle={card.box.kind === 'code' ? styles.boxCode : styles.boxSay}>
          <Text style={card.box.kind === 'code' ? styles.code : styles.say}>{card.box.text}</Text>
        </BoxScroll>
      ) : (
        <Text style={[styles.sub, styles.resultSub]}>{card.sub}</Text>
      )}
    </Full>
  );
}

export function OpenView({ view, ...props }: ViewProps & { view: IslandView }) {
  switch (view) {
    case 'pair':
      return <Pair {...props} />;
    case 'list':
      return <List {...props} />;
    case 'request':
      return <RequestView {...props} />;
    case 'listening':
      return <Listening {...props} />;
    case 'transcript':
      return <Transcript {...props} />;
    case 'session':
      return <SessionView {...props} />;
    case 'effort':
      return <Effort {...props} />;
    case 'result':
      return <ResultView {...props} />;
  }
}

const styles = StyleSheet.create({
  full: {
    flex: 1,
    paddingTop: VIEW_PAD.top,
    paddingBottom: VIEW_PAD.bottom,
  },
  fullPip: {
    paddingBottom: PIP_CLEAR,
  },
  list: {
    flex: 1,
    paddingTop: LIST_PAD.top,
    paddingBottom: LIST_PAD.bottom,
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
  },
  title: text(TY.title),
  sub: text(TY.sub, COLOR.textSecondary),
  say: text(TY.say),
  code: { ...text(TY.code), flexShrink: 1 },
  body: text(TY.body),
  rowText: { ...text(TY.row), flex: 1, minWidth: 0 },
  rowAsleep: { color: COLOR.textSecondary, fontFamily: 'Allo-Medium' },
  rowEmpty: { color: 'rgba(235,235,245,0.3)', fontFamily: 'Allo-Medium' },
  footText: text(TY.foot, COLOR.textSecondary),
  tag: text(TY.status, COLOR.textSecondary),
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  line: {
    paddingTop: 12,
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  box: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    borderRadius: BOX.r,
    borderCurve: 'continuous',
    backgroundColor: BOX_BG,
    overflow: 'hidden',
  },
  boxSay: { paddingVertical: BOX.py, paddingHorizontal: BOX.px },
  boxCode: { paddingVertical: BOX_CODE.py, paddingHorizontal: BOX_CODE.px },
  boxBody: { paddingVertical: BOX_BODY.py, paddingHorizontal: BOX_BODY.px },
  calls: {
    marginTop: BOX_BODY.py,
    paddingTop: BOX_BODY.py,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HAIRLINE,
  },
  foot: {
    paddingTop: 10,
    paddingHorizontal: 4,
  },
  resultSub: {
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  pairTitle: {
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  pairLine: {
    color: COLOR.text,
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  camera: {
    backgroundColor: '#000000',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: Math.max(TY.title.lineHeight, MARK.size),
    paddingLeft: LIST_ROW_X,
    marginBottom: 6,
  },
  mark: {
    width: MARK.size,
    height: MARK.size,
    borderRadius: MARK.size / 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markOff: {
    opacity: 0.4,
  },
  row: {
    height: ROW.h,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ROW.gap,
    paddingHorizontal: LIST_ROW_X,
    borderRadius: ROW.radius,
  },
  emptyBot: {
    width: BOT,
    height: BOT,
    borderRadius: BOT / 2,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.28)',
  },
  dots: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: DOTS_BOTTOM,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: DOTS.gap,
  },
  dot: {
    width: DOTS.size,
    height: DOTS.size,
    borderRadius: DOTS.size / 2,
    backgroundColor: 'rgba(235,235,245,0.3)',
  },
  dotOn: {
    backgroundColor: '#FFFFFF',
  },
  levels: {
    gap: 3,
  },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: OPTION.py,
    paddingHorizontal: OPTION.px,
    borderRadius: OPTION.r,
    borderCurve: 'continuous',
  },
  levelOn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
});
